import test from 'node:test';
import assert from 'node:assert/strict';
import { generateItem, getItemBase } from '../src/items/generateItem.js';
import { getLocalStats, describeMod, getItemName } from '../src/items/itemStats.js';
import { ITEM_BASES } from '../src/config/items/bases.js';
import { ITEM_AFFIXES } from '../src/config/items/affixes.js';
import { AFFIX_NAMES, getAffixName } from '../src/config/items/affixNames.js';

// Sorteio repetível: o teste dá sempre o mesmo resultado.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const byId = new Map(ITEM_AFFIXES.map((affix) => [affix.id, affix]));
const near = (value, expected, tolerance, label) =>
  assert.ok(Math.abs(value - expected) <= tolerance, `${label}: ${value.toFixed(2)} (esperado ${expected})`);

test('100 mil itens respeitam nível, limites, grupos e faixas', () => {
  const random = seeded(7);
  for (let i = 0; i < 100000; i++) {
    const monsterLevel = 1 + (i % 100);
    const item = generateItem({ monsterLevel, monsterCategory: ['common', 'magic', 'rare'][i % 3], rarityPercent: i % 250, random });
    const base = getItemBase(item);
    assert.ok(item.itemLevel <= monsterLevel && item.itemLevel >= Math.max(1, monsterLevel - 9));
    assert.ok(item.itemLevel >= base.ilv[0] && item.itemLevel <= base.ilv[1], base.id);
    const kinds = item.affixes.map((affix) => affix.kind);
    const limit = { normal: 0, magic: 1, rare: 2 }[item.rarity];
    for (const kind of ['prefix', 'suffix']) assert.ok(kinds.filter((name) => name === kind).length <= limit);
    const minimum = { normal: 0, magic: 1, rare: 2 }[item.rarity];
    assert.ok(item.affixes.length >= minimum, `${base.id} ilv ${item.itemLevel} ${item.rarity}`);
    assert.equal(new Set(item.affixes.map((affix) => affix.group)).size, item.affixes.length);
    for (const rolled of item.affixes) {
      const affix = byId.get(rolled.id);
      const tier = affix.tiers.find((entry) => entry.tier === rolled.tier);
      assert.ok(tier.ilv <= item.itemLevel && affix.item === base.item);
      if (affix.families) assert.ok(affix.families.includes(base.family));
      (affix.hit ? tier.values : [tier.values]).forEach(([min, max], n) => assert.ok(rolled.values[n] >= min && rolled.values[n] <= max));
    }
    assert.ok(item.requiredLevel >= base.level && item.requiredLevel <= Math.max(base.level, item.itemLevel));
    assert.equal(item.identified, item.rarity === 'normal');
  }
});

test('100 mil drops batem com as chances combinadas', () => {
  const random = seeded(31);
  const total = 100000;
  const count = {};
  const add = (key) => { count[key] = (count[key] ?? 0) + 1; };
  for (let i = 0; i < total; i++) {
    const item = generateItem({ monsterLevel: 100, random });
    const base = getItemBase(item);
    add(base.category === 'accessory' ? base.item : base.category);
    add(item.rarity);
    if (base.item === 'chest') add(`chest-${base.family}`);
    if (item.rarity === 'rare') add(`affixes-${item.affixes.length}`);
  }
  const percent = (key) => 100 * count[key] / total;
  for (const [key, expected] of Object.entries({ armour: 40, weapon: 25, ring: 12, shield: 8, belt: 8, amulet: 7, normal: 75, magic: 22, rare: 3 })) {
    near(percent(key), expected, 0.6, key);
  }
  near(percent('chest-str'), 1.67, 0.2, 'peitoral de FOR');
  near(100 * count['affixes-4'] / count.rare, 30, 3, 'raro com 4 afixos');
});

test('tiers, afixos e a base de Ouro saem na raridade certa', () => {
  const random = seeded(99);
  const total = 100000;
  let lifeT1 = 0; let life = 0; let gold = 0;
  for (let i = 0; i < total; i++) {
    const chest = generateItem({ monsterLevel: 100, force: { item: 'chest', family: 'str', rarity: 'rare' }, random });
    const rolled = chest.affixes.find((affix) => affix.stat === 'life');
    if (rolled) { life++; if (rolled.tier === 1) lifeT1++; }
    if (getItemBase(generateItem({ monsterLevel: 100, force: { item: 'belt' }, random })).name === 'Cinto de Ouro') gold++;
  }
  near(100 * lifeT1 / life, 3.8, 0.4, 'T1 entre os que têm Vida');
  near(100 * gold / total, 0.76, 0.12, 'Cinto de Ouro');
});

test('raridade do jogador sobe a cor um degrau por vez', () => {
  const random = seeded(5);
  let normal = 0;
  for (let i = 0; i < 100000; i++) if (generateItem({ monsterLevel: 50, rarityPercent: 200, random }).rarity === 'normal') normal++;
  near(normal / 1000, 75 * 0.9, 0.6, 'normais com 200% de raridade');
});

test('a peça mostra o valor final dos próprios mods', () => {
  const id = (name) => ITEM_BASES.find((base) => base.name === name).id;
  const scalpel = generateItem({ monsterLevel: 60, force: { baseId: id('Bisturi a Laser'), rarity: 'normal' } });
  assert.equal(getLocalStats(scalpel).stats.attacksPerSecond, 1.65);
  assert.deepEqual([getLocalStats(scalpel).changed.attacksPerSecond, getLocalStats(scalpel).changed.damage], [true, false]);

  const sabre = generateItem({ monsterLevel: 100, force: { baseId: id('Sabre de Plasma'), rarity: 'normal' } });
  sabre.affixes = [
    { stat: 'localPhysicalDamage', values: [10, 19] }, { stat: 'localPhysicalDamagePercent', values: [70] }, { stat: 'localAttackSpeed', values: [27] }
  ];
  const { stats } = getLocalStats(sabre);
  assert.deepEqual(stats.damage.physical, [66, 114]);
  near(stats.dps, 160, 1.5, 'Sabre perfeito');
  sabre.identified = false;
  assert.deepEqual(getLocalStats(sabre).stats.damage.physical, [29, 48]);

  const plasma = generateItem({ monsterLevel: 100, force: { baseId: id('Escudo de Plasma'), rarity: 'normal' } });
  plasma.implicits.push({ stat: 'localBlockPercent', values: [40] });
  assert.equal(getLocalStats(plasma).stats.block, 35);
  assert.equal(describeMod({ stat: 'attackFireDamage', values: [2, 5] }), 'Adiciona 2 a 5 de dano de fogo em ataques');
  assert.equal(describeMod({ stat: 'lifeRegeneration', values: [2.4] }), '+2,4 de Vida regenerada por pulso');
});

test('todo tier de todo afixo tem nome, e nenhum nome serve a dois bônus', () => {
  for (const affix of ITEM_AFFIXES) for (const { tier } of affix.tiers) assert.ok(getAffixName(affix.stat, tier), `${affix.id} T${tier}`);
  const owner = new Map();
  for (const names of new Set(Object.values(AFFIX_NAMES))) for (const name of names) {
    assert.match(name, /^(do|da|dos|das) /);
    assert.equal(owner.has(name), false, name);
    owner.set(name, true);
  }
});

test('o nome do item junta o melhor prefixo e o melhor sufixo', () => {
  const knife = generateItem({ monsterLevel: 35, force: { baseId: ITEM_BASES.find((base) => base.name === 'Faca Tática').id, rarity: 'normal' } });
  assert.equal(getItemName(knife), 'Faca Tática');
  knife.affixes = [
    { kind: 'prefix', stat: 'localFireDamage', tier: 5 }, { kind: 'prefix', stat: 'localPhysicalDamage', tier: 2 }, { kind: 'suffix', stat: 'localAttackSpeed', tier: 3 }
  ];
  assert.equal(getItemName(knife), 'Faca Tática do Punho de Ferro e do Açúcar');
  knife.identified = false;
  assert.equal(getItemName(knife), 'Faca Tática');
});
