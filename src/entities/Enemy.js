const BAR = { width: 36, height: 5, gap: 10 };

export class Enemy extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type) {
    super(scene, x, y);
    this.type = type;
    this.hp = type.hp;

    this.shape = scene.add.circle(0, 0, type.radius, type.color);
    const barY = -type.radius - BAR.gap;
    const barBack = scene.add.rectangle(0, barY, BAR.width, BAR.height, 0x000000, 0.6);
    this.barFill = scene.add.rectangle(-BAR.width / 2, barY, BAR.width, BAR.height, 0x6fdc6f).setOrigin(0, 0.5);
    this.add([this.shape, barBack, this.barFill]);

    scene.add.existing(this);
    this.setSize(type.radius * 2, type.radius * 2);
    this.setDepth(9);
  }

  // Chamado depois que o corpo físico é criado pelo grupo
  setupBody() {
    this.body.setCircle(this.type.radius);
    this.body.setCollideWorldBounds(true);
  }

  // Persegue o alvo e para ao encostar, sem empurrá-lo
  chase(target, targetRadius) {
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= this.type.radius + targetRadius) {
      this.body.setVelocity(0, 0);
      return;
    }
    this.body.setVelocity((dx / distance) * this.type.speed, (dy / distance) * this.type.speed);
  }

  // Devolve true se o inimigo morreu
  takeDamage(amount) {
    this.hp = Math.max(this.hp - amount, 0);
    this.barFill.scaleX = this.hp / this.type.hp;

    this.shape.setFillStyle(0xffffff);
    this.scene.time.delayedCall(70, () => {
      if (this.shape.active) this.shape.setFillStyle(this.type.color);
    });
    return this.hp === 0;
  }
}
