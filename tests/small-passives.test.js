import test from 'node:test';
import assert from 'node:assert/strict';
import { SMALLS, SMALL_KINDS, SMALL_PASSIVES } from '../src/config/smallPassives.js';
import { MEDIUMS } from '../src/config/mediumPassives.js';
import { TREE_LAYOUT } from '../src/config/passiveTreeLayout.js';
import { buildConstellations } from '../src/config/constellations.js';
import { PassiveTree } from '../src/systems/PassiveTree.js';

globalThis.Phaser = { Events: { EventEmitter: class { emit() {} on() {} } }, Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b) } };
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');

const stars = TREE_LAYOUT.nos.filter(({ tipo }) => tipo === 'pequena').map(({ id }) => id);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);

test('toda pequena tem bônus, e toda lista aponta para uma pequena que existe', () => {
  assert.equal(stars.length, 284);
  assert.deepEqual(stars.filter((id) => !SMALLS.get(id)?.line), []);
  const listed = Object.entries(SMALL_PASSIVES).flatMap(([name, groups]) => Object.entries(groups).filter(([kind]) => kind !== 'rest').flatMap(([, ids]) => ids.split(' ').map((id) => [name, id])));
  const homes = new Map(buildConstellations().flatMap(({ name, ids }) => ids.map((id) => [id, name])));
  for (const [name, id] of listed) assert.equal(homes.get(id), name, id);
  assert.equal(new Set(listed.map(([, id]) => id)).size, listed.length);
  for (const [name, groups] of Object.entries(SMALL_PASSIVES)) assert.ok(groups.rest ? SMALL_KINDS[groups.rest] : buildConstellations().find((one) => one.name === name), name);
});

test('a Chave se divide na entrada, e o Polvo tem três caminhos até a média', () => {
  const tree = new PassiveTree();
  assert.deepEqual([...tree.neighbors.get('g310')].sort(), ['e-AM', 'g311']);
  assert.deepEqual([...tree.neighbors.get('g313')].sort(), ['e-AM', 'g314']);
  assert.equal(tree.neighbors.get('g247').length, 3);
  for (const [from, to] of [['c1-3', 'GATO'], ['m-S', 'TUBARÃO'], ['c5-3', 'BALANÇA']]) { // não são mais ponte
    const ids = buildConstellations().find(({ name }) => name === to).ids;
    assert.ok(!tree.neighbors.get(from).some((id) => ids.includes(id)), to);
  }
});

function attack(kinds, { item = null, mods = [] } = {}) {
  const stats = new PlayerStats();
  stats.setModifiers('t', [...kinds.flatMap((kind) => SMALL_KINDS[kind][1]), ...mods]);
  return { stats, attack: new AttackSystem({ stats, equipment: { slots: { hand1: item }, isActive: () => true } }).build(item) };
}

test('o aumentado soma: dois de 10% dão 20%, e a média multiplica por cima', () => {
  const plain = attack([]).attack.damage.physical[1];
  near(attack(['attack', 'melee', 'physical']).attack.damage.physical[1], plain * 1.3);
  near(attack(['attack', 'attack'], { mods: [{ stat: 'morePhysical', kind: 'flat', value: 20 }] }).attack.damage.physical[1], plain * 1.2 * 1.2);
  near(attack(['gun', 'spell', 'projectile', 'totem', 'area10']).attack.damage.physical[1], plain); // não servem no soco
});

test('dano em área e área de efeito só mexem na parte em área', () => {
  const both = attack(['attack', 'area10', 'area12', 'areaSize', 'areaSize']).attack;
  near(both.damage.physical[1], attack(['attack']).attack.damage.physical[1]);
  near(both.areaMore, 1.32 / 1.1);
  near(both.areaScale, Math.sqrt(1.1));
});

test('o elemento extra recebe o aumentado dele, somado com o do original', () => {
  const mods = [{ stat: 'extraFire', kind: 'flat', value: 15 }];
  const plain = attack([]).attack.damage.physical[1];
  near(attack(['fire', 'fire', 'attack'], { mods }).attack.damage.fire[1], plain * 0.15 * 1.3);
  near(attack(['elemental'], { mods }).attack.damage.fire[1], plain * 0.15 * 1.1);
});

test('defesas, Mana, aura e poções chegam no personagem', () => {
  const plain = new PlayerStats();
  const { stats } = attack(['life', 'life', 'block', 'mana', 'potion', 'critical']);
  near(stats.values.life, Math.round(plain.values.life * 1.08 * 100) / 100);
  near(stats.values.manaRegeneration, plain.values.manaRegeneration * 1.1);
  assert.deepEqual([stats.sum('block'), stats.sum('potionEffect')], [1, 3]);
  stats.setModifiers('a', [{ stat: 'aura', kind: 'flat', value: 100 }, { stat: 'aura', kind: 'increased', value: 4 }, { stat: 'moreAura', kind: 'flat', value: 10 }]);
  near(stats.values.aura, Math.round((plain.values.aura + 100) * 1.04 * 1.1 * 100) / 100);
  const medium = (name) => [...MEDIUMS.values()].find((one) => one.name === name).lines.flatMap(([, modifiers]) => modifiers ?? []);
  assert.deepEqual(['HEADSHOT', 'MÃO VELOZ', 'TEMPO CURTO', 'CEIFAR'].map((name) => medium(name).map(({ stat, value }) => [stat, value])[0]),
    [['criticalBonus', 1], ['moreAttackSpeed', 25], ['moreCastSpeed', 25], ['cull', 5]]);
});
