import { MOBILITY_OPTIONS, MOBILITY_UNLOCK_LEVEL } from '../config/mobility.js';
import { MAP, PLAYER } from '../config/constants.js';

const TELEPORT_STEP = 12;

// Estado por personagem: a primeira escolha é permanente durante sua vida.
// context: { wallBounds: () => [], protect: (ms) => {}, onEffect: (tipo, dados) => {} }
export class MobilitySystem {
  constructor(player, context = {}) {
    this.player = player;
    this.context = context;
    this.level = player.stats.level || 1;
    this.selected = null;
    this.cooldownRemaining = 0;
    this.pace = 1; // velocidade da recarga (modificadores de monstro)
    this.sprinting = false;
    this.stunRemaining = 0;
    this.rollRemaining = 0;
    this.castRemaining = 0; // preso pela repetição de uma magia (Eco)
    this.rollAngle = 0;
  }

  setLevel(level) {
    this.level = Math.max(1, Number(level) || 1);
    return this.isUnlocked();
  }

  isUnlocked() { return this.level >= MOBILITY_UNLOCK_LEVEL; }
  get isStunned() { return this.stunRemaining > 0; }
  get isCasting() { return this.castRemaining > 0; }
  lock(duration) { if (!this.isRolling) this.castRemaining = duration; }
  get isRolling() { return this.rollRemaining > 0; }
  get option() { return this.selected ? MOBILITY_OPTIONS[this.selected] : null; }

  choose(id) {
    if (!this.isUnlocked() || this.selected || !Object.hasOwn(MOBILITY_OPTIONS, id)) return false;
    this.selected = id;
    return true;
  }

  getState() {
    return { unlocked: this.isUnlocked(), selected: this.selected, option: this.option, cooldown: this.option && this.cooldown,
      cooldownRemaining: this.cooldownRemaining, sprinting: this.sprinting, stunned: this.isStunned };
  }

  canUse() { return !!this.option && this.cooldownRemaining <= 0 && !this.isStunned && !this.isRolling && !this.isCasting; }
  get cooldown() { return this.option.cooldown / ((1 + (this.player.stats.sum?.('mobilityRecharge') ?? 0) / 100) * (this.player.stats.product?.('moreMobilityRecharge') ?? 1)); }
  recharge(ms) { if (ms) this.cooldownRemaining = Math.max(0, this.cooldownRemaining - ms); }
  startCooldown() { this.cooldownRemaining = this.cooldown; }

  // direction: { x, y } do joystick; parado, usa o lado para onde o jogador olha
  use(direction) {
    if (this.sprinting) return this.stopSprint();
    if (!this.canUse()) return false;
    const angle = direction && (direction.x || direction.y)
      ? Math.atan2(direction.y, direction.x) : this.player.facing;
    if (this.selected === 'roll') return this.roll(angle);
    if (this.selected === 'teleport') return this.teleport(angle);
    this.sprinting = true;
    return true;
  }

  roll(angle) {
    this.rollAngle = angle;
    this.rollRemaining = this.option.duration;
    this.context.protect?.(this.option.duration);
    this.startCooldown();
    this.context.onEffect?.('roll');
    return true;
  }

  // Procura o ponto livre mais distante; sem destino, não gasta a recarga
  teleport(angle) {
    const from = { x: this.player.x, y: this.player.y };
    for (let distance = this.option.distance; distance >= PLAYER.radius * 2; distance -= TELEPORT_STEP) {
      const to = { x: from.x + Math.cos(angle) * distance, y: from.y + Math.sin(angle) * distance };
      if (!this.isFree(to)) continue;
      this.player.body.reset(to.x, to.y);
      this.startCooldown();
      this.context.onEffect?.('teleport', { from, to });
      return true;
    }
    return false;
  }

  isFree({ x, y }) {
    const r = PLAYER.radius;
    if (x < r || y < r || x > MAP.width - r || y > MAP.height - r) return false;
    return !(this.context.wallBounds?.() ?? []).some((b) =>
      x > b.left - r && x < b.right + r && y > b.top - r && y < b.bottom + r);
  }

  stopSprint() {
    this.sprinting = false;
    this.startCooldown();
    return true;
  }

  onDamage() {
    if (!this.sprinting) return false;
    this.stopSprint();
    this.stunRemaining = this.option.stunOnDamage;
    this.context.onEffect?.('fall', { duration: this.stunRemaining });
    return true;
  }

  // Move o jogador levando em conta rolamento, corrida e queda
  move(direction) {
    if (this.isStunned || this.isCasting) return this.player.move({ x: 0, y: 0 });
    if (this.isRolling) {
      const speed = this.option.distance / (this.option.duration / 1000);
      return this.player.body.setVelocity(Math.cos(this.rollAngle) * speed, Math.sin(this.rollAngle) * speed);
    }
    this.player.move(direction, this.sprinting ? this.option.speedMultiplier : 1);
    if (this.sprinting && (direction.x || direction.y)) this.context.onEffect?.('sprint');
  }

  update(delta) {
    this.cooldownRemaining = Math.max(0, this.cooldownRemaining - delta * this.pace);
    this.stunRemaining = Math.max(0, this.stunRemaining - delta);
    this.rollRemaining = Math.max(0, this.rollRemaining - delta);
    this.castRemaining = Math.max(0, this.castRemaining - delta);
  }
}
