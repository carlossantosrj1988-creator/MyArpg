export class Projectile extends Phaser.GameObjects.Arc {
  constructor(scene, x, y, skill) {
    super(scene, x, y, skill.radius, 0, 360, false, skill.color);
    this.damage = skill.damage;
    this.range = skill.range;
    this.startX = x;
    this.startY = y;
    scene.add.existing(this);
    this.setDepth(11);
  }

  // Some quando passa do alcance (com uma folga para alvos em movimento)
  isOutOfRange() {
    return Math.hypot(this.x - this.startX, this.y - this.startY) > this.range * 1.2;
  }
}
