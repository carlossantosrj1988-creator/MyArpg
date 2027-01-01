import test from 'node:test';
import assert from 'node:assert/strict';
import { N } from '../src/ui/icons/paint.js';
import { COINS } from '../src/ui/icons/coins.js';
import { BOOKS } from '../src/ui/icons/books.js';
import { stone } from '../src/ui/icons/stones.js';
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
