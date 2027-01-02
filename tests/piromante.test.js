import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = { GameObjects: { Arc: class {} }, Events: { EventEmitter: class { emit() {} on() {} } }, Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b), Angle: { Wrap: (a) => a } } };
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { SupportSystem } = await import('../src/systems/SupportSystem.js');
const { Afflictions, getBurnTaken } = await import('../src/systems/Afflictions.js');
const { FlameSkills } = await import('../src/systems/FlameSkills.js');
const { DamageMeter } = await import('../src/systems/DamageMeter.js');
const { CombatSystem } = await import('../src/systems/CombatSystem.js');
const { ASCENDANCIES, MIN_ASCENDANCY_NODES } = await import('../src/config/ascendancies.js');
const { getBeamTargets } = await import('../src/config/afflictions.js');
const { CHARACTERS } = await import('../src/config/characters.js');
const { PassiveTree } = await import('../src/systems/PassiveTree.js');
const { generateItem } = await import('../src/items/generateItem.js');

const near = (a, b, loose = 1e-6) => assert.ok(Math.abs(a - b) <= loose, `${a} perto de ${b}`);
const wand = (base = 'wand-caneta-laser') => ({ ...generateItem({ monsterLevel: 60, force: { baseId: base, rarity: 'normal' } }), implicits: [], affixes: [] });
function hero(levels, modifiers = []) {
  const stats = new PlayerStats();
  for (const [stat, value] of modifiers) stats.addModifier({ stat, kind: 'flat', value });
  const supports = new SupportSystem({ currency: { add() {}, spend: () => true } });
  supports.levels = { ...levels };
  supports.skill = Object.keys(levels)[0];
  const equipment = { slots: { hand1: wand(), hand2: null }, isActive: () => true };
  return { stats, supports, attacks: new AttackSystem({ stats, equipment, supports }) };
}
function foe(at = {}, type = {}) {
  return { active: true, hp: 1e6, lost: 0, x: 100, y: 0, type: { hp: 1e6, radius: 14, defensePercent: 0, resist: {}, ...type }, vision: { hit() {} }, wither(amount) { this.lost += amount; return false; }, ...at };
}
const field = (...foes) => { const system = { group: { getChildren: () => foes }, focusOn() {}, kill() {}, findNearest: () => foes[0] ?? null }; system.afflictions = new Afflictions(system); return system; };
const run = (system, ms, each = () => {}) => { for (let at = 0; at < ms; at += 20) { each(20); system.afflictions.update(20); } };

test('PIRA: 90% da varinha, +7,6 por nível, 90% da velocidade, e o golpe inteiro vira ignição com mais 20%', () => {
  const one = hero({ pira: 1 }).attacks.current();
  assert.deepEqual(one.damage.fire.map((value) => Math.round(value * 100) / 100), [9, 18]);
  assert.deepEqual([one.damage.physical, one.rate, one.igniteChance, one.cost, one.pyre], [undefined, 0.9, 50, 1, 1.2]);
  near(hero({ pira: 10 }).attacks.current().damage.fire[1], 20 * 1.584);
});

test('PIRA: o dano de magia vale, 100% mais 5,6 por nível; crítico e velocidade de magia não', () => {
  near(hero({ pira: 1 }, [['spellDamage', 50]]).attacks.current().damage.fire[1], 18 * 1.5);
  near(hero({ pira: 10 }, [['spellDamage', 50]]).attacks.current().damage.fire[1], 20 * 1.584 * (1 + 0.5 * 1.504));
  const same = hero({ pira: 1 }, [['spellCriticalChance', 500], ['castSpeed', 500]]).attacks.current(), plain = hero({ pira: 1 }).attacks.current();
  assert.deepEqual([same.criticalChance, same.rate], [plain.criticalChance, plain.rate]);
});

test('magnitude mexe só nos 20% da ignição: 10% dá 22%', () => near(hero({ pira: 1 }, [['igniteMagnitude', 10]]).attacks.getPyreFactor(), 1.22));

test('PIRA: 1000 de golpe viram 1200 por segundo, por 5 segundos, sem bater e sem Defesa', () => {
  const enemy = foe({}, { defensePercent: 50 });
  const system = field(enemy);
  const combat = new CombatSystem({}, system, null, {});
  const attack = { pyre: 1.2, igniteChance: 100, damage: { fire: [1000, 1000] }, criticalChance: 0, criticalMultiplier: 2, doubleChance: 0, mode: 'wand' };
  combat.ignite(enemy, attack, null, 0);
  assert.equal(enemy.lost, 0);
  run(system, 1000); near(enemy.lost, 1200, 2);
  run(system, 9000); near(enemy.lost, 6000, 2);
  assert.equal(enemy.burns, null);
  combat.ignite(enemy, { ...attack, igniteChance: 0 }, null, 0);
  run(system, 1000); near(enemy.lost, 6000, 2);
});

test('ignição não soma: só a mais forte dói. A resistência a fogo vale uma vez', () => {
  const enemy = foe({}, { resist: { fire: 50 } });
  const system = field(enemy);
  system.afflictions.ignite(enemy, 100); system.afflictions.ignite(enemy, 300); system.afflictions.ignite(enemy, 200);
  run(system, 1000); near(enemy.lost, 150, 2);
  system.afflictions.expose(enemy, 25, 4000);
  assert.equal(getBurnTaken(enemy), 0.75);
});

test('FEIXE SOLAR: 1 alvo, mais um a cada 2 cargas, uma carga a cada 3 s; fica mais comprido e para no último que pega', () => {
  const { stats, supports, attacks } = hero({ lingua: 1 });
  const line = [foe({ x: 220 }), foe(), foe({ x: 100, y: 90 }), foe({ x: 300 })]; // fora de ordem: vale a distância
  const system = field(line[1], line[0], line[2], line[3]);
  const flames = new FlameSkills({ player: { x: 0, y: 0 }, enemySystem: system, attacks, walls: { solid: [] } });
  assert.deepEqual([attacks.resting, supports.toggles], [true, ['lingua']]);
  flames.toggle('lingua');
  const before = stats.mana.hp;
  run(system, 2000, (delta) => flames.update(delta));
  near(before - stats.mana.hp, 1.6, 0.02);
  assert.deepEqual([flames.charges, flames.beam.hits.length, flames.beam.length], [0, 1, 100]);
  near(line[1].lost, 2, 0.05); assert.equal(line[0].lost, 0);
  run(system, 4040, (delta) => flames.update(delta));
  assert.deepEqual([flames.charges, flames.beam.hits, flames.beam.length], [2, [line[1], line[0]], 220]);
  near(system.afflictions.getDps(line[0]), 2);
  run(system, 18100, (delta) => flames.update(delta));
  assert.deepEqual([flames.charges, flames.beam.hits.length, flames.beam.length, line[1].exposure, line[2].lost], [8, 3, 340, 25, 0]);
  near(system.afflictions.getDps(line[1]), 5);
  assert.deepEqual([0, 1, 2, 4, 8].map(getBeamTargets), [1, 1, 2, 3, 5]);
  // Sem ninguém, a carga cai no mesmo ritmo; apagou, zera
  system.findNearest = () => null;
  run(system, 3040, (delta) => flames.update(delta));
  assert.deepEqual([flames.charges, flames.beam], [7, null]);
  flames.toggle('lingua');
  assert.equal(flames.charges, 0);
  stats.mana.set(0.05);
  assert.equal(flames.toggle('lingua'), false);
});

test('dano com o tempo escorre em frações, sem esperar juntar 1', () => {
  const enemy = foe();
  const system = field(enemy);
  system.afflictions.burn(enemy, 'beam', 1, 1500);
  system.afflictions.update(20);
  near(enemy.lost, 0.02);
});

test('MANTO ARDENTE: 8% da Vida em volta, 10% em mim, e apaga com 20%', () => {
  const { stats, attacks } = hero({ manto: 1 });
  const [close, far] = [foe({ x: 60 }), foe({ x: 200 })];
  const system = field(close, far);
  let burned = 0;
  const flames = new FlameSkills({ player: { x: 0, y: 0 }, enemySystem: system, attacks, walls: { solid: [] }, onSelfBurn: (amount) => { burned += amount; stats.life.set(stats.life.hp - amount); } });
  flames.toggle('manto');
  run(system, 1000, (delta) => flames.update(delta));
  near(burned, 5); near(close.lost, 4, 1); assert.equal(far.lost, 0);
  run(system, 9000, (delta) => flames.update(delta));
  assert.equal(flames.isOn('manto'), false);
  near(stats.life.hp, 10, 0.2);
});

test('as de ligar não tomam o lugar do ataque, e o Status soma tudo', () => {
  const { supports, attacks } = hero({ lingua: 1, pira: 1, manto: 1 });
  assert.deepEqual([supports.skill, supports.using, attacks.current().skill.id, attacks.resting], ['lingua', 'pira', 'pira', false]);
  near(attacks.getFlamesDps(), 5 + 4);
  assert.ok(attacks.getDps() > 9 + 13.5 * 1.2);
  const meter = new DamageMeter(attacks);
  meter.update(0); for (let i = 0; i < 9000; i++) meter.update(100);
  assert.ok(meter.dps > attacks.getDps() * 0.7 && meter.dps < attacks.getDps() * 1.5, `${meter.dps} e ${attacks.getDps()}`);
});

test('cada personagem tem a ascendência e a arma dele', () => {
  for (const { id, weapon } of CHARACTERS.filter(({ id }) => id)) {
    assert.ok(ASCENDANCIES[id].nodes.length >= MIN_ASCENDANCY_NODES && generateItem({ monsterLevel: 1, force: { baseId: weapon, rarity: 'normal' } }));
    assert.equal(new PassiveTree(undefined, id).ascendancy.data, ASCENDANCIES[id]);
  }
});

test('FEIXE SOLAR: rolar, correr e teletransportar cortam; volta sozinho e sem carga', () => {
  const { stats, attacks } = hero({ lingua: 1, manto: 1 });
  const system = field(foe({ x: 60 }));
  const flames = new FlameSkills({ player: { x: 0, y: 0 }, enemySystem: system, attacks, walls: { solid: [] } });
  flames.toggle('lingua'); flames.toggle('manto');
  const go = (ms, moving) => run(system, ms, (delta) => flames.update(delta, moving));
  go(6100); assert.equal(flames.charges, 2);
  const mana = stats.mana.hp;
  go(300, true); // rolando ou correndo
  assert.deepEqual([flames.beam, flames.charges, flames.held, flames.isOn('lingua'), stats.mana.hp === mana, Boolean(flames.mantle)], [null, 0, true, true, true, true]);
  go(20); assert.ok(flames.beam && !flames.held);
  go(3100); assert.equal(flames.charges, 1);
  flames.interrupt(250); // teletransporte
  go(200); assert.deepEqual([flames.beam, flames.charges], [null, 0]);
  go(80); assert.ok(flames.beam);
});
