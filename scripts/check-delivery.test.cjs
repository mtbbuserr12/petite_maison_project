'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { summarize } = require('./check-delivery.cjs');
const report = (entry) => ({ SchemaVersion: 2, Results: [entry] });
test('refuse un rapport absent ou vide', () => {
  assert.throws(() => summarize({ Results: [] }, 'sources'));
  assert.throws(() => summarize({ SchemaVersion: 2, Results: [] }, 'web'));
});
test('bloque une alerte de secret sans en copier le contenu', () => {
  const result = summarize(report({ Secrets: [{ Match: 'valeur-fictive' }] }), 'sources');
  assert.equal(result.accepted, false);
  assert.equal(result.secrets, 1);
  assert.ok(!JSON.stringify(result).includes('valeur-fictive'));
});
test('bloque toute alerte critique y compris sans correctif et recense les autres niveaux', () => {
  const result = summarize(
    report({ Vulnerabilities: [{ Severity: 'CRITICAL' }, { Severity: 'MEDIUM' }] }),
    'web',
  );
  assert.equal(result.accepted, false);
  assert.equal(result.counts.CRITICAL, 1);
  assert.equal(result.counts.MEDIUM, 1);
  assert.equal(result.priorities[0].fix, null);
  assert.equal(
    summarize(report({ Vulnerabilities: [{ Severity: 'HIGH' }] }), 'web').accepted,
    true,
  );
});

test('vérifie la référence et l’empreinte du scanner', () => {
  const { trivy } = require('./check-delivery.cjs');
  assert.match(trivy, /^aquasec\/trivy:\d+\.\d+\.\d+@sha256:[a-f0-9]{64}$/);
});
