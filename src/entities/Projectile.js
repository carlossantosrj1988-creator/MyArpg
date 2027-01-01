// Projétil visual com hitbox lógica independente; não possui Arcade Body.
export class Projectile extends Phaser.GameObjects.Arc {
  constructor(scene, x, y, attack, angle) {
    super(scene, x, y, attack.radius, 0, 360, false, attack.color);
    this.attack = attack; this.range = attack.range; this.hitboxRadius = attack.radius;
    this.hits = new Set(); // quem já foi acertado, para perfurar sem bater duas vezes
    this.turn(angle);
    scene.add.existing(this); this.setDepth(11);
  }
  // Muda de direção, e o alcance conta de novo a partir daqui
  turn(angle) {
    this.angleNow = angle;
    this.startX = this.x; this.startY = this.y;
    this.velocityX = Math.cos(angle) * this.attack.speed; this.velocityY = Math.sin(angle) * this.attack.speed;
  }
  advance(delta) {
    const seconds = delta / 1000;
    this.x += this.velocityX * seconds; this.y += this.velocityY * seconds;
  }
  getHitbox() { return { x: this.x, y: this.y, radius: this.hitboxRadius }; }
  isOutOfRange() { return Math.hypot(this.x - this.startX, this.y - this.startY) > this.range * 1.2; }
}
