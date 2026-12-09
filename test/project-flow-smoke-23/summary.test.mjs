import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './summary.mjs';

test('reports passed checks out of the total', () => {
  assert.equal(summarize(['pass', 'fail', 'pass']), '通過 2/3');
});

test('does not treat an empty check list as passed', () => {
  assert.equal(summarize([]), '尚未驗收');
});
