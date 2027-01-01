import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  GameObjects: { Arc: class { constructor(scene, x, y) { this.x = x; this.y = y; this.active = true; } setDepth() { return this; } destroy() { this.active = false; } } },
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b) }
};
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { EquipmentSystem } = await import('../src/systems/EquipmentSystem.js');
const { InventorySystem } = await import('../src/systems/InventorySystem.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { CombatSystem } = await import('../src/systems/CombatSystem.js');
const { SupportEffects } = await import('../src/systems/SupportEffects.js');
const { MobilitySystem } = await import('../src/systems/MobilitySystem.js');
const { ASCENDANCIES } = await import('../src/config/ascendancies.js');
const { generateItem } = await import('../src/items/generateItem.js');
const { ITEM_BASES } = await import('../src/config/items/bases.js');

const node = (name) => ASCENDANCIES.errante.nodes.find((entry) => entry.name === name).modifiers;
const make = (type, index = 0) => generateItem({ monsterLevel: 1, force: { baseId: ITEM_BASES.filter(({ item }) => item === type)[index].id, rarity: 'normal' } });
const near = (a, b, label = '') => assert.ok(Math.abs(a - b) < 1e-6, `${label} ${a} ${b}`);

function hero(...names) {
  const stats = new PlayerStats();
  stats.setModifiers('passive-tree', names.flatMap(node));
  const inventory = new InventorySystem({});
  const equipment = new EquipmentSystem({ inventory, stats });
  const wear = (item, slot) => { inventory.add(item); return equipment.equip(item, slot); };
  return { stats, inventory, equipment, wear, attacks: new AttackSystem({ stats, equipment }) };
}

test('Ajuste de Armamento: a arma de apoio não ataca e dá metade de tudo', () => {
  const plain = hero();
  assert.ok(plain.wear(make('sword'), 'hand1').ok);
  plain.wear(make('pistol'), 'hand2');
  assert.equal(plain.equipment.slots.hand1, null); // sem a passiva, a espada sai
  const game = hero('AJUSTE DE ARMAMENTO');
  const pistol = make('pistol');
  pistol.affixes = [{ id: 'x', kind: 'suffix', stat: 'strength', tier: 1, values: [10] }, { id: 'y', kind: 'prefix', stat: 'localFireDamage', tier: 1, values: [4, 8] }];
  const before = game.stats.values.strength;
  assert.ok(game.wear(make('sword'), 'hand1').ok);
  assert.equal(game.equipment.isBlocked('hand2'), false);
  assert.ok(game.wear(pistol, 'hand2').ok);
  assert.equal(game.stats.values.strength, before + 5);
  const attacks = game.attacks.getAttacks();
  assert.equal(attacks.length, 1);
  const [attack] = attacks; // Espada Enferrujada 2-5, 1,35, 1% + Garrucha 1-3, 1,6, 1,5%
  near(attack.damage.physical[0], 2.5); near(attack.damage.physical[1], 6.5);
  near(attack.damage.fire[1], 4);
  near(attack.rate, 1.35 + 0.8); near(attack.criticalChance, 1.75); near(attack.criticalMultiplier, 2.5);
  // Rifle também; varinha não
  assert.ok(game.wear(make('rifle'), 'hand1').ok);
  assert.equal(game.attacks.getAttacks().length, 1);
  assert.ok(game.equipment.getSidearm());
  game.wear(make('wand'), 'hand2');
  assert.equal(game.equipment.slots.hand1, null);
});

test('perdeu a passiva: a arma de apoio para de valer', () => {
  const game = hero('AJUSTE DE ARMAMENTO');
  game.wear(make('sword'), 'hand1'); game.wear(make('knife'), 'hand2');
  game.stats.setModifiers('passive-tree', []); game.equipment.refresh();
  assert.equal(game.equipment.isActive(game.equipment.slots.hand2), false);
  near(game.attacks.getAttacks()[0].rate, 1.35);
});

test('Combate Técnico tira 1 segundo da recarga', () => {
  const game = hero('COMBATE TÉCNICO');
  const mobility = new MobilitySystem({ stats: game.stats });
  mobility.cooldownRemaining = 2500;
  for (const left of [1500, 500, 0]) { mobility.recharge(game.stats.sum('hitRecharge') * 1000); assert.equal(mobility.cooldownRemaining, left); }
});

function shoot({ names = [], gems = [], pierce = 0, spots, walls = [], ring = 0, element }) {
  const game = hero(...names);
  game.wear(make('pistol'), 'hand1');
  const enemies = spots.map(([x, y]) => ({ x, y, active: true, hp: 1e9, shield: 0, taken: 0, type: { hp: 1e9, radius: 16, category: 'common' }, takeDamage() { this.taken++; return false; } }));
  const enemySystem = { group: { getChildren: () => enemies }, focusOn() {}, kill() {} };
  const combat = new CombatSystem({ add: { existing() {} } }, enemySystem, { getChildren: () => walls.map((box) => ({ getBounds: () => box })) });
  let grounds = 0;
  const art = new Proxy({}, { get: (_, name) => () => { if (name === 'dust') grounds++; return { setPosition() {}, destroy() {} }; } });
  const player = { x: 0, y: 0 };
  combat.supportEffects = new SupportEffects({ player, enemySystem, combatSystem: combat, attacks: game.attacks, art });
  const attack = { ...game.attacks.getAttacks()[0], gems: new Set(gems), pierce, ring };
  combat.fireProjectile(player, 0, attack);
  for (let t = 0; t < 8000; t += 16) combat.update(16);
  return { taken: enemies.map((enemy) => enemy.taken), grounds, left: combat.projectiles.size, attack };
}

test('velocidade de projétil muda o alcance, e os Colisores cortam os dois pela metade', () => {
  const plain = shoot({ spots: [] }).attack;
  const short = shoot({ names: ['PROJÉTEIS COLISORES'], spots: [] }).attack;
  near(short.speed / plain.speed, 0.5); near(short.range / plain.range, 0.5);
  assert.equal(plain.collides, false);
});

test('Projéteis Colisores: o chão solta o alvo antigo, e o Ricochete trava nele de novo', () => {
  const names = ['PROJÉTEIS COLISORES'];
  // Chefe sozinho, com 2 perfurações e 2 pulos: acerta, chão, acerta, chão, acerta
  assert.deepEqual(shoot({ names, gems: ['chain'], pierce: 2, spots: [[100, 0]] }).taken, [3]);
  assert.deepEqual(shoot({ gems: ['chain'], pierce: 2, spots: [[100, 0]] }).taken, [1]);
  // Sem perfurar, morre no alvo: não chega no chão
  assert.deepEqual(shoot({ names, gems: ['chain'], spots: [[100, 0]] }).taken, [1]);
  // O círculo do Ataque Elemental abre onde caiu
  const miss = shoot({ names, ring: 56, spots: [[200, 50]] });
  assert.deepEqual([miss.taken, miss.grounds, miss.left], [[1], 1, 0]);
  assert.deepEqual(shoot({ ring: 56, spots: [[200, 50]] }).taken, [0]);
  // Parede conta como chão, e o tiro não fica preso nela
  const wall = shoot({ names, gems: ['chain'], spots: [[40, 80]], walls: [{ left: 120, right: 160, top: -100, bottom: 100, x: 120, y: -100, width: 40, height: 200 }] });
  assert.deepEqual([wall.taken, wall.left], [[1], 0]);
});
