import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
import { InventorySystem } from '../src/systems/InventorySystem.js';
import { EquipmentSystem } from '../src/systems/EquipmentSystem.js';
import { generateItem } from '../src/items/generateItem.js';
import { ITEM_BASES } from '../src/config/items/bases.js';

function setup(level = 100, attribute = 100) {
  const inventory = new InventorySystem({});
  const stats = new PlayerStats();
  stats.setLevel(level);
  Object.assign(stats.base, { strength: attribute, dexterity: attribute, intelligence: attribute });
  stats.recalculate();
  const equipment = new EquipmentSystem({ inventory, stats });
  const give = (name) => {
    const item = generateItem({ monsterLevel: 100, force: { baseId: ITEM_BASES.find((base) => base.name === name).id, rarity: 'normal' } });
    assert.equal(inventory.add(item), true);
    return item;
  };
  return { inventory, equipment, give, stats };
}

test('mochila tem 20 espaços e recusa o 21º', () => {
  const { inventory, give } = setup();
  for (let i = 0; i < 20; i++) give(i % 2 ? 'Sabre de Plasma' : 'Anel de Ferro');
  assert.equal(inventory.free, 0);
  assert.equal(inventory.add({}), false);
});

test('arma de 2 mãos tira o que está nas duas mãos, e o escudo tira a arma de 2 mãos', () => {
  const { inventory, equipment, give } = setup();
  const [knife, shield, sword] = ['Lâmina Fantasma', 'Escudo de Plasma', 'Sabre de Plasma'].map(give);
  assert.equal(equipment.equip(knife).ok && equipment.equip(shield).ok, true);
  assert.equal(equipment.equip(sword).ok, true);
  assert.deepEqual([equipment.slots.hand1, equipment.slots.hand2, equipment.isBlocked('hand2')], [sword, null, true]);
  assert.deepEqual(new Set(inventory.items), new Set([knife, shield]));
  assert.equal(equipment.equip(shield).ok, true);
  assert.deepEqual([equipment.slots.hand1, equipment.slots.hand2], [null, shield]);
});

test('duas facas e dois anéis cabem, mas só um cetro', () => {
  const { equipment, give } = setup();
  const [a, b, ringA, ringB] = ['Lâmina Fantasma', 'Lâmina Fantasma', 'Anel de Ferro', 'Anel de Ferro'].map(give);
  assert.ok(equipment.equip(a, 'hand1').ok && equipment.equip(b, 'hand2').ok);
  assert.ok(equipment.equip(ringA, 'ring1').ok && equipment.equip(ringB, 'ring2').ok);
  const [first, second] = ['Cetro Real', 'Cetro Real'].map(give);
  assert.ok(equipment.equip(first, 'hand1').ok && equipment.equip(second, 'hand2').ok);
  assert.deepEqual([equipment.slots.hand1, equipment.slots.hand2], [null, second]);
});

test('mochila cheia não perde item na troca', () => {
  const { inventory, equipment, give } = setup();
  const [knife, shield, sword] = ['Lâmina Fantasma', 'Escudo de Plasma', 'Sabre de Plasma'].map(give);
  equipment.equip(knife); equipment.equip(shield);
  while (inventory.free) give('Anel de Ferro');
  assert.equal(equipment.equip(sword).ok, false);
  assert.deepEqual([equipment.slots.hand1, equipment.slots.hand2, inventory.items.length], [knife, shield, 20]);
  assert.equal(equipment.unequip('hand1').ok, false);
});

test('requisito e identificação barram o uso', () => {
  const { equipment, give } = setup(10, 0);
  const sword = give('Sabre de Plasma');
  assert.deepEqual(equipment.getMissing(sword), ['nível 71', '75 FOR', '75 DES']);
  assert.equal(equipment.equip(sword).ok, false);
  const ring = give('Anel de Ferro');
  ring.identified = false;
  assert.equal(equipment.equip(ring).ok, false);
});
