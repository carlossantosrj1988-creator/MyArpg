import test from 'node:test';
import assert from 'node:assert/strict';
import { buildConstellations } from '../src/config/constellations.js';
import { TREE_LAYOUT } from '../src/config/passiveTreeLayout.js';

test('toda passiva pequena e média mora numa constelação só, e nenhum nome se repete', () => {
  const figures = buildConstellations();
  const ids = figures.flatMap((figure) => figure.ids);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, TREE_LAYOUT.nos.filter(({ tipo }) => tipo === 'pequena' || tipo === 'maior').length);
  assert.equal(new Set(figures.map(({ name }) => name)).size, figures.length);
  for (const { parts, name } of figures) for (const { points } of parts) assert.ok(points.length > 1 && points.flat().every(Number.isFinite), name);
});

test('nenhuma estrela em cima de outra, e o Arco no quinto nó do DES com três médias', () => {
  const nodes = TREE_LAYOUT.nos.filter(({ id }) => id !== 'centro');
  nodes.forEach((a, index) => nodes.slice(index + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 38, `${a.id} ${b.id}`)));
  const bow = buildConstellations().find(({ name }) => name === 'ARCO');
  assert.equal(bow.ids.filter((id) => TREE_LAYOUT.nos.find((node) => node.id === id).tipo === 'maior').length, 3);
  assert.deepEqual(TREE_LAYOUT.ligacoes.filter((pair) => pair.some((id) => bow.ids.includes(id)) && !pair.every((id) => bow.ids.includes(id))), [['c2-5', 'g284']]);
});
