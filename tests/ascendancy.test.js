import test from 'node:test';
import assert from 'node:assert/strict';
import { ASCENDANCIES, ASCENDANCY_POINTS, MIN_ASCENDANCY_NODES } from '../src/config/ascendancies.js';
import { Ascendancy } from '../src/systems/Ascendancy.js';

test('todo personagem tem 6 ou mais, e dá para chegar em qualquer uma com os 4 pontos', () => {
  for (const data of Object.values(ASCENDANCIES)) {
    assert.ok(data.nodes.length >= MIN_ASCENDANCY_NODES);
    const byId = new Map(data.nodes.map((node) => [node.id, node]));
    assert.equal(byId.size, data.nodes.length);
    for (const node of data.nodes) {
      let steps = 1;
      for (let id = node.requires; id; id = byId.get(id).requires) steps++;
      assert.ok(steps <= ASCENDANCY_POINTS, node.id);
    }
  }
});

test('4 pontos, com exigência: duas ficam de fora', () => {
  const tree = new Ascendancy();
  assert.equal(tree.take('asc-2'), false);
  for (const id of ['asc-1', 'asc-2', 'asc-4', 'asc-6']) assert.equal(tree.take(id), true);
  assert.equal(tree.free, 0);
  assert.equal(tree.take('asc-5'), false);
  assert.equal(tree.remove('asc-1'), false);
  assert.equal(tree.remove('asc-2'), true);
  assert.equal(tree.take('asc-5'), true);
});

test('save fora de ordem, repetido, solto ou antigo não quebra', () => {
  const tree = new Ascendancy();
  tree.load(['asc-3', 'asc-2', 'asc-1', 'asc-6', 'nao-existe']);
  assert.deepEqual([...tree.active].sort(), ['asc-1', 'asc-2', 'asc-3']);
  tree.load(undefined);
  assert.equal(tree.free, ASCENDANCY_POINTS);
});
