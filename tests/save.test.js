import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { SaveSystem, SAVE_KEY } = await import('../src/systems/SaveSystem.js');
const { captureHero, restoreHero, restoreResources } = await import('../src/systems/heroState.js');
const { InventorySystem } = await import('../src/systems/InventorySystem.js');
const { EquipmentSystem } = await import('../src/systems/EquipmentSystem.js');
const { CurrencySystem } = await import('../src/systems/CurrencySystem.js');
const { ExperienceSystem } = await import('../src/systems/ExperienceSystem.js');
const { MobilitySystem } = await import('../src/systems/MobilitySystem.js');
const { PassiveTree, TREE_CENTER } = await import('../src/systems/PassiveTree.js');
const { generateItem } = await import('../src/items/generateItem.js');
const { STARTER_WEAPON } = await import('../src/config/attack.js');

const storage = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), data };
};
const makeGame = () => {
  const player = { stats: new PlayerStats() };
  const inventory = new InventorySystem({});
  return {
    player, inventory, equipment: new EquipmentSystem({ inventory, stats: player.stats }),
    currency: new CurrencySystem({}), experience: new ExperienceSystem(), mobility: new MobilitySystem(player)
  };
};

test('NOVO JOGO cria baú vazio e NOVO JOGO + usa o baú que já existe', () => {
  const save = new SaveSystem(storage());
  assert.equal(save.create({ keepChest: true }), -1); // ainda não há baú
  assert.equal(save.create(), 0);
  assert.equal(save.create(), 1);
  assert.notEqual(save.slots[0].chest, save.slots[1].chest);
  save.use(0);
  assert.equal(save.create({ keepChest: true }), 2);
  assert.equal(save.slots[2].chest, save.slots[0].chest);
  assert.equal(save.create(), -1); // cheio
});

test('apagar o personagem mantém o baú para o NOVO JOGO +', () => {
  const save = new SaveSystem(storage());
  save.create();
  const { chest } = save.slots[0];
  save.data.chests[chest].push({ teste: true });
  save.erase(0);
  assert.equal(save.slots[0], null);
  save.create({ keepChest: true });
  assert.deepEqual(save.data.chests[save.slots[0].chest], [{ teste: true }]);
});

test('o progresso volta ao abrir de novo', () => {
  const disk = storage();
  const save = new SaveSystem(disk);
  save.create();
  save.update(0, { level: 7, kills: 30 });
  const again = new SaveSystem(disk);
  assert.equal(again.slots[0].level, 7);
  assert.equal(again.slots[0].kills, 30);
});

test('save estragado é copiado antes de começar outro, e armazenamento cheio não trava', () => {
  const disk = storage({ [SAVE_KEY]: '{quebrado' });
  assert.equal(new SaveSystem(disk).freeSlot, 0);
  assert.equal(disk.data.get(`${SAVE_KEY}-copia`), '{quebrado');
  const full = new SaveSystem({ getItem: () => null, setItem: () => { throw new Error('cheio'); } });
  assert.equal(full.create(), 0);
  assert.equal(full.working, false);
});

test('o personagem inteiro vai e volta pelo texto do save', () => {
  const game = makeGame();
  const tree = new PassiveTree();
  Object.assign(game.experience, { level: 12, experience: 34 });
  game.player.stats.setLevel(12);
  game.mobility.setLevel(12);
  game.mobility.choose('roll');
  const weapon = generateItem({ monsterLevel: 1, force: { baseId: STARTER_WEAPON, rarity: 'normal' } });
  game.inventory.add(weapon);
  game.equipment.equip(weapon);
  game.inventory.add(generateItem({ monsterLevel: 20 }));
  game.currency.add({ kind: 'currency', id: 'spark' }, 3);
  const target = [...tree.nodes.keys()].find((id) => tree.getPath(id).length === 4);
  assert.equal(tree.activatePath(target, 1, 10), true);
  game.player.stats.life.set(20);

  const hero = JSON.parse(JSON.stringify(captureHero(game, tree)));
  const other = makeGame();
  const otherTree = new PassiveTree();
  restoreHero(other, hero);
  otherTree.load(hero.tree);
  other.player.stats.setModifiers('passive-tree', otherTree.getModifiers());
  other.equipment.refresh();
  restoreResources(other, hero);
  assert.deepEqual(captureHero(other, otherTree), JSON.parse(JSON.stringify(captureHero(game, tree))));
  assert.equal(other.equipment.isActive(other.equipment.slots.hand1), true);
});

test('nó que saiu da árvore devolve o ponto e não deixa outro solto', () => {
  const tree = new PassiveTree();
  const far = [...tree.nodes.keys()].find((id) => tree.getPath(id).length === 3);
  tree.activatePath(far, 0, 9);
  const entries = [...tree.active].filter(([id]) => id === far || id === TREE_CENTER);
  tree.load([...entries, ['nao-existe', -1]]);
  assert.equal(tree.used, 0);
});
