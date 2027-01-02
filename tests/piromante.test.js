import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = { GameObjects: { Arc: class {} }, Events: { EventEmitter: class { emit() {} on() {} } }, Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b), Angle: { Wrap: (a) => a } } };
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { SupportSystem } = await import('../src/systems/SupportSystem.js');
const { Afflictions, getBurnTaken, getMelted, getWeakened } = await import('../src/systems/Afflictions.js');
const { FlameSkills } = await import('../src/systems/FlameSkills.js');
const { DamageMeter } = await import('../src/systems/DamageMeter.js');
const { CombatSystem } = await import('../src/systems/CombatSystem.js');
const { ASCENDANCIES, MIN_ASCENDANCY_NODES } = await import('../src/config/ascendancies.js');
const { getBeamTargets } = await import('../src/config/afflictions.js');
const { CHARACTERS } = await import('../src/config/characters.js');
const { getPyreTargets } = await import('../src/skills/basicAttack.js');
const { SupportEffects } = await import('../src/systems/SupportEffects.js');
const { MEDIUMS } = await import('../src/config/mediumPassives.js');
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

test('MANTO ARDENTE: 7% da Vida em volta, 10% em mim, e apaga com 20%', () => {
  const { stats, attacks } = hero({ manto: 1 });
  const [close, far] = [foe({ x: 60 }), foe({ x: 200 })];
  const system = field(close, far);
  let burned = 0;
  const flames = new FlameSkills({ player: { x: 0, y: 0 }, enemySystem: system, attacks, walls: { solid: [] }, onSelfBurn: (amount) => { burned += amount; stats.life.set(stats.life.hp - amount); } });
  flames.toggle('manto');
  run(system, 1000, (delta) => flames.update(delta));
  near(burned, 5); near(close.lost, 3.5, 0.1); assert.equal(far.lost, 0);
  run(system, 9000, (delta) => flames.update(delta));
  assert.equal(flames.isOn('manto'), false);
  near(stats.life.hp, 10, 0.2);
});

test('as de ligar não tomam o lugar do ataque, e o Status soma tudo', () => {
  const { supports, attacks } = hero({ lingua: 1, pira: 1, manto: 1 });
  assert.deepEqual([supports.skill, supports.using, attacks.current().skill.id, attacks.resting], ['lingua', 'pira', 'pira', false]);
  near(attacks.getFlamesDps(), 5 + 3.5);
  assert.ok(attacks.getDps() > 8.5 + 13.5 * 1.2);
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

// Feixe com suportes: charges já carregadas
function beamWith(ids, foes, charges = 0, modifiers = []) {
  const { stats, supports, attacks } = hero({ lingua: 5 }, modifiers);
  supports.of('lingua').splice(0, 9, ...ids);
  const system = field(...foes);
  const flames = new FlameSkills({ player: { x: 0, y: 0 }, enemySystem: system, attacks, walls: { solid: [] } });
  flames.toggle('lingua');
  flames.charges = charges;
  return { stats, flames, system, attacks, go: (ms) => run(system, ms, (delta) => flames.update(delta)) };
}

test('suportes de feixe: servem no Feixe Solar e em mais ninguém', () => {
  const { supports } = hero({ lingua: 5 });
  supports.of('lingua').splice(0, 9, 'prism');
  assert.deepEqual([...supports.getActive(['cost', 'beam', 'channel'], 'lingua')], ['prism']);
  assert.ok(!supports.getActive(['attack', 'cost'], 'lingua').has('prism'));
});

test('Feixe Espalhado: mais 2 em leque, sem dano a mais, e quem está em dois queima uma vez só', () => {
  const side = (degrees, far) => foe({ x: Math.cos(degrees * Math.PI / 180) * far, y: Math.sin(degrees * Math.PI / 180) * far });
  const foes = [side(0, 100), side(20, 110), side(-20, 120), side(50, 100)];
  const { flames, system, go } = beamWith(['beam-spread'], foes);
  go(40);
  assert.deepEqual([flames.beam.rays.length, flames.beam.hits.length], [3, 3]);
  for (const one of foes.slice(0, 3)) near(system.afflictions.getDps(one), 3.5);
  const close = beamWith(['beam-spread'], [foe({ x: 24 })]); // colada nela: os três passam nela
  close.go(1000);
  assert.ok(close.flames.beam.rays.every(({ hits }) => hits.length));
  near(close.system.group.getChildren()[0].lost, 3.5, 0.1);
});

test('Prisma: da ponta nascem 2, em quem nenhum feixe pegou, e não passa de longe nem de parede', () => {
  const foes = [foe({ x: 100 }), foe({ x: 160 }), foe({ x: 120, y: 90 }), foe({ x: 130, y: -140 }), foe({ x: 100, y: 400 })];
  const { flames, system, go } = beamWith(['prism'], foes);
  go(40);
  const [main, ...children] = flames.beam.rays;
  assert.deepEqual([main.hits, children.map(({ hits }) => hits[0]), children.every(({ x, child }) => x === 100 && child)], [[foes[0]], [foes[1], foes[2]], true]);
  near(system.afflictions.getDps(foes[2]), 3.5);
  assert.equal(foes[3].lost + foes[4].lost, 0);
  const all = beamWith(['prism', 'beam-spread'], foes); // os três feixes nunca repetem alvo
  all.go(40);
  const list = all.flames.beam.rays.flatMap(({ hits }) => hits);
  assert.equal(new Set(list).size, list.length);
});

test('Farol: gira sempre aceso, 20% mais curto e com metade dos alvos, e as cargas não caem entre uma volta e outra', () => {
  const line = [60, 100, 140, 180, 220, 300].map((x) => foe({ x }));
  const { flames, go } = beamWith(['lighthouse'], line, 8);
  let most = 0;
  for (let i = 0; i < 210; i++) { go(20); most = Math.max(most, flames.beam.hits.length); }
  assert.equal(most, 3); // 5 alvos viram 3
  assert.ok(line.slice(0, 3).every(({ lost }) => lost > 0) && line[3].lost === 0);
  const alone = beamWith(['lighthouse'], [foe({ x: 300 })], 8), near280 = beamWith(['lighthouse'], [foe({ x: 280 })], 8); // 340 menos 20% = 272, mais o corpo
  alone.go(4100); near280.go(4100);
  assert.ok(alone.system.group.getChildren()[0].lost === 0 && near280.system.group.getChildren()[0].lost > 0);
  const slow = beamWith(['lighthouse'], [foe({ x: 60 })]);
  slow.go(9000);
  assert.ok(slow.flames.charges >= 1);
  const empty = beamWith(['lighthouse'], []);
  const mana = empty.stats.mana.hp;
  empty.go(1000);
  assert.ok(empty.flames.beam && empty.stats.mana.hp < mana); // aceso sem ninguém, e gastando
});

test('Feixe Solar tem o tipo Área: o tamanho vira comprimento, e o dano de área vale', () => {
  const plain = beamWith([], [foe({ x: 250 })]), wide = beamWith([], [foe({ x: 250 })], 0, [['areaSize', 30]]);
  plain.go(40); wide.go(40);
  const lost = ({ system }) => system.group.getChildren()[0].lost;
  assert.ok(lost(plain) === 0 && lost(wide) > 0); // 200 vira 260
  near(beamWith([], [], 0, [['areaDamage', 50]]).attacks.getFlame('lingua').dps, 3.5 * 1.5);
});

test('MANTO ARDENTE: Fogo, Área e Anel. Dano e nível de magia não valem; fogo, área e nível de magia de fogo, sim', () => {
  const dps = (...modifiers) => hero({ manto: 1 }, modifiers).attacks.getFlame('manto').dps;
  near(dps(), 3.5);
  near(dps(['spellDamage', 100], ['spellSkillLevel', 3]), 3.5);
  near(dps(['fireDamagePercent', 20], ['areaDamage', 30]), 3.5 * 1.5);
  near(dps(['fireSpellLevel', 1]), 50 * 0.083);
});

test('Anel Distante: o anel vai para o inimigo mais perto e fica nele; ela continua se queimando', () => {
  const { stats, supports, attacks } = hero({ manto: 5 });
  supports.of('manto').splice(0, 9, 'far-ring');
  const [first, beside, next] = [foe({ x: 200 }), foe({ x: 250 }), foe({ x: -260 })];
  const foes = [next, beside, first];
  const system = { ...field(), group: { getChildren: () => foes } };
  system.afflictions = new Afflictions(system);
  let burned = 0;
  const player = { x: 0, y: 0 };
  const flames = new FlameSkills({ player, enemySystem: system, attacks, walls: { solid: [] }, onSelfBurn: (amount) => { burned += amount; } });
  flames.toggle('manto');
  const go = (ms) => run(system, ms, (delta) => flames.update(delta));
  go(1000);
  assert.deepEqual([flames.mantle.x, flames.mantle.away, flames.prey], [200, true, first]);
  assert.ok(first.lost > 0 && beside.lost > 0 && next.lost === 0);
  near(burned, stats.life.maxHp * 0.1, 0.01);
  first.active = beside.active = false; // morreram: vai para o próximo
  go(1000);
  assert.ok(flames.prey === next && flames.mantle.x === -260 && next.lost > 0);
  next.active = false; // ninguém: volta para ela
  go(1000);
  assert.deepEqual([flames.mantle.x, flames.mantle.away], [0, false]);
});

test('PIRA tem o tipo Projétil: dano, nível e projétil a mais valem; Ricochete e Bifurcação não encaixam', () => {
  const plain = hero({ pira: 1 }).attacks.current();
  near(hero({ pira: 1 }, [['projectileDamage', 50]]).attacks.current().damage.fire[1], 18 * 1.5);
  near(hero({ pira: 1 }, [['moreProjectile', 20]]).attacks.current().damage.fire[1], 18 * 1.2);
  assert.equal(hero({ pira: 1 }, [['projectileSkillLevel', 2]]).attacks.current().skillLevel, 3);
  assert.deepEqual([plain.projectiles, hero({ pira: 1 }, [['additionalProjectiles', 2]]).attacks.current().projectiles], [1, 3]);
  const { supports, attacks } = hero({ pira: 1 });
  supports.of('pira').splice(0, 9, 'fork', 'chain');
  assert.equal(attacks.current().gems.size, 0);
  supports.of('pira').splice(0, 9, 'wildfire');
  assert.ok(attacks.current().gems.has('wildfire'));
});

test('cada pira nasce num inimigo diferente, primeiro em quem não queima; com um só, sai uma só', () => {
  const [a, b, c] = [foe({ x: 50 }), foe({ x: 80 }), foe({ x: 120 })];
  const system = field(a, b, c);
  system.afflictions.ignite(a, 10);
  const player = { x: 0, y: 0 }, attack = { range: 300 };
  assert.deepEqual(getPyreTargets(system, player, attack, 1), [b]);
  assert.deepEqual(getPyreTargets(system, player, attack, 3, b), [b, c, a]);
  assert.deepEqual(getPyreTargets(field(a), player, attack, 3, a), [a]);
  const hits = [];
  const effects = Object.assign(Object.create(SupportEffects.prototype), { enemySystem: system, combatSystem: { ignite: (enemy, _, from) => hits.push([enemy, from]) } });
  effects.fire(player, 0, b, { pyre: 1.2, range: 300, projectiles: 2 });
  assert.deepEqual(hits, [[b, player], [c, null]]);
});

test('Combustão: quem está em ignição perde 19% de resistência a fogo, e soma com a exposição do feixe', () => {
  const enemy = foe({}, { resist: { fire: 50 } });
  const system = field(enemy);
  system.afflictions.ignite(enemy, 100, { melt: 19 });
  near(getBurnTaken(enemy), 0.69);
  system.afflictions.expose(enemy, 25, 4000);
  near(getBurnTaken(enemy), 0.94);
  run(system, 5020);
  near(getBurnTaken(enemy), 0.5);
  assert.equal(hero({ pira: 1 }, [['igniteMelt', 19]]).attacks.current().melt, 19);
});

test('Queimada: o fogo passa de um para o outro com o tempo que faltava, e a corrente acaba', () => {
  const [a, b, c, away] = [foe({ x: 0 }), foe({ x: 100 }), foe({ x: 200 }), foe({ x: 900 })];
  const system = field(a, b, c, away);
  system.afflictions.ignite(a, 100, { spreads: true, melt: 19 });
  run(system, 1000);
  assert.ok(b.lost > 0 && c.lost > 0 && c.lost < b.lost && b.lost < a.lost && away.lost === 0);
  assert.equal(b.burns.ignites[0].melt, 19);
  run(system, 4100);
  assert.ok([a, b, c].every((enemy) => !enemy.burns));
  near(a.lost, 500 * 1.19, 1);
  const [lone, near1] = [foe({ x: 0 }), foe({ x: 60 })], plain = field(lone, near1); // sem o suporte, não passa
  plain.afflictions.ignite(lone, 100);
  run(plain, 1000);
  assert.equal(near1.lost, 0);
});

test('árvore: Tocha com dois caminhos até uma média, que aumenta toda queimadura; no Titã, Combustão', () => {
  const tree = new PassiveTree();
  assert.deepEqual([...tree.neighbors.get('tocha-1')].sort(), ['m-T', 'tocha-2', 'tocha-4']);
  assert.deepEqual([...tree.neighbors.get('tocha-6')].sort(), ['tocha-3', 'tocha-5']);
  assert.deepEqual([MEDIUMS.get('tocha-6').name, MEDIUMS.get('tita-fogo-6').name], ['FOGO VIVO', 'COMBUSTÃO']);
  tree.activatePath('tita-fogo-6', 0, 200);
  const total = (stat) => tree.getModifiers().filter((one) => one.stat === stat).reduce((sum, { value }) => sum + value, 0);
  assert.deepEqual([total('igniteMagnitude'), total('igniteChance'), total('igniteMelt')], [20, 10, 19]);
  near(hero({ pira: 1 }, [['moreBurning', 25]]).attacks.getPyreFactor(), 1.5);
  near(hero({ manto: 1 }, [['moreBurning', 25]]).attacks.getFlame('manto').dps, 3.5 * 1.25);
});

test('Equilíbrio: acertou com um elemento, os outros dois perdem 10% por 5 segundos, e pode ficar negativo', () => {
  const enemy = foe({}, { resist: { cold: 5, lightning: 40 }, hp: 1e6 });
  enemy.takeDamage = () => false;
  const system = field(enemy);
  const combat = new CombatSystem({}, system, { solid: [] });
  const blow = (type) => combat.damage(enemy, { damage: { [type]: [100, 100] }, equilibrium: 10, criticalChance: 0, criticalMultiplier: 2, doubleChance: 0, mode: 'melee' });
  blow('fire');
  assert.deepEqual(['fire', 'cold', 'lightning'].map((type) => getMelted(enemy, type)), [0, 10, 10]);
  assert.deepEqual([getWeakened(enemy).resist.cold, getWeakened(enemy).resist.lightning], [-5, 30]);
  blow('cold');
  near(getBurnTaken(enemy), 1.1); // vale para o dano com o tempo
  run(system, 5020);
  assert.equal(getWeakened(enemy), enemy.type);
  blow('physical');
  assert.equal(enemy.unbalanced ?? null, null);
});

test('o Foco Elemental saiu do Titã: fica na Lente, com 4 pequenas de dano elemental, e tira a ignição', () => {
  const tree = new PassiveTree();
  assert.deepEqual([MEDIUMS.get('tita-elemental-4').name, MEDIUMS.get('lente-5').name], ['EQUILÍBRIO', 'FOCO ELEMENTAL']);
  assert.ok(tree.neighbors.get('e-AN').includes('lente-1'));
  tree.activatePath('lente-5', 0, 200);
  const total = (stat) => tree.getModifiers().filter((one) => one.stat === stat).reduce((sum, { value }) => sum + value, 0);
  assert.deepEqual([total('elementalDamage'), total('moreElemental'), total('noAilments')], [40, 20, 1]);
  assert.equal(hero({ pira: 1 }, [['noAilments', 1]]).attacks.current().igniteChance, 0);
});

test('Aflições Mortais: 20% mais na parte da aflição e 50% reduzido no golpe, que soma com os aumentos', () => {
  const tree = new PassiveTree();
  assert.equal(MEDIUMS.get('gota-3').name, 'AFLIÇÕES MORTAIS');
  assert.ok(tree.neighbors.get('m-H').includes('gota-1'));
  const factor = (...modifiers) => hero({ pira: 1 }, modifiers).attacks.getPyreFactor();
  near(factor(['afflictionMagnitude', 20]), 1.24);
  near(factor(['afflictionMagnitude', 20], ['igniteMagnitude', 10]), 1.26);
  near(factor(['afflictionMagnitude', 20], ['moreAffliction', 20]), 1.288);
  near(hero({ pira: 1 }, [['fireDamagePercent', 100], ['afflictionHitDamage', -50]]).attacks.current().damage.fire[1], 18 * 1.5);
  const beam = (...modifiers) => hero({ lingua: 1 }, modifiers).attacks.getFlame('lingua').dps; // não é aflição: nada muda
  near(beam(['afflictionHitDamage', -50], ['moreAffliction', 20]), beam());
});
