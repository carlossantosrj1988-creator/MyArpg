import test from 'node:test';
import assert from 'node:assert/strict';
import { PassiveTree } from '../src/systems/PassiveTree.js';

const total = (tree) => tree.getModifiers().map(({ value }) => value);

test('árvore inteira está ligada ao centro', () => {
  const tree = new PassiveTree();
  assert.equal(tree.nodes.size, 491);
  for (const id of tree.nodes.keys()) if (id !== 'centro') assert.ok(tree.getPath(id).length > 0, id);
});

test('caminho mais curto compra tudo de uma vez, com a escolha feita', () => {
  const tree = new PassiveTree();
  assert.deepEqual(tree.getPath('c0-3'), ['c0-1', 'c0-2', 'c0-3']);
  assert.equal(tree.activatePath('c0-3', 0, 2), false);
  assert.equal(tree.used, 0);
  assert.equal(tree.activatePath('c0-3', 0, 3), true);
  assert.deepEqual([tree.used, total(tree)], [3, [15, 0, 0]]);
  tree.setChoice('c0-2', 3);
  assert.deepEqual(total(tree), [12, 2, 2]);
  assert.equal(tree.getPath('c0-4').length, 1);
});

test('não dá para remover um nó que soltaria os seguintes', () => {
  const tree = new PassiveTree();
  tree.activatePath('c0-3', 2, 10);
  assert.deepEqual(['centro', 'c0-1', 'c0-2', 'c0-3'].map((id) => tree.canRemove(id)), [false, false, false, true]);
  assert.equal(tree.remove('c0-1'), false);
  assert.equal(tree.remove('c0-3'), true);
  tree.reset();
  assert.deepEqual([tree.used, total(tree)], [0, [0, 0, 0]]);
});
