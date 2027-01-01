import test from 'node:test';
import assert from 'node:assert/strict';
import { N } from '../src/ui/icons/paint.js';
import { COINS } from '../src/ui/icons/coins.js';
import { BOOKS } from '../src/ui/icons/books.js';
import { stone } from '../src/ui/icons/stones.js';
import { getPainter } from '../src/ui/icons/index.js';
import { ITEM_BASES } from '../src/config/items/bases.js';
import { CURRENCY_TYPES } from '../src/config/currency.js';
import { SUPPORT_GEMS } from '../src/config/supports.js';
import { STONE_TYPES, PHASE_STONE_MAX_TIER } from '../src/config/phaseStones.js';

const paint = (icon) => { const out = new Uint8ClampedArray(N * N * 4); icon.render(out, N, 0, 0); return out.join(); };

test('toda moeda, todo suporte e toda pedra tem o seu desenho, e nenhum se repete', () => {
  assert.deepEqual(Object.keys(COINS).sort(), CURRENCY_TYPES.map(({ id }) => id).sort());
  assert.deepEqual(Object.keys(BOOKS).sort(), SUPPORT_GEMS.map(({ id }) => id).sort());
  const all = [...Object.values(COINS), ...Object.values(BOOKS)].map((make) => paint(make()));
  for (const { id } of STONE_TYPES) for (let tier = 1; tier <= PHASE_STONE_MAX_TIER; tier++) all.push(paint(stone(id, tier)));
  assert.equal(new Set(all).size, all.length);
});

test('os 216 itens têm desenho próprio, e nenhum se repete', () => {
  assert.equal(ITEM_BASES.length, 216);
  const seen = new Map();
  for (const base of ITEM_BASES) {
    const make = getPainter(base);
    assert.ok(make, base.name);
    const key = paint(make());
    assert.equal(seen.get(key), undefined, `${base.name} = ${seen.get(key)}`);
    seen.set(key, base.name);
  }
});
