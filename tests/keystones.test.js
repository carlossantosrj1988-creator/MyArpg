import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { KEYSTONES } = await import('../src/config/keystones.js');
const { ITEM_BASES } = await import('../src/config/items/bases.js');
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { generateItem } = await import('../src/items/generateItem.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { EquipmentSystem } = await import('../src/systems/EquipmentSystem.js');
const { InventorySystem } = await import('../src/systems/InventorySystem.js');
const { PassiveTree } = await import('../src/systems/PassiveTree.js');

const KEY = 'ks-duas-espadas';
function setup(attribute = 300) {
  const stats = new PlayerStats();
  Object.assign(stats.base, { strength: attribute, dexterity: attribute, intelligence: attribute });
  stats.setLevel(100);
  const inventory = new InventorySystem({});
  const equipment = new EquipmentSystem({ inventory, stats });
  const attacks = new AttackSystem({ stats, equipment });
  const make = (name) => {
    const item = generateItem({ monsterLevel: 100, force: { baseId: ITEM_BASES.find((base) => base.name === name).id, rarity: 'normal' } });
    item.affixes = [];
    inventory.add(item);
    return item;
  };
  const key = (on) => { stats.setModifiers('passive-tree', on ? KEYSTONES[0].modifiers : []); equipment.refresh(); };
  return { stats, inventory, equipment, attacks, make, key };
}
const shield = ITEM_BASES.find((base) => base.category === 'shield').name;

test('fica depois da ponta do FOR e só acende com o caminho', () => {
  const tree = new PassiveTree();
  assert.equal(tree.getPath(KEY).at(-2), 'c4-9');
  assert.equal(tree.activatePath(KEY, 0, 100), true);
  const has = (stat) => tree.getModifiers().some((modifier) => modifier.stat === stat);
  assert.ok(has('oneHandedSwords') && has('weaponRequirementMore') && has('lifeFromStrengthLess'));
  tree.remove(KEY);
  assert.equal(has('oneHandedSwords'), false);
});

test('sem ela a espada toma as duas mãos; com ela, uma em cada e os golpes alternam', () => {
  const { equipment, attacks, make, key } = setup();
  const [a, b] = [make('Sabre de Plasma'), make('Katana de Neon')];
  assert.deepEqual(equipment.getSlotsFor(a), ['hand1']);
  assert.ok(equipment.equip(a, 'hand1').ok);
  assert.equal(equipment.isBlocked('hand2'), true);
  assert.equal(equipment.equip(b, 'hand2').ok, false);
  key(true);
  assert.equal(equipment.isBlocked('hand2'), false);
  assert.ok(equipment.equip(b, 'hand2').ok);
  assert.deepEqual([equipment.slots.hand1, equipment.slots.hand2], [a, b]);
  assert.deepEqual(attacks.getAttacks().map(({ item }) => item), [a, b]);
  assert.equal(attacks.current().item, a);
  attacks.advance();
  assert.equal(attacks.current().item, b);
});

test('o preço: arma pede o triplo, armadura não, e a Força dá metade da Vida', () => {
  const { stats, equipment, make, key } = setup(224);
  const saber = make('Sabre de Plasma');
  const life = stats.values.life;
  key(true);
  assert.deepEqual(equipment.getRequirements(saber), { strength: 225, dexterity: 225 });
  assert.equal(equipment.equip(saber).ok, false);
  assert.equal(stats.values.life, life - 22); // 224 de Força: 44 de Vida viram 22
  const armour = make(ITEM_BASES.find((base) => base.item === 'chest' && Object.keys(base.requirements).length).name);
  const before = equipment.getRequirements(armour);
  key(false);
  assert.deepEqual(equipment.getRequirements(armour), before);
});

test('perdeu a Keystone: a segunda espada para de valer, sem sumir, e volta com ela', () => {
  const { equipment, attacks, make, key } = setup();
  key(true);
  const [a, b] = [make('Sabre de Plasma'), make('Sabre de Plasma')];
  equipment.equip(a, 'hand1'); equipment.equip(b, 'hand2');
  key(false);
  assert.equal(equipment.slots.hand2, b);
  assert.equal(equipment.isActive(b), false);
  assert.deepEqual(equipment.getMissing(b), ['a Keystone Duas Espadas']);
  assert.equal(attacks.getAttacks().length, 1);
  key(true);
  assert.equal(attacks.getAttacks().length, 2);
});

test('escudo com espada ainda não: é outra Keystone', () => {
  const { equipment, make, key } = setup();
  key(true);
  const [sword, other] = [make('Sabre de Plasma'), make(shield)];
  equipment.equip(sword, 'hand1');
  assert.ok(equipment.equip(other, 'hand2').ok);
  assert.equal(equipment.slots.hand1, null); // a espada saiu
});
