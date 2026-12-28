import { Projectile } from '../entities/Projectile.js';

// Projéteis em voo, acertos e dano
export class CombatSystem {
  constructor(scene, enemySystem, walls) {
    this.scene = scene;
    this.enemySystem = enemySystem;
    this.projectiles = scene.physics.add.group();

    scene.physics.add.overlap(this.projectiles, enemySystem.group, (a, b) => {
      const projectile = a instanceof Projectile ? a : b;
      const enemy = projectile === a ? b : a;
      this.hit(projectile, enemy);
    });
    scene.physics.add.collider(this.projectiles, walls, (a, b) => {
      (a instanceof Projectile ? a : b).destroy();
    });
  }

  fireProjectile(from, target, skill) {
    const projectile = new Projectile(this.scene, from.x, from.y, skill);
    this.projectiles.add(projectile);
    projectile.body.setCircle(skill.radius);
    const angle = Math.atan2(target.y - from.y, target.x - from.x);
    projectile.body.setVelocity(Math.cos(angle) * skill.speed, Math.sin(angle) * skill.speed);
  }

  hit(projectile, enemy) {
    if (!projectile.active || !enemy.active) return;
    const { damage } = projectile;
    projectile.destroy();
    if (enemy.takeDamage(damage)) this.enemySystem.kill(enemy);
  }

  update() {
    for (const projectile of [...this.projectiles.getChildren()]) {
      if (projectile.isOutOfRange()) projectile.destroy();
    }
  }
}
