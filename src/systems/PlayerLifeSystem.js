import { PLAYER } from '../config/constants.js';
import { PLAYER_LIFE } from '../config/health.js';
import { receiveHit } from './DefenseSystem.js';
import { rollMonsterHit } from './StageMods.js';

// Vida do jogador: quem o acertou, o que passou pelas defesas e a morte.
// Não há mais proteção depois de levar dano: cada ataque de cada inimigo conta. É o que deixa as pilhas do Escudo da Fé somarem.
export class PlayerLifeSystem {
  constructor(player, enemySystem, onDeath, onDamage, onDefend) {
    Object.assign(this, { player, enemySystem, onDeath, onDamage, onDefend });
    this.health = player.stats.life;
    this.invulnerable = 0; // só por rolamento ou ao reviver
    this.hurt = 0;         // piscada vermelha
  }

  update(delta) {
    this.invulnerable = Math.max(this.invulnerable - delta, 0);
    this.hurt = Math.max(this.hurt - delta, 0);
    if (this.hurt > 0) this.player.showDamage(this.hurt, PLAYER_LIFE.hurtFlash);
    else this.player.showDamage(this.invulnerable, Infinity);
    if (this.invulnerable > 0 || this.health.isDead) return;
    // Cada ataque só acerta uma vez, então isto termina
    for (let enemy = this.touching(); enemy && !this.health.isDead && !this.invulnerable; enemy = this.touching()) this.takeHit(enemy);
  }

  touching() { return this.enemySystem.findTouching(this.player.x, this.player.y, PLAYER.radius + 2); }

  // extra: { strength: vezes o golpe normal, delivery, unblockable }
  takeHit(enemy, { strength = enemy.strength ?? 1, ...extra } = {}) {
    const hit = { ...rollMonsterHit(enemy.type), ...extra };
    const factor = strength * (this.enemySystem.monsterMods?.getHitFactor(enemy, this.health, this.player) ?? 1);
    for (const kind of Object.keys(hit.parts)) hit.parts[kind] *= factor;
    if (!this.takeDamage(enemy.type.damage, hit)) return false;
    if (hit.critical) this.onCritical?.();
    this.enemySystem.monsterMods?.onMonsterHit(enemy, this.outcome, this.player);
    enemy.onLand?.(this.player);
    return true;
  }

  // Devolve se o golpe entrou.
  // hit: { delivery, type }. Vale também para o golpe que o personagem der em si mesmo.
  takeDamage(amount, hit = {}) {
    const outcome = receiveHit(this.player.stats, { amount, ...hit });
    if (outcome.result !== 'hit') { this.onDefend?.(outcome.result); return false; }
    this.outcome = outcome;
    this.onDamage?.(outcome, hit);
    this.hurt = PLAYER_LIFE.hurtFlash;
    if (!this.health.isDead) return true;
    this.player.showDamage(0, PLAYER_LIFE.hurtFlash);
    this.onDeath();
    return true;
  }

  // Tempo sem receber dano dado por outros sistemas (ex.: rolamento)
  protect(ms) { this.invulnerable = Math.max(this.invulnerable, ms); }

  // Moeda Backup
  revive() {
    this.invulnerable = PLAYER_LIFE.backupProtection;
    this.health.refill();
  }
}
