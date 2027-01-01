import { AURA, MOD_RULES } from '../config/monsterMods.js';
import { ELEMENT } from '../systems/Hazards.js';
import { pixelText } from './pixelText.js';

// Os desenhos dos modificadores em cima e embaixo dos monstros, em blocos de pixel. Só desenho: não mexe em nada da luta.
const P = 4; // lado do bloco
const TAU = Math.PI * 2;
const snap = (value) => Math.round(value / P) * P;
const TRAIL = 110; // ms entre os vultos do Veloz

const height = (enemy) => 64 * (enemy.type.scale ?? 1); // o corpo ocupa só a parte de baixo da imagem

// Cada um: (arte, monstro, tempo em segundos, sorte fixa dele)
const sparks = (color) => (art, enemy, t, seed) => {
  for (let i = 0; i < 8; i++) { // saltam das mãos
    const life = (t * 1.6 + i / 8 + seed) % 1;
    const side = i % 2 ? 1 : -1;
    art.top(enemy.x + side * (15 + life * 16), enemy.y + 8 - height(enemy) * (0.2 + Math.sin(life * 3) * 0.5) + (i % 3) * 4, i % 4 > 2 ? 0xffffff : color, 1 - life * 0.7, life < 0.5 ? 2 : 1);
  }
};
const orbit = (color) => (art, enemy, t, seed) => {
  for (let i = 0; i < 3; i++) {
    const angle = t * 2.4 + seed * TAU + i / 3 * TAU;
    const behind = Math.sin(angle) < 0;
    const [x, y] = [enemy.x + Math.cos(angle) * 28, enemy.y + 14 - height(enemy) * 0.5 + Math.sin(angle) * 12];
    (behind ? art.low : art.top).call(art, x, y, color, 0.95, 2);
    (behind ? art.low : art.top).call(art, x, y - P, 0xffffff, 0.8);
    for (let k = 1; k < 4; k++) art.low(enemy.x + Math.cos(angle - k * 0.22) * 28, enemy.y + 14 - height(enemy) * 0.5 + Math.sin(angle - k * 0.22) * 12, color, 0.6 - k * 0.15);
  }
};
// Anel no chão do tamanho da aura, com luzes correndo como num letreiro
const aura = (color, order) => (art, enemy, t) => {
  const count = 56, radius = AURA - order * 9;
  const lit = Math.floor(t * 18) % 8;
  for (let i = 0; i < count; i++) {
    const angle = i / count * TAU;
    const on = (i + (order % 2 ? lit : 8 - lit)) % 8 === 0;
    art.low(enemy.x + Math.cos(angle) * radius, enemy.y + Math.sin(angle) * radius, on ? 0xffffff : color(i), on ? 1 : 0.85, on || i % 2 ? 2 : 1);
  }
};
// O alcance do que atrapalha quem chega perto: tracinhos girando
const reach = (radius, color, turn) => (art, enemy, t) => {
  const count = Math.round(radius / 2.6);
  for (let i = 0; i < count; i++) {
    if (i % 4 === 3) continue;
    const angle = i / count * TAU + t * turn;
    art.low(enemy.x + Math.cos(angle) * radius, enemy.y + Math.sin(angle) * radius, i % 4 === 1 ? 0xffffff : color, i % 4 === 1 ? 0.8 : 0.75);
  }
};
const both = (...looks) => (...all) => looks.forEach((look) => look(...all));
// Uma bola do elemento quicando de uma mão para a outra
const juggle = (color) => (art, enemy, t) => {
  for (let i = 0; i < 3; i++) {
    const life = (t * 1.1 + i / 3) % 1;
    art.top(enemy.x - 20 + life * 40, enemy.y - height(enemy) * (0.5 + Math.sin(life * Math.PI) * 0.75), i ? color : 0xffffff, 1, 2);
  }
};
const AURA_COLORS = { auraSpeed: 0x4dffea, auraDamage: 0xff4a3c, auraShield: 0x3a8cff, auraResist: 0xffee6a };
const LOOKS = {
  extraFire: sparks(ELEMENT.fire), extraCold: sparks(ELEMENT.cold), extraLightning: sparks(ELEMENT.lightning), extraChaos: sparks(ELEMENT.chaos), extraPhysical: sparks(ELEMENT.physical),
  resistFire: orbit(ELEMENT.fire), resistCold: orbit(ELEMENT.cold), resistLightning: orbit(ELEMENT.lightning), resistChaos: orbit(ELEMENT.chaos), resistPhysical: orbit(ELEMENT.physical),
  fast: (art, enemy) => art.trail(enemy),
  // Dois olhos acesos, com um brilho que passa
  deadly(art, enemy, t) {
    const y = enemy.y + 16 - height(enemy) * 0.74;
    for (const side of [-1, 1]) { art.top(enemy.x + side * 5 - 2, y, 0xff3040, 1); art.top(enemy.x + side * (9 + 4 * Math.abs(Math.sin(t * 6))) - 2, y, 0xff3040, 0.5); }
    const flash = (t * 0.7) % 1;
    if (flash < 0.18) art.star(enemy.x + 5, y, 0xffffff, 2);
  },
  // O chão sente o peso
  tough(art, enemy, t, seed) {
    const step = (t * 1.8 + seed) % 1;
    for (const side of [-1, 1]) art.low(enemy.x + side * (16 + step * 18), enemy.y + 15 - step * 4, 0xb8a888, 0.8 * (1 - step), 2);
  },
  // Um reflexo corre pelo metal
  armoured(art, enemy, t) {
    const run = (t * 0.8) % 1.6;
    if (run < 1) for (let i = 0; i < 5; i++) art.top(enemy.x - 20 + run * 40 - i * P, enemy.y + 10 - height(enemy) * 0.75 + i * P * 2, i === 2 ? 0xffffff : 0xb8c8e0, 0.9);
    for (const side of [-1, 1]) { art.top(enemy.x + side * 17 - 4, enemy.y + 14 - height(enemy) * 0.72, 0x9fb0cc, 1, 2); art.top(enemy.x + side * 17 - 4, enemy.y + 14 - height(enemy) * 0.72, 0xffffff, 0.9); };
  },
  evasive(art, enemy, t) {
    const sway = Math.sin(t * 5) * 9;
    for (let i = 0; i < 10; i++) for (const side of [-1, 1]) art.low(enemy.x + side * (17 + sway * side + (i % 2) * P), enemy.y + 12 - i * height(enemy) * 0.1, 0x7dffc8, 0.7 - i * 0.05);
  },
  // Uma bolha de pontinhos, enquanto tem Escudo
  shielded(art, enemy, t) {
    if (enemy.shield <= 0) return;
    const lit = Math.floor(t * 10) % 20;
    for (let i = 0; i < 20; i++) {
      const angle = i / 20 * TAU;
      const near = (i - lit + 20) % 20 < 3; // a luz corre em volta
      art.top(enemy.x + Math.cos(angle) * 30, enemy.y + 14 - height(enemy) * 0.5 + Math.sin(angle) * height(enemy) * 0.62, near ? 0xffffff : 0x3aa4ee, near ? 1 : 0.55, near ? 2 : 1);
    }
  },
  criticalGuard(art, enemy, t) {
    const y = enemy.y + 8 - height(enemy) * 0.5;
    const wide = Math.abs(Math.cos(t * 2.2));
    for (const [dx, dy] of [[0, -3], [-1, -2], [1, -2], [-2, -1], [2, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) art.top(enemy.x + 30 + dx * P * wide, y + dy * P, dy < -1 ? 0xffffff : 0xc89aff, 0.9);
  },
  regenerating(art, enemy, t, seed) {
    for (let i = 0; i < 4; i++) {
      const life = (t * 0.7 + i / 4 + seed) % 1;
      art.plus(enemy.x + [-22, 14, -8, 24][i], enemy.y + 8 - life * height(enemy), 0x6dff7a, 1 - life);
    }
  },
  armourBreak(art, enemy, t, seed) {
    for (let i = 0; i < 4; i++) {
      const life = (t * 1.1 + i / 4 + seed) % 1;
      art.top(enemy.x + (i - 1.5) * 12, enemy.y - 28 + life * life * 40, i % 2 ? 0xff9a3c : 0xd8d8e0, 1 - life, i % 2 ? 1 : 2);
    }
  },
  // Quanto menos Vida, mais vapor
  berserker(art, enemy, t, seed) {
    const heat = enemy.rage ?? 0;
    for (let i = 0; i < 2 + heat * 8; i++) {
      const life = (t * 1.3 + i * 0.37 + seed) % 1;
      art.top(enemy.x + Math.sin(i * 2.4) * 18, enemy.y + 14 - height(enemy) * (0.8 + life * 0.6), i % 2 ? 0xff5040 : 0xffe0d0, 0.8 * (1 - life), 1 + Math.round(life));
    }
  },
  executioner(art, enemy, t) { // a lâmina em cima da cabeça
    const y = enemy.y + 6 - height(enemy) * 1.12 + Math.round(Math.sin(t * 3)) * P;
    for (let row = 0; row < 4; row++) for (let i = -row; i <= row; i++) art.top(enemy.x - 2 + i * P, y + row * P - 10, row === 3 ? 0xffffff : 0xb01830, 1);
  },
  vampire(art, enemy, t, seed) {
    for (let i = 0; i < 6; i++) {
      const life = (t * 0.9 + i / 6 + seed) % 1;
      art.top(enemy.x + (i - 2.5) * 9, enemy.y + 10 - height(enemy) * (0.8 - life * 0.8), i % 3 ? 0xd01838 : 0xff7a8a, 1 - life * 0.6, life > 0.4 ? 2 : 1);
    }
  },
  sentinel(art, enemy, t) { // o escudo na frente
    const x = enemy.x - 24, y = enemy.y + 8 - height(enemy) * 0.5 + Math.sin(t * 2.5) * 3;
    for (let row = 0; row < 6; row++) {
      const half = row < 3 ? 2 : 5 - row;
      for (let i = -half; i <= half; i++) art.top(x + i * P, y + row * P - 8, Math.abs(i) === half || row === 0 ? 0xdfe6ff : 0x5a78c8, 1);
    }
  },
  auraSpeed: aura(() => 0x4dffea, 0), auraDamage: aura(() => 0xff4a3c, 1), auraShield: aura(() => 0x3a8cff, 2),
  auraResist: aura((i) => [ELEMENT.fire, ELEMENT.cold, ELEMENT.lightning][i % 3], 3),
  protector(art, enemy, t) { // o escudo dourado gira em cima da cabeça
    const y = enemy.y - height(enemy) * 1.02, wide = Math.abs(Math.cos(t * 2));
    for (let row = 0; row < 5; row++) { const half = row < 3 ? 2 : 4 - row; for (let i = -half; i <= half; i++) art.top(enemy.x - 2 + i * P * wide, y + row * P - 8, i === 0 || row === 1 ? 0xffffff : 0xffc62a); }
  },
  healer(art, enemy, t) {
    const beat = 0.6 + 0.4 * Math.sin(t * 5);
    for (let i = -2; i <= 2; i++) { art.top(enemy.x - 2 + i * P, enemy.y - height(enemy), i ? 0x3de05a : 0xffffff, beat); art.top(enemy.x - 2, enemy.y - height(enemy) + i * P, i ? 0x3de05a : 0xffffff, beat); }
    art.ring(enemy, 30, 12, 0x6dff7a, t, 0.5);
  },
  necromancer(art, enemy, t, seed) {
    art.ring(enemy, 34, 14, 0xa050ff, -t, 0.8);
    for (let i = 0; i < 7; i++) {
      const life = (t * 0.8 + i / 7 + seed) % 1;
      art.top(enemy.x + Math.sin(i * 2 + t * 2) * 26, enemy.y + 12 - life * height(enemy) * 1.2, i % 3 ? 0xa050ff : 0x9dff6a, 1 - life, life < 0.4 ? 2 : 1);
    }
  },
  soulEater(art, enemy, t) {
    const count = Math.min(10, 2 + Math.ceil((enemy.souls ?? 0) / 2));
    for (let i = 0; i < count; i++) {
      const angle = t * 2 + i / count * TAU;
      const [x, y] = [enemy.x + Math.cos(angle) * 30, enemy.y - height(enemy) * 0.3 + Math.sin(angle) * 16];
      const draw = Math.sin(angle) < 0 ? 'low' : 'top';
      art[draw](x, y, 0xbfe8ff, 0.9, 2); art[draw](x - Math.cos(angle + 1.5) * 8, y - Math.sin(angle + 1.5) * 5, 0x6fb8ff, 0.5);
    }
  },
  coward(art, enemy, t) { // pontinhos ligam ele ao bando
    for (const other of enemy.pack?.members ?? []) {
      if (other === enemy || !other.active) continue;
      for (let i = 0; i < 5; i++) { const at = (i / 5 + t * 0.6) % 1; art.low(enemy.x + (other.x - enemy.x) * at, enemy.y + 10 + (other.y - enemy.y) * at, 0xffe27a, 0.55); }
    }
  },
  champion(art, enemy, t) { // a coroa
    const y = enemy.y + 2 - height(enemy) * 1.05 + Math.round(Math.sin(t * 3)) * 2;
    for (let i = -3; i <= 3; i++) { art.top(enemy.x - 2 + i * P, y, 0xffc62a); art.top(enemy.x - 2 + i * P, y - P, 0xffe27a); if (i % 3 === 0) art.top(enemy.x - 2 + i * P, y - P * 2, Math.floor(t * 6 + i) % 3 ? 0xffe27a : 0xffffff); }
  },
  union(art, enemy, t) {
    for (let i = 0; i < 2 + (enemy.union ?? 0); i++) { const angle = -t * 3 + i * 1.3; art.low(enemy.x + Math.cos(angle) * 24, enemy.y + 12 + Math.sin(angle) * 8, 0xff8ad8, 0.9, 2); }
  },
  // Quase não está aqui: só quem entra no anel acerta
  intangible: both(reach(MOD_RULES.intangible.range, 0xa8c8ff, 0.3), (art, enemy, t) => { for (let i = 0; i < 8; i++) art.top(enemy.x + Math.sin(i * 2.2 + t * 3) * 20, enemy.y + 12 - i / 8 * height(enemy), 0xd8e8ff, 0.5 + 0.4 * Math.sin(t * 7 + i)); }),
  manaSiphon(art, enemy, t) { // raios correndo dentro do anel
    const { from, to } = MOD_RULES.manaSiphon;
    for (let i = 0; i < 44; i++) {
      const angle = i / 44 * TAU + t * 0.9, far = from + (to - from) * ((i * 0.37 + t * 1.5) % 1);
      art.low(enemy.x + Math.cos(angle) * far, enemy.y + Math.sin(angle) * far, i % 5 ? 0x4a7aff : 0xffffff, 0.85, i % 3 ? 1 : 2);
    }
    for (const edge of [from, to]) for (let i = 0; i < 24; i++) art.low(enemy.x + Math.cos(i / 24 * TAU) * edge, enemy.y + Math.sin(i / 24 * TAU) * edge, 0x2a4ad8, 0.9);
  },
  flaskSiphon: both(reach(MOD_RULES.flaskSiphon.range - 8, 0xff9a3c, -0.5), (art, enemy, t) => { // a garrafinha vazia
    const x = enemy.x + 24, y = enemy.y - height(enemy) * 0.5 + Math.sin(t * 4) * 4;
    for (let row = 0; row < 5; row++) for (let i = row < 2 ? 0 : -1; i <= (row < 2 ? 0 : 1); i++) art.top(x + i * P, y + row * P, row === 4 && Math.floor(t * 3) % 2 ? 0xff9a3c : 0xd8f4ff);
  }),
  reaper: both(reach(MOD_RULES.reaper.range, 0xb0102a, 0.4), (art, enemy, t) => { // a foice
    const x = enemy.x + 22, y = enemy.y + 14 - height(enemy) * 1.15 + Math.sin(t * 2.5) * 3;
    for (let i = 0; i < 9; i++) art.top(x, y + i * P, 0x8a6a4a);
    for (const [dx, dy] of [[0, 0], [-1, 0], [-2, 0], [-3, 1], [-4, 2], [-5, 4], [-1, 1], [-2, 1], [-4, 3]]) art.top(x + dx * P, y + dy * P, dy > 1 ? 0xffffff : 0xd8e0f0);
  }),
  timeBubble(art, enemy, t) { // um relógio do tamanho da bolha
    const radius = MOD_RULES.timeBubble.range;
    art.under.fillStyle(0x3a6aa8, 0.16).fillCircle(enemy.x, enemy.y, radius);
    for (let i = 0; i < 12; i++) art.low(enemy.x + Math.cos(i / 12 * TAU) * (radius - 6), enemy.y + Math.sin(i / 12 * TAU) * (radius - 6), i % 3 ? 0x8ad0ff : 0xffffff, 1, i % 3 ? 1 : 2);
    for (const [speed, long] of [[0.9, 0.8], [0.15, 0.5]]) for (let i = 2; i < 12 * long; i++) art.low(enemy.x + Math.cos(t * speed) * i * radius / 12, enemy.y + Math.sin(t * speed) * i * radius / 12, 0x8ad0ff, 0.7);
  },
  slowAura: both(reach(MOD_RULES.slowAura.range + 6, 0x6a8ad8, -0.25), (art, enemy, t) => { for (let i = 0; i < 6; i++) art.low(enemy.x + Math.cos(i / 6 * TAU - t) * 26, enemy.y + 12 + Math.sin(i / 6 * TAU - t) * 9, i % 2 ? 0x9ab0e8 : 0x4a5a98, 1, 2); }),
  furious(art, enemy, t) {
    const hot = enemy.fury > 0;
    for (let i = 0; i < (hot ? 14 : 3); i++) { const life = (t * 2 + i * 0.31) % 1; art.top(enemy.x + Math.sin(i * 2.7) * 22, enemy.y + 12 - life * height(enemy) * 1.1, i % 3 ? 0xff3a24 : 0xffd23f, 1 - life, hot ? 2 : 1); }
  },
  oppressor: both(reach(MOD_RULES.oppressor.range - 16, 0x8a3ad8, 0.6), (art, enemy, t) => { // setas para baixo
    for (let i = 0; i < 3; i++) { const life = (t * 1.2 + i / 3) % 1; for (const [dx, dy] of [[-2, 0], [-1, 1], [0, 2], [1, 1], [2, 0]]) art.top(enemy.x - 2 + dx * P, enemy.y + 6 - height(enemy) * (1.35 - life * 0.4) + dy * P, 0xb45aff, 1 - life); }
  }),
  blastFire: juggle(ELEMENT.fire), blastCold: juggle(ELEMENT.cold), blastLightning: juggle(ELEMENT.lightning),
  deathBlast(art, enemy, t) { // o pavio aceso
    const y = enemy.y + 10 - height(enemy);
    for (let i = 0; i < 4; i++) art.top(enemy.x + i * 3, y - i * P, 0xc8b890);
    art.star(enemy.x + 12, y - 16, Math.floor(t * 12) % 2 ? 0xffee6a : 0xff7a2c, 1);
  },
  orbs(art, enemy, t) {
    for (let i = 0; i < 3; i++) { const angle = t * 3 + i * TAU / 3; art[Math.sin(angle) < 0 ? 'low' : 'top'](enemy.x - 4 + Math.cos(angle) * 26, enemy.y - height(enemy) * 0.35 + Math.sin(angle) * 12, i ? 0xff3a3a : 0xffc62a, 1, 2); }
  },
  bombardier(art, enemy, t) { // o canhão no ombro, soltando fumaça
    for (let i = 0; i < 4; i++) art.top(enemy.x + 10 + i * P, enemy.y + 12 - height(enemy) * 0.85 - i * P, 0x6a7088, 1, 2);
    const life = (t * 0.9) % 1;
    art.top(enemy.x + 26 + life * 8, enemy.y - 4 - height(enemy) * 0.85 - life * 26, 0xc8c8d0, 0.8 * (1 - life), 2);
  },
  // As luzes de pinball acendem conforme ela enche
  barrier(art, enemy, t) {
    const state = enemy.barrier;
    if (!state || state.back > 0) return;
    const full = state.held / (enemy.type.hp * MOD_RULES.barrier.holds / 100);
    const fast = state.held > 0 ? 6 + (1 - state.left / MOD_RULES.barrier.time) * 22 : 3;
    for (let i = 0; i < 24; i++) {
      const angle = i / 24 * TAU - Math.PI / 2;
      const on = i / 24 < full, flash = Math.floor(t * fast + i) % 2;
      art.top(enemy.x - 4 + Math.cos(angle) * 34, enemy.y + 12 - height(enemy) * 0.5 + Math.sin(angle) * height(enemy) * 0.68, on ? (flash ? 0xffffff : 0xff3a24) : flash ? 0xffc62a : 0x8a4a1a, 1, on ? 2 : 1);
    }
    if (state.held > 0) reach(MOD_RULES.barrier.radius, 0xff3a24, 1)(art, enemy, t);
  },
  detonator(art, enemy, t) { // caveira em cima
    const x = enemy.x - 2, y = enemy.y - height(enemy) + Math.round(Math.sin(t * 3)) * 2;
    for (let row = 0; row < 4; row++) for (let i = -2; i <= 2; i++) if (row < 3 || i % 2 === 0) art.top(x + i * P, y + row * P - 6, row === 1 && Math.abs(i) === 1 ? 0xff5a24 : 0xf0ead8);
  },
  chameleon(art, enemy, t) {
    const color = ELEMENT[MOD_RULES.chameleon.order[enemy.face ?? 0]];
    for (let i = 0; i < 12; i++) { const life = (t * 0.9 + i / 12) % 1; art.top(enemy.x + Math.cos(i * 2.1 + t * 2) * 22, enemy.y + 14 - life * height(enemy) * 1.1, i % 4 ? color : 0xffffff, 1 - life * 0.6, 2); }
  },
  repeater(art, enemy, t) {
    if (enemy.stuck > 0) { for (let i = 0; i < 3; i++) art.star(enemy.x + Math.cos(t * 5 + i * TAU / 3) * 20, enemy.y + 6 - height(enemy) + Math.sin(t * 5 + i * TAU / 3) * 6, 0xffe27a, 1); return; } // tonto: a hora de bater
    for (let i = 0; i < 3; i++) for (const [dx, dy] of [[0, -1], [1, 0], [0, 1]]) art.top(enemy.x - 14 + i * 12 + dx * P, enemy.y - height(enemy) + dy * P, Math.floor(t * 8) % 3 === i ? 0xffffff : 0xff8a3c);
  },
  clones(art, enemy, t) { for (const side of [-1, 1]) for (let i = 0; i < 6; i++) art.low(enemy.x + side * (20 + Math.sin(t * 4) * 5) + (i % 2) * 4, enemy.y + 12 - i * height(enemy) * 0.16, 0xb49aff, 0.7, 2); },
  lastGasp(art, enemy, t, seed) { for (let i = 0; i < 5; i++) { const life = (t * 0.6 + i / 5 + seed) % 1; art.top(enemy.x + Math.sin(t * 2 + i * 1.8) * 16, enemy.y - height(enemy) * (0.5 + life * 0.8), 0x8ff0ff, 0.9 * (1 - life), 2); } }
};

export class MonsterArt {
  constructor(scene) {
    this.scene = scene;
    this.under = scene.add.graphics().setDepth(7.5);
    this.over = scene.add.graphics().setDepth(11.5);
    this.time = 0;
  }

  // Um bloco, embaixo ou em cima dos monstros
  low(x, y, color, alpha = 1, size = 1) { this.under.fillStyle(color, alpha).fillRect(snap(x), snap(y), P * size, P * size); }
  top(x, y, color, alpha = 1, size = 1) { this.over.fillStyle(color, alpha).fillRect(snap(x), snap(y), P * size, P * size); }
  plus(x, y, color, alpha) { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) this.top(x + dx * P, y + dy * P, color, alpha); }
  star(x, y, color, reach) { for (let i = -reach; i <= reach; i++) { this.top(x + i * P, y, color, 1); this.top(x, y + i * P, color, 1); } }

  update(delta, enemies) {
    this.time += delta / 1000;
    this.under.clear(); this.over.clear();
    const view = this.scene.cameras.main.worldView;
    for (const enemy of enemies) {
      const wide = enemy.share === 1 && enemy.mods.size ? 200 : 60; // a aura aparece antes do dono
      if (enemy.x < view.x - wide || enemy.x > view.right + wide || enemy.y < view.y - wide || enemy.y > view.bottom + wide + 60) continue;
      enemy.seed ??= Math.random();
      if (enemy.ward > 0) this.dome(enemy);
      for (const id of enemy.blessed ?? []) this.low(enemy.x - 14 + [...enemy.blessed].indexOf(id) * 8, enemy.y + 18, AURA_COLORS[id], 0.9, 1);
      if (!enemy.mods.size) continue;
      if (enemy.share < 1) this.small(enemy); else for (const id of enemy.mods) LOOKS[id]?.(this, enemy, this.time, enemy.seed);
    }
  }

  // Quem herdou do raro: só um brilho no pé
  small(enemy) {
    const pulse = 0.35 + 0.25 * Math.sin(this.time * 4 + enemy.seed * TAU);
    for (let i = 0; i < 6; i++) this.low(enemy.x + Math.cos(i / 6 * TAU) * 20, enemy.y + 12 + Math.sin(i / 6 * TAU) * 7, 0xffe08a, pulse);
  }

  fade(view, duration, extra = {}) { this.scene.tweens.add({ targets: view, alpha: 0, duration, ...extra, onComplete: () => view.destroy() }); }

  // Um anel no pé
  ring(enemy, wide, tall, color, t, alpha) {
    for (let i = 0; i < 14; i++) { const angle = i / 14 * TAU + t; this.low(enemy.x + Math.cos(angle) * wide, enemy.y + 10 + Math.sin(angle) * tall, color, alpha * (i % 2 ? 0.5 : 1)); }
  }

  // Protegido: a redoma dourada
  dome(enemy) {
    for (let i = 0; i < 18; i++) {
      const angle = i / 18 * TAU;
      const shine = (i + Math.floor(this.time * 14)) % 6 === 0;
      this.top(enemy.x - 2 + Math.cos(angle) * 27, enemy.y + 14 - height(enemy) * 0.5 + Math.sin(angle) * height(enemy) * 0.6, shine ? 0xffffff : 0xffc62a, 0.9, shine ? 2 : 1);
    }
  }

  // A onda que sai do raro até a borda
  wave(from, radius, color) {
    const count = 40;
    for (let i = 0; i < count; i++) {
      const angle = i / count * TAU;
      const bit = this.scene.add.rectangle(from.x, from.y, P * 2, P * 2, i % 4 ? color : 0xffffff).setDepth(8.2);
      this.fade(bit, 520, { x: from.x + Math.cos(angle) * radius, y: from.y + Math.sin(angle) * radius, ease: 'Cubic.easeOut' });
    }
  }

  say(at, text, color) {
    const view = pixelText(this.scene, at.x, at.y - 44, text, color, 1).setDepth(31);
    this.fade(view, 1000, { y: at.y - 80 });
  }

  fly(from, to, color, { count = 1, size = 2, duration = 380 } = {}) {
    for (let i = 0; i < count; i++) {
      const bit = this.scene.add.rectangle(from.x, from.y - 10, P * size, P * size, i % 3 ? color : 0xffffff).setDepth(12);
      this.scene.tweens.add({ targets: bit, x: to.x, y: to.y - 20, duration, delay: i * 35, ease: 'Quad.easeIn', onComplete: () => bit.destroy() });
    }
  }
  soul(from, to, color = 0x9fdcff) { this.fly(from, to, color, { count: 4 }); }
  link(from, to) { this.fly(from, to, 0xffe27a, { count: 2, size: 1, duration: 160 }); }
  // O Necromante levanta um corpo
  raise(from, to) {
    this.fly(from, to, 0xa050ff, { count: 6, duration: 260 });
    this.burst(to.x, to.y, [0xa050ff, 0x9dff6a, 0xe0c0ff], { count: 10, angle: -Math.PI / 2, wide: 1.4, reach: 50, duration: 480 });
  }

  // Fogos de artifício do tamanho certo da área
  explosion(x, y, radius, color) {
    const flash = this.scene.add.circle(x, y, radius, color, 0.55).setDepth(8.3).setScale(0.4);
    this.fade(flash, 260, { scale: 1 });
    this.burst(x, y, [color, 0xffffff, 0xffd23f], { count: 22, reach: radius, duration: 420, size: 2 });
  }

  // O morteiro sobe e cai na marca
  shell(from, to, duration) {
    const view = this.scene.add.rectangle(from.x, from.y - 50, P * 3, P * 3, 0x2a2c3a).setStrokeStyle(2, 0xff7a2c).setDepth(13);
    const path = { t: 0 };
    this.scene.tweens.add({
      targets: path, t: 1, duration,
      onUpdate: () => view.setPosition(from.x + (to.x - from.x) * path.t, from.y - 50 + (to.y - from.y + 50) * path.t - Math.sin(path.t * Math.PI) * 170).setRotation(path.t * 9),
      onComplete: () => view.destroy()
    });
  }

  // Os vultos do Veloz
  trail(enemy) {
    if (!enemy.sprite || this.time * 1000 < (enemy.nextTrail ?? 0) || Math.hypot(enemy.body.velocity.x, enemy.body.velocity.y) < 20) return;
    enemy.nextTrail = this.time * 1000 + TRAIL;
    const { sprite } = enemy;
    const ghost = this.scene.add.image(enemy.x + sprite.x, enemy.y + sprite.y, sprite.texture.key, sprite.frame.name).setOrigin(0.5, 1)
      .setDisplaySize(sprite.displayWidth, sprite.displayHeight).setTint(0x6affea).setAlpha(0.4).setDepth(8.5);
    this.fade(ghost, 320);
  }

  // Blocos que voam e somem
  burst(x, y, colors, { count = 8, reach = 30, angle = null, wide = TAU, duration = 300, size = 2, depth = 12 } = {}) {
    for (let i = 0; i < count; i++) {
      const way = (angle ?? 0) + (Math.random() - 0.5) * wide;
      const far = reach * (0.5 + Math.random() * 0.7);
      const bit = this.scene.add.rectangle(snap(x), snap(y), P * size, P * size, colors[i % colors.length]).setDepth(depth);
      this.fade(bit, duration, { x: x + Math.cos(way) * far, y: y + Math.sin(way) * far, ease: 'Quad.easeOut' });
    }
  }

  clang(enemy) { this.burst(enemy.x, enemy.y - height(enemy) * 0.35, [0xffffff, 0xffe27a, 0xb8c8e0], { count: 7 }); }

  // Gotas saem de quem apanhou e vão para o vampiro
  drain(from, enemy) {
    for (let i = 0; i < 5; i++) {
      const bit = this.scene.add.rectangle(from.x + (Math.random() - 0.5) * 20, from.y + (Math.random() - 0.5) * 20, P * 2, P * 2, i % 2 ? 0xd01838 : 0xff6a80).setDepth(12);
      this.scene.tweens.add({ targets: bit, x: enemy.x, y: enemy.y - 40, duration: 260 + i * 50, ease: 'Quad.easeIn', onComplete: () => bit.destroy() });
    }
  }
}
