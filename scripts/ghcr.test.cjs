'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { allowPackage, checkReport } = require('./ghcr.cjs');
const name = 'pme-cesi-web';
test('autorise uniquement un nouveau paquet ou un paquet privé identifié', () => {
  allowPackage(404, {}, name, true);
  allowPackage(200, { name, visibility: 'private' }, name, true);
  assert.throws(() => allowPackage(200, { name, visibility: 'public' }, name, true));
  assert.throws(() => allowPackage(403, {}, name, true));
  assert.throws(() => allowPackage(404, {}, name, false));
  assert.throws(() => allowPackage(200, { name: 'autre', visibility: 'private' }, name, false));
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
