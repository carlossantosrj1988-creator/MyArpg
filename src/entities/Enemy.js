import { AnimationHitboxSystem } from '../systems/AnimationHitboxSystem.js';
import { AttackSpeedSystem } from '../systems/AttackSpeedSystem.js';
const BAR = { width: 42, height: 5 };
export class Enemy extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type, animationSystem) {
    super(scene, x, y);
    this.type = type; this.animationSystem = animationSystem; this.hp = type.hp;
    this.state = 'chase'; this.attackElapsed = 0; this.attackDirection = 0;
    this.attackHitbox = null; this.attackHitRegistered = false;
    this.attackSpeed = AttackSpeedSystem.calculate(type.baseAttackSpeed || 1, type.increasedAttackSpeed || 0, type.moreAttackSpeed || []);
    this.attackDuration = AttackSpeedSystem.durationMs(type.attackAnimationDurationMs || 1000, this.attackSpeed);
    this.walkClock = Math.random() * Math.PI * 2; this.baseSpriteY = 16;
    if (scene.textures.exists('ashen-brute')) {
      this.sprite = scene.add.sprite(0, this.baseSpriteY, 'ashen-brute').setOrigin(0.5, 1).setDisplaySize(78, 104);
      this.add(this.sprite);
    } else {
      this.shape = scene.add.circle(0, 0, type.radius, type.color); this.add(this.shape);
    }
    const barY = -91;
    const back = scene.add.rectangle(0, barY, BAR.width, BAR.height, 0x080b10, 0.85);
    this.barFill = scene.add.rectangle(-BAR.width / 2, barY, BAR.width, BAR.height, 0x8bcf62).setOrigin(0, 0.5);
    this.add([back, this.barFill]); scene.add.existing(this);
    this.setSize(type.radius * 2, type.radius * 2); this.setDepth(9);
  }
  setupBody() { this.body.setCircle(this.type.radius); this.body.setCollideWorldBounds(true); }
  beginStrike(angle) {
    this.state = 'strike'; this.attackDirection = angle; this.attackElapsed = 0;
    this.attackHitRegistered = false; this.attackHitbox = null;
    this.attackSpeed = AttackSpeedSystem.calculate(this.type.baseAttackSpeed || 1, this.type.increasedAttackSpeed || 0, this.type.moreAttackSpeed || []);
    this.attackDuration = AttackSpeedSystem.durationMs(this.type.attackAnimationDurationMs || 1000, this.attackSpeed);
    this.animationSystem?.play(this.sprite, 'ashen-brute', 'attack', angle, this.attackSpeed);
  }
  updateAI(target, delta, targetRadius, movementSystem, allEnemies) {
    const dx = target.x - this.x, dy = target.y - this.y;
    const distance = Math.hypot(dx, dy) || 1, angle = Math.atan2(dy, dx);
    if (this.state === 'chase') {
      if (distance <= this.type.meleeStrikeRange + targetRadius) {
        this.body.setVelocity(0, 0); this.beginStrike(angle); return;
      }
      const direction = movementSystem ? movementSystem.getVelocity(this, target, allEnemies) : { x: dx / distance, y: dy / distance };
      this.body.setVelocity(direction.x * this.type.speed, direction.y * this.type.speed);
      if (Math.hypot(direction.x, direction.y) > 0.05) {
        const moveAngle = Math.atan2(direction.y, direction.x);
        const animated = this.animationSystem?.play(this.sprite, 'ashen-brute', 'walk', moveAngle, this.type.speed / 110);
        if (!animated) this.animateWalk(delta);
      } else {
        this.body.setVelocity(0, 0); this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
      }
      return;
    }
    this.body.setVelocity(0, 0);
    this.attackElapsed += delta;
    const previousProgress = Math.max(0, (this.attackElapsed - delta) / this.attackDuration);
    const progress = Math.min(this.attackElapsed / this.attackDuration, 1);
    const [activeStart, activeEnd] = this.type.attackHitbox.activeProgress;
    // Se um frame de jogo atravessar toda a janela (com APS alto), ainda avaliamos
    // um ponto representativo da janela em vez de simplesmente pular o impacto.
    const crossedActiveWindow = previousProgress <= activeEnd && progress >= activeStart;
    const hitProgress = crossedActiveWindow
      ? Math.max(activeStart, Math.min(activeEnd, (Math.max(previousProgress, activeStart) + Math.min(progress, activeEnd)) / 2))
      : progress;
    this.attackHitbox = this.attackHitRegistered || !crossedActiveWindow ? null :
      AnimationHitboxSystem.circleAtProgress(this.x, this.y, this.attackDirection, hitProgress, this.type.attackHitbox);
    // Se a janela de impacto passou sem contato, abandona o restante da animação
    // e volta a perseguir, em vez de ficar preso a uma sequência inútil.
    if (progress >= activeEnd && previousProgress > activeEnd) {
      this.state = 'chase'; this.attackHitbox = null;
      this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
    } else if (progress >= 1) {
      this.state = 'chase'; this.attackHitbox = null;
      this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
    }
  }
  animateWalk(delta) {
    if (!this.sprite) return;
    this.walkClock += delta * 0.012;
    this.sprite.y = this.baseSpriteY - Math.abs(Math.sin(this.walkClock)) * 3;
    this.sprite.setRotation(Math.sin(this.walkClock) * 0.035);
  }
  takeDamage(amount) {
    this.hp = Math.max(this.hp - amount, 0); this.barFill.scaleX = this.hp / this.type.hp;
    if (this.sprite) {
      const target = this.sprite; target.setTint(0xffffff);
      this.scene.time.delayedCall(90, () => { if (target.active) target.clearTint(); });
    } else if (this.shape) {
      const target = this.shape; target.setFillStyle(0xffffff);
      this.scene.time.delayedCall(90, () => { if (target.active) target.setFillStyle(this.type.color); });
    }
    return this.hp === 0;
  }
}
