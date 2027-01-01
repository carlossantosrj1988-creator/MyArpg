import { settings } from '../systems/Settings.js';
import { getItemBase } from '../items/generateItem.js';

// O golpe acertou: o respingo de sempre e, no crítico, a mesma habilidade com o desenho mais extravagante.
// É só desenho: não muda área, dano nem tempo, não para o jogo e fica embaixo das marcas de perigo.
const P = 4;
const TAU = Math.PI * 2;
const MOST = 170; // blocos no ar ao mesmo tempo: passou disso, o crítico sai discreto, para não travar o celular
const STAINS = 40;
const BLUNT = new Set(['staff', 'sceptre']);
const COLORS = {
  blood: [0xff2038, 0xc00c24, 0xff6a78, 0x8a0618], fire: [0xff7a2c, 0xffd23f, 0xff3a1a, 0xffffff], cold: [0x7fe4ff, 0xffffff, 0x3aa8ff, 0xc8f4ff],
  lightning: [0xffee6a, 0xffffff, 0xffc62a, 0x9adcff], chaos: [0xb45aff, 0xff5ae0, 0x6aff8a, 0xe0b0ff], chips: [0xffd23f, 0xc8b090, 0xffffff, 0x8a7458]
};
// O corte crítico sai colorido: por fora, no meio e a beirada
const SLASH = {
  physical: [0xff2a8a, 0xffc62a, 0xffffff], fire: [0xff3a1a, 0xffb02a, 0xffffff], cold: [0x3a7aff, 0x7fe4ff, 0xffffff],
  lightning: [0xff9a1a, 0xffee6a, 0xffffff], chaos: [0x6a2aff, 0xff5ae0, 0xffffff]
};

export const getMainDamage = ({ damage }) => Object.entries(damage).sort(([, a], [, b]) => b[0] + b[1] - a[0] - a[1])[0]?.[0] ?? 'physical';

export class CriticalArt {
  constructor(scene) { Object.assign(this, { scene, flying: 0, stains: [] }); }

  bit(x, y, color, size, duration, to, depth = 12, ease = 'Quad.easeOut') {
    const view = this.scene.add.rectangle(x, y, P * size, P * size, color).setDepth(depth);
    this.flying++;
    this.scene.tweens.add({ targets: view, duration, ease, ...to, onComplete: () => { this.flying--; view.destroy(); } });
  }

  // from: quem bateu
  hit(enemy, attack, from, critical) {
    const angle = from ? Math.atan2(enemy.y - from.y, enemy.x - from.x) : Math.random() * TAU;
    const kind = getMainDamage(attack);
    const at = { x: enemy.x, y: enemy.y - 18 * (enemy.type.scale ?? 1) };
    if (!critical) { this.splash(at, angle, kind); return; }
    if (!settings.criticals || this.flying > MOST) { this.discreet(at); return; }
    if (attack.mode === 'melee' && from && attack.delivery !== 'area') this.slash(from, angle, attack.range, SLASH[kind]);
    this[kind === 'physical' ? (BLUNT.has(attack.item && getItemBase(attack.item)?.item) ? 'crush' : 'blood') : kind](at, angle, attack.mode !== 'melee');
  }

  // Golpe comum: um respingo pequeno
  splash({ x, y }, angle, kind) {
    if (this.flying > MOST) return;
    const colors = COLORS[kind === 'physical' ? 'blood' : kind];
    for (let i = 0; i < 3; i++) {
      const way = angle + (Math.random() - 0.5) * 1.4, far = 12 + Math.random() * 12;
      this.bit(x, y, colors[i], 1, 200, { x: x + Math.cos(way) * far, y: y + Math.sin(way) * far, alpha: 0 });
    }
  }

  // Animação desligada: só uma estrelinha
  discreet({ x, y }) {
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) this.bit(x + dx * P, y - 14 + dy * P, dx || dy ? 0xffd23f : 0xffffff, 1, 320, { y: y - 26 + dy * P, alpha: 0 });
  }

  // Três arcos brilhantes por cima do mesmo corte, com a mesma medida
  slash(from, angle, range, colors) {
    const view = this.scene.add.graphics().setDepth(12).setPosition(from.x, from.y);
    const reach = range + 14;
    colors.forEach((color, i) => {
      view.lineStyle([14, 8, 4][i], color, [0.75, 0.9, 1][i]);
      view.beginPath().arc(0, 0, reach - [12, 7, 2][i], angle - 0.75 + i * 0.06, angle + 0.75 - i * 0.06).strokePath();
    });
    this.scene.tweens.add({ targets: view, alpha: 0, duration: 240, ease: 'Quad.easeIn', onUpdate: () => from.active && view.setPosition(from.x, from.y), onComplete: () => view.destroy() });
    for (let i = 0; i < 9; i++) { // faíscas coloridas na linha do corte
      const way = angle - 0.7 + i * 0.175, x = from.x + Math.cos(way) * reach, y = from.y + Math.sin(way) * reach;
      this.bit(x, y, colors[i % 3], 1 + i % 2, 300, { x: x + Math.cos(way) * 22, y: y + Math.sin(way) * 22, alpha: 0 });
    }
  }

  // Jorra na direção do golpe, cai e mancha o chão. No tiro, sai pelas costas, mais fino e mais longe
  blood({ x, y }, angle, shot) {
    const wide = shot ? 0.5 : 1.1, far = shot ? 105 : 78;
    for (let i = 0; i < 20; i++) {
      const way = angle + (Math.random() - 0.5) * wide, reach = far * (0.3 + Math.random() * 0.8);
      const end = { x: x + Math.cos(way) * reach, y: y + 20 + Math.sin(way) * reach * 0.8 };
      this.bit(x, y, COLORS.blood[i % 4], i % 3 ? 2 : 1, 260 + i * 9, end, 12, 'Cubic.easeOut');
      if (i % 4 === 0) this.stain(end.x, end.y);
    }
    if (shot) this.spark(x, y, [0xffffff, 0xffd23f]);
  }

  stain(x, y) {
    const view = this.scene.add.rectangle(Math.round(x / P) * P, Math.round(y / P) * P, P * (2 + Math.round(Math.random() * 2)), P * 2, 0x7a0a1c, 0.75).setDepth(5.5);
    this.stains.push(view);
    this.scene.tweens.add({ targets: view, alpha: 0, delay: 2500, duration: 1200, onComplete: () => { this.stains.splice(this.stains.indexOf(view), 1); view.destroy(); } });
    if (this.stains.length > STAINS) this.stains[0].setVisible(false);
  }

  spark(x, y, colors) { for (let i = 0; i < 8; i++) { const way = i / 8 * TAU; this.bit(x, y, colors[i % 2], i % 2 ? 1 : 2, 200, { x: x + Math.cos(way) * 26, y: y + Math.sin(way) * 26, alpha: 0 }); } }

  // Lascas e poeira: sobem e caem
  crush({ x, y }, angle) {
    this.spark(x, y, [0xffffff, 0xffd23f]);
    for (let i = 0; i < 14; i++) {
      const way = angle + (Math.random() - 0.5) * 2.4, far = 30 + Math.random() * 45;
      this.bit(x, y, COLORS.chips[i % 4], 1 + i % 3, 360, { x: x + Math.cos(way) * far, y: y + 22 + Math.sin(way) * far * 0.6, angle: 180 }, 12, 'Back.easeOut');
    }
    for (let i = 0; i < 8; i++) this.bit(x + (i - 3.5) * 8, y + 22, 0xa89878, 2, 420, { x: x + (i - 3.5) * 17, y: y + 12, alpha: 0 }, 8);
  }

  fire({ x, y }) { // labareda
    for (let i = 0; i < 24; i++) this.bit(x + (Math.random() - 0.5) * 34, y + 20 - Math.random() * 14, COLORS.fire[i % 4], 1 + i % 3, 300 + i * 12, { x: x + (Math.random() - 0.5) * 46, y: y - 30 - Math.random() * 50, scale: 0.2 });
  }

  cold({ x, y }) { // estilhaços para todo lado
    for (let i = 0; i < 16; i++) { const way = i / 16 * TAU + Math.random() * 0.3, far = 40 + Math.random() * 34; this.bit(x, y, COLORS.cold[i % 4], i % 2 ? 2 : 3, 380, { x: x + Math.cos(way) * far, y: y + Math.sin(way) * far, scale: 0.25, angle: 90 }, 12, 'Cubic.easeOut'); }
  }

  lightning({ x, y }) { // salta pelo corpo
    const view = this.scene.add.graphics().setDepth(12);
    const draw = () => {
      view.clear();
      for (let bolt = 0; bolt < 4; bolt++) {
        let [px, py] = [x + (Math.random() - 0.5) * 40, y - 34];
        for (let step = 0; step < 9; step++) { view.fillStyle(COLORS.lightning[(bolt + step) % 4], 1).fillRect(Math.round(px / P) * P, Math.round(py / P) * P, P * (step % 3 ? 1 : 2), P * 2); px += (Math.random() - 0.5) * 22; py += 8; }
      }
    };
    const path = { t: 0 };
    let last = -1;
    this.scene.tweens.add({ targets: path, t: 5, duration: 300, onUpdate: () => { if (Math.floor(path.t) !== last) { last = Math.floor(path.t); draw(); } }, onComplete: () => view.destroy() });
    this.spark(x, y, [0xffffff, 0xffee6a]);
  }

  chaos({ x, y }) { // bolhas que giram para fora
    for (let i = 0; i < 18; i++) { const way = i / 18 * TAU; this.bit(x + Math.cos(way) * 8, y + Math.sin(way) * 8, COLORS.chaos[i % 4], 1 + i % 3, 420, { x: x + Math.cos(way + 1.2) * 54, y: y + Math.sin(way + 1.2) * 46, scale: 0.3 }); }
  }
}
