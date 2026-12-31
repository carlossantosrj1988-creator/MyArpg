import { Projectile } from '../entities/Projectile.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
import { rollHit } from './AttackSystem.js';
export class CombatSystem {
  // onHit: chamado uma vez por monstro acertado
  constructor(scene, enemySystem, walls, { effects, onHit } = {}) {
    this.scene = scene; this.enemySystem = enemySystem; this.walls = walls;
    this.effects = effects; this.onHit = onHit;
    this.projectiles = new Set();
  }
  fireProjectile(from, angle, attack) {
    this.projectiles.add(new Projectile(this.scene, from.x, from.y, attack, angle));
  }
  // Golpe corpo a corpo: pega todos os que estão no arco à frente
  swing(player, angle, attack) {
    this.effects?.swing(player, angle, attack);
    for (const enemy of [...this.enemySystem.group.getChildren()]) {
      const dx = enemy.x - player.x, dy = enemy.y - player.y;
      const gap = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - angle));
      if (gap <= attack.arc / 2 && Math.hypot(dx, dy) <= attack.range + enemy.type.radius) this.damage(enemy, attack);
    }
  }
  damage(enemy, attack) {
    if (enemy.invulnerable > 0) { this.effects?.immune(enemy); return; }
    const { amount, critical } = rollHit(attack);
    this.enemySystem.focusOn(enemy);
    if (critical) this.effects?.critical(enemy, amount);
    this.onHit?.(enemy);
    if (enemy.takeDamage(amount)) this.enemySystem.kill(enemy);
  }
  hit(projectile, enemy) {
    if (!projectile.active || !enemy.active) return;
    projectile.hits.add(enemy);
    if (projectile.hits.size > projectile.attack.pierce) { this.projectiles.delete(projectile); projectile.destroy(); }
    this.damage(enemy, projectile.attack);
  }
  hitsWall(hitbox) {
    return this.walls.getChildren().some(wall => AnimationHitboxSystem.overlapsRectangle(hitbox, wall.getBounds()));
  }
  update(delta = 16) {
    for (const projectile of [...this.projectiles]) {
      if (!projectile.active) { this.projectiles.delete(projectile); continue; }
      projectile.advance(delta);
      const hitbox = projectile.getHitbox();
      let hitEnemy = false;
      for (const enemy of [...this.enemySystem.group.getChildren()]) {
        if (enemy.active && !projectile.hits.has(enemy) && AnimationHitboxSystem.overlapsCircle(hitbox, enemy.x, enemy.y, enemy.type.radius)) {
          this.hit(projectile, enemy); hitEnemy = !projectile.active; break;
        }
      }
      if (hitEnemy) continue;
      if (this.hitsWall(hitbox) || projectile.isOutOfRange()) {
        this.projectiles.delete(projectile); projectile.destroy();
      }
    }
  }
}
