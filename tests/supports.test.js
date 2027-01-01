import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser = {
  GameObjects: { Arc: class { constructor(scene, x, y) { this.x = x; this.y = y; this.active = true; } setDepth() { return this; } destroy() { this.active = false; } } },
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (v, a, b) => Math.min(Math.max(v, a), b), Angle: { Wrap: (a) => Math.atan2(Math.sin(a), Math.cos(a)) } }
};
const { SUPPORT_GEMS, SUPPORT_RULES, SUPPORT_RARITIES, getSupport } = await import('../src/config/supports.js');
const { SupportSystem } = await import('../src/systems/SupportSystem.js');
const { SupportEffects } = await import('../src/systems/SupportEffects.js');
const { CurrencySystem } = await import('../src/systems/CurrencySystem.js');
const { DropGenerator } = await import('../src/systems/DropGenerator.js');
const { AttackSystem } = await import('../src/systems/AttackSystem.js');
const { CombatSystem } = await import('../src/systems/CombatSystem.js');
const { PlayerStats } = await import('../src/entities/PlayerStats.js');
const { castBasicAttack } = await import('../src/skills/basicAttack.js');
const { generateItem } = await import('../src/items/generateItem.js');
const { WEAPON_BASES } = await import('../src/config/items/bases.js').then((bases) => ({ WEAPON_BASES: Object.values(bases).flat().filter?.((base) => base?.id) ?? [] }));

const art = new Proxy({}, { get: () => () => ({ setPosition() {}, destroy() {}, rotation: 0 }) });

// Uma luta de mentira: kind é a arma, ids são os suportes, spots são os monstros
function fight(kind, ids, spots, { hp = 1e9, mods = [], random = () => 0.5 } = {}) {
  const stats = new PlayerStats();
  stats.setModifiers('t', mods);
  const currency = new CurrencySystem({});
  const supports = new SupportSystem({ currency });
  supports.load({ levels: { elemental: 1 } });
  ids.forEach((id, slot) => { currency.add({ kind: 'support', id }); assert.ok(supports.equip(id, slot).ok); });
  const base = WEAPON_BASES.find((entry) => entry.item === kind);
  const item = generateItem({ monsterLevel: 100, force: { baseId: base.id, rarity: 'normal' } });
  const attacks = new AttackSystem({ stats, supports, equipment: { slots: { hand1: item }, isActive: () => true } });
  const enemies = spots.map(([x, y, category = 'common']) => ({
    x, y, active: true, hp, shield: 0, taken: [], type: { hp, radius: 16, category },
    takeDamage(amount) { this.taken.push(amount); this.hp -= amount; return this.hp <= 0; }
  }));
  const player = { x: 0, y: 0 };
  const enemySystem = {
    group: { getChildren: () => enemies.filter((enemy) => enemy.active) }, focusOn() {}, kill: (enemy) => { enemy.active = false; },
    findNearest: (x, y, range) => enemies.filter((e) => e.active && Math.hypot(e.x - x, e.y - y) <= range).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null
  };
  const combatSystem = new CombatSystem({ add: { existing() {} } }, enemySystem, { getChildren: () => [] });
  const hurt = [];
  const effects = new SupportEffects({ player, enemySystem, combatSystem, attacks, art, hurtPlayer: (amount) => hurt.push(amount), random });
  combatSystem.supportEffects = effects;
  const cast = () => castBasicAttack({ player, enemySystem, combatSystem, attacks, effects });
  const run = (time) => { for (let t = 0; t < time; t += 16) { effects.update(16); combatSystem.update(16); } };
  return { stats, supports, currency, attacks, enemies, player, combatSystem, effects, cast, run, hurt, hits: () => enemies.map(({ taken }) => taken.length) };
}

test('são 30 suportes, com peso, e o mais forte cai menos', () => {
  assert.equal(SUPPORT_GEMS.length, 30);
  assert.equal(new Set(SUPPORT_GEMS.map(({ id }) => id)).size, 30);
  const generator = new DropGenerator({});
  const count = {};
  for (let i = 0; i < 60000; i++) { const drop = generator.rollDrop({ level: 9, category: 'common', rarityPercent: 0, random: Math.random }); if (drop.kind === 'support') count[getSupport(drop.id).rarity] = (count[getSupport(drop.id).rarity] ?? 0) + 1; }
  for (let i = 0; i < 5000; i++) assert.notEqual(generator.rollDrop({ level: 1 + i % 8, category: 'common', rarityPercent: 0, random: Math.random }).kind, 'support'); // fases 1 a 4
  const total = SUPPORT_GEMS.reduce((sum, { weight }) => sum + weight, 0);
  for (const rarity of Object.keys(SUPPORT_RARITIES)) {
    const expected = SUPPORT_GEMS.filter((gem) => gem.rarity === rarity).reduce((sum, { weight }) => sum + weight, 0) / total;
    assert.ok(Math.abs(count[rarity] / Object.values(count).reduce((a, b) => a + b) - expected) < 0.02, rarity);
  }
});

test('espaços: gasta o da bolsa, devolve ao trocar e não repete', () => {
  const currency = new CurrencySystem({});
  const supports = new SupportSystem({ currency });
  supports.load({ levels: { elemental: 1 } });
  currency.add({ kind: 'support', id: 'chain' }, 2); currency.add({ kind: 'support', id: 'fork' });
  assert.equal(supports.equip('nova', 0).ok, false);
  assert.ok(supports.equip('chain', 0).ok);
  assert.equal(supports.equip('chain', 1).ok, false);
  assert.ok(supports.equip('fork', 0).ok);
  assert.deepEqual([supports.slots, currency.get({ kind: 'support', id: 'chain' }), currency.get({ kind: 'support', id: 'fork' })], [['fork', null], 2, 0]);
  supports.load({ levels: { elemental: 1 }, sets: { elemental: ['sumiu', 'chain'] } });
  assert.deepEqual(supports.slots, [null, 'chain']);
});

test('suporte sem o tipo certo fica parado', () => {
  const { attacks, supports } = fight('sword', ['chain', 'nova'], [[40, 0]]);
  assert.equal(attacks.current().gems.size, 0);
  assert.match(supports.getMissing('chain', attacks.getAttacks()), /projétil/);
  assert.match(supports.getMissing('fist', attacks.getAttacks()), /Ainda não existe/);
});

test('Respingo e Chamado dos Ancestrais', () => {
  // no arco; atrás dele, fora do alcance do golpe; longe
  const spots = [[60, 0], [140, 0], [-180, 0]];
  const splash = fight('sword', ['splash'], spots); splash.cast();
  assert.deepEqual(splash.hits(), [1, 1, 0]);
  const ancestral = fight('sword', ['ancestral'], spots); ancestral.cast();
  assert.deepEqual(ancestral.hits(), [1, 1, 1]);
});

test('Trauma soma dano e machuca; acaba em 5 segundos', () => {
  const game = fight('sword', ['trauma'], [[50, 0]]);
  const before = game.attacks.current().damage.physical;
  for (let i = 0; i < 3; i++) game.cast();
  assert.ok(Math.abs(game.attacks.current().damage.physical[1] - before[1] - 9) < 1e-6 || game.attacks.current().damage.physical[1] > before[1] + 8);
  assert.deepEqual(game.hurt, [1, 2]);
  game.run(5100);
  assert.deepEqual(game.attacks.current().damage.physical, before);
});

test('Onda de Choque acerta de novo, uma vez por segundo', () => {
  const game = fight('sword', ['shockwave'], [[50, 0]]);
  game.cast(); game.cast(); game.run(40);
  assert.deepEqual(game.hits(), [3]);
});

test('projéteis: divide, pula e volta', () => {
  const fork = fight('pistol', ['fork'], [[100, 0], [150, 87], [150, -87]]); fork.cast(); fork.run(1500);
  assert.deepEqual(fork.hits(), [1, 1, 1]);
  const chain = fight('pistol', ['chain'], [[100, 0], [100, 150], [250, 150], [250, 300]]); chain.cast(); chain.run(2500);
  assert.deepEqual(chain.hits(), [1, 1, 1, 0]);
  const back = fight('pistol', ['returning'], [[100, 0]], { mods: [{ stat: 'attackPhysicalDamageMin', kind: 'flat', value: 1e6 }, { stat: 'attackPhysicalDamageMax', kind: 'flat', value: 1e6 }] });
  const { current } = back.attacks; back.attacks.current = () => ({ ...current.call(back.attacks), criticalChance: 0 });
  back.cast(); back.run(2000);
  assert.equal(back.enemies[0].taken.length, 2);
  assert.ok(Math.abs(back.enemies[0].taken[1] / back.enemies[0].taken[0] - 0.4) < 0.01);
  assert.equal(back.combatSystem.projectiles.size, 0);
});

test('Rajada e Chuva em Estrela', () => {
  const barrage = fight('pistol', ['barrage'], [[100, 0]]);
  const plain = fight('pistol', [], [[100, 0]]);
  assert.equal(barrage.attacks.current().projectiles, plain.attacks.current().projectiles + 4);
  assert.ok(barrage.attacks.current().rate < plain.attacks.current().rate);
  barrage.cast(); barrage.run(1000);
  assert.deepEqual(barrage.hits(), [5]);
  const nova = fight('rifle', ['nova'], [[150, 0]]);
  nova.cast(); nova.run(2000);
  assert.deepEqual(nova.hits(), [1]); // o do centro leva só o tiro que cai
});

test('Miragem, Balista e Fantasma usam o ataque por você', () => {
  const mirage = fight('pistol', ['mirage'], [[100, 0]]); mirage.cast(); mirage.run(3000);
  assert.ok(mirage.hits()[0] > 1); mirage.run(3000); assert.equal(mirage.effects.mirage, null);
  const ballista = fight('pistol', ['ballista'], [[100, 0]]);
  for (let i = 0; i < 5; i++) ballista.cast();
  assert.equal(ballista.effects.totems.length, 3);
  ballista.run(3000); assert.ok(ballista.hits()[0] > 3);
  ballista.run(6000); assert.equal(ballista.effects.totems.length, 0);
  const ghost = fight('pistol', ['phantasm'], [[100, 0], [140, 40]], { hp: 1, random: () => 0.1 });
  ghost.cast(); ghost.run(500);
  assert.ok(ghost.effects.phantasms.length >= 1);
});

test('magia: selos guardados, totem e Gula', () => {
  const unleash = fight('wand', ['unleash'], [[100, 0]]);
  unleash.run(3000); unleash.cast(); unleash.run(1500);
  assert.deepEqual(unleash.hits(), [4]); // a magia e 3 cópias
  const echo = fight('wand', ['unleash'], [[100, 0]], { mods: [{ stat: 'spellRepeat', kind: 'flat', value: 1 }] });
  echo.run(3000); echo.cast(); echo.cast(); echo.run(1500);
  assert.deepEqual(echo.hits(), [8]); // com o Eco, tudo de novo
  const totem = fight('wand', ['spell-totem'], [[100, 0]]);
  totem.cast(); totem.cast(); assert.equal(totem.effects.totems.length, 1);
  totem.run(5000); assert.ok(totem.hits()[0] >= 2);
  const gluttony = fight('wand', ['gluttony'], [[100, 0]]);
  for (let i = 0; i < 9; i++) gluttony.cast();
  assert.equal(gluttony.combatSystem.projectiles.size, 9);
  gluttony.cast();
  assert.equal(gluttony.combatSystem.projectiles.size, 15);
});

test('Arma Elemental, Explosão Prismática, Raio Vivo e Redemoinho', () => {
  const fire = [{ stat: 'attackLightningDamageMin', kind: 'flat', value: 10 }, { stat: 'attackLightningDamageMax', kind: 'flat', value: 10 }];
  const plain = fight('pistol', [], [[100, 0]], { mods: fire }).attacks.current();
  const more = fight('pistol', ['elemental'], [[100, 0]], { mods: fire }).attacks.current();
  assert.ok(Math.abs(more.damage.lightning[0] / plain.damage.lightning[0] - 1.2) < 1e-9);
  assert.deepEqual(more.damage.physical, plain.damage.physical);
  const spark = fight('pistol', ['spark'], [[100, 0]], { mods: fire }); spark.cast(); spark.run(5000);
  assert.equal(spark.hits()[0], 1 + SUPPORT_RULES.spark.hits);
  assert.equal(spark.effects.sparks.length, 0);
  const burst = fight('sword', ['prismatic'], [[50, 0]]); burst.cast(); burst.run(50);
  assert.deepEqual(burst.hits(), [2]);
  const wind = fight('sword', ['windburst'], [[50, 0]]);
  wind.cast(); wind.run(50); assert.equal(wind.effects.winds.length, 0);
  for (let i = 0; i < 9; i++) { wind.player.x += i % 2 ? 50 : -50; wind.effects.update(16); }
  wind.player.x = 0; wind.cast(); wind.run(50); assert.equal(wind.effects.winds.length, 3);
  wind.run(5000); assert.equal(wind.effects.winds.length, 0);
});

test('habilidades: a primeira no nível 1, mais 1 ponto a cada 5 níveis, e encaixes próprios', async () => {
  const { CHARACTER_SKILLS, getSkillWeaponDamage, getSkillPoints } = await import('../src/config/skills.js');
  const { CHARACTERS } = await import('../src/config/characters.js');
  const { SKILL_ICONS } = await import('../src/title/skillIcons.js');
  const currency = new CurrencySystem({});
  const supports = new SupportSystem({ currency });
  supports.load(['chain', null]); // save antigo: o suporte volta para a bolsa
  assert.deepEqual([supports.skill, currency.get({ kind: 'support', id: 'chain' })], [null, 1]);
  assert.equal(supports.equip('chain', 0).ok, false); // sem habilidade, sem encaixe
  assert.deepEqual([1, 4, 5, 100].map(getSkillPoints), [1, 1, 2, 21]);
  assert.ok(supports.learn('multi', 1));
  assert.equal(supports.learn('double', 1), false);
  assert.equal(supports.skill, 'multi');
  assert.ok(supports.learn('double', 5));
  assert.ok(supports.equip('chain', 1, 'multi').ok);
  const other = new SupportSystem({ currency });
  other.load(JSON.parse(JSON.stringify(supports.save())));
  assert.deepEqual([other.skill, other.levels, other.slots], ['multi', { double: 1, multi: 1 }, [null, 'chain']]);
  // Tirar o ponto custa 1 Desfazer, tranca e devolve o suporte
  assert.equal(other.forget('multi'), false);
  currency.add({ kind: 'currency', id: 'undo' });
  assert.ok(other.forget('multi'));
  assert.deepEqual([other.skill, other.freePoints(5), currency.get({ kind: 'support', id: 'chain' })], ['double', 1, 1]);
  // Números do Carlos
  const at = (id, level) => getSkillWeaponDamage(CHARACTER_SKILLS[id], level);
  assert.deepEqual(['double', 'elemental', 'multi'].map((id) => [at(id, 1), at(id, 10)]), [[100, 183.7], [92, 169.4], [117, 189.9]]);
  for (const { skills = [] } of CHARACTERS) for (const id of skills) assert.ok(CHARACTER_SKILLS[id] && SKILL_ICONS[id] && CHARACTER_SKILLS[id].mana.length === 10, id);
});
