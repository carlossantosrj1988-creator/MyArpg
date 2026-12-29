const BAR = { width: 42, height: 5 };

export class Enemy extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type, animationSystem) {
    super(scene, x, y);
    this.type = type;
    this.animationSystem = animationSystem;
    this.hp = type.hp;
    this.state = 'chase';
    this.stateTimer = 0;
    this.attackImpact = false;
    this.attackDirection = 0;
    this.attackElapsed = 0;
    this.attackFrame = -1;
    this.attackHitbox = null;
    this.attackHitRegistered = false;
    this.walkClock = Math.random() * Math.PI * 2;
    this.baseSpriteY = 16;

    if (scene.textures.exists('ashen-brute')) {
      this.sprite = scene.add.sprite(0, this.baseSpriteY, 'ashen-brute')
        .setOrigin(0.5, 1).setDisplaySize(78, 104);
      this.add(this.sprite);
    } else {
      this.shape = scene.add.circle(0, 0, type.radius, type.color);
      this.add(this.shape);
    }

    const barY = -91;
    const back = scene.add.rectangle(0, barY, BAR.width, BAR.height, 0x080b10, 0.85);
    this.barFill = scene.add.rectangle(-BAR.width / 2, barY, BAR.width, BAR.height, 0x8bcf62)
      .setOrigin(0, 0.5);
    this.add([back, this.barFill]);
    scene.add.existing(this);
    this.setSize(type.radius * 2, type.radius * 2);
    this.setDepth(9);
  }

  setupBody() {
    // A hitbox permanece circular e independente dos quadros/poses do sprite.
    this.body.setCircle(this.type.radius);
    this.body.setCollideWorldBounds(true);
  }

  updateAI(target, delta, targetRadius, movementSystem, allEnemies) {
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);

    if (this.state === 'chase') {
      if (distance <= this.type.attackRange + targetRadius) {
        this.state = 'windup';
        this.stateTimer = this.type.windup;
        this.attackImpact = false;
        this.body.setVelocity(0, 0);
        this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
        return;
      }

      const direction = movementSystem
        ? movementSystem.getVelocity(this, target, allEnemies)
        : { x: dx / distance, y: dy / distance };
      this.body.setVelocity(direction.x * this.type.speed, direction.y * this.type.speed);

      if (Math.hypot(direction.x, direction.y) > 0.05) {
        const moveAngle = Math.atan2(direction.y, direction.x);
        const animated = this.animationSystem?.play(
          this.sprite, 'ashen-brute', 'walk', moveAngle, this.type.speed / 110
        );
        if (!animated) this.animateWalk(delta);
      } else {
        this.body.setVelocity(0, 0);
        this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
      }
      return;
    }

    this.stateTimer -= delta;
    this.body.setVelocity(0, 0);

    if (this.state === 'windup') {
      this.attackDirection = angle;
      if (this.sprite) {
        const progress = 1 - Math.max(this.stateTimer, 0) / this.type.windup;
        this.sprite.setRotation(-Math.sin(progress * Math.PI) * 0.12);
      }
      if (this.stateTimer <= 0) {
        this.state = 'strike';
        this.stateTimer = this.type.strikeDuration;
        this.attackImpact = false;
        this.attackElapsed = 0;
        this.attackFrame = -1;
        this.attackHitbox = null;
        this.attackHitRegistered = false;
        this.animationSystem?.play(this.sprite, 'ashen-brute', 'attack', this.attackDirection, 1);
      }
      return;
    }

    if (this.state === 'strike') {
      // O quadro da animação determina quando e onde existe a hitbox ofensiva.
      this.attackElapsed += delta;
      const fps = this.type.attackAnimationFps || 12;
      this.attackFrame = Math.min(
        Math.floor(this.attackElapsed / (1000 / fps)),
        (this.type.attackAnimationFrames || 8) - 1
      );
      const hitbox = this.type.attackHitbox;
      const offset = hitbox?.offsetByFrame?.[this.attackFrame];
      const activeFrames = hitbox?.activeFrames || [];
      this.attackImpact = !this.attackHitRegistered &&
        activeFrames.includes(this.attackFrame) && Number.isFinite(offset);
      if (this.attackImpact) {
        this.attackHitbox = {
          x: this.x + Math.cos(this.attackDirection) * offset,
          y: this.y + Math.sin(this.attackDirection) * offset,
          radius: hitbox.radius
        };
      } else {
        this.attackHitbox = null;
      }
      if (this.stateTimer <= 0) {
        this.state = 'recover';
        this.stateTimer = this.type.recovery;
        this.attackImpact = false;
        this.attackHitbox = null;
        this.animationSystem?.idle(this.sprite, 'ashen-brute', this.attackDirection);
        if (this.sprite) this.sprite.setRotation(-0.08);
      }
      return;
    }

    if (this.state === 'recover' && this.stateTimer <= 0) {
      this.state = 'chase';
      this.attackImpact = false;
      this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
      if (this.sprite) this.sprite.setRotation(0);
    }
  }

  animateWalk(delta) {
    if (!this.sprite) return;
    this.walkClock += delta * 0.012;
    this.sprite.y = this.baseSpriteY - Math.abs(Math.sin(this.walkClock)) * 3;
    this.sprite.setRotation(Math.sin(this.walkClock) * 0.035);
  }

  takeDamage(amount) {
    this.hp = Math.max(this.hp - amount, 0);
    this.barFill.scaleX = this.hp / this.type.hp;
    if (this.sprite) {
      const target = this.sprite;
      target.setTint(0xffffff);
      this.scene.time.delayedCall(90, () => {
        if (target.active) target.clearTint();
      });
    } else if (this.shape) {
      const target = this.shape;
      target.setFillStyle(0xffffff);
      this.scene.time.delayedCall(90, () => {
        if (target.active) target.setFillStyle(this.type.color);
      });
    }
    return this.hp === 0;
  }
}
