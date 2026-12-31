import test from 'node:test';
import assert from 'node:assert/strict';
import { getLifeLayer } from '../src/ui/lifeLayers.js';

test('Uber: 100 de vida em camadas de 50, a última amarela e depois o vermelho', () => {
  assert.deepEqual(getLifeLayer(100, 100, 2), { left: 2, ratio: 1, color: 'orange', under: 'yellow' });
  assert.deepEqual(getLifeLayer(75, 100, 2), { left: 2, ratio: 0.5, color: 'orange', under: 'yellow' });
  assert.deepEqual(getLifeLayer(50, 100, 2), { left: 1, ratio: 1, color: 'yellow', under: 'red' });
  assert.deepEqual(getLifeLayer(0, 100, 2), { left: 0, ratio: 0, color: 'yellow', under: 'red' });
});

test('camadas vizinhas nunca têm a mesma cor, mesmo com muitas', () => {
  for (let left = 1; left <= 20; left++) {
    const { color, under } = getLifeLayer(left * 10, 200, 20);
    assert.notEqual(color, under);
    if (left > 1) assert.notEqual(color, 'yellow');
  }
});
