// Os desenhos dos modificadores em cima e embaixo dos monstros, em blocos de pixel. Só desenho: não mexe em nada da luta.
const P = 4; // lado do bloco
const TAU = Math.PI * 2;
const snap = (value) => Math.round(value / P) * P;
const ELEMENT = { fire: 0xff7a2c, cold: 0x7fe4ff, lightning: 0xffee6a, chaos: 0xb45aff, physical: 0xe8d8c0 };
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
  }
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
      if (!enemy.mods.size || enemy.x < view.x - 60 || enemy.x > view.right + 60 || enemy.y < view.y - 60 || enemy.y > view.bottom + 130) continue;
      enemy.seed ??= Math.random();
      if (enemy.share < 1) this.small(enemy); else for (const id of enemy.mods) LOOKS[id]?.(this, enemy, this.time, enemy.seed);
    }
  }

  // Quem herdou do raro: só um brilho no pé
  small(enemy) {
    const pulse = 0.35 + 0.25 * Math.sin(this.time * 4 + enemy.seed * TAU);
    for (let i = 0; i < 6; i++) this.low(enemy.x + Math.cos(i / 6 * TAU) * 20, enemy.y + 12 + Math.sin(i / 6 * TAU) * 7, 0xffe08a, pulse);
  }

  fade(view, duration, extra = {}) { this.scene.tweens.add({ targets: view, alpha: 0, duration, ...extra, onComplete: () => view.destroy() }); }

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
