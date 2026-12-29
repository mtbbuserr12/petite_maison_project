'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, readTask } = require('./quality.cjs');
const overall = { sqale_rating: 1, line_coverage: 95 };
const sample = {
  ...overall,
  new_lines: 12,
  new_lines_to_cover: 10,
  new_line_coverage: 80,
  new_maintainability_rating: 1,
};

test('accepte exactement le seuil et la note A', () => {
  assert.deepEqual(evaluate(sample, true), {
    lines: 10,
    coverage: 80,
    grade: 'A',
    acceptable: true,
  });
});
test('refuse séparément une couverture insuffisante et une note B', () => {
  assert.equal(evaluate({ ...sample, new_line_coverage: 79.9 }, true).acceptable, false);
  assert.equal(evaluate({ ...sample, new_maintainability_rating: 2 }, true).acceptable, false);
});
test('ne transforme pas une absence de changement en note A', () => {
  assert.deepEqual(evaluate(overall, false), {
    lines: 0,
    coverage: null,
    grade: null,
    acceptable: true,
  });
  assert.equal(evaluate({ ...sample, new_lines_to_cover: 0 }, true).coverage, null);
});
test('refuse une analyse incomplète', () => {
  assert.throws(() => evaluate(overall, true));
  assert.throws(() => evaluate({ ...sample, new_line_coverage: undefined }, true));
  assert.throws(() => evaluate({}, false));
});

test('rétablit la lecture après une connexion interrompue sans réessayer un refus', async () => {
  let calls = 0;
  const result = await readTask(async () => {
    if (++calls === 1) throw Error('lecture', { cause: { code: 'UND_ERR_SOCKET' } });
    return 'SUCCESS';
  });
  assert.equal(result, 'SUCCESS');
  assert.equal(calls, 2);
  await assert.rejects(
    readTask(async () => {
      calls++;
      throw Error('HTTP 403');
    }),
    /403/,
  );
  assert.equal(calls, 3);
});
