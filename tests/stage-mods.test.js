import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  GameObjects: { Container: class {}, Arc: class {} },
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b) }
};
const { StageMods, StageDebuffs, rollMonsterHit } = await import('../src/systems/StageMods.js');
const { STONE_MODS } = await import('../src/config/stoneMods.js');
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { receiveHit, getBlock } = await import('../src/systems/DefenseSystem.js');
const { rollHit, AttackSystem } = await import('../src/systems/AttackSystem.js');
const { PotionSystem } = await import('../src/systems/PotionSystem.js');
const { MobilitySystem } = await import('../src/systems/MobilitySystem.js');
const { RegenerationSystem } = await import('../src/systems/RegenerationSystem.js');
const { EquipmentSystem } = await import('../src/systems/EquipmentSystem.js');
const { InventorySystem } = await import('../src/systems/InventorySystem.js');
const { CombatSystem } = await import('../src/systems/CombatSystem.js');
const { DropGenerator } = await import('../src/systems/DropGenerator.js');
const { VIRUS_IMPLICITS } = await import('../src/config/items/virusImplicits.js');
const { ITEM_BASES } = await import('../src/config/items/bases.js');
const { generateItem } = await import('../src/items/generateItem.js');

const near = (a, b, label = '') => assert.ok(Math.abs(a - b) < 0.011, `${label} ${a} != ${b}`);
const stone = (...mods) => ({ kind: 'stone', id: 'phase', tier: 20, rarity: 'rare', affixes: mods.map(([id, ...values]) => ({ id, kind: STONE_MODS.find((mod) => mod.id === id).kind, tier: 1, values })) });
const mods = (...list) => new StageMods(stone(...list));
const monster = (category = 'common') => ({ category, hp: 100, damage: 50, shield: 0, speed: 100, modifiers: { common: 0, magic: 1, rare: 2, unique: 0 }[category] });
const player = (stage, ...extra) => { const stats = new PlayerStats(); stats.setModifiers('stage', stage.getPlayerModifiers()); stats.setModifiers('t', extra.map(([stat, value, kind = 'flat']) => ({ stat, value, kind }))); return stats; };
const no = () => 0.999;

test('sem pedra, o monstro e o personagem ficam como eram', () => {
  const type = new StageMods().applyToMonster(monster('rare'));
  assert.deepEqual([type.hp, type.damage, type.speed, type.shield, type.modifiers, type.hit], [100, 50, 100, 0, 2, { physical: 50 }]);
  assert.equal(new StageMods().getPlayerModifiers().length, 0);
});

test('mods no monstro: Vida, dano, velocidade, escudo, resistências e evasões', () => {
  const type = mods(['life', 30], ['damage', 20], ['speed', 10], ['shield', 25], ['resistElemental', 40], ['resistPhysicalChaos', 30], ['evasive', 20], ['dodgeMelee', 30]).applyToMonster(monster());
  assert.deepEqual([type.hp, type.damage, Math.round(type.speed), type.increasedAttackSpeed, type.shield], [130, 60, 110, 10, 33]);
  assert.deepEqual(type.resist, { physical: 30, chaos: 30, fire: 40, cold: 40, lightning: 40 });
  assert.deepEqual(type.dodge, { melee: 50, projectile: 20, area: 20 });
  const attack = { damage: { physical: [100, 100], fire: [100, 100] }, criticalChance: 0, criticalMultiplier: 2, doubleChance: 0 };
  assert.equal(rollHit(attack, no, type).amount, 130); // 70 + 60
  assert.equal(rollHit({ ...attack, penetration: 10 }, no, type).amount, 140); // só o fogo
});

test('dano extra de cada tipo entra no golpe, e a resistência segura cada um', () => {
  for (const [id, kind] of [['extraFire', 'fire'], ['extraCold', 'cold'], ['extraLightning', 'lightning'], ['extraChaos', 'chaos']]) {
    const type = mods([id, 20]).applyToMonster(monster());
    assert.deepEqual(type.hit, { [kind]: 10, physical: 50 }, id);
    const stats = player(new StageMods(), [`resist${kind[0].toUpperCase()}${kind.slice(1)}`, 50], ['life', 1000]);
    near(receiveHit(stats, rollMonsterHit(type, no), no).damage, 55, id);
  }
  assert.equal(mods(['extraPhysical', 20]).applyToMonster(monster()).hit.physical, 60);
});

test('penetração fura só os elementos, e não passa de zero', () => {
  const stage = mods(['extraFire', 100], ['penetration', 16]);
  const hit = rollMonsterHit(stage.applyToMonster(monster()), no);
  near(receiveHit(player(stage, ['resistFire', 50], ['life', 1000]), hit, no).damage, 50 + 50 * 0.66);
  near(receiveHit(player(stage, ['resistFire', 10], ['life', 1000]), hit, no).damage, 100);
});

test('crítico do monstro: a base da raridade sobe, e o bônus soma no x2', () => {
  const stage = mods(['critical', 300, 5]);
  assert.deepEqual(['common', 'magic', 'rare', 'unique'].map((rank) => stage.applyToMonster(monster(rank)).critical.chance), [2, 4, 8, 12]);
  const type = stage.applyToMonster(monster('magic'));
  const hit = rollMonsterHit(type, () => 0.03);
  assert.ok(hit.critical);
  near(hit.parts.physical, 350);
  assert.equal(rollMonsterHit(type, () => 0.05).critical, false);
});

test('proteção contra crítico tira do multiplicador, e nunca passa de x1', () => {
  const type = mods(['criticalGuard', 2.5]).applyToMonster(monster());
  const attack = (criticalMultiplier) => ({ damage: { physical: [10, 10] }, criticalChance: 100, criticalMultiplier, doubleChance: 0 });
  assert.equal(rollHit(attack(5), () => 0, type).amount, 25);
  assert.equal(rollHit(attack(2), () => 0, type).amount, 10);
});

test('chefe furioso só mexe no chefe; +1 modificador em quem diz', () => {
  const stage = mods(['furiousBoss', 20, 30], ['modifierMagic'], ['modifierRare', 2]);
  assert.equal(stage.applyToMonster(monster('unique')).damage, 60);
  assert.equal(stage.applyToMonster(monster('rare')).damage, 50);
  assert.deepEqual(['common', 'magic', 'rare', 'unique'].map((rank) => stage.applyToMonster(monster(rank)).modifiers), [0, 2, 4, 0]);
});

test('mods no personagem: teto de resistência, bloqueio, área, poção, movimento e cura', () => {
  const stage = mods(['maxResist', 10], ['playerBlock', 40], ['playerArea', 25], ['potions', 35], ['cooldown', 30], ['recovery', 40]);
  const stats = player(stage, ['resistFire', 90], ['resistChaos', 90], ['block', 40], ['lifeRegeneration', 10], ['life', 900]);
  const plain = player(new StageMods(), ['lifeRegeneration', 10], ['life', 900]);
  assert.deepEqual([stats.values.effectiveResistFire, stats.values.effectiveResistChaos], [50, 50]);
  near(getBlock(stats), 24);
  const attacks = (own) => new AttackSystem({ stats: own, equipment: new EquipmentSystem({ inventory: new InventorySystem({}), stats: own }) }).current();
  near(attacks(stats).areaScale ** 2, 0.75);
  const [slow, fast] = [new PotionSystem(stats), new PotionSystem(plain)];
  slow.use('life'); fast.use('life');
  near(slow.potions.life.cooldown, 20000 / 0.65, 'poção');
  near(slow.potions.life.recoveryPerSecond, fast.potions.life.recoveryPerSecond * 0.6, 'cura da poção');
  const mobility = new MobilitySystem({ stats });
  mobility.level = 100; mobility.choose('roll');
  near(mobility.cooldown, 10000 / 0.7, 'rolamento');
  near(stats.values.lifeRegeneration, plain.values.lifeRegeneration * 0.6, 'regeneração');
  near(stats.values.energyShieldRecovery, plain.values.energyShieldRecovery * 0.6, 'escudo');
  near(stats.values.manaRegeneration, plain.values.manaRegeneration, 'mana não muda');
});

test('sem regeneração: Vida, Mana e Escudo param', () => {
  const stats = player(mods(['noRegeneration']), ['lifeRegeneration', 10]);
  assert.deepEqual([stats.values.lifeRegeneration, stats.values.manaRegeneration, stats.values.energyShieldRecovery], [0, 0, 0]);
  stats.life.set(5); stats.mana.set(5);
  new RegenerationSystem(stats).update(60000);
  assert.deepEqual([stats.life.hp, stats.mana.hp], [5, 5]);
  assert.equal(player(mods(['noHitRecovery'])).sum('noHitRecovery'), 1);
});

test('quebra de Defesa e mancar: debuffs que passam', () => {
  const stage = mods(['armourBreak', 40], ['maim', 100]);
  const stats = player(stage, ['defense', 100], ['life', 5000]);
  const debuffs = new StageDebuffs(stats);
  const full = stats.values.defense;
  const hit = rollMonsterHit(stage.applyToMonster(monster()), no);
  const outcome = receiveHit(stats, hit, no);
  debuffs.onHit(outcome, hit, () => 0);
  near(stats.values.defense, full - outcome.physical * 0.4, 'quebrada');
  near(stats.product('moreMovement'), 0.8);
  debuffs.update(3100);
  near(stats.product('moreMovement'), 1);
  assert.ok(stats.values.defense < full);
  debuffs.update(1000);
  near(stats.values.defense, full, 'voltou');
});

test('evasão por tipo de golpe: perto, tiro e área', () => {
  const combat = Object.create(CombatSystem.prototype);
  const enemy = { type: { dodge: { melee: 100, projectile: 0, area: 100 } } };
  assert.equal(combat.dodged(enemy, { mode: 'melee' }), true);
  assert.equal(combat.dodged(enemy, { mode: 'projectile' }), false);
  assert.equal(combat.dodged(enemy, { mode: 'projectile', delivery: 'area' }), true);
});

test('quantidade e raridade da pedra chegam ao que cai', () => {
  const stage = mods(['life', 30], ['speed', 15], ['area', 50], ['modifierMagic']);
  assert.deepEqual(stage.getDropBonus(), { rarityPercent: 10, quantityPercent: 30 });
  const generator = new DropGenerator({});
  const mean = (options) => { let total = 0; for (let i = 0; i < 20000; i++) total += generator.generate({ level: 80, category: 'rare', ...options }).length; return total / 20000; };
  const [base, paid, harder] = [mean({}), mean({ quantityPercent: 50 }), mean({ modifiers: 3 })];
  assert.ok(paid > base + 0.8, `${base} ${paid}`);
  assert.ok(harder > base + 0.8, `${base} ${harder}`);
  for (const level of [1, 101]) for (let i = 0; i < 500; i++) generator.generate({ level, category: 'rare', quantityPercent: 40, rarityPercent: 40 });
});

// Cada implícito de Vírus, vestido, tem que mudar alguma coisa no personagem ou no golpe
test('todo implícito de Vírus faz efeito', () => {
  for (const [type, list] of Object.entries(VIRUS_IMPLICITS)) for (const { stat, from, max } of list) for (const name of from ?? [stat]) {
    const measure = (virus) => {
      const stats = new PlayerStats();
      stats.setLevel(50);
      stats.setModifiers('t', ['strength', 'dexterity', 'intelligence'].map((key) => ({ stat: key, kind: 'flat', value: 90 })));
      const inventory = new InventorySystem({});
      const equipment = new EquipmentSystem({ inventory, stats });
      const base = ITEM_BASES.filter((entry) => entry.item === type && entry.level <= 50).at(-1);
      const item = generateItem({ monsterLevel: 50, force: { baseId: base.id, rarity: 'normal' }, random: () => 0.5 });
      if (virus) item.implicits.push({ stat: name, values: [max], virus: true });
      inventory.add(item);
      assert.ok(equipment.equip(item).ok, `${type} ${name}`);
      const attacks = new AttackSystem({ stats, equipment });
      const { damage, rate, range, projectiles, penetration } = attacks.current();
      return JSON.stringify([stats.values, stats.modifiers, damage, rate, range, projectiles, penetration]);
    };
    assert.notEqual(measure(true), measure(false), `${type} ${name}`);
  }
});
