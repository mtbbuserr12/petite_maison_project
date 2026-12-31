'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { trivy } = require('./check-delivery.cjs');

const targets = ['community', 'moderation', 'web'];
function read(tool, ...args) {
  return execFileSync(tool, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).trim();
}
function run(tool, ...args) {
  execFileSync(tool, args, { stdio: 'inherit' });
}
function verify(report, revision, target, id) {
  assert.match(revision, /^[a-f0-9]{40}$/);
  assert.match(id, /^sha256:[a-f0-9]{64}$/);
  assert.ok(targets.includes(target));
  assert.deepEqual(
    [report.revision, report.target, report.id, report.trivy, report.accepted,
      report.secrets, report.counts.CRITICAL],
    [revision, target, id, trivy, true, 0, 0],
    'Le contrôle doit correspondre exactement à cette image et à cette révision',
  );
}
function verifyNode(images, tag, config) {
  const match = images.filter(item => item.repoTags?.includes('docker.io/' + tag));
  assert.equal(match.length, 1, 'Étiquette absente ou ambiguë sur le nœud');
  assert.equal(match[0].id, config, 'Configuration différente sur le nœud');
}
function cleanRevision() {
  assert.equal(read('git', 'status', '--porcelain'), '', 'Enregistrer les modifications avant livraison');
  return read('git', 'rev-parse', 'HEAD');
}
function deliver() {
  const revision = cleanRevision();
  assert.equal(read('kubectl', 'config', 'current-context'), 'minikube');
  const root = '.local/checks/' + revision;
  const records = [];
  run(process.execPath, 'scripts/check-delivery.cjs', 'sources');
  for (const target of targets) {
    const tag = 'pme/' + target + ':' + revision;
    const context = target === 'web' ? 'frontend' : 'backend/' + target + '-service';
    // Actualiser les paquets Alpine même si le code métier n’a pas changé.
    run('docker', 'build', '--quiet', '--no-cache-filter=runtime', '--platform=linux/amd64', '--provenance=false',
      '--label', 'org.opencontainers.image.revision=' + revision, '-t', tag, context);
    run(process.execPath, 'scripts/check-delivery.cjs', target, tag);
    const report = JSON.parse(fs.readFileSync(root + '/' + target + '.json', 'utf8'));
    const id = read('docker', 'image', 'inspect', tag, '--format', '{{.Id}}');
    verify(report, revision, target, id);
    records.push({ target, tag, id });
  }
  // Aucun import tant que les quatre analyses n'ont pas réussi.
  assert.equal(cleanRevision(), revision);
  for (const record of records) {
    const dir = fs.mkdtempSync(root + '/export-');
    const archive = dir + '/' + record.target + '.tar';
    try {
      run('docker', 'image', 'save', '-o', archive, record.tag);
      assert.equal(read('docker', 'image', 'inspect', record.tag, '--format', '{{.Id}}'), record.id);
      // containerd identifie l'image par sa configuration, Docker peut exposer le manifeste.
      const manifest = JSON.parse(read('tar', '-xOf', archive, 'manifest.json'));
      assert.equal(manifest.length, 1);
      const digest = manifest[0].Config.replace(/^blobs\/sha256\//, '').replace(/\.json$/, '');
      assert.match(digest, /^[a-f0-9]{64}$/);
      record.config = 'sha256:' + digest;
      run('minikube', '-p', 'minikube', 'image', 'load', archive);
    } finally {
      fs.rmSync(archive, { force: true });
      fs.rmdirSync(dir);
    }
  }
  const inventory = JSON.parse(read('minikube', '-p', 'minikube', 'ssh', '--', 'sudo crictl images -o json'));
  for (const record of records) verifyNode(inventory.images, record.tag, record.config);
  assert.equal(cleanRevision(), revision);
  fs.writeFileSync(root + '/delivery.json', JSON.stringify({ revision, records }, null, 2) + '\n');
  console.table(records);
}
module.exports = { verify, verifyNode };
if (require.main === module) deliver();
