import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEM_BASES, getBaseWeight } from '../src/config/items/bases.js';
import { ITEM_AFFIXES, AFFIX_TIERS, getAvailableAffixes } from '../src/config/items/affixes.js';
import { STAT_LABELS } from '../src/config/items/statLabels.js';
import * as weights from '../src/config/items/dropWeights.js';
import { CURRENCY_TYPES } from '../src/config/currency.js';
import { STONE_TYPES } from '../src/config/phaseStones.js';

const base = (name) => ITEM_BASES.find((entry) => entry.name === name);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const share = (name, ilv, kind, stat) => {
  const pool = getAvailableAffixes(base(name), ilv, kind);
  return 100 * sum(pool.filter((entry) => entry.stat === stat).map((entry) => entry.weight)) / sum(pool.map((entry) => entry.weight));
};

test('todas as bases combinadas estão no jogo, sem id repetido', () => {
  const count = (key, value) => ITEM_BASES.filter((entry) => entry[key] === value).length;
  assert.deepEqual(['weapon', 'armour', 'shield'].map((name) => count('category', name)), [35, 120, 30]);
  assert.deepEqual(['ring', 'amulet', 'belt'].map((name) => count('item', name)), [13, 13, 5]);
  assert.equal(new Set(ITEM_BASES.map((entry) => entry.id)).size, ITEM_BASES.length);
  assert.equal(new Set(ITEM_AFFIXES.map((entry) => entry.id)).size, ITEM_AFFIXES.length);
});

test('conjuntos de armadura somam os totais combinados no nível 71', () => {
  const total = (family, stat) => [0, 1].map((i) => sum(ITEM_BASES
    .filter((entry) => entry.family === family && entry.level === 71 && entry.defences).map((entry) => entry.defences[stat][i])));
  assert.deepEqual(total('str', 'defense'), [74, 100]);
  assert.deepEqual(total('int', 'shield'), [185, 250]);
  assert.deepEqual(total('strInt', 'shield'), [93, 125]);
});

test('bases antigas saem do drop, e as de acessório ficam', () => {
  const at = (ilv, item, family) => ITEM_BASES.filter((entry) => entry.item === item && (!family || entry.family === family))
    .map((entry) => getBaseWeight(entry, ilv));
  assert.deepEqual(at(5, 'sword'), [100, 0, 0, 0, 0]);
  assert.deepEqual(at(15, 'sword'), [100, 30, 0, 0, 0]);
  assert.deepEqual(at(75, 'sword'), [0, 0, 0, 100, 30]);
  assert.deepEqual(at(100, 'sword'), [0, 0, 0, 0, 100]);
  assert.deepEqual(at(100, 'belt'), [100, 100, 30, 30, 2]);
  for (let ilv = 1; ilv <= 100; ilv++) for (const item of new Set(ITEM_BASES.map((entry) => entry.item))) {
    assert.ok(sum(at(ilv, item)) > 0, `${item} sem base no ilv ${ilv}`);
  }
});

test('valores dos afixos crescem do T5 ao T1 e nunca invertem', () => {
  for (const entry of ITEM_AFFIXES) {
    assert.ok(entry.weight > 0 && entry.tiers.length > 0, entry.id);
    let last = -Infinity;
    for (const tier of entry.tiers) {
      const ranges = entry.hit ? tier.values : [tier.values];
      for (const [min, max] of ranges) assert.ok(min <= max && min > 0, `${entry.id} T${tier.tier}`);
      if (entry.hit) assert.ok(ranges[0][1] <= ranges[1][0], `${entry.id} T${tier.tier}: mínimo passa do máximo`);
      const top = ranges.at(-1)[1];
      assert.ok(top >= last, `${entry.id} T${tier.tier}`);
      last = top;
    }
  }
});

test('todo atributo usado tem texto em português', () => {
  const used = new Set([...ITEM_AFFIXES.map((entry) => entry.stat), ...ITEM_BASES.flatMap((entry) => entry.implicits.map((implicit) => implicit.stat))]);
  assert.deepEqual([...used].filter((stat) => !STAT_LABELS[stat]), []);
});

test('regras do Carlos sobre onde cada afixo aparece', () => {
  const has = (item, stat) => ITEM_AFFIXES.some((entry) => entry.item === item && entry.stat === stat);
  const max = (item, stat) => ITEM_AFFIXES.find((entry) => entry.item === item && entry.stat === stat).tiers.at(-1).values[1];
  assert.equal(ITEM_AFFIXES.some((entry) => entry.stat === 'potionEffect'), false);
  for (const hand of ['sword', 'knife', 'pistol', 'rifle', 'wand', 'staff', 'sceptre', 'shield']) assert.equal(has(hand, 'itemRarity'), false, hand);
  for (const other of ['chest', 'head', 'gloves', 'legs', 'ring', 'amulet', 'belt']) assert.equal(has(other, 'itemRarity'), true, other);
  assert.equal(has('knife', 'meleeSkillLevel') || has('sword', 'strength') || has('wand', 'aura') || has('staff', 'spellCriticalChance'), false);
  assert.deepEqual([max('sword', 'meleeSkillLevel'), max('pistol', 'projectileSkillLevel'), max('rifle', 'projectileSkillLevel')], [4, 2, 5]);
  assert.deepEqual([max('wand', 'spellSkillLevel'), max('wand', 'fireSpellLevel'), max('staff', 'spellSkillLevel'), max('staff', 'fireSpellLevel')], [3, 4, 4, 5]);
  assert.deepEqual([max('knife', 'localCriticalBonus'), max('staff', 'spellCriticalBonus'), max('rifle', 'additionalProjectiles')], [3, 5, 2]);
  assert.deepEqual([max('legs', 'movementSpeed'), max('shield', 'movementSpeed')], [35, 10]);
  const evasion = (name) => getAvailableAffixes(base(name), 100).some((entry) => entry.stat === 'areaEvasion');
  assert.deepEqual([evasion('Peitoral de Plasma'), evasion('Jaqueta de Holograma')], [false, true]);
});

test('chances dos afixos batem com as mostradas ao Carlos', () => {
  const close = (value, expected) => assert.ok(Math.abs(value - expected) < 0.1, `${value} != ${expected}`);
  close(share('Sabre de Plasma', 71, 'prefix', 'localPhysicalDamage'), 24.4);
  close(share('Sabre de Plasma', 71, 'suffix', 'meleeSkillLevel'), 10.5);
  close(share('Anel de Ferro', 71, 'prefix', 'life'), 16.4);
  close(share('Peitoral de Plasma', 71, 'suffix', 'fireResistance'), 12.5);
  close(100 * AFFIX_TIERS.at(-1).weight / sum(AFFIX_TIERS.map((tier) => tier.weight)), 3.8);
});

test('pesos de drop fecham em 100 e a janela de nível do item é de 10', () => {
  for (const table of [weights.DROP_CATEGORY_WEIGHTS, weights.EQUIPMENT_TYPE_WEIGHTS, weights.ARMOUR_PIECE_WEIGHTS,
    ...Object.values(weights.RARITY_WEIGHTS), ...Object.values(weights.AFFIX_COUNT_WEIGHTS)]) assert.equal(sum(Object.values(table)), 100);
  assert.equal(sum(STONE_TYPES.map((stone) => stone.weight)), 100);
  assert.deepEqual([1, 11, 71].map((level) => Object.values(weights.getItemLevelRange(level))), [[1, 1], [2, 11], [62, 71]]);
  assert.equal(CURRENCY_TYPES.length, 12);
  assert.equal(CURRENCY_TYPES.find((entry) => entry.name === 'Desfazer').weight, 26);
});

test('cada base pede o atributo dela', () => {
  assert.deepEqual(base('Sabre de Plasma').requirements, { strength: 75, dexterity: 75 });
  assert.deepEqual(base('Lâmina Fantasma').requirements, { dexterity: 75 });
  assert.deepEqual(base('Cajado de Antimatéria').requirements, { intelligence: 75 });
  assert.deepEqual(base('Peitoral de Plasma').requirements, { strength: 75 });
  assert.deepEqual(base('Escudo de Androide').requirements, { strength: 50, intelligence: 50 });
  assert.deepEqual(base('Anel de Ferro').requirements, {});
  for (const entry of ITEM_BASES) {
    const asks = Object.values(entry.requirements);
    assert.equal(asks.length > 0, entry.category !== 'accessory' && entry.level > 1, entry.name);
  }
});
