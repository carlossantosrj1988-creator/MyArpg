import { PLAYER, COLORS } from '../config/constants.js';

// Rastros, clarões e a queda. Só visual.
export class MobilityEffects {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.nextTrail = 0;
  }

  show(type, data) {
    this[type]?.(data);
  }

  ghost(x, y, color, alpha, duration) {
    const circle = this.scene.add.circle(x, y, PLAYER.radius, color, alpha).setDepth(8);
    this.scene.tweens.add({ targets: circle, alpha: 0, scale: 0.5, duration, onComplete: () => circle.destroy() });
  }

  roll() {
    this.scene.time.addEvent({
      delay: 45, repeat: 6, startAt: 45,
      callback: () => this.ghost(this.player.x, this.player.y, 0x21e6ff, 0.45, 260)
    });
    this.player.shape.setScale(0.8);
    this.scene.tweens.add({ targets: this.player.shape, scale: 1, duration: 300 });
  }

  teleport({ from, to }) {
    const line = this.scene.add.graphics().setDepth(8);
    line.lineStyle(6, 0xff3fd0, 0.7).lineBetween(from.x, from.y, to.x, to.y);
    this.scene.tweens.add({ targets: line, alpha: 0, duration: 260, onComplete: () => line.destroy() });
    for (const point of [from, to]) {
      const ring = this.scene.add.circle(point.x, point.y, PLAYER.radius).setStrokeStyle(4, 0xff3fd0).setDepth(12);
      this.scene.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    }
  }

  sprint() {
    if (this.scene.time.now < this.nextTrail) return;
    this.nextTrail = this.scene.time.now + 55;
    this.ghost(this.player.x, this.player.y, COLORS.player, 0.4, 280);
  }

  fall({ duration }) {
    const { shape, pointer } = this.player;
    shape.setScale(1.3, 0.6);
    pointer.setVisible(false);
    const stars = this.scene.add.container(this.player.x, this.player.y - 26).setDepth(30);
    for (let i = 0; i < 3; i++) {
      stars.add(this.scene.add.star(0, 0, 5, 3, 7, 0xffd23f));
    }
    const spin = this.scene.tweens.addCounter({
      from: 0, to: Math.PI * 2 * 3, duration,
      onUpdate: () => {
        stars.setPosition(this.player.x, this.player.y - 26);
        stars.list.forEach((star, i) => {
          const angle = spin.getValue() + i * Math.PI * 2 / 3;
          star.setPosition(Math.cos(angle) * 20, Math.sin(angle) * 6);
        });
      },
      onComplete: () => {
        stars.destroy();
        shape.setScale(1);
        pointer.setVisible(true);
      }
    });
  }
}
