import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = { GameObjects: { Arc: class {} }, Events: { EventEmitter: class { emit() {} on() {} } }, Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b) } };
const { MEDIUMS } = await import('../src/config/mediumPassives.js');
const { buildConstellations } = await import('../src/config/constellations.js');
const { TREE_LAYOUT } = await import('../src/config/passiveTreeLayout.js');
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { PassiveTree } = await import('../src/systems/PassiveTree.js');

const byName = (name) => [...MEDIUMS.values()].find((medium) => medium.name === name);
const mods = (name) => byName(name).lines.flatMap(([, modifiers]) => modifiers ?? []);
const setup = (...names) => {
  const stats = new PlayerStats();
  stats.setModifiers('passive-tree', names.flatMap(mods));
  return { stats, attack: () => new AttackSystem({ stats, equipment: { slots: {}, isActive: () => false } }).getAttacks()[0] };
};

test('toda estrela média tem uma passiva, sem nome repetido', () => {
  const ids = TREE_LAYOUT.nos.filter(({ tipo }) => tipo === 'maior').map(({ id }) => id);
  assert.equal(ids.length, 77);
  assert.deepEqual(ids.filter((id) => !MEDIUMS.get(id)?.lines.length), []);
  assert.equal(MEDIUMS.size, 77);
  assert.equal(new Set([...MEDIUMS.values()].map(({ name }) => name)).size, 77);
});

test('três médias com Vida em toda região; no DES são duas, porque o Carlos tirou a do Lobo', () => {
  const count = {};
  for (const { color, ids, zones } of buildConstellations()) {
    if (zones) continue;
    count[color] ??= 0;
    for (const id of ids) if (MEDIUMS.get(id)?.lines.some(([, m]) => m?.some(({ stat }) => stat === 'life'))) count[color]++;
  }
  assert.deepEqual(Object.values(count).sort(), [2, 3, 3, 3, 3, 3]);
});

test('a árvore entrega os modificadores da média acesa', () => {
  const tree = new PassiveTree();
  const id = [...MEDIUMS].find(([, { name }]) => name === 'MURALHA')[0];
  tree.activatePath(id, 0, 200);
  assert.ok(tree.getModifiers().some(({ stat, kind, value }) => stat === 'defense' && kind === 'increased' && value === 30));
});

test('% mais multiplica, extra conta sobre o dano original e Bruto corta o elemental', () => {
  const round = (range) => range.map((value) => Math.round(value * 1e4) / 1e4);
  assert.deepEqual(round(setup().attack().damage.physical), [1, 2]);
  const heavy = setup('MÃO PESADA', 'BRUTO');
  assert.deepEqual(round(heavy.attack().damage.physical), [1.56, 3.12]);
  assert.equal(Math.round(heavy.attack().rate * 1000), 1080);
  assert.deepEqual(round(setup('LÂMINA EM BRASA').attack().damage.fire), [0.15, 0.3]);
  assert.equal(setup('LÂMINA EM BRASA', 'BRUTO').attack().damage.fire, undefined);
  assert.deepEqual(round(setup('EFEITO BORBOLETA').attack().damage.physical), [0.5, 2.6]);
  assert.equal(setup('GOLPE CERTEIRO').attack().criticalMultiplier, 3);
  assert.equal(setup('OLHO VIVO').attack().criticalChance, 2);
  assert.ok(Math.abs(setup('OLHO VIVO', 'MAGIA CALCULADA').attack().criticalChance - 0.4) < 1e-9);
});

test('Vida cheia, pouca Vida, resistências e evasão secundária', () => {
  const king = setup('REI INTOCADO', 'FÚRIA FERIDA');
  assert.ok(Math.abs(king.attack().damage.physical[1] - 2.4) < 1e-9);
  king.stats.life.set(king.stats.life.maxHp / 2);
  assert.ok(Math.abs(king.attack().damage.physical[1] - 2 - king.stats.life.maxHp * 0.02) < 1e-9);
  const wolf = setup('ALCATEIA', 'PELE DE DIAMANTE', 'MURALHA');
  assert.equal(wolf.stats.values.totalEvasionMelee, 10);
  assert.equal(wolf.stats.values.totalEvasionArea, 0);
  assert.deepEqual([wolf.stats.values.effectiveResistFire, wolf.stats.values.maxResistFire], [5, 61]);
});

test('dano em média é sempre % mais, e vale também para o extra do elemento', () => {
  for (const { lines } of MEDIUMS.values()) for (const [, modifiers] of lines) for (const { stat } of modifiers ?? []) if (stat !== 'afflictionHitDamage') assert.doesNotMatch(stat, /Damage$|DamagePercent$/); // Aflições Mortais: o preço é reduzido, não menos (Carlos)
  const fire = (...names) => setup(...names).attack().damage.fire[1];
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  near(fire('LÂMINA EM BRASA'), 0.3);
  near(fire('LÂMINA EM BRASA', 'CORAÇÃO DE FOGO'), 0.39);
  near(fire('LÂMINA EM BRASA', 'CORAÇÃO DE FOGO', 'FOCO ELEMENTAL'), 0.468);
});

test('sequências: a Série repete 2 vezes, o Terceiro Rugido soma nela e o ritmo médio não muda', async () => {
  const { DamageMeter } = await import('../src/systems/DamageMeter.js');
  const system = (...names) => {
    const { stats } = setup(...names);
    return new AttackSystem({ stats, equipment: { slots: {}, isActive: () => false } });
  };
  const beats = (attacks) => Array.from({ length: 3 }, () => { const { boost, repeat, wait, interval } = attacks.current(); attacks.advance(); return { boost, repeat, wait: wait / interval }; });
  const serie = beats(system('GOLPES EM SÉRIE', 'TERCEIRO RUGIDO'));
  assert.deepEqual(serie.map(({ repeat }) => repeat), [false, true, true]);
  assert.deepEqual(serie.map(({ boost }) => Math.round(boost * 1000)), [1000, 1220, 2448]);
  assert.ok(Math.abs(serie.reduce((sum, { wait }) => sum + wait, 0) - 3) < 1e-9);
  const plain = system();
  const strong = system('GOLPES EM SÉRIE');
  assert.ok(Math.abs(strong.getDps() / plain.getDps() - 0.7 * 1.35 * (1 + 1.22 + 1.44) / 3) < 1e-9);
  // O medidor da tela de treino bate com a conta (dano grande, para o arredondamento não atrapalhar)
  const big = system('GOLPES EM SÉRIE', 'TERCEIRO RUGIDO');
  big.stats.addModifier({ stat: 'attackPhysicalDamageMin', kind: 'flat', value: 1000 });
  big.stats.addModifier({ stat: 'attackPhysicalDamageMax', kind: 'flat', value: 1000 });
  const meter = new DamageMeter(big, () => 0.5);
  for (let i = 0; i < 1200; i++) meter.update(100);
  assert.ok(Math.abs(meter.dps / big.getDps() - 1) < 0.03, `${meter.dps} ${big.getDps()}`);
});

test('área: aperta ou espalha, e não mexe no golpe, que é num alvo só', () => {
  const plain = setup().attack();
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  const tight = setup('CONCENTRAR').attack();
  near(tight.areaScale, Math.sqrt(0.7)); near(tight.areaMore, 1.25);
  assert.deepEqual([tight.damage, tight.range], [plain.damage, plain.range]);
  const smash = setup('ESMAGADOR', 'EXPANDIR').attack();
  near(smash.areaScale, Math.sqrt(1.25 * 1.3)); near(smash.areaMore, 1.35);
});

test('Cara a Cara e Ceifar no golpe', async () => {
  const { CombatSystem } = await import('../src/systems/CombatSystem.js');
  const killed = [];
  const combat = new CombatSystem({}, { focusOn() {}, kill: (enemy) => killed.push(enemy) }, null);
  const foe = (hp) => ({ hp, shield: 0, type: { hp: 100, radius: 15 }, takeDamage(amount) { this.last ??= amount; this.hp = Math.max(0, this.hp - amount); return this.hp === 0; } });
  const attack = { damage: { physical: [20, 20] }, criticalChance: 0, doubleChance: 0, range: 62, moreClose: 25 };
  const near = foe(100); combat.damage(near, attack, combat.closeness(20, near, attack));
  const far = foe(100); combat.damage(far, attack, combat.closeness(77, far, attack));
  assert.deepEqual([near.last, far.last], [25, 20]);
  combat.damage(foe(35), { ...attack, cull: 10 }); assert.equal(killed.length, 0);
  combat.damage(foe(29), { ...attack, cull: 10 }); assert.equal(killed.length, 1);
});

test('Golpes em Série só repete parado; o Eco repete sempre e prende o personagem', async () => {
  const { castBasicAttack } = await import('../src/skills/basicAttack.js');
  const { stats } = setup('GOLPES EM SÉRIE', 'ECO');
  const attacks = new AttackSystem({ stats, equipment: { slots: {}, isActive: () => false } });
  attacks.advance();
  assert.equal(attacks.current().repeat, true);
  attacks.moving = true; // andou no meio: volta ao golpe normal
  assert.equal(attacks.current().repeat, false);
  assert.equal(attacks.current().boost, 1);
  attacks.advance();
  assert.equal(attacks.current().wait, attacks.current().interval);

  const spell = { ...attacks.build(null), mode: 'spell', repeats: 1, projectiles: 1, spread: 0 };
  attacks.getAttacks = () => [spell];
  const locks = [], shots = [];
  let target = { x: 10, y: 0 };
  const context = { player: { x: 0, y: 0 }, attacks, lock: (time) => locks.push(time),
    enemySystem: { findNearest: () => target }, combatSystem: { fireProjectile: (_, angle) => shots.push(angle) } };
  castBasicAttack(context);
  target = null; // o alvo morreu, mas a repetição sai
  castBasicAttack(context);
  assert.equal(shots.length, 2);
  assert.equal(locks.length, 1);
  assert.equal(castBasicAttack(context), 0);
});

test('os 15% de dano extra são globais: valem para corpo a corpo, tiro e magia, e os três somam', () => {
  const { stats } = setup('LÂMINA EM BRASA', 'PENA GELADA', 'PALAVRA ELÉTRICA');
  const attacks = new AttackSystem({ stats, equipment: { slots: {}, isActive: () => false } });
  const damage = { physical: [100, 100] };
  attacks.addExtras(damage);
  for (const type of ['fire', 'cold', 'lightning']) assert.ok(Math.abs(damage[type][0] - 15) < 1e-9, type);
});
