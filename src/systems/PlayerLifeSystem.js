import { PLAYER } from '../config/constants.js';
import { PLAYER_LIFE } from '../config/health.js';

const TOUCH_MARGIN = 2; // folga para considerar que o inimigo encostou

// Dano por contato, invulnerabilidade, vidas e morte
export class PlayerLifeSystem {
  constructor(player, enemySystem, onDeath, onDamage) {
    this.player = player;
    this.enemySystem = enemySystem;
    this.onDeath = onDeath;
    this.onDamage = onDamage;
    this.health = player.stats.life;
    this.extraLives = PLAYER_LIFE.extraLives;
    this.invulnerable = 0;
  }

  update(delta) {
    this.invulnerable = Math.max(this.invulnerable - delta, 0);
    this.player.showDamage(this.invulnerable, PLAYER_LIFE.invulnerability);
    if (this.invulnerable > 0 || this.health.isDead) return;

    const enemy = this.enemySystem.findTouching(this.player.x, this.player.y, PLAYER.radius + TOUCH_MARGIN);
    if (enemy) this.takeDamage(enemy.type.damage);
  }

  takeDamage(amount) {
    this.health.damage(amount);
    this.onDamage?.();
    this.invulnerable = PLAYER_LIFE.invulnerability;
    if (!this.health.isDead) return;

    if (this.extraLives > 0) {
      this.extraLives--;
      this.revive();
    } else {
      this.player.showDamage(0, PLAYER_LIFE.invulnerability);
      this.onDeath();
    }
  }

  // Também serve para um futuro "Continue"
  revive() {
    this.invulnerable = PLAYER_LIFE.invulnerability;
    this.health.refill();
  }
}
