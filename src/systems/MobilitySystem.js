export const MOBILITY_OPTIONS = Object.freeze({
  roll: { id: 'roll', label: 'ROLAMENTO', cooldown: 10000, distanceMeters: 1, invulnerabilityFrames: 1, ignoresCollision: true },
  teleport: { id: 'teleport', label: 'TELETRANSPORTE', cooldown: 10000, crossesWalls: true },
  sprint: { id: 'sprint', label: 'CORRIDA', cooldown: 10000, speedMultiplier: 2, stunOnDamageMs: 3000, toggle: true }
});

// Estado por personagem: a primeira escolha é permanente durante sua vida.
export class MobilitySystem {
  constructor(player, unlockLevel = 10) {
    this.player = player;
    this.unlockLevel = unlockLevel;
    this.level = player.stats.level || 1;
    this.selected = null;
    this.cooldownRemaining = 0;
    this.sprinting = false;
    this.stunRemaining = 0;
  }
  setLevel(level) {
    this.level = Math.max(1, Number(level) || 1);
    return this.isUnlocked();
  }
  isUnlocked() { return this.level >= this.unlockLevel; }
  choose(id) {
    if (!this.isUnlocked() || this.selected || !MOBILITY_OPTIONS[id]) return false;
    this.selected = id;
    return true;
  }
  get option() { return this.selected ? MOBILITY_OPTIONS[this.selected] : null; }
  getState() {
    return { unlocked: this.isUnlocked(), selected: this.selected, option: this.option,
      cooldownRemaining: this.cooldownRemaining, sprinting: this.sprinting, stunRemaining: this.stunRemaining };
  }
  canUse() { return this.isUnlocked() && !!this.selected && this.cooldownRemaining <= 0 && this.stunRemaining <= 0; }
  startCooldown() { this.cooldownRemaining = this.option?.cooldown ?? 0; }
  toggleSprint() {
    if (this.selected !== 'sprint' || this.stunRemaining > 0) return false;
    if (this.sprinting) { this.sprinting = false; this.startCooldown(); return true; }
    if (!this.canUse()) return false;
    this.sprinting = true;
    return true;
  }
  onDamage() {
    if (!this.sprinting) return false;
    this.sprinting = false;
    this.stunRemaining = MOBILITY_OPTIONS.sprint.stunOnDamageMs;
    this.startCooldown();
    return true;
  }
  update(delta) {
    this.cooldownRemaining = Math.max(0, this.cooldownRemaining - delta);
    this.stunRemaining = Math.max(0, this.stunRemaining - delta);
  }
}
