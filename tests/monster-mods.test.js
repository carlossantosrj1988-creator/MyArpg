import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  GameObjects: { Container: class {}, Arc: class {} },
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b) }
};
const { MONSTER_MODS, INHERITED } = await import('../src/config/monsterMods.js');
const { getMonsterRating } = await import('../src/config/enemies.js');
const { getInherited, getModLines, getModPool, rollMonsterMods, rollRareCount, toModifiers } = await import('../src/items/monsterMods.js');
const { StageMods, rollMonsterHit } = await import('../src/systems/StageMods.js');
const { rollHit } = await import('../src/systems/AttackSystem.js');
const { textWidth } = await import('../src/title/pixelFont.js');

const base = { category: 'rare', level: 50, hp: 1000, damage: 100, shield: 0, speed: 100, modifiers: 2, rolled: true, defense: getMonsterRating(50), evasion: getMonsterRating(50), criticalChance: 2 };
const build = (ids, share, stage = new StageMods()) => stage.applyToMonster(base, toModifiers(ids, share));
const near = (a, b, label = '') => assert.ok(Math.abs(a - b) < 0.06, `${label} ${a} != ${b}`);

test('números decididos pelo Carlos', () => {
  assert.equal(build(['tough']).hp, 1300);
  assert.equal(build(['fast']).speed, 125);
  assert.equal(build(['fast']).increasedAttackSpeed, 25);
  assert.equal(build(['deadly']).critical.chance, 8);
  assert.equal(build(['shielded']).shield, 200);
  assert.equal(build(['extraFire']).hit.fire, 20);
  assert.equal(build(['extraPhysical']).hit.physical, 120);
  assert.equal(build(['resistChaos']).resist.chaos, 30);
  assert.equal(build(['criticalGuard']).criticalGuard, 1);
  assert.equal(build(['regenerating']).regeneration, 2);
  assert.equal(build(['sentinel']).block, 30);
  assert.equal(build(['armourBreak']).armourBreak, 30);
});

test('Defesa e Evasão são valores: +100% dobra o valor, com a fórmula e o teto do personagem', () => {
  const plain = build([]);
  near(plain.defensePercent, 5); near(plain.dodge.melee, 5);
  near(build(['armoured']).defensePercent, 9.52); near(build(['evasive']).dodge.area, 9.52);
  assert.equal(new StageMods().applyToMonster({ ...base, defense: 1e6 }).defensePercent, 20);
  const attack = { damage: { physical: [1000, 1000] }, criticalChance: 0, criticalMultiplier: 2, doubleChance: 0 };
  assert.equal(rollHit(attack, () => 0.99, build(['armoured'])).amount, 905);
});

test('o bando do raro leva metade, e a pedra soma com o modificador', () => {
  assert.equal(build(['fast'], INHERITED).speed, 112.5);
  assert.equal(build(['tough'], INHERITED).hp, 1150);
  const stone = new StageMods({ id: 'phase', affixes: [{ id: 'resistElemental', kind: 'suffix', tier: 1, values: [40] }, { id: 'life', kind: 'prefix', tier: 1, values: [30] }] });
  const type = build(['resistFire', 'tough'], 1, stone);
  assert.equal(type.resist.fire, 60); // 70 no teto de 60
  assert.equal(type.hp, 1600); // 30 + 30
  for (const id of getInherited(MONSTER_MODS.map((mod) => mod.id))) assert.ok(toModifiers([id], INHERITED).length, id);
});

test('raro: 2 no começo, 3 do 30 em diante e 4 do 60 em diante', () => {
  const most = (level) => Math.max(...Array.from({ length: 3000 }, () => rollRareCount(level)));
  const least = (level) => Math.min(...Array.from({ length: 300 }, () => rollRareCount(level)));
  assert.deepEqual([1, 29, 30, 59, 60, 100].map(most), [2, 2, 3, 3, 4, 4]);
  assert.deepEqual([1, 100].map(least), [2, 2]);
});

test('sorteio: sem repetir, só o que o nível e o monstro permitem', () => {
  for (let i = 0; i < 500; i++) {
    const ids = rollMonsterMods({ level: 100, rank: 'rare', count: 6 });
    assert.equal(new Set(ids).size, 6);
  }
  const early = getModPool({ level: 1, rank: 'magic' });
  assert.ok(early.length > 10 && early.every(({ tier }) => tier === 'common'));
  const ids = (base) => getModPool({ level: 100, rank: 'rare', base }).map(({ id }) => id);
  assert.ok(!ids({}).includes('chain') && ids({ attack: 'ranged' }).includes('chain'));
  assert.ok(!ids({}).includes('giant') && ids({ area: true }).includes('giant'));
  assert.ok(!ids({}).includes('free'));
  assert.equal(rollMonsterMods({ level: 1, rank: 'rare', count: 2, first: ['vampire'] })[0], 'vampire');
});

test('os nomes cabem na barra de vida, dois por linha', () => {
  for (const { name } of MONSTER_MODS) assert.ok(textWidth(name) <= 100, name);
  assert.deepEqual(getModLines({ mods: new Set(['fast', 'vampire', 'tough']) }), ['VELOZ - VAMPIRO', 'RESISTENTE']);
  assert.ok(rollMonsterHit(build(['extraCold']), () => 0.99).parts.cold === 20);
});
