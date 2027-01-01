import { Projectile } from '../entities/Projectile.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
import { PLAYER } from '../config/constants.js';
import { LOW_LIFE } from '../config/attack.js';
import { SUPPORT_RULES } from '../config/supports.js';
import { rollHit } from './AttackSystem.js';
export class CombatSystem {
  // onHit: chamado uma vez por monstro acertado
  constructor(scene, enemySystem, walls, { effects, onHit } = {}) {
    this.scene = scene; this.enemySystem = enemySystem; this.walls = walls;
    this.effects = effects; this.onHit = onHit;
    this.projectiles = new Set();
  }
  // hits: quem este projétil não acerta mais. home: para quem ele volta (suporte Bumerangue)
  fireProjectile(from, angle, attack, { hits = [], home = from, forks, chains } = {}) {
    const projectile = new Projectile(this.scene, from.x, from.y, attack, angle);
    hits.forEach((enemy) => projectile.hits.add(enemy));
    projectile.home = home;
    projectile.pierceLeft = attack.pierce;
    projectile.forks = forks ?? (attack.gems?.has('fork') ? 1 : 0);
    projectile.chains = chains ?? (attack.gems?.has('chain') ? SUPPORT_RULES.chain.jumps : 0);
    this.projectiles.add(projectile);
    return projectile;
  }
  // Golpe corpo a corpo: pega todos os que estão no arco à frente
  swing(player, angle, attack) {
    this.effects?.swing(player, angle, attack);
    const hit = [];
    for (const enemy of [...this.enemySystem.group.getChildren()]) {
      const dx = enemy.x - player.x, dy = enemy.y - player.y;
      const gap = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - angle));
      if (gap <= attack.arc / 2 && Math.hypot(dx, dy) <= attack.range + enemy.type.radius) {
        hit.push(enemy);
        this.damage(enemy, attack, this.closeness(Math.hypot(dx, dy), enemy, attack));
      }
    }
    if (attack.gems?.size) this.supportEffects?.swing(player, attack, hit);
  }
  // 1 = encostado, 0 = na ponta do alcance
  closeness(distance, enemy, attack) {
    const touch = PLAYER.radius + enemy.type.radius;
    return Math.min(1, Math.max(0, 1 - (distance - touch) / (attack.range + enemy.type.radius - touch)));
  }
  damage(enemy, attack, closeness = 0) {
    if (enemy.invulnerable > 0) { this.effects?.immune(enemy); return; }
    const { amount: rolled, critical } = rollHit(attack);
    const low = enemy.hp <= enemy.type.hp * LOW_LIFE ? attack.moreAgainstLowLife ?? 0 : 0;
    const amount = Math.round(rolled * (1 + low / 100) * (1 + (attack.moreClose ?? 0) * closeness / 100));
    this.enemySystem.focusOn(enemy);
    if (critical) this.effects?.critical(enemy, amount);
    if (!attack.minion) this.onHit?.(enemy);
    const dead = enemy.takeDamage(amount);
    // Passiva Ceifar. No Uber, conta sobre a última camada de Vida
    const last = enemy.type.hp / (enemy.type.boss?.layers ?? 1);
    const culled = !dead && attack.cull && enemy.hp < last * attack.cull / 100 && enemy.takeDamage(enemy.hp + enemy.shield);
    this.supportEffects?.onHit(enemy, attack, Boolean(dead || culled));
    if (dead || culled) this.enemySystem.kill(enemy);
  }
  hit(projectile, enemy) {
    if (!projectile.active || !enemy.active) return;
    projectile.hits.add(enemy);
    const { attack } = projectile;
    this.afterHit(projectile, enemy);
    this.damage(enemy, attack);
  }
  // Ordem do PoE: atravessa, divide, pula e, por último, volta
  afterHit(projectile, enemy) {
    if (projectile.returning || projectile.pierceLeft-- > 0) return;
    if (projectile.forks > 0) {
      for (const side of [-1, 1]) {
        const child = this.fireProjectile(projectile, projectile.angleNow + side * SUPPORT_RULES.fork.angle, projectile.attack,
          { hits: projectile.hits, home: projectile.home, forks: 0, chains: projectile.chains });
        child.pierceLeft = 0;
      }
      this.remove(projectile);
      return;
    }
    if (projectile.chains > 0) {
      const next = this.enemySystem.group.getChildren().filter((other) => other.active && other !== enemy && !projectile.hits.has(other) &&
        Math.hypot(other.x - projectile.x, other.y - projectile.y) <= SUPPORT_RULES.chain.range)
        .sort((a, b) => Math.hypot(a.x - projectile.x, a.y - projectile.y) - Math.hypot(b.x - projectile.x, b.y - projectile.y))[0];
      if (next) {
        projectile.chains--;
        projectile.turn(Math.atan2(next.y - projectile.y, next.x - projectile.x));
        return;
      }
    }
    this.finish(projectile, enemy);
  }
  // Fim do caminho: some, ou volta para quem atirou
  finish(projectile, enemy) {
    if (projectile.returning || !projectile.attack.gems?.has('returning')) { this.remove(projectile); return; }
    projectile.returning = true;
    if (enemy) { projectile.x = enemy.x; projectile.y = enemy.y; } // volta de dentro do alvo: pega ele de novo
    projectile.hits.clear();
    projectile.attack = { ...projectile.attack, boost: (projectile.attack.boost ?? 1) * (1 - SUPPORT_RULES.returning.less / 100) };
  }
  remove(projectile) { this.projectiles.delete(projectile); projectile.destroy(); }
  hitsWall(hitbox) {
    return this.walls.getChildren().some(wall => AnimationHitboxSystem.overlapsRectangle(hitbox, wall.getBounds()));
  }
  update(delta = 16) {
    for (const projectile of [...this.projectiles]) {
      if (!projectile.active) { this.projectiles.delete(projectile); continue; }
      if (projectile.returning) {
        const dx = projectile.home.x - projectile.x, dy = projectile.home.y - projectile.y;
        if (Math.hypot(dx, dy) <= PLAYER.radius + projectile.attack.speed * delta / 1000) { this.remove(projectile); continue; }
        projectile.turn(Math.atan2(dy, dx));
      }
      projectile.advance(delta);
      const hitbox = projectile.getHitbox();
      let hitEnemy = false;
      for (const enemy of [...this.enemySystem.group.getChildren()]) {
        if (enemy.active && !projectile.hits.has(enemy) && AnimationHitboxSystem.overlapsCircle(hitbox, enemy.x, enemy.y, enemy.type.radius)) {
          this.hit(projectile, enemy); hitEnemy = !projectile.active; break;
        }
      }
      if (hitEnemy) continue;
      if (!projectile.returning && (this.hitsWall(hitbox) || projectile.isOutOfRange())) this.finish(projectile);
    }
  }
}
