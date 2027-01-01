import test from 'node:test';
import assert from 'node:assert/strict';
import { FILTER_ROWS } from '../src/config/itemFilter.js';
import { ITEM_BASES } from '../src/config/items/bases.js';
import { cleanFilter, filterKey, isHidden } from '../src/items/itemFilter.js';
import { getBaseTier } from '../src/items/generateItem.js';

const drop = (base, rarity = 'normal') => ({ kind: 'equipment', item: { baseId: base.id, rarity } });
const find = (item, tier) => ITEM_BASES.find((base) => base.item === item && getBaseTier(base) === tier);

test('basta um botão apagado para esconder: tier, raridade ou tipo', () => {
  const [good, bad] = [find('staff', 1), find('sword', 5)];
  assert.equal(isHidden(drop(bad), []), false);
  assert.equal(isHidden(drop(bad), ['tier:5']), true);
  assert.equal(isHidden(drop(good, 'rare'), ['tier:5']), false);
  assert.equal(isHidden(drop(good, 'rare'), ['tier:5', 'type:staff']), true);
  assert.equal(isHidden(drop(good, 'rare'), ['rarity:normal']), false);
  assert.equal(isHidden(drop(good, 'unique'), ['rarity:unique']), true);
});

test('moeda, suporte e pedra aparecem sempre', () => {
  const all = FILTER_ROWS.flatMap((row) => row.options.map((option) => filterKey(row, option)));
  for (const kind of ['currency', 'support', 'stone']) assert.equal(isHidden({ kind, id: 'x', tier: 5, rarity: 'normal' }, all), false);
  for (const base of ITEM_BASES) assert.equal(isHidden(drop(base), all), true);
});

test('todo item do jogo tem botão de tier e de tipo, e o salvo estranho é ignorado', () => {
  for (const base of ITEM_BASES) assert.deepEqual(cleanFilter([`type:${base.item}`, `tier:${getBaseTier(base)}`]).length, 2, base.id);
  assert.deepEqual(cleanFilter(['tier:5', 'tier:5', 'tier:99', 'x']), ['tier:5']);
  assert.deepEqual(cleanFilter(undefined), []);
});
