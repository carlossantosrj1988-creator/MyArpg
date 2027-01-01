import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSearch } from '../src/ui/tree/search.js';
import { buildConstellations } from '../src/config/constellations.js';
import { TREE_LAYOUT } from '../src/config/passiveTreeLayout.js';
import { MEDIUMS } from '../src/config/mediumPassives.js';
import { SMALLS } from '../src/config/smallPassives.js';
import { Ascendancy } from '../src/systems/Ascendancy.js';

const figures = buildConstellations();
const homes = new Map(figures.flatMap((figure) => figure.ids.map((id) => [id, figure])));
const ascendancy = new Ascendancy();
const search = buildSearch([...TREE_LAYOUT.nos, ...ascendancy.data.nodes.map((node) => ({ ...node, tipo: 'ascendencia' }))], homes, ascendancy);
const names = (query) => [...new Set([...search(query)].map((id) => homes.get(id)?.name ?? id))].sort();
const kind = (query) => [...search(query)].map((id) => SMALLS.get(id)?.kind ?? MEDIUMS.get(id)?.name ?? id);

test('pela figura: acende a constelação inteira, com ou sem acento', () => {
  const owl = figures.find(({ name }) => name === 'CORUJA').ids;
  assert.deepEqual([...search('coruja')].sort(), [...owl].sort());
  assert.deepEqual(names('fenix'), ['FÊNIX']);
  assert.deepEqual(names('CORUJJA'), ['CORUJA']); // letra trocada
});

test('velocidade de ataque: as pequenas e as médias, e não a de conjuração', () => {
  const found = kind('velocidade de ataque');
  for (const one of ['attackSpeed', 'MÃO VELOZ', 'OITO PATAS', 'GOLPES EM SÉRIE']) assert.ok(found.includes(one), one);
  for (const one of ['castSpeed', 'attack', 'TEMPO CURTO', 'TIRO VELOZ']) assert.ok(!found.includes(one), one);
  assert.deepEqual(search('velocidade ataque'), search('velocidade de ataque'));
});

test('palavras próximas', () => {
  assert.deepEqual(new Set(kind('block').filter((one) => one === 'block' || one === 'GUARDA ALTA' || one === 'CAVALARIA')), new Set(['block', 'GUARDA ALTA', 'CAVALARIA']));
  assert.ok(!kind('vida').includes('shield') && kind('escudo de vida').includes('shield') && kind('escudo').includes('shield'));
  assert.ok(!kind('fogo').includes('gun') && kind('arma de fogo').includes('gun') && kind('pistola').includes('gun'));
  assert.ok(kind('crit').includes('HEADSHOT') && kind('minion').includes('minionLife') && kind('frio').includes('cold'));
  assert.ok(search('irmaos').has('comb-4') && search('keystone').has('ks-aco'));
  assert.ok([...search('força')].length > 50);
});

test('nada digitado ou nada parecido: nada aceso', () => {
  for (const query of ['', ' ', 'a', 'de', 'xyzwk']) assert.equal(search(query).size, 0, query);
});
