import test from 'node:test';
import assert from 'node:assert/strict';
import { STONE_MODS, STONE_VIRUS_WEIGHTS } from '../src/config/stoneMods.js';
import { rollStone, describeStoneMod, shortStoneMod, getStonePay, updateStoneMods } from '../src/items/stoneMods.js';
import { canCraft, craft } from '../src/items/crafting.js';
import { makeStone } from '../src/systems/PhaseStoneSystem.js';
import { textWidth } from '../src/title/pixelFont.js';

const make = (tier, rarity = 'normal', id = 'phase') => rollStone(makeStone({ id, tier }), rarity);
const count = (stone, kind) => stone.affixes.filter((mod) => mod.kind === kind).length;

test('36 mods valendo: 15 prefixos e 21 sufixos, com nomes que cabem na tela', () => {
  assert.deepEqual(['prefix', 'suffix'].map((kind) => STONE_MODS.filter((mod) => mod.kind === kind).length), [15, 21]);
  for (let i = 0; i < 800; i++) for (const mod of make(20, 'rare').affixes) {
    assert.ok(!/[{}]|undefined/.test(describeStoneMod(mod) + shortStoneMod(mod)));
    assert.ok(textWidth(shortStoneMod(mod)) <= 132, shortStoneMod(mod));
  }
});

test('cada cor respeita o limite, sem repetir mod, e o tier segue o nível da pedra', () => {
  for (let i = 0; i < 400; i++) {
    const rare = make(1, 'rare');
    assert.ok(rare.affixes.length >= 2 && count(rare, 'prefix') <= 2 && count(rare, 'suffix') <= 2);
    assert.equal(new Set(rare.affixes.map(({ id }) => id)).size, rare.affixes.length);
    assert.ok(rare.affixes.every(({ tier }) => tier === 5)); // T1 é nível 5: só o T5
    assert.ok(make(17, 'rare').affixes.every(({ tier }) => tier > 1));
  }
});

test('prefixo paga raridade e sufixo paga quantidade, 2% por tier', () => {
  const stone = makeStone({ id: 'phase', tier: 20 });
  stone.affixes = [{ id: 'life', kind: 'prefix', tier: 1, values: [30] }, { id: 'speed', kind: 'suffix', tier: 4, values: [7] }, { id: 'damage', kind: 'prefix', tier: 5, values: [5] }];
  assert.deepEqual(getStonePay(stone), { rarity: 12, quantity: 4 });
  stone.payFactor = { stat: 'rarity', by: 2 };
  assert.deepEqual(getStonePay(stone), { rarity: 24, quantity: 4 });
});

test('as moedas funcionam na Pedra de Fase, e não nas outras', () => {
  const stone = make(10);
  assert.ok(canCraft(stone, 'spark') && !canCraft(stone, 'pure-core'));
  craft(stone, 'spark');
  assert.equal(stone.rarity, 'magic');
  craft(stone, 'upgrade');
  assert.equal(stone.rarity, 'rare');
  while (canCraft(stone, 'pure-core')) craft(stone, 'pure-core');
  assert.equal(stone.affixes.length, 4);
  craft(stone, 'eraser');
  assert.equal(stone.affixes.length, 3);
  craft(stone, 'format');
  assert.deepEqual([stone.rarity, stone.affixes.length], ['normal', 0]);
  assert.equal(canCraft(make(10, 'normal', 'boss'), 'spark'), false);
});

test('Vírus: trava a pedra, chega à T21, passa do limite e mexe no que ela paga', () => {
  assert.equal(Object.values(STONE_VIRUS_WEIGHTS).reduce((a, b) => a + b), 100);
  const seen = { tiers: new Set(), most: 0, paid: new Set() };
  for (let i = 0; i < 2500; i++) {
    const stone = make(20, 'rare');
    craft(stone, 'virus');
    assert.ok(stone.corrupted && !canCraft(stone, 'virus'));
    seen.tiers.add(stone.tier);
    seen.most = Math.max(seen.most, stone.affixes.length);
    if (stone.payFactor) seen.paid.add(`${stone.payFactor.stat}${stone.payFactor.by}`);
  }
  assert.deepEqual([...seen.tiers].sort(), [19, 20, 21]);
  assert.equal(seen.most, 5);
  assert.equal(seen.paid.size, 4);
  const low = make(1);
  for (let i = 0; i < 50; i++) { const one = make(1); craft(one, 'virus'); assert.ok(one.tier >= 1); }
  assert.equal(low.tier, 1);
});

test('pedra guardada com o +1 dos normais vira a dos mágicos', () => {
  const old = { kind: 'stone', id: 'phase', tier: 20, rarity: 'rare', affixes: [{ id: 'modifierCommon', kind: 'suffix', tier: 2, values: [] }, { id: 'modifierRare', kind: 'suffix', tier: 1, values: [] }] };
  updateStoneMods(old);
  assert.deepEqual(old.affixes.map(describeStoneMod), ['Monstros mágicos têm +1 de modificador', 'Monstros raros têm +2 de modificador']);
});
