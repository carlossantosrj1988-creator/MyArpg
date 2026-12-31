import test from 'node:test';
import assert from 'node:assert/strict';
import { getPose } from '../src/ui/landscape.js';

test('pela gravidade: em pé, deitado dos dois lados e largado na mesa', () => {
  assert.equal(getPose(0.3, 9.6), 'portrait');
  assert.equal(getPose(9.5, 0.4), 'landscape');
  assert.equal(getPose(-7, 1), 'landscape');
  assert.equal(getPose(0.1, 0.2), null);
  assert.equal(getPose(5, 5.5), null); // no meio do caminho
});
