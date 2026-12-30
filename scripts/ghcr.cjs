'use strict';
// Cette commande s’exécute uniquement sur le runner hébergé du dépôt.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const { setTimeout: wait } = require('node:timers/promises');
const assert = require('node:assert/strict');

function allowPackage(status, data, name, creating) {
  if (status === 404 && creating) return;
  assert.equal(status, 200, 'Lecture de la visibilité impossible');
  assert.equal(data.name, name, 'Nom inattendu');
  assert.equal(data.visibility, 'private', 'Paquet non privé');
}

function checkReport(report, sha, target, id) {
  assert.ok(
    report.accepted && report.secrets === 0 && report.counts.CRITICAL === 0,
    'Rapport non conforme',
  );
  assert.ok(
    report.revision === sha && report.target === target && report.id === id,
    'Version différente du contrôle',
  );
}

async function run() {
  const {
    GITHUB_REPOSITORY: repo,
    GITHUB_SHA: sha,
    GH_TOKEN: access,
    RUNNER_ENVIRONMENT: runner,
  } = process.env;
  assert.equal(runner, 'github-hosted');
  assert.equal(repo, 'mtbbuserr12/petite_maison_project');
  assert.match(sha, /^[0-9a-f]{40}$/);
  assert.ok(access);
  const owner = repo.split('/')[0];
  const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();
  const request = async (name, suffix = '') => {
    const url = 'https://api.github.com/users/' + owner + '/packages/container/' + name + suffix;
    const res = await fetch(url, {
      headers: { Authorization: 'Bearer ' + access },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    return { status: res.status, data: await res.json() };
  };
  const targets = ['community', 'moderation', 'web'];
  const entries = [];
  // Bloquer toute la livraison avant le premier envoi si l’un des contrôles échoue.
  for (const target of targets) {
    const name = 'pme-cesi-' + target;
    const image = 'ghcr.io/' + owner + '/' + name + ':' + sha;
    const id = docker('image', 'inspect', image, '--format', '{{.Id}}');
    const report = JSON.parse(
      fs.readFileSync('.local/checks/' + sha + '/' + target + '.json', 'utf8'),
    );
    checkReport(report, sha, target, id);
    const { status, data } = await request(name);
    allowPackage(status, data, name, true);
    if (status === 200) {
      const versions = await request(name, '/versions?per_page=100');
      assert.equal(versions.status, 200);
      assert.ok(
        !versions.data.some((v) => v.metadata.container.tags.includes(sha)),
        'Révision déjà publiée',
      );
    }
    entries.push({ name, image, id });
  }
  for (const entry of entries) {
    const { name, image, id } = entry;
    assert.equal(docker('image', 'inspect', image, '--format', '{{.Id}}'), id);
    console.log('Envoi du manifeste Linux AMD64', name);
    const output = docker('push', '--platform', 'linux/amd64', image);
    const digest = output.match(/digest: (sha256:[a-f0-9]{64})/)?.[1];
    assert.ok(digest, 'Empreinte manquante');
    let verified = false;
    for (let i = 0; i < 12; i++) {
      await wait(3000);
      const { status, data } = await request(name);
      if (status === 404) continue;
      allowPackage(status, data, name, false);
      const result = await request(name, '/versions?per_page=100');
      if (
        result.status === 200 &&
        result.data.some((v) => v.name === digest && v.metadata.container.tags.includes(sha))
      ) {
        verified = true;
        break;
      }
    }
    assert.ok(verified, 'Publication privée à vérifier');
    entry.digest = digest;
    entry.visibility = 'private';
    console.log(name, entry.visibility, digest);
    fs.writeFileSync(
      'delivery.json',
      JSON.stringify({ sha, images: entries.filter((e) => e.digest) }, null, 2) + '\n',
    );
  }
}
module.exports = { allowPackage, checkReport };
if (require.main === module)
  run().catch((error) => {
    console.error(
      error.code === 'ERR_ASSERTION' ? error.message.split('\n')[0] : 'Erreur de livraison',
      error.status ?? '',
    );
    process.exitCode = 1;
  });
