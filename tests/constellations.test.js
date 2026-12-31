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

test('nenhuma estrela em cima de outra, e o Arco na quina do DES com três médias', () => {
  const nodes = TREE_LAYOUT.nos.filter(({ id }) => id !== 'centro');
  nodes.forEach((a, index) => nodes.slice(index + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 38, `${a.id} ${b.id}`)));
  const bow = buildConstellations().find(({ name }) => name === 'ARCO');
  assert.equal(bow.ids.filter((id) => TREE_LAYOUT.nos.find((node) => node.id === id).tipo === 'maior').length, 3);
  assert.deepEqual(TREE_LAYOUT.ligacoes.filter((pair) => pair.some((id) => bow.ids.includes(id)) && !pair.every((id) => bow.ids.includes(id))), [['c2-9', 'g284']]);
});

test('Titã: sai da ponta do INT, com 3 médias em cada elemento e uma no peito', () => {
  const titan = buildConstellations().find(({ name }) => name === 'TITÃ');
  const nodes = new Map(TREE_LAYOUT.nos.map((node) => [node.id, node]));
  const count = (element, tipo) => titan.zones[element].ids.filter((id) => nodes.get(id).tipo === tipo).length;
  assert.deepEqual(['fogo', 'gelo', 'raio', 'elemental'].map((key) => [count(key, 'pequena'), count(key, 'maior')]), [[6, 3], [6, 3], [6, 3], [3, 1]]);
  assert.deepEqual(TREE_LAYOUT.ligacoes.filter((pair) => pair.some((id) => titan.ids.includes(id)) && !pair.every((id) => titan.ids.includes(id))), [['c0-9', 'tita-elemental-1']]);
  const ends = titan.ids.filter((id) => TREE_LAYOUT.ligacoes.filter((pair) => pair.includes(id)).length === 1);
  assert.equal(ends.length, 6);
  assert.ok(ends.every((id) => nodes.get(id).tipo === 'maior'));
  const { bounds } = TREE_LAYOUT; // o céu cobre tudo
  for (const { x, y } of TREE_LAYOUT.nos) assert.ok(x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom);
});
