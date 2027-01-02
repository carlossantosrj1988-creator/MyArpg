import test from 'node:test';
import assert from 'node:assert/strict';
import { generateBeach } from '../src/systems/beachMap.js';
import { getTogether } from '../src/config/beach.js';
import { ENEMY_TYPES, MONSTER_RANKS, getMonsterSheet } from '../src/config/enemies.js';
import { BOSSES } from '../src/config/bosses.js';
import { getMonsterExperience } from '../src/config/monsterExperience.js';
import { MONSTER_SKINS, SKIN_FRAMES, SKIN_LINE } from '../src/config/monsterSkins.js';
import { PROJECTILE_SPEED, DELIVERY } from '../src/config/attack.js';

const near = (a, b, label) => assert.ok(Math.abs(a - b) < 1e-6, `${label} ${a} != ${b}`);
const maps = (level, count = 60) => Array.from({ length: count }, (_, seed) => generateBeach({ level, seed }));

test('fichas do Carlos, no nível 1 e crescendo', () => {
  const sheet = (type, level) => { const s = getMonsterSheet(ENEMY_TYPES[type], level); return [s.hp, s.damage * s.spread[0], s.damage * s.spread[1], s.attacks, s.speed, s.run, s.defense, s.evasion, s.resistPhysical, s.resistElemental]; };
  const check = (type, level, wanted) => sheet(type, level).forEach((value, i) => near(value, wanted[i], `${type} ${level} [${i}]`));
  check('clubber', 1, [20, 3, 5, 0.8, 100, 162, 0, 0, 0, 0]);
  check('thrower', 1, [15, 2, 3, 1.2, 100, 147, 0, 0, 0, 0]);
  check('undead', 1, [10, 1.5, 2.5, 0.4, 50, 81, 0, 0, 0, 0]);
  check('clubber', 100, [614, 47.55, 79.25, 0.8, 100, 162, 99, 0, 20, 10]);
  check('thrower', 11, [60, 5, 7.5, 1.2, 100, 147, 2, 5, 2, 1]);
  assert.equal(Math.round(getMonsterSheet(ENEMY_TYPES.bloated, 1).hp * BOSSES.bloated.hp), 228);
  assert.deepEqual(['hp', 'damage', 'attacks'].map((stat) => [MONSTER_RANKS.magic[stat], MONSTER_RANKS.rare[stat]]), [[1.5, 2], [1.5, 2], [1.5, 2]]);
});

test('todo projétil parte da mesma velocidade', () => {
  assert.equal(DELIVERY.projectile.speed, PROJECTILE_SPEED);
  assert.equal(DELIVERY.spell.speed, PROJECTILE_SPEED);
  assert.equal(PROJECTILE_SPEED * (1 - ENEMY_TYPES.thrower.shot.less / 100), 496);
});

test('nível 1: só comuns, 300 de XP com o chefe, e metade já dá um nível', () => {
  for (const map of maps(1)) {
    assert.ok(map.packs.every(({ rank }) => rank === 'common'));
    const common = map.packs.reduce((sum, { size }) => sum + size, 0);
    const xp = (category) => getMonsterExperience({ phaseBaseExperience: 1, category });
    assert.equal(common * xp('common') + xp('unique'), 300);
    const sizes = map.packs.map(({ size }) => size).sort((a, b) => a - b);
    assert.ok(sizes.slice(0, Math.ceil(sizes.length / 2)).reduce((a, b) => a + b) >= 100); // até a metade menor
  }
});

test('o mesmo número dá o mesmo mapa, e outro número dá outro', () => {
  const plain = ({ packs, solids, width }) => JSON.stringify({ packs, solids, width });
  assert.equal(plain(generateBeach({ seed: 5 })), plain(generateBeach({ seed: 5 })));
  assert.equal(new Set(maps(1).map(plain)).size, 60);
});

test('bandos juntos: 2 no começo e 6 no fim, e os três primeiros lugares são calmos', () => {
  assert.deepEqual([1, 19, 20, 40, 60, 80, 100].map(getTogether), [2, 2, 3, 4, 5, 6, 6]);
  for (const level of [1, 20, 80]) for (const map of maps(level, 30)) {
    const groups = Map.groupBy ? [...Map.groupBy(map.packs, ({ group }) => group).values()] : [];
    for (const packs of groups) assert.ok(packs.length <= (packs[0].group < 3 ? 1 : getTogether(level)));
  }
});

test('água sempre embaixo, areia em cima, e dá para ir da entrada ao chefe', () => {
  for (const level of [1, 50]) for (const map of maps(level, 40)) {
    for (let i = 1; i < map.pieces.length; i++) assert.notEqual(map.pieces[i].kind, map.pieces[i - 1].kind);
    for (let x = 0; x <= map.width; x += 40) assert.ok(map.water(x) - map.cliff(x) > 180 && map.cliff(x) > 60 && map.water(x) < map.height - 100, `seed ${map.seed} x ${x}`);
    const free = (x, y) => !map.terrain.blocked(x, y, 18) && !map.solids.some((s) => Math.abs(s.x - x) < s.w / 2 + 18 && Math.abs(s.y - y) < s.h / 2 + 18);
    for (const { x, y } of map.packs) assert.ok(free(x, y), `bando preso, seed ${map.seed}`);
    assert.ok(free(map.start.x, map.start.y) && free(map.boss.x, map.boss.y));
    // Anda de 20 em 20, sem nunca voltar mais que um pouco
    let open = new Set([Math.round(map.start.y / 20)]);
    for (let x = map.start.x; x < map.boss.x; x += 20) {
      const next = new Set();
      for (let row = 0; row < map.height / 20; row++) if (free(x + 20, row * 20) && [-1, 0, 1].some((d) => open.has(row + d))) next.add(row);
      for (const row of [...next]) for (const way of [-1, 1]) for (let r = row + way; free(x + 20, r * 20) && !next.has(r); r += way) next.add(r);
      assert.ok(next.size, `fechado, seed ${map.seed} x ${x}`);
      open = next;
    }
  }
});

test('as folhas cabem na placa de vídeo do celular', () => {
  for (const { cell, states } of Object.values(MONSTER_SKINS)) assert.ok(cell * SKIN_LINE <= 2048 && cell * states.length * 8 * SKIN_FRAMES / SKIN_LINE <= 4096);
  for (const type of Object.values(ENEMY_TYPES)) for (const skin of type.skins) assert.ok(MONSTER_SKINS[skin].states.includes(type.blow) && (!type.shot || MONSTER_SKINS[skin].states.includes(type.shot.pose)));
});
