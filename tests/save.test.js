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
const { PhaseStoneSystem } = await import('../src/systems/PhaseStoneSystem.js');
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
    currency: new CurrencySystem({}), stones: new PhaseStoneSystem({}), experience: new ExperienceSystem(), mobility: new MobilitySystem(player)
  };
};

test('três registros, e o quarto não cabe', () => {
  const save = new SaveSystem(storage());
  assert.deepEqual([save.create(), save.create(), save.create(), save.create()], [0, 1, 2, -1]);
});

test('o baú é um só: apagar um personagem não mexe nele', () => {
  const disk = storage();
  const save = new SaveSystem(disk);
  save.create();
  save.data.chest.push({ teste: true });
  save.erase(0);
  save.create();
  assert.deepEqual(new SaveSystem(disk).data.chest, [{ teste: true }]);
});

test('save da versão 1 continua valendo, com os baús juntos', () => {
  const old = { version: 1, slots: [{ chest: '1', level: 9 }, null, null], chests: { 1: ['a'], 2: ['b'] }, lastChest: '1', nextChest: 3 };
  const save = new SaveSystem(storage({ [SAVE_KEY]: JSON.stringify(old) }));
  assert.equal(save.slots[0].level, 9);
  assert.deepEqual(save.data.chest, ['a', 'b']);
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
  assert.ok(tree.ascendancy.take('comb-1') && tree.ascendancy.take('comb-2'));
  game.player.stats.life.set(20);

  const hero = JSON.parse(JSON.stringify(captureHero(game, tree)));
  const other = makeGame();
  const otherTree = new PassiveTree();
  restoreHero(other, hero);
  otherTree.load(hero.tree);
  otherTree.ascendancy.load(hero.ascendancy);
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

test('baú: guarda, pega e respeita a mochila cheia', async () => {
  const { StashSystem } = await import('../src/systems/StashSystem.js');
  const save = new SaveSystem(storage());
  const inventory = new InventorySystem({});
  const stash = new StashSystem({ items: save.data.chest, inventory });
  const item = generateItem({ monsterLevel: 5 });
  inventory.add(item);
  assert.equal(stash.store(item), true);
  assert.deepEqual([inventory.items.length, save.data.chest.length], [0, 1]);
  while (inventory.free) inventory.add(generateItem({ monsterLevel: 5 }));
  assert.equal(stash.take(item), false);
  assert.equal(save.data.chest.length, 1);
  inventory.items.pop();
  assert.equal(stash.take(item), true);
  assert.equal(save.data.chest.length, 0);
});

test('a conta mostrada bate com o dano por segundo', async () => {
  const { AttackSystem } = await import('../src/systems/AttackSystem.js');
  const { giveStarter } = await import('../src/systems/heroState.js');
  const game = makeGame();
  giveStarter(game);
  const { stats } = game.player;
  for (const [stat, value] of [['globalDamage', 30], ['attackFireDamageMin', 3], ['attackFireDamageMax', 9], ['fireDamagePercent', 20], ['projectileSkillLevel', 2], ['criticalChance', 50]]) stats.addModifier({ stat, kind: 'flat', value });
  const attacks = new AttackSystem({ stats, equipment: game.equipment });
  const [attack] = attacks.getAttacks();
  const { base, flat, increased, level, critical, double } = attack.steps;
  assert.equal(flat, 6);
  assert.ok(Math.abs((base + flat) * increased * level * critical * double * attack.rate - attacks.getDps()) < 1e-9);
});

test('o treino mede o mesmo DPS da conta', async () => {
  const { AttackSystem } = await import('../src/systems/AttackSystem.js');
  const { DamageMeter } = await import('../src/systems/DamageMeter.js');
  const { giveStarter } = await import('../src/systems/heroState.js');
  const game = makeGame();
  giveStarter(game);
  for (const [stat, value] of [['attackPhysicalDamageMin', 40], ['attackPhysicalDamageMax', 90], ['criticalChance', 300], ['attackSpeed', 40]]) {
    game.player.stats.addModifier({ stat, kind: 'flat', value });
  }
  const attacks = new AttackSystem({ stats: game.player.stats, equipment: game.equipment });
  let seed = 7;
  const meter = new DamageMeter(attacks, () => (seed = seed * 16807 % 2147483647) / 2147483647);
  for (let i = 0; i < 200000; i++) meter.update(50);
  assert.ok(meter.hits > 10000);
  assert.ok(Math.abs(meter.dps / attacks.getDps() - 1) < 0.02, `${meter.dps} x ${attacks.getDps()}`);
});

test('o nome do personagem fica no registro, e só com letras que a tela desenha', async () => {
  const { cleanName } = await import('../src/title/NameBox.js');
  assert.equal(cleanName('  joão   da silva#sauro'), 'JOÃO DA SILV');
  const save = new SaveSystem();
  save.create('errante', 'JOÃO');
  assert.equal(save.slots[0].name, 'JOÃO');
});

test('game over tira o personagem, deixa o baú e guarda uma cópia do que caiu', () => {
  const save = new SaveSystem(null);
  const index = save.create('errante', 'Ana');
  save.data.chest.push({ id: 'x' });
  save.bury(index);
  assert.equal(save.slots[index], null);
  assert.equal(save.data.fallen.name, 'Ana');
  assert.equal(save.data.chest.length, 1);
});

test('vidas extras: a moeda põe, o Backup vai antes do Reboot, e elas ficam salvas', async () => {
  const { ExtraLives } = await import('../src/systems/ExtraLives.js');
  const bag = new CurrencySystem({});
  const lives = new ExtraLives();
  assert.equal(lives.use('backup', bag), false); // sem moeda
  for (const id of ['reboot', 'backup', 'continue']) bag.add({ kind: 'currency', id });
  assert.equal(lives.use('reboot', bag), true);
  assert.equal(lives.use('backup', bag), true);
  assert.equal(lives.use('continue', bag), false); // esta é da tela CONTINUE?
  assert.equal(bag.get({ kind: 'currency', id: 'backup' }), 0);
  const other = new ExtraLives();
  other.load(JSON.parse(JSON.stringify(lives.save())));
  assert.deepEqual([other.take(), other.take(), other.take()], ['backup', 'reboot', null]);
  other.load(undefined);
  assert.equal(other.take(), null);
});
