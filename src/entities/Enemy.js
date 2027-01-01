import { AnimationHitboxSystem } from '../systems/AnimationHitboxSystem.js';
import { AttackSpeedSystem } from '../systems/AttackSpeedSystem.js';
import { ENERGY_SHIELD } from '../config/energyShield.js';
import { getShieldRecovery } from '../systems/EnergyShieldSystem.js';
import { Vision } from '../systems/Vision.js';
import { MOD_RULES } from '../config/monsterMods.js';
import { BOSS_INTRO } from '../config/bosses.js';
const BAR = { width: 44, height: 6 };
export class Enemy extends Phaser.GameObjects.Container {
  // mods: os modificadores dele. share: a parte que vale (o bando do raro leva metade)
  constructor(scene, x, y, type, animationSystem, { mods = [], share = 1, pack = null } = {}) {
    super(scene, x, y);
    Object.assign(this, { mods: new Set(mods), share, pack });
    this.type = type; this.animationSystem = animationSystem; this.hp = type.hp;
    this.shield = this.maxShield = type.shield ?? 0;
    this.sinceDamage = 0; // ms
    this.invulnerable = type.boss?.main ? BOSS_INTRO : 0; // enquanto a barra dele se forma
    this.vision = new Vision(type);
    this.home = { x, y }; // para onde volta quando desiste
    this.facing = Math.PI / 2;
    this.state = 'chase'; this.attackElapsed = 0; this.attackDirection = 0;
    this.attackHitbox = null; this.attackHitRegistered = false;
    this.attackSpeed = AttackSpeedSystem.calculate(type.baseAttackSpeed || 1, type.increasedAttackSpeed || 0, type.moreAttackSpeed || []);
    this.attackDuration = AttackSpeedSystem.durationMs(type.attackAnimationDurationMs || 1000, this.attackSpeed);
    this.walkClock = Math.random() * Math.PI * 2; this.baseSpriteY = 16;
    if (scene.textures.exists('ashen-brute')) {
      this.sprite = scene.add.sprite(0, this.baseSpriteY, 'ashen-brute').setOrigin(0.5, 1).setDisplaySize(78 * (type.scale ?? 1), 104 * (type.scale ?? 1));
      this.unit = { x: this.sprite.scaleX / (type.scale ?? 1), y: this.sprite.scaleY / (type.scale ?? 1) };
      this.add(this.sprite);
    } else {
      this.shape = scene.add.circle(0, 0, type.radius, type.color); this.add(this.shape);
    }
    // Barra em cima da cabeça, em blocos de 2 pontos. O chefe principal não tem: a dele é a grande
    if (!type.boss?.main) {
      const barY = Math.round(16 - 107 * (type.scale ?? 1));
      const part = (y, height, color) => scene.add.rectangle(-BAR.width / 2, barY + y, BAR.width, height, color).setOrigin(0, 0);
      this.add(scene.add.rectangle(-BAR.width / 2 - 2, barY - 2, BAR.width + 4, BAR.height + 4, 0x080b10).setOrigin(0, 0));
      this.lifeParts = [part(0, BAR.height, 0x6abe3c), part(0, 2, 0xc4f0a0)];
      this.shieldParts = [part(0, BAR.height, 0x3aa4ee), part(0, 2, 0xb8f0ff)];
      this.add([...this.lifeParts, ...this.shieldParts]);
    }
    this.paint(); this.drawBars();
    scene.add.existing(this);
    this.setSize(type.radius * 2, type.radius * 2); this.setDepth(9);
  }
  has(id) { return this.mods.has(id); }
  // Não leva dano agora: chegando, ou protegido por alguém do bando
  get immune() { return this.ghost || this.invulnerable > 0 || this.ward > 0; }
  // A cor de agora: a do efeito do momento, ou a da raridade
  paint() {
    const color = this.glow ?? this.type.tint;
    if (!this.sprite) return;
    if (color) this.sprite.setTint(color); else this.sprite.clearTint();
  }
  // A ficha mudou no meio da luta (aura, fúria): a Vida e o Escudo que ele ganhou já vêm cheios
  refresh(type) {
    const [life, shield] = [this.type.hp, this.maxShield];
    this.type = type;
    this.hp = Math.min(type.hp, this.hp + Math.max(0, type.hp - life));
    this.maxShield = type.shield;
    this.shield = Math.min(type.shield, this.shield + Math.max(0, type.shield - shield));
    // Pela escala, e não pelo tamanho: as folhas de animação têm quadros de tamanhos diferentes
    this.sprite?.setScale(this.unit.x * (type.scale ?? 1), this.unit.y * (type.scale ?? 1));
    this.drawBars();
  }
  heal(amount) {
    if (amount <= 0 || this.hp <= 0 || this.hp >= this.type.hp) return;
    this.hp = Math.min(this.type.hp, this.hp + amount);
    this.drawBars();
  }
  setupBody() { this.body.setCircle(this.type.radius); this.body.setCollideWorldBounds(true); }
  // Desistiu: volta para o lugar dele. false quando já está lá
  goHome() {
    if (!this.vision.returning) return false;
    if (Math.hypot(this.home.x - this.x, this.home.y - this.y) > this.type.radius * 1.5) return true;
    this.vision.arrived();
    return false;
  }
  // Acabou o golpe. O Repetidor bate mais duas vezes, bem rápido, e depois fica parado
  endStrike(angle) {
    this.attackHitbox = null;
    const rule = MOD_RULES.repeater;
    if (this.has('repeater')) {
      this.combo = (this.combo ?? 0) + 1;
      if (this.combo < rule.strikes) { this.beginStrike(angle, rule.rush); return; }
      this.combo = 0; this.stuck = rule.stuck;
    }
    this.state = 'chase';
    this.animationSystem?.idle(this.sprite, 'ashen-brute', angle);
  }
  beginStrike(angle, rush = 1) {
    this.state = 'strike'; this.attackDirection = angle; this.attackElapsed = 0;
    this.attackHitRegistered = false; this.attackHitbox = null;
    this.attackSpeed = AttackSpeedSystem.calculate(this.type.baseAttackSpeed || 1, this.type.increasedAttackSpeed || 0, this.type.moreAttackSpeed || []);
    this.attackSpeed *= rush;
    this.attackDuration = AttackSpeedSystem.durationMs(this.type.attackAnimationDurationMs || 1000, this.attackSpeed);
    // A direção fica travada durante o golpe; o próximo golpe readquire a posição atual do jogador.
    this.animationSystem?.play(this.sprite, 'ashen-brute', 'attack', angle, this.attackSpeed);
  }
  updateAI(target, delta, targetRadius, movementSystem, allEnemies) {
    if (this.invulnerable > 0) { // chegando: parado e sem levar dano
      this.invulnerable = Math.max(0, this.invulnerable - delta);
      this.body.setVelocity(0, 0);
      return;
    }
    this.rechargeShield(delta);
    if (this.stuck > 0) { this.stuck -= delta; this.body.setVelocity(0, 0); return; }
    const dx = target.x - this.x, dy = target.y - this.y;
    const distance = Math.hypot(dx, dy) || 1, angle = Math.atan2(dy, dx);
    if (this.state === 'chase') {
      this.vision.look(distance, delta); // tudo escondido: nada aparece na tela
      if (!this.vision.awake && !this.goHome()) {
        this.body.setVelocity(0, 0); this.animationSystem?.idle(this.sprite, 'ashen-brute', this.facing);
        return;
      }
      if (this.vision.awake && distance <= this.type.meleeStrikeRange + targetRadius) {
        this.body.setVelocity(0, 0); this.beginStrike(angle); return;
      }
      const goal = this.vision.awake ? target : this.home;
      const far = Math.hypot(goal.x - this.x, goal.y - this.y) || 1;
      const direction = movementSystem ? movementSystem.getVelocity(this, goal, allEnemies) : { x: (goal.x - this.x) / far, y: (goal.y - this.y) / far };
      this.body.setVelocity(direction.x * this.type.speed, direction.y * this.type.speed);
      if (Math.hypot(direction.x, direction.y) > 0.05) {
        const moveAngle = this.facing = Math.atan2(direction.y, direction.x);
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
    const crossedActiveWindow = previousProgress <= activeEnd && progress >= activeStart;
    const hitProgress = crossedActiveWindow
      ? Math.max(activeStart, Math.min(activeEnd, (Math.max(previousProgress, activeStart) + Math.min(progress, activeEnd)) / 2))
      : progress;
    this.attackHitbox = this.attackHitRegistered || !crossedActiveWindow ? null :
      AnimationHitboxSystem.capsuleAtProgress(this.x, this.y, this.attackDirection, hitProgress, this.type.attackHitbox);

    // O golpe não persegue o jogador. Ao terminar, volta a persegui-lo e atualiza a orientação.
    if (progress >= 1 || (progress >= activeEnd && previousProgress > activeEnd)) this.endStrike(angle);
  }
  animateWalk(delta) {
    if (!this.sprite) return;
    this.walkClock += delta * 0.012;
    this.sprite.y = this.baseSpriteY - Math.abs(Math.sin(this.walkClock)) * 3;
    this.sprite.setRotation(Math.sin(this.walkClock) * 0.035);
  }
  // Igual ao nosso: 5 s sem apanhar e o Escudo volta a encher
  rechargeShield(delta) {
    if (!this.maxShield) return;
    this.sinceDamage += delta;
    if (this.shield >= this.maxShield) return;
    const amount = getShieldRecovery({
      elapsed: this.sinceDamage, delta, maximum: this.maxShield, delay: ENERGY_SHIELD.rechargeDelay, recovery: ENERGY_SHIELD.recovery
    });
    if (!amount) return;
    this.shield = Math.min(this.maxShield, this.shield + amount);
    this.drawBars();
  }
  drawBars() {
    for (const part of this.lifeParts ?? []) part.scaleX = this.hp / this.type.hp;
    for (const part of this.shieldParts ?? []) part.scaleX = this.maxShield ? this.shield / this.maxShield : 0;
  }
  takeDamage(amount) {
    if (this.immune) return false;
    this.sinceDamage = 0;
    this.vision.hit();
    const absorbed = Math.min(this.shield, amount); // o Escudo vem antes da Vida
    this.shield -= absorbed;
    this.hp = Math.max(this.hp - (amount - absorbed), 0);
    this.drawBars();
    if (this.sprite) {
      const target = this.sprite; target.setTint(0xffffff);
      this.scene.time.delayedCall(90, () => { if (target.active) this.paint(); });
    } else if (this.shape) {
      const target = this.shape; target.setFillStyle(0xffffff);
      this.scene.time.delayedCall(90, () => { if (target.active) target.setFillStyle(this.type.color); });
    }
    return this.hp === 0;
  }
}
