'use strict';
// Analyse sur un runner éphémère. Aucun accès à une instance SonarQube partagée.
const { execFileSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { mkdtempSync, writeFileSync, readFileSync, appendFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { setTimeout: wait } = require('node:timers/promises');
const { strict: assert } = require('node:assert');

function evaluate(metrics, changed) {
  const lines = changed ? Number(metrics.new_lines_to_cover || 0) : 0;
  const coverage = lines ? Number(metrics.new_line_coverage) : null;
  const rating =
    changed && Number(metrics.new_lines || 0) > 0
      ? Number(metrics.new_maintainability_rating)
      : null;
  assert.ok(
    Number.isFinite(Number(metrics.sqale_rating)) && Number.isFinite(Number(metrics.line_coverage)),
    'Mesures globales absentes',
  );
  if (changed)
    assert.ok(
      Number(metrics.new_lines) > 0,
      'Les modifications Java ne sont pas reconnues par SonarQube',
    );
  assert.ok(coverage === null || Number.isFinite(coverage), 'Couverture manquante');
  assert.ok(
    rating === null || (Number.isInteger(rating) && rating >= 1 && rating <= 5),
    'Note manquante',
  );
  return {
    lines,
    coverage,
    grade: rating === null ? null : 'ABCDE'[rating - 1],
    acceptable: (coverage === null || coverage >= 80) && (rating === null || rating === 1),
  };
}

// Après une longue compilation, une connexion HTTP inactive peut avoir expiré.
async function readTask(read) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await read();
    } catch (error) {
      if (attempt >= 3 || !['ECONNRESET', 'UND_ERR_SOCKET', 'EPIPE'].includes(error.cause?.code))
        throw error;
      await wait(250 * attempt);
    }
  }
}

async function run(service, base) {
  assert.equal(process.env.RUNNER_ENVIRONMENT, 'github-hosted');
  assert.match(service, /^(community|moderation)-service$/);
  assert.match(base, /^[a-f0-9]{40}$/);
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const head = git('rev-parse', 'HEAD');
  const folder = 'backend/' + service;
  const changed = Boolean(
    git('diff', '--name-only', '--diff-filter=AMR', base, head, '--', folder + '/src/main/java'),
  );
  const server = 'http://127.0.0.1:19000';
  const project = 'pme-' + service;
  const call = async (route, auth, fields) => {
    const response = await fetch(server + '/api/' + route, {
      method: fields ? 'POST' : 'GET',
      headers: { Connection: 'close', ...(auth ? { Authorization: auth } : {}) },
      body: fields ? new URLSearchParams(fields) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error(route.split('?')[0] + ' HTTP ' + response.status);
    return response.status === 204 ? null : response.json();
  };
  async function until(label, check) {
    for (let i = 0; i < 100; i++) {
      const value = await check();
      if (value) return value;
      await wait(3000);
    }
    throw Error(label + ' hors délai');
  }
  const version = await until('SonarQube', async () => {
    const status = await call('system/status').catch(() => null);
    return status?.status === 'UP' && status.version;
  });
  // Initialiser uniquement le conteneur neuf de ce job sur la boucle locale.
  const login = 'admin';
  const basic = (value) => 'Basic ' + Buffer.from(login + ':' + value).toString('base64');
  const fresh = randomBytes(30).toString('base64url') + '!9aA';
  await call('users/change_password', basic(login), {
    login,
    previousPassword: login,
    password: fresh,
  });
  const { token } = await call('user_tokens/generate', basic(fresh), { name: 'analyse-ci' });
  const auth = 'Bearer ' + token;
  async function analyze(cwd, revision, reference) {
    const args = [
      './mvnw',
      '-B',
      '-ntp',
      '-itr',
      reference ? 'compile' : 'verify',
      'org.sonarsource.scanner.maven:sonar-maven-plugin:5.9.0.7382:sonar',
      '-Dsonar.projectKey=' + project,
      '-Dsonar.projectVersion=' + revision,
      '-Dsonar.scm.revision=' + revision,
      '-Dsonar.host.url=' + server,
      '-Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml',
    ];
    if (reference)
      args.push(
        '-Dsonar.projectDate=' +
          git('show', '-s', '--format=%ci', revision).replace(' ', 'T').replace(' ', ''),
      );
    execFileSync('sh', args, {
      cwd,
      stdio: 'inherit',
      env: { ...process.env, SONAR_TOKEN: token },
    });
    const file = readFileSync(join(cwd, 'target/sonar/report-task.txt'), 'utf8');
    const id = file.match(/^ceTaskId=([\w-]+)/m)?.[1];
    assert.ok(id, 'Identifiant d’analyse absent');
    await until('Calcul des mesures', async () => {
      const { task } = await readTask(() => call('ce/task?id=' + id, auth));
      if (['FAILED', 'CANCELED'].includes(task.status)) throw Error('Analyse ' + task.status);
      return task.status === 'SUCCESS';
    });
  }
  if (changed) {
    const baseline = mkdtempSync(join(tmpdir(), 'reference-'));
    git('worktree', 'add', '--detach', baseline, base);
    await analyze(join(baseline, folder), base, true);
  }
  await analyze(folder, head, false);
  const keys = [
    'line_coverage',
    'sqale_rating',
    'new_lines',
    'new_lines_to_cover',
    'new_line_coverage',
    'new_maintainability_rating',
  ];
  const { component } = await readTask(() =>
    call('measures/component?component=' + project + '&metricKeys=' + keys.join(','), auth),
  );
  const metrics = Object.fromEntries(
    component.measures.map((m) => [m.metric, m.value ?? m.period?.value ?? m.periods?.[0]?.value]),
  );
  const result = evaluate(metrics, changed);
  const report = { service, head, base, version, changed, metrics, result };
  writeFileSync('quality.json', JSON.stringify(report, null, 2) + '\n');
  console.log(report);
  const notes = changed
    ? 'Couverture des lignes ajoutées ou modifiées ' +
      (result.coverage === null ? 'sans ligne exécutable' : result.coverage + ' %') +
      ' · Maintenabilité ' +
      result.grade
    : 'Aucune modification Java en production. Indicateurs différentiels sans objet.';
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    '## ' + service + '\n\n' + notes + '\n\nRéférence ' + base + ' · Révision ' + head + '\n',
  );
  if (!result.acceptable) throw Error('Objectif de couverture ou de maintenabilité non atteint');
}
module.exports = { evaluate, readTask };
if (require.main === module)
  run(...process.argv.slice(2)).catch((error) => {
    console.error(error.message, error.cause?.code || '');
    process.exitCode = 1;
  });
