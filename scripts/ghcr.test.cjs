'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { allowPackage, checkReport } = require('./ghcr.cjs');
const name = 'pme-cesi-web';
const current = {
  id: 123,
  name,
  visibility: 'private',
  repository: { full_name: 'mtbbuserr12/petite_maison_project' },
};
test('refuse la création et toute visibilité inconnue', () => {
  for (const status of [401, 403, 404, 429, 500])
    assert.throws(() => allowPackage(status, {}, name));
  assert.throws(() => allowPackage(200, {}, name));
});
test('autorise seulement un paquet déjà privé et lié au dépôt prévu', () => {
  allowPackage(200, current, name);
  for (const change of [
    { name: 'autre' },
    { visibility: 'public' },
    { visibility: 'internal' },
    { repository: null },
    { repository: { full_name: 'autre/projet' } },
    { id: null },
  ]) {
    assert.throws(() => allowPackage(200, { ...current, ...change }, name));
  }
});
test('lie chaque livraison au contrôle de la même image et du même commit', () => {
  const report = {
    revision: 'abc',
    target: 'web',
    id: 'image1',
    accepted: true,
    secrets: 0,
    counts: { CRITICAL: 0 },
  };
  checkReport(report, 'abc', 'web', 'image1');
  for (const change of [
    { revision: 'def' },
    { id: 'image2' },
    { secrets: 1 },
    { accepted: false },
    { counts: { CRITICAL: 1 } },
    { target: 'community' },
  ]) {
    assert.throws(() => checkReport({ ...report, ...change }, 'abc', 'web', 'image1'));
  }
});

test('la livraison exige un lancement manuel sur main et bloque une réponse 404', () => {
  const file = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../.github/workflows/images.yml'),
    'utf8',
  );
  assert.match(file, /on:\s+workflow_dispatch:\s+permissions:/);
  assert.match(file, /github\.ref == 'refs\/heads\/main'/);
  assert.match(file, /404\)[^\n]*exit 1/);
  assert.match(file, /needs: \[inspect, tests, quality, security\]/);
});
