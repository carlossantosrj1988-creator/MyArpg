import { pixelText } from './pixelText.js';

export const ENERGY_COLORS = Object.freeze({
  fire: 0xff8a3c, cold: 0x6fd8e8, lightning: 0xfff0b0, shockwave: 0xffe2a0, wind: 0xbfffe8, phantasm: 0xbfd0ff, gluttony: 0xff8ad8
});

// Desenhos provisórios dos efeitos dos suportes
export class SupportArt {
  constructor(scene) { this.scene = scene; }

  fade(view, duration, extra = {}) {
    this.scene.tweens.add({ targets: view, alpha: 0, duration, ...extra, onComplete: () => view.destroy() });
  }

  ring(x, y, radius, color, alpha) {
    const view = this.scene.add.circle(x, y, radius, color, alpha * 0.5).setStrokeStyle(3, color, 0.9).setDepth(8).setScale(0.3);
    this.fade(view, 260, { scale: 1 });
  }

  // A área do Ataque Elemental: chamas, cristais ou raios até a beirada
  field(x, y, radius, element) { this.scene.combatEffects.fx.field(x, y, radius, element); }

  dust(x, y, color) {
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const view = this.scene.add.rectangle(x, y, 4, 4, i % 2 ? 0x8a8070 : color).setDepth(8);
      this.fade(view, 260, { x: x + Math.cos(angle) * 20, y: y + Math.sin(angle) * 14 });
    }
  }

  say(at, text, color) {
    const view = pixelText(this.scene, at.x, at.y - 44, text, color, 1).setDepth(31);
    this.fade(view, 900, { y: at.y - 84 });
  }

  // O golpe do ancestral: um corte azulado no alvo
  ancestor(enemy, angle) {
    const view = this.scene.add.graphics().setDepth(12).setPosition(enemy.x - Math.cos(angle) * 40, enemy.y - Math.sin(angle) * 40);
    view.fillStyle(0x9fc4ff, 0.6);
    view.slice(0, 0, 62, angle - 0.9, angle + 0.9, false).fillPath();
    this.fade(view, 190);
  }

  // Sobe e cai: um ponto fazendo arco
  lob(from, to, color, duration) {
    const view = this.scene.add.circle(from.x, from.y, 7, color).setDepth(13);
    const start = { x: from.x, y: from.y }, path = { t: 0 };
    this.scene.tweens.add({
      targets: path, t: 1, duration,
      onUpdate: () => view.setPosition(start.x + (to.x - start.x) * path.t, start.y + (to.y - start.y) * path.t - Math.sin(path.t * Math.PI) * 130),
      onComplete: () => view.destroy()
    });
  }

  bolt(from, to) {
    const view = this.scene.add.graphics().setDepth(12);
    view.lineStyle(3, ENERGY_COLORS.lightning, 1).beginPath().moveTo(from.x, from.y);
    for (let i = 1; i < 5; i++) {
      view.lineTo(from.x + (to.x - from.x) * i / 5 + (Math.random() - 0.5) * 22, from.y + (to.y - from.y) * i / 5 + (Math.random() - 0.5) * 22);
    }
    view.lineTo(to.x, to.y).strokePath();
    this.fade(view, 180);
  }

  mirage(x, y) {
    const { add } = this.scene;
    return add.container(x, y, [add.circle(0, 0, 16, 0x8fe3ff, 0.4).setStrokeStyle(2, 0xd8f6ff, 0.8), add.circle(14, 0, 4, 0xffffff, 0.7)]).setDepth(9);
  }

  phantasm(x, y) {
    const { add } = this.scene;
    const view = add.container(x, y, [
      add.triangle(0, 9, 0, 0, 18, 0, 9, 16, ENERGY_COLORS.phantasm, 0.5), add.circle(0, -2, 10, ENERGY_COLORS.phantasm, 0.65),
      add.rectangle(-4, -3, 3, 4, 0x10143a), add.rectangle(4, -3, 3, 4, 0x10143a)
    ]).setDepth(12);
    return view;
  }

  spark(x, y) {
    return this.scene.add.star(x, y, 4, 4, 13, ENERGY_COLORS.lightning).setStrokeStyle(2, 0x7fa8ff).setDepth(12);
  }

  wind(x, y) {
    return this.scene.add.star(x, y, 3, 7, 22, ENERGY_COLORS.wind, 0.55).setStrokeStyle(2, 0xffffff, 0.7).setDepth(12);
  }

  totem(x, y, spell) {
    const { add } = this.scene;
    const tone = spell ? 0xb98cff : 0xffd98a;
    const view = add.container(x, y, [
      add.ellipse(0, 16, 34, 12, 0x000000, 0.35), add.rectangle(0, 2, 18, 30, 0x4a3a5c).setStrokeStyle(2, 0x1a1228),
      add.rectangle(0, -10, 26, 8, 0x6c5584).setStrokeStyle(2, 0x1a1228),
      spell ? add.star(0, -22, 4, 4, 10, tone) : add.rectangle(0, -20, 34, 6, tone)
    ]).setDepth(9).setScale(0.3);
    this.scene.tweens.add({ targets: view, scale: 1, duration: 200, ease: 'Back.easeOut' });
    return view;
  }
}
