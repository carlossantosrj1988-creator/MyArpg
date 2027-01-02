import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  GameObjects: { Container: class {}, Arc: class {} },
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b) }
};
const { MONSTER_MODS, INHERITED } = await import('../src/config/monsterMods.js');
const RATING = 27.9; // uns 5% no nível 50
const { getInherited, getModLines, getModPool, rollMonsterMods, rollRareCount, toModifiers } = await import('../src/items/monsterMods.js');
const { StageMods, rollMonsterHit } = await import('../src/systems/StageMods.js');
const { rollHit } = await import('../src/systems/AttackSystem.js');
const { textWidth } = await import('../src/title/pixelFont.js');

const base = { category: 'rare', level: 50, hp: 1000, damage: 100, shield: 0, speed: 100, modifiers: 2, rolled: true, defense: RATING, evasion: RATING, criticalChance: 2 };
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
  for (const id of getInherited(MONSTER_MODS.map((mod) => mod.id))) assert.ok(id === 'deathBlast' || toModifiers([id], INHERITED).length, id); // esse vale metade na explosão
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
  assert.ok(!ids({}).includes('evasive') && ids({ growth: { evasion: 0.5 } }).includes('evasive'));
  assert.ok(!ids({}).includes('free'));
  assert.equal(rollMonsterMods({ level: 1, rank: 'rare', count: 2, first: ['vampire'] })[0], 'vampire');
});

test('os nomes cabem na barra de vida, dois por linha', () => {
  for (const { name } of MONSTER_MODS) assert.ok(textWidth(name) <= 100, name);
  assert.deepEqual(getModLines({ mods: new Set(['fast', 'vampire', 'tough']) }), ['VELOZ - VAMPIRO', 'RESISTENTE']);
  assert.ok(rollMonsterHit(build(['extraCold']), () => 0.99).parts.cold === 20);
});

const { MonsterModSystem } = await import('../src/systems/MonsterModSystem.js');
const { Hazards } = await import('../src/systems/Hazards.js');
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const quiet = new Proxy({}, { get: () => () => {} });
const arena = (...foes) => {
  const system = Object.create(MonsterModSystem.prototype);
  const blasts = [];
  const body = { x: 0, y: 0 };
  const stats = new PlayerStats();
  Object.assign(system, {
    time: 0, wait: 1e9, signs: new Map(), art: quiet, blasts, body, stats, corpses: { list: [], add() {}, remove() {} },
    hazards: { mark: (one) => blasts.push(one), explode: (one) => blasts.push(one), update() {}, orbs: [] },
    enemySystem: { group: { getChildren: () => foes }, kill: (one) => { one.active = false; } },
    scene: { player: Object.assign(body, { stats }), playerLife: {}, mobility: {}, potions: {}, skillSystem: {} }
  });
  return system;
};
const foe = (ids, { x = 50, ...rest } = {}) => ({
  x, y: 0, active: true, hp: 1000, share: 1, mods: new Set(ids), type: { hp: 1000, hit: { physical: 80, fire: 20 } }, vision: { awake: true },
  has(id) { return this.mods.has(id); }, heal(amount) { this.hp = Math.min(1000, this.hp + amount); }, takeDamage(amount) { this.hp -= amount; return this.hp <= 0; }, paint() {}, ...rest
});

test('Barreira: segura 90%, estoura com o que segurou em 5 s ou ao encher, e volta 5 s depois', () => {
  const one = foe(['barrier']);
  const system = arena(one);
  assert.equal(system.soften(one, 50), 5);
  system.update(4900);
  assert.equal(system.blasts.length, 0);
  system.update(200);
  assert.equal(system.blasts[0].amount, 45);
  assert.equal(system.soften(one, 50), 50); // sem ela
  system.update(5100);
  assert.equal(system.soften(one, 500), 400); // aguenta 100
  assert.equal(system.blasts[1].amount, 100);
});

test('Covarde passa metade para o bando vivo; Intangível só de perto; Opressor', () => {
  const [lord, a, b] = [foe(['coward']), foe([]), foe([])];
  lord.pack = { members: new Set([lord, a, b]) };
  const system = arena(lord, a, b);
  assert.equal(system.soften(lord, 100), 50);
  assert.deepEqual([a.hp, b.hp], [975, 975]);
  a.active = b.active = false;
  assert.equal(system.soften(lord, 100), 100);
  const far = foe(['intangible'], { x: 121 });
  assert.equal(system.isOutOfReach(far, system.body), true);
  far.x = 119;
  assert.equal(system.isOutOfReach(far, system.body), false);
  const tyrant = arena(foe(['oppressor']));
  tyrant.curse(tyrant.victims[0]);
  near(tyrant.getDealt(tyrant.body), 0.85); near(tyrant.getTaken(tyrant.body), 1.15);
});

test('Curandeiro: cura o bando em 15% e corta 30% da sua cura por 4 s', () => {
  const [healer, hurt] = [foe(['healer']), foe([], { hp: 500 })];
  const system = arena(healer, hurt);
  system.update(4001);
  assert.equal(hurt.hp, 650);
  system.curse(system.victims[0]);
  near(system.stats.product('moreRecovery'), 0.7);
  system.time += 4001;
  system.curse(system.victims[0]);
  near(system.stats.product('moreRecovery'), 1);
});

test('Ceifador trava a cura na metade, e Suga Mana drena 10% por segundo no anel', () => {
  const system = arena(foe(['reaper', 'manaSiphon'], { x: 70 }));
  const { life, mana } = system.stats;
  life.set(10);
  system.update(1000);
  life.set(50);
  assert.equal(life.hp, 25);
  near(mana.hp, 27);
  mana.set(30);
  near(mana.hp, 27);
});

test('a explosão só pega quem está dentro, e não quem está protegido', () => {
  const hits = [];
  const life = { invulnerable: 0, health: { isDead: false }, takeDamage: (amount, hit) => hits.push([amount, hit.delivery]) };
  const body = { x: 0, y: 0 };
  const zone = Object.assign(Object.create(Hazards.prototype), { system: { art: quiet, victims: [{ body, life }], getTaken: () => 1 } });
  zone.explode({ x: 60, y: 0, radius: 46, kind: 'fire', amount: 30 });
  zone.explode({ x: 70, y: 0, radius: 46, kind: 'fire', amount: 30 });
  life.invulnerable = 100;
  zone.explode({ x: 0, y: 0, radius: 46, kind: 'fire', amount: 30 });
  assert.deepEqual(hits, [[30, 'area']]);
});

test('crítico: a cor do efeito é a do maior dano do golpe', async () => {
  const { getMainDamage } = await import('../src/ui/CriticalArt.js');
  assert.equal(getMainDamage({ damage: { physical: [5, 9], fire: [8, 12] } }), 'fire');
  assert.equal(getMainDamage({ damage: { physical: [5, 9] } }), 'physical');
});
