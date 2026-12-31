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

test('Espada e Escudo: as três combinações de Keystones', () => {
  const { stats, equipment, make } = setup();
  const [sword, other] = [make('Sabre de Plasma'), make(shield)];
  const keys = (...ids) => { stats.setModifiers('passive-tree', KEYSTONES.filter(({ id }) => ids.includes(id)).flatMap(({ modifiers }) => modifiers)); equipment.refresh(); };
  equipment.equip(sword, 'hand1');
  equipment.equip(other, 'hand2');
  assert.equal(equipment.slots.hand1, null); // sem ela, a espada sai
  keys('ks-espada-escudo');
  equipment.equip(sword, 'hand1');
  assert.deepEqual([equipment.slots.hand1, equipment.slots.hand2], [sword, other]);
  assert.ok(equipment.isActive(sword) && equipment.isActive(other));
  assert.equal(equipment.isBlocked('hand2'), false);
  assert.deepEqual(equipment.getSlotsFor(sword), ['hand1']); // só ela não dá duas espadas
  assert.deepEqual(equipment.getRequirements(sword), { strength: 75, dexterity: 75 }); // sem penalidade
  keys('ks-duas-espadas');
  assert.equal(equipment.isActive(other), false);
  assert.ok(equipment.getMissing(other).includes('a Keystone Espada e Escudo'));
  keys('ks-duas-espadas', 'ks-espada-escudo');
  assert.ok(equipment.isActive(other));
});

test('o planeta do escudo fica no vão ao lado da Coroa, a 5 pontos do centro', () => {
  const tree = new PassiveTree();
  assert.equal(tree.getPath('ks-espada-escudo').length, 5);
  const key = tree.nodes.get('ks-espada-escudo');
  for (const node of tree.nodes.values()) if (node !== key && node.id !== 'centro') assert.ok(Math.hypot(node.x - key.x, node.y - key.y) > 95, node.id);
});

test('Mente Sobre o Corpo: 40% do que passaria para a Vida sai da Mana, depois do Escudo', async () => {
  const { receiveHit } = await import('../src/systems/DefenseSystem.js');
  const { stats } = setup(0);
  const mind = KEYSTONES.find(({ id }) => id === 'ks-mente').modifiers;
  const hit = (amount) => receiveHit(stats, { amount }, () => 0.999);
  const reset = () => { stats.life.refill(); stats.mana.refill(); };
  const [life, mana] = [stats.life.maxHp, stats.mana.maxHp];
  reset();
  hit(50);
  assert.deepEqual([stats.life.hp, stats.mana.hp], [life - 50, mana]);
  stats.setModifiers('passive-tree', mind);
  reset();
  hit(50);
  assert.deepEqual([stats.life.hp, stats.mana.hp], [life - 30, mana - 20]);
  stats.life.refill();
  stats.mana.set(5);
  hit(50); // Mana acabou no meio: o resto é da Vida
  assert.deepEqual([stats.life.hp, stats.mana.hp], [life - 45, 0]);
  stats.setModifiers('test', [{ stat: 'energyShield', kind: 'flat', value: 30 }]);
  stats.energyShield.refill();
  reset();
  hit(50);
  assert.deepEqual([stats.energyShield.hp, stats.life.hp, stats.mana.hp], [0, life - 12, mana - 8]);
});

test('todo planeta tem espaço em volta', () => {
  const tree = new PassiveTree();
  for (const { id, radius } of KEYSTONES) {
    const key = tree.nodes.get(id);
    for (const node of tree.nodes.values()) if (node !== key && node.id !== 'centro') assert.ok(Math.hypot(node.x - key.x, node.y - key.y) > radius * 2.1, `${id} ${node.id}`);
  }
});

test('Bateria Arcana: só o Escudo fixo vira Mana; o % de Escudo não entra, o % de Mana sim', () => {
  const { stats } = setup(0);
  const mana = stats.values.mana;
  stats.setModifiers('test', [{ stat: 'energyShield', kind: 'flat', value: 100 }, { stat: 'energyShield', kind: 'increased', value: 50 }]);
  assert.deepEqual([stats.values.energyShield, stats.values.mana], [150, mana]);
  const battery = KEYSTONES.find(({ id }) => id === 'ks-bateria').modifiers;
  stats.setModifiers('passive-tree', battery);
  assert.deepEqual([stats.values.energyShield, stats.energyShield.maxHp, stats.energyShield.hp, stats.values.mana], [0, 0, 0, mana + 100]);
  stats.addModifier({ stat: 'mana', kind: 'increased', value: 20 });
  assert.ok(Math.abs(stats.values.mana - (mana + 100) * 1.2) < 0.02);
  stats.setModifiers('passive-tree', []);
  assert.equal(stats.values.energyShield, 150);
});

test('Corpo de Aço: toda a Evasão vira Defesa, com os dois aumentos somados, e não dá para evadir', async () => {
  const { receiveHit } = await import('../src/systems/DefenseSystem.js');
  const { stats } = setup(0);
  const steel = KEYSTONES.find(({ id }) => id === 'ks-aco').modifiers;
  stats.setModifiers('gear', [
    { stat: 'defense', kind: 'flat', value: 100 }, { stat: 'evasion', kind: 'flat', value: 80 },
    { stat: 'defense', kind: 'increased', value: 50 }, { stat: 'evasion', kind: 'increased', value: 20 },
    { stat: 'dexterity', kind: 'flat', value: 100 }, { stat: 'evasionMelee', kind: 'flat', value: 30 }
  ]);
  assert.deepEqual([stats.values.defense, stats.values.evasion], [150, 108]); // 80 + 10 da DES, com 20%
  assert.ok(stats.values.totalEvasionMelee > 30);
  stats.setModifiers('passive-tree', steel);
  assert.deepEqual([stats.values.defense, stats.values.evasion], [303, 0]); // 100 × 1,5 + 90 × 1,7
  for (const kind of ['Melee', 'Projectile', 'Area']) assert.equal(stats.values[`totalEvasion${kind}`], 0);
  assert.equal(receiveHit(stats, { amount: 10 }, () => 0).result, 'hit'); // o melhor sorteio possível, e mesmo assim acerta
  stats.setModifiers('passive-tree', []);
  assert.deepEqual([stats.values.defense, stats.values.evasion], [150, 108]);
});

test('Intocável: pede uma escolha, zera a Evasão base e evade 100% só do golpe escolhido', async () => {
  const { receiveHit } = await import('../src/systems/DefenseSystem.js');
  const { stats } = setup(100);
  const tree = new PassiveTree();
  const id = 'ks-intocavel';
  assert.equal(tree.getPath(id).at(-2), 'c2-9'); // o mesmo nó do Arco
  tree.activatePath(id, 1, 100);
  assert.equal(tree.isWaiting(id), true); // a escolha do caminho não é a dela
  const own = () => tree.getModifiers().filter(({ stat }) => /^evadeAll|noBase/.test(stat)).map(({ stat }) => stat);
  assert.deepEqual(own(), []); // sem escolher, nem o preço
  const waiting = new PassiveTree();
  waiting.load([...tree.active]);
  assert.equal(waiting.isWaiting(id), true);
  stats.setModifiers('gear', [{ stat: 'evasion', kind: 'flat', value: 900 }, { stat: 'evasionMelee', kind: 'flat', value: 30 }]);
  const kinds = ['Melee', 'Projectile', 'Area'];
  kinds.forEach((kind, choice) => {
    tree.setChoice(id, choice);
    assert.deepEqual(own(), ['noBaseEvasion', `evadeAll${kind}`]);
    const again = new PassiveTree();
    again.load([...tree.active]);
    assert.equal(again.active.get(id), choice);
    stats.setModifiers('passive-tree', tree.getModifiers());
    assert.equal(stats.values.effectiveEvasion, 0);
    for (const other of kinds) assert.equal(stats.values[`totalEvasion${other}`], other === kind ? 100 : other === 'Melee' ? 30 : 0);
    assert.equal(receiveHit(stats, { amount: 10, delivery: kind.toLowerCase() }, () => 0.999999).result, 'evaded'); // o pior sorteio possível
  });
  // Só ela faltando: a escolha já é a dela
  tree.remove(id);
  tree.activatePath(id, 2, 100);
  assert.equal(tree.active.get(id), 2);
  // Com o Corpo de Aço, não evade nada e não há o que converter
  const before = stats.values.defense;
  stats.setModifiers('steel', KEYSTONES.find((key) => key.id === 'ks-aco').modifiers);
  assert.equal(stats.values.totalEvasionArea, 0);
  assert.equal(stats.values.defense, before);
});
