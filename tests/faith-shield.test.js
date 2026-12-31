import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { KEYSTONES } = await import('../src/config/keystones.js');
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { EnergyShieldSystem } = await import('../src/systems/EnergyShieldSystem.js');
const { GhostShroudSystem } = await import('../src/systems/GhostShroudSystem.js');
const { FaithShieldSystem } = await import('../src/systems/FaithShieldSystem.js');
const { PlayerLifeSystem } = await import('../src/systems/PlayerLifeSystem.js');
const { receiveHit } = await import('../src/systems/DefenseSystem.js');

const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-6, `${value} != ${expected}`);
const key = KEYSTONES.find(({ id }) => id === 'ks-fe').modifiers;
// 200 de Defesa no nível 50 bate no teto de 20%, o exemplo do Carlos
function setup({ on = true, shield = 500, defense = 200 } = {}) {
  const stats = new PlayerStats();
  stats.setLevel(50);
  stats.setModifiers('gear', [{ stat: 'defense', kind: 'flat', value: defense }, { stat: 'energyShield', kind: 'flat', value: shield }, { stat: 'life', kind: 'flat', value: 5000 }]);
  if (on) stats.setModifiers('passive-tree', key);
  stats.life.refill();
  return { stats, faith: new FaithShieldSystem(stats) };
}
const hit = (stats, amount, type) => receiveHit(stats, { amount, type }, () => 0.999);

test('golpe de 100 com 20%: segura 20, volta 0,6 por segundo; cinco golpes, 3 por segundo e 12 no total', () => {
  const { stats, faith } = setup();
  const { held } = hit(stats, 100);
  near(held, 20);
  faith.add(held);
  near(faith.rate, 0.6);
  for (let i = 0; i < 4; i++) faith.add(hit(stats, 100, 'fire').held); // qualquer tipo de dano
  near(faith.rate, 3);
  stats.energyShield.set(0);
  for (let i = 0; i < 400; i++) faith.update(16);
  near(stats.energyShield.hp, 12);
  assert.equal(faith.stacks.length, 0);
});

test('cada pilha tem o próprio relógio, e a Resistência não entra na conta', () => {
  const { stats, faith } = setup();
  stats.setModifiers('resist', [{ stat: 'resistFire', kind: 'flat', value: 60 }]);
  const outcome = hit(stats, 100, 'fire');
  near(outcome.held, 20);
  near(outcome.damage, 32);
  faith.add(20);
  faith.update(3000);
  faith.add(20);
  near(faith.rate, 1.2);
  faith.update(1500);
  near(faith.rate, 0.6);
});

test('o Escudo não se recupera acima da Defesa, nem pela recarga normal; o que já está acima fica', () => {
  const { stats, faith } = setup();
  const recharge = new EnergyShieldSystem(stats);
  stats.energyShield.set(190);
  recharge.update(60000);
  assert.equal(stats.energyShield.hp, 200);
  faith.add(100000);
  faith.update(1000);
  assert.equal(stats.energyShield.hp, 200);
  stats.energyShield.set(400);
  recharge.update(1000);
  assert.equal(stats.energyShield.hp, 400);
});

test('sem a Keystone não há pilha nem limite, e perder a Keystone apaga as pilhas', () => {
  const { stats, faith } = setup({ on: false });
  faith.add(20);
  assert.equal(faith.stacks.length, 0);
  stats.energyShield.set(0);
  new EnergyShieldSystem(stats).update(60000);
  assert.equal(stats.energyShield.hp, 500);
  stats.setModifiers('passive-tree', key);
  faith.add(20);
  stats.setModifiers('passive-tree', []);
  faith.update(16);
  assert.equal(faith.stacks.length, 0);
});

test('vários inimigos no mesmo quadro: todos acertam; rolando, nenhum', () => {
  const { stats, faith } = setup();
  const attackers = Array.from({ length: 6 }, () => ({ type: { damage: 100 } }));
  const player = { stats, x: 0, y: 0, showDamage() {} };
  const life = new PlayerLifeSystem(player, { findTouching: () => attackers.pop() ?? null }, () => {}, ({ held }) => faith.add(held));
  const random = Math.random;
  Math.random = () => 0.999;
  life.protect(100);
  life.update(16);
  assert.equal(attackers.length, 6);
  life.update(100);
  Math.random = random;
  assert.equal(faith.stacks.length, 6);
});

test('Valsa dos Mortos: um espírito a cada 2 s, até 3; cada golpe gasta um e devolve 3% da Evasão', () => {
  const { stats } = setup({ on: false });
  stats.setModifiers('evasion', [{ stat: 'evasion', kind: 'flat', value: 200 }]);
  const shrouds = new GhostShroudSystem(stats);
  shrouds.update(10000);
  assert.equal(shrouds.count, 0); // sem a Keystone
  stats.setModifiers('passive-tree', KEYSTONES.find(({ id }) => id === 'ks-valsa').modifiers);
  shrouds.update(1999);
  assert.equal(shrouds.count, 0);
  shrouds.update(1);
  assert.equal(shrouds.count, 1);
  shrouds.update(60000);
  assert.equal(shrouds.count, 3);
  stats.energyShield.set(0);
  for (let i = 0; i < 5; i++) shrouds.onHit(); // só três tinham espírito
  near(stats.energyShield.hp, 18);
  shrouds.update(1999);
  assert.equal(shrouds.count, 0); // o relógio recomeça do zero
  stats.energyShield.set(198);
  shrouds.update(1);
  shrouds.onHit();
  assert.equal(stats.energyShield.hp, 200); // não passa da Evasão
  new EnergyShieldSystem(stats).update(60000);
  assert.equal(stats.energyShield.hp, 200);
  stats.setModifiers('passive-tree', [...KEYSTONES.find(({ id }) => id === 'ks-valsa').modifiers, ...key]);
  stats.setModifiers('evasion', [{ stat: 'evasion', kind: 'flat', value: 120 }]);
  stats.energyShield.set(0);
  new EnergyShieldSystem(stats).update(60000);
  assert.equal(stats.energyShield.hp, 120); // com as duas, vale o menor
});
