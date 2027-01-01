import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { InventorySystem } = await import('../src/systems/InventorySystem.js');
const { EquipmentSystem } = await import('../src/systems/EquipmentSystem.js');
const { AttackSystem, rollHit } = await import('../src/systems/AttackSystem.js');
const { receiveHit } = await import('../src/systems/DefenseSystem.js');
const { RegenerationSystem } = await import('../src/systems/RegenerationSystem.js');
const { generateItem, getItemBase } = await import('../src/items/generateItem.js');
const { getItemModifiers } = await import('../src/items/itemModifiers.js');
const { ITEM_BASES } = await import('../src/config/items/bases.js');
const { ITEM_AFFIXES } = await import('../src/config/items/affixes.js');

function setup({ level = 100, attribute = 100 } = {}) {
  const stats = new PlayerStats();
  Object.assign(stats.base, { strength: attribute, dexterity: attribute, intelligence: attribute });
  stats.setLevel(level);
  const inventory = new InventorySystem({});
  const equipment = new EquipmentSystem({ inventory, stats });
  const attacks = new AttackSystem({ stats, equipment });
  const wear = (name, affixes = [], slot) => {
    const item = generateItem({ monsterLevel: 100, force: { baseId: ITEM_BASES.find((base) => base.name === name).id, rarity: 'normal' } });
    item.affixes = affixes.map(([stat, ...values]) => ({ stat, values, kind: 'prefix', tier: 1 }));
    inventory.add(item);
    const result = equipment.equip(item, slot);
    assert.ok(result.ok, `${name}: ${result.reason}`);
    return item;
  };
  return { stats, equipment, attacks, wear };
}
const near = (value, expected, tolerance = 0.05) => assert.ok(Math.abs(value - expected) <= tolerance, `${value} != ${expected}`);

test('vestir soma e tirar devolve tudo ao que era', () => {
  const { stats, equipment, wear } = setup();
  const before = structuredClone(stats.values);
  wear('Anel de Ferro', [['life', 40], ['elementalResistance', 10], ['meleeEvasion', 8], ['allAttributes', 5]]);
  assert.equal(stats.values.life, before.life + 41); // 40 + 1 da Força (+5)
  assert.deepEqual([stats.values.resistFire, stats.values.resistCold, stats.values.resistLightning], [10, 10, 10]);
  assert.equal(stats.values.evasionMelee, 8);
  equipment.unequip('ring1');
  assert.deepEqual(stats.values, before);
});

test('todo mod não local de todo item chega ao personagem', () => {
  const known = new Set();
  for (const affix of ITEM_AFFIXES) {
    const base = ITEM_BASES.find((entry) => entry.item === affix.item && (!affix.families || affix.families.includes(entry.family)));
    const item = generateItem({ monsterLevel: 100, force: { baseId: base.id, rarity: 'normal', itemLevel: 100 } });
    const before = getItemModifiers(item).length;
    item.affixes = [{ stat: affix.stat, values: affix.hit ? [1, 2] : [10] }];
    const after = getItemModifiers(item);
    if (!affix.stat.startsWith('local') && affix.stat !== 'additionalProjectiles') assert.ok(after.length > before, affix.id);
    after.forEach((modifier) => { assert.ok(Number.isFinite(modifier.value), affix.id); known.add(modifier.stat); });
  }
  assert.ok(known.size > 60);
});

test('item sem requisito para de valer, e volta quando o requisito volta', () => {
  const { stats, equipment, wear } = setup({ attribute: 70 });
  wear('Anel de Ferro', [['strength', 10]]);
  const chest = wear('Peitoral de Plasma', [['life', 50]]); // pede 75 de Força
  assert.equal(equipment.isActive(chest), true);
  const strong = stats.values.life;
  equipment.unequip('ring1');
  assert.equal(equipment.isActive(chest), false);
  assert.ok(stats.values.life < strong - 40);
  assert.equal(equipment.slots.chest, chest);
});

test('Sabre perfeito causa o dano combinado', () => {
  const { attacks, wear } = setup({ attribute: 75 });
  wear('Sabre de Plasma', [['localPhysicalDamage', 10, 19], ['localPhysicalDamagePercent', 70], ['localAttackSpeed', 27]]);
  const [attack] = attacks.getAttacks();
  assert.deepEqual(attack.damage.physical, [66, 114]);
  near(attack.rate, 1.78);
  near(attacks.getDps(), 160 * 1.02, 2); // 2% de crítico x2
});

test('increased somam entre si e o elemental não aumenta o físico', () => {
  const { attacks, wear } = setup();
  wear('Lâmina Fantasma', [['localFireDamage', 10, 20], ['attackElementalDamage', 30]]);
  wear('Anel de Ferro', [['fireDamagePercent', 20], ['meleeDamage', 50]]); // implícito: 1 a 2 de físico
  const [attack] = attacks.getAttacks();
  near(attack.damage.fire[1], 40); // 20 × (1 + 0,3 + 0,2 + 0,5)
  near(attack.damage.physical[1], 46 * 1.5);
});

test('duas facas alternam, cada uma com o próprio crítico', () => {
  const { attacks, wear } = setup();
  wear('Lâmina Fantasma', [['localCriticalBonus', 3]], 'hand1');
  wear('Bisturi a Laser', [], 'hand2');
  assert.deepEqual(attacks.getAttacks().map((attack) => attack.criticalMultiplier), [5, 2]);
  const first = attacks.current().item;
  attacks.advance();
  assert.notEqual(attacks.current().item, first);
  attacks.advance();
  assert.equal(attacks.current().item, first);
});

test('magia usa o próprio dano e o crítico do cajado', () => {
  const { attacks, wear } = setup();
  wear('Cajado de Druida', [['spellDamage', 100], ['spellCriticalBonus', 5], ['fireSpellLevel', 5]]);
  const [attack] = attacks.getAttacks();
  assert.equal(attack.criticalMultiplier, 9);
  near(attack.damage.fire[0], 30 * 2 * 1.5);
  assert.equal(attack.damage.physical, undefined);
});

test('o projétil a mais vale só nos tiros da arma que o tem', () => {
  const { attacks, wear } = setup();
  wear('Pistola Dupla', [['additionalProjectiles', 1]], 'hand1');
  wear('Pistola Dupla', [], 'hand2');
  assert.deepEqual(attacks.getAttacks().map(({ projectiles }) => projectiles), [3, 2]); // a Pistola Dupla já tem +1
});

test('crítico e dano dobrado multiplicam por último', () => {
  const attack = { damage: { physical: [10, 10] }, criticalChance: 100, criticalMultiplier: 5, doubleChance: 100 };
  assert.deepEqual(rollHit(attack, () => 0), { amount: 100, critical: true });
});

test('ordem das defesas: evasão, bloqueio, defesa, resistência, escudo e vida', () => {
  const { stats } = setup({ level: 1, attribute: 0 });
  stats.setModifiers('t', [{ stat: 'defense', kind: 'flat', value: 10 }, { stat: 'resistPhysical', kind: 'flat', value: 50 },
    { stat: 'energyShield', kind: 'flat', value: 15 }, { stat: 'evasionMelee', kind: 'flat', value: 30 }, { stat: 'block', kind: 'flat', value: 90 }]);
  stats.energyShield.set(15);
  const rolls = (...values) => () => values.shift();
  assert.equal(receiveHit(stats, { amount: 50 }, rolls(0.29)).result, 'evaded');
  assert.equal(receiveHit(stats, { amount: 50 }, rolls(0.31, 0.49)).result, 'blocked');
  const hit = receiveHit(stats, { amount: 50 }, rolls(0.31, 0.51)); // teto de bloqueio: 50%
  assert.deepEqual([hit.result, hit.damage, hit.absorbed], ['hit', 20, 15]); // 50 × 0,8 × 0,5
  assert.deepEqual([stats.energyShield.hp, stats.life.hp], [0, 45]);
});

test('velocidade de regeneração é separada para Vida e Mana', () => {
  const { stats } = setup({ level: 1, attribute: 0 });
  stats.setModifiers('t', [{ stat: 'lifeRegeneration', kind: 'flat', value: 4 }, { stat: 'lifeRegenerationSpeed', kind: 'increased', value: 100 }]);
  stats.life.set(10); stats.mana.set(10);
  new RegenerationSystem(stats).update(1000);
  assert.equal(stats.life.hp, 18);
  assert.equal(stats.mana.hp, 10.1);
});
