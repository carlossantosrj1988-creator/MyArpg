import { PLAYER } from '../config/constants.js';
import { PLAYER_LIFE } from '../config/health.js';
import { receiveHit } from './DefenseSystem.js';
export class PlayerLifeSystem {
  constructor(player,enemySystem,onDeath,onDamage,onDefend){this.onDefend=onDefend;this.player=player;this.enemySystem=enemySystem;this.onDeath=onDeath;this.onDamage=onDamage;this.health=player.stats.life;this.extraLives=PLAYER_LIFE.extraLives;this.invulnerable=0;}
  update(delta){this.invulnerable=Math.max(this.invulnerable-delta,0);this.player.showDamage(this.invulnerable,PLAYER_LIFE.invulnerability);if(this.invulnerable>0||this.health.isDead)return;
    const enemy=this.enemySystem.findTouching(this.player.x,this.player.y,PLAYER.radius+2);if(enemy)this.takeDamage(enemy.type.damage);}
  takeDamage(amount,hit={}){const {result}=receiveHit(this.player.stats,{amount,...hit});
    if(result!=='hit'){this.onDefend?.(result);return;} // sem dano não há proteção nem interrupção
    this.onDamage?.();this.invulnerable=PLAYER_LIFE.invulnerability;if(!this.health.isDead)return;
    if(this.extraLives>0){this.extraLives--;this.revive();}else{this.player.showDamage(0,PLAYER_LIFE.invulnerability);this.onDeath();}}
  // Tempo sem receber dano dado por outros sistemas (ex.: rolamento)
  protect(ms){this.invulnerable=Math.max(this.invulnerable,ms);}
  revive(){this.invulnerable=PLAYER_LIFE.invulnerability;this.health.refill();}
}