// Projétil visual com hitbox lógica independente; não possui Arcade Body.
export class Projectile extends Phaser.GameObjects.Arc {
  constructor(scene, x, y, skill, angle) {
    super(scene, x, y, skill.radius, 0, 360, false, skill.color);
    this.damage = skill.damage; this.range = skill.range; this.hitboxRadius = skill.radius;
    this.startX = x; this.startY = y;
    this.velocityX = Math.cos(angle) * skill.speed; this.velocityY = Math.sin(angle) * skill.speed;
    scene.add.existing(this); this.setDepth(11);
  }
  advance(delta) {
    const seconds = delta / 1000;
    this.x += this.velocityX * seconds; this.y += this.velocityY * seconds;
  }
  getHitbox() { return { x: this.x, y: this.y, radius: this.hitboxRadius }; }
  isOutOfRange() { return Math.hypot(this.x - this.startX, this.y - this.startY) > this.range * 1.2; }
}
