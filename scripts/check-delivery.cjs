'use strict';
// L’analyse porte sur un export Git ou sur une image sauvegardée sans accès au moteur Docker.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const trivy = 'aquasec/trivy:0.77.0@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36';
const targets = ['sources', 'community', 'moderation', 'web'];

function summarize(report, target) {
  assert.ok(
    report.SchemaVersion === 2 && Array.isArray(report.Results) && report.Results.length,
    'Rapport incomplet',
  );
  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, UNKNOWN: 0 };
  const priorities = [];
  let secrets = 0;
  for (const result of report.Results) {
    secrets += (result.Secrets ?? []).length;
    for (const entry of result.Vulnerabilities ?? []) {
      const level = entry.Severity;
      assert.ok(Object.hasOwn(counts, level), 'Gravité inconnue');
      counts[level]++;
      if (['CRITICAL', 'HIGH'].includes(level))
        priorities.push({
          id: entry.VulnerabilityID,
          level,
          dependency: entry.PkgName,
          version: entry.InstalledVersion,
          fix: entry.FixedVersion || null,
        });
    }
  }
  return { target, counts, secrets, priorities, accepted: counts.CRITICAL === 0 && secrets === 0 };
}

function scan(target, image) {
  assert.ok(targets.includes(target), 'Cible inconnue');
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const root = path.resolve('.local', 'checks', revision);
  fs.mkdirSync(root, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(root, target + '-'));
  const file = path.join(tmp, 'input.tar');
  let id;
  try {
    const source = target === 'sources';
    if (source) {
      execFileSync('git', ['archive', '--format=tar', '--output=' + file, revision]);
      fs.mkdirSync(path.join(tmp, 'source'));
      execFileSync('tar', ['-xf', file, '-C', path.join(tmp, 'source')]);
    } else {
      assert.match(image, /^[a-z0-9][a-z0-9./:_-]*$/);
      id = execFileSync('docker', ['image', 'inspect', image, '--format', '{{.Id}}'], {
        encoding: 'utf8',
      }).trim();
      execFileSync('docker', ['image', 'save', '-o', file, id]);
    }
    const args = [
      'run',
      '--rm',
      '-v',
      'pme-trivy-cache:/root/.cache/',
      '--mount',
      'type=bind,source=' + tmp + ',target=/input,readonly',
      trivy,
      source ? 'fs' : 'image',
      '--no-progress',
      '--scanners',
      'vuln,secret',
      '--format',
      'json',
    ];
    // Le verrou npm est local. Les dépendances Maven résolues sont contrôlées dans les JAR livrés.
    if (source) args.push('--offline-scan', '/input/source');
    else args.push('--input', '/input/input.tar');
    // La sortie détaillée reste en mémoire. Aucun extrait de secret dans les rapports ou les logs.
    const raw = execFileSync('docker', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
      maxBuffer: 128 * 1024 * 1024,
    });
    const result = { revision, id, trivy, ...summarize(JSON.parse(raw), target) };
    fs.writeFileSync(path.join(root, target + '.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(target, result.counts, 'alertes de secrets', result.secrets);
    if (!result.accepted) process.exitCode = 1;
  } finally {
    // Nettoyer uniquement le répertoire temporaire créé dans cette exécution.
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
module.exports = { summarize, trivy };
if (require.main === module) {
  try {
    scan(...process.argv.slice(2));
  } catch (error) {
    console.error('Analyse non validée', error.code ?? error.status ?? error.name);
    process.exitCode = 2;
  }
}
