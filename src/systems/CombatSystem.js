import { Projectile } from '../entities/Projectile.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
export class CombatSystem {
  constructor(scene, enemySystem, walls) {
    this.scene = scene; this.enemySystem = enemySystem; this.walls = walls;
    this.projectiles = new Set();
  }
  fireProjectile(from, target, skill) {
    const angle = Math.atan2(target.y - from.y, target.x - from.x);
    this.projectiles.add(new Projectile(this.scene, from.x, from.y, skill, angle));
  }
  hit(projectile, enemy) {
    if (!projectile.active || !enemy.active) return;
    const damage = projectile.damage; this.projectiles.delete(projectile); projectile.destroy();
    if (enemy.takeDamage(damage)) this.enemySystem.kill(enemy);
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
      for (const enemy of this.enemySystem.group.getChildren()) {
        if (enemy.active && AnimationHitboxSystem.overlapsCircle(hitbox, enemy.x, enemy.y, enemy.type.radius)) {
          this.hit(projectile, enemy); hitEnemy = true; break;
        }
      }
      if (hitEnemy) continue;
      if (this.hitsWall(hitbox) || projectile.isOutOfRange()) {
        this.projectiles.delete(projectile); projectile.destroy();
      }
    }
  }
}
