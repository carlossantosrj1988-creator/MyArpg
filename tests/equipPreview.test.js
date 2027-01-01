import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { EquipmentSystem } = await import('../src/systems/EquipmentSystem.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { previewEquip, getSheet, diffSheets } = await import('../src/systems/equipPreview.js');
const { compareItems } = await import('../src/ui/itemCompare.js');
const { ITEM_BASES } = await import('../src/config/items/bases.js');
const { generateItem } = await import('../src/items/generateItem.js');

const mk = (name, extra = {}) => {
  const item = generateItem({ monsterLevel: 1, force: { baseId: ITEM_BASES.find((base) => base.name === name).id, rarity: 'normal' } });
  return Object.assign(item, { identified: true, requiredLevel: 1 }, extra);
};
function setup() {
  const stats = new PlayerStats();
  const equipment = new EquipmentSystem({ inventory: { items: [] }, stats });
  const supports = undefined;
  const attacks = new AttackSystem({ stats, equipment, supports });
  return { player: { stats }, equipment, attacks, supports };
}

test('a prévia mostra as duas mãos saindo e não mexe em nada', () => {
  const game = setup();
  game.equipment.slots.hand1 = mk('Faca de Cozinha');
  game.equipment.slots.hand2 = mk('Faca de Cozinha');
  game.equipment.refresh();
  const before = JSON.stringify(getSheet(game));
  const preview = previewEquip(game, mk('Espada de Cavaleiro'), 'hand1');
  assert.equal(preview.out.length, 2);
  assert.ok(diffSheets(getSheet(game), getSheet(preview)).has('dps'));
  assert.equal(JSON.stringify(getSheet(game)), before);
  assert.ok(game.equipment.slots.hand2);
});

test('trocar o anel que dava atributo avisa quem para de valer', () => {
  const game = setup();
  const need = (game.player.stats.values.strength ?? 0) + 10;
  const ring = mk('Anel de Coral', { affixes: [{ kind: 'prefix', stat: 'strength', type: 'flat', values: [10], value: 10 }] });
  game.equipment.slots.ring1 = ring;
  game.equipment.refresh();
  const head = mk('Capuz de Ladino');
  const real = game.equipment.getRequirements.bind(game.equipment);
  const proto = EquipmentSystem.prototype;
  const old = proto.getRequirements;
  proto.getRequirements = function (item) { return item === head ? { strength: need } : old.call(this, item); };
  try {
    game.equipment.slots.head = head;
    game.equipment.refresh();
    if (!game.equipment.isActive(head)) return assert.fail('o anel devia bastar');
    const preview = previewEquip(game, mk('Anel de Coral'), 'ring1');
    assert.deepEqual(preview.broken, [head]);
  } finally { proto.getRequirements = old; }
});

test('comparação: igual não muda de cor, o que só um tem ganha ou perde', () => {
  const knife = mk('Faca de Cozinha');
  assert.ok(compareItems(knife, knife).next.every(({ way }) => way === 0));
  const { next, current } = compareItems(knife, mk('Broquel de Madeira'));
  assert.ok(next.every(({ way }) => way === 1));
  assert.ok(current.every(({ way }) => way === -1));
});
