import test from 'node:test';
import assert from 'node:assert/strict';
import { buildConstellations } from '../src/config/constellations.js';
import { PASSIVE_TREE } from '../src/config/passiveTreeData.js';

test('toda passiva pequena e média mora numa constelação só, e nenhum nome se repete', () => {
  const figures = buildConstellations();
  const ids = figures.flatMap((figure) => figure.ids);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, PASSIVE_TREE.nos.filter(({ tipo }) => tipo === 'pequena' || tipo === 'maior').length);
  assert.equal(new Set(figures.map(({ name }) => name)).size, figures.length);
  for (const { parts, name } of figures) for (const { points } of parts) assert.ok(points.length > 1 && points.flat().every(Number.isFinite), name);
});
