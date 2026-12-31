'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const { verify, verifyNode } = require('./local-images.cjs');
const { trivy } = require('./check-delivery.cjs');
const revision = 'a'.repeat(40);
const id = 'sha256:' + 'b'.repeat(64);
const report = { revision, target: 'web', id, trivy, accepted: true, secrets: 0, counts: { CRITICAL: 0 } };

test('seule une analyse conforme de la même image passe', () => {
  verify(report, revision, 'web', id);
  for (const change of [{ revision: 'autre' }, { id: 'autre' }, { trivy: null }, { target: 'community' },
    { accepted: false }, { secrets: 1 }, { counts: { CRITICAL: 1 } }]) {
    assert.throws(() => verify({ ...report, ...change }, revision, 'web', id));
  }
});
test('refuse les noms et empreintes incomplets', () => {
  assert.throws(() => verify(report, 'abc', 'web', id));
  assert.throws(() => verify(report, revision, 'web', 'sha256:abc'));
  assert.throws(() => verify({ ...report, target: 'autre' }, revision, 'autre', id));
});
test('vérifie la configuration du nœud et son étiquette', () => {
  const tag = 'pme/web:' + revision;
  const entry = { repoTags: ['docker.io/' + tag], id };
  verifyNode([entry], tag, id);
  for (const inventory of [[], [entry, entry], [{ ...entry, id: 'autre' }], [{ id }]]) {
    assert.throws(() => verifyNode(inventory, tag, id));
  }
});
test('la chaîne locale ne peut pas publier dans un registre', () => {
  for (const path of ['.github/workflows/images.yml', 'scripts/local-images.cjs']) {
    assert.doesNotMatch(fs.readFileSync(path, 'utf8'), /packages:\s*write|docker\s+(login|push)|ghcr\.io|['"]push['"]/);
  }
});
