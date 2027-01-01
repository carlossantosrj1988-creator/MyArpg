import { PLAYER, COLORS } from '../config/constants.js';
import { PlayerStats } from './PlayerStats.js';

const STEP = Math.PI / 4; // 45 graus = 8 direções

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { stats = new PlayerStats(), color = COLORS.player } = {}) {
    super(scene, x, y);
    this.stats = stats;
    this.color = color;
    this.facing = 0; // ângulo para onde está virado

    this.shape = scene.add.circle(0, 0, PLAYER.radius, color);
    this.pointer = scene.add.circle(PLAYER.radius, 0, 6, COLORS.facing);
    this.add([this.shape, this.pointer]);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setSize(PLAYER.radius * 2, PLAYER.radius * 2);
    this.body.setCircle(PLAYER.radius);
    this.body.setCollideWorldBounds(true);
    this.setDepth(10);
  }

  // Vermelho no momento do golpe e piscando enquanto está invulnerável
  showDamage(remaining, total) {
    this.shape.setFillStyle(remaining > total - 150 ? 0xff4d4d : this.color);
    this.setAlpha(Math.floor(remaining / 100) % 2 ? 0.35 : 1);
  }

  // direction: { x, y }, com comprimento entre 0 e 1
  move({ x, y }, multiplier = 1) {
    const strength = Math.min(Math.hypot(x, y), 1);
    if (strength === 0) {
      this.body.setVelocity(0, 0);
      return;
    }
    const angle = Math.round(Math.atan2(y, x) / STEP) * STEP;
    const speed = PLAYER.speed * strength * multiplier * (1 + this.stats.sum('movementSpeed') / 100) * this.stats.product('moreMovement');
    this.facing = angle;
    this.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.pointer.setPosition(Math.cos(angle) * PLAYER.radius, Math.sin(angle) * PLAYER.radius);
  }
}
