import { PLAYER, COLORS } from '../config/constants.js';

const STEP = Math.PI / 4; // 45 graus = 8 direções

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);

    const body = scene.add.circle(0, 0, PLAYER.radius, COLORS.player);
    this.pointer = scene.add.circle(PLAYER.radius, 0, 6, COLORS.facing);
    this.add([body, this.pointer]);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setSize(PLAYER.radius * 2, PLAYER.radius * 2);
    this.body.setCircle(PLAYER.radius);
    this.body.setCollideWorldBounds(true);
    this.setDepth(10);
  }

  // direction: { x, y }, com comprimento entre 0 e 1
  move({ x, y }) {
    const strength = Math.min(Math.hypot(x, y), 1);
    if (strength === 0) {
      this.body.setVelocity(0, 0);
      return;
    }
    const angle = Math.round(Math.atan2(y, x) / STEP) * STEP;
    const speed = PLAYER.speed * strength;
    this.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.pointer.setPosition(Math.cos(angle) * PLAYER.radius, Math.sin(angle) * PLAYER.radius);
  }
}
