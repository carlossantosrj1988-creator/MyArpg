import test from 'node:test';
import assert from 'node:assert/strict';
import { ASCENDANCIES, ASCENDANCY_POINTS, MIN_ASCENDANCY_NODES } from '../src/config/ascendancies.js';
import { Ascendancy } from '../src/systems/Ascendancy.js';

test('todo personagem tem 2 pontos e 4 ou mais para escolher, todas soltas, dentro do círculo e sem encostar', () => {
  assert.equal(ASCENDANCY_POINTS, 2);
  for (const { nodes } of Object.values(ASCENDANCIES)) {
    assert.ok(nodes.length >= MIN_ASCENDANCY_NODES && MIN_ASCENDANCY_NODES === 4);
    assert.equal(new Set(nodes.map(({ id }) => id)).size, nodes.length);
    assert.deepEqual(nodes.filter(({ requires }) => requires), []);
    for (const a of nodes) {
      assert.ok(Math.hypot(a.x, a.y) < 0.82, a.id);
      for (const b of nodes) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.4);
    }
  }
});

test('quaisquer 2, em qualquer ordem; remover devolve o ponto', () => {
  const tree = new Ascendancy();
  assert.equal(tree.take('comb-4'), true);
  assert.equal(tree.take('comb-1'), true);
  assert.equal(tree.take('comb-2'), false);
  assert.equal(tree.remove('comb-4'), true);
  assert.equal(tree.take('comb-2'), true);
  assert.equal(tree.free, 0);
});

test('pontos se ganham, até o máximo', () => {
  const tree = new Ascendancy();
  tree.points = 0;
  assert.equal(tree.take('comb-1'), false);
  assert.deepEqual([tree.grant(), tree.take('comb-1'), tree.grant(), tree.grant(), tree.points], [true, true, true, false, 2]);
});

test('save antigo, com 4 pontos ou passiva que não existe mais, não quebra', () => {
  const tree = new Ascendancy();
  tree.load(['comb-6', 'comb-3', 'comb-2', 'comb-1']);
  assert.deepEqual([...tree.active].sort(), ['comb-2', 'comb-3']);
  tree.load(undefined);
  assert.equal(tree.free, ASCENDANCY_POINTS);
});
