import { MAP, PLAYER } from '../config/constants.js';
import { ENEMY_TYPES, ENEMY_SPAWN } from '../config/enemies.js';
import { Enemy } from '../entities/Enemy.js';

export class EnemySystem {
  constructor(scene, player, walls, animationSystem, movementSystem) {
    this.scene = scene;
    this.player = player;
    this.walls = walls;
    this.animationSystem = animationSystem;
    this.movementSystem = movementSystem;
    this.group = scene.physics.add.group();
    scene.physics.add.collider(this.group, walls);
    // Colisão física entre criaturas, sem alterar a hitbox individual.
    scene.physics.add.collider(this.group, this.group);
    ENEMY_SPAWN.types.forEach(type => this.spawn(type));
  }

  spawn(typeName) {
    const type = ENEMY_TYPES[typeName];
    const { x, y } = this.findSpawnPoint(type.radius);
    const enemy = new Enemy(this.scene, x, y, type, this.animationSystem);
    enemy.typeName = typeName;
    this.group.add(enemy);
    enemy.setupBody();
  }

  findSpawnPoint(radius) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const x = this.player.x + Math.cos(angle) * ENEMY_SPAWN.distance;
      const y = this.player.y + Math.sin(angle) * ENEMY_SPAWN.distance;
      const inside = x > radius && x < MAP.width - radius &&
        y > radius && y < MAP.height - radius;
      const inWall = this.walls.getChildren().some(wall => {
        const b = wall.getBounds();
        return x > b.left - radius && x < b.right + radius &&
          y > b.top - radius && y < b.bottom + radius;
      });
      if (inside && !inWall) return { x, y };
    }
    return { x: radius * 2, y: radius * 2 };
  }

  update(delta = 16) {
    const enemies = this.group.getChildren();
    for (const enemy of enemies) {
      enemy.updateAI(this.player, delta, PLAYER.radius, this.movementSystem, enemies);
    }
  }

  findNearest(x, y, range) {
    let nearest = null;
    let best = range;
    for (const enemy of this.group.getChildren()) {
      const distance = Math.hypot(enemy.x - x, enemy.y - y);
      if (distance <= best) {
        nearest = enemy;
        best = distance;
      }
    }
    return nearest;
  }

  findTouching(x, y, radius) {
    for (const enemy of this.group.getChildren()) {
      const hitbox = enemy.attackHitbox;
      if (!enemy.attackImpact || enemy.attackHitRegistered || !hitbox) continue;
      const distance = Math.hypot(hitbox.x - x, hitbox.y - y);
      if (distance <= hitbox.radius + radius) {
        // Um mesmo golpe só pode acertar uma vez, mesmo que a hitbox dure vários quadros.
        enemy.attackHitRegistered = true;
        enemy.attackImpact = false;
        enemy.attackHitbox = null;
        return enemy;
      }
    }
    return null;
  }

  kill(enemy) {
    const { x, y, type, typeName } = enemy;
    this.group.remove(enemy);
    enemy.destroy();
    const burst = this.scene.add.circle(x, y, type.radius, type.color, 0.6).setDepth(8);
    this.scene.tweens.add({
      targets: burst, scale: 2.5, alpha: 0, duration: 250,
      onComplete: () => burst.destroy()
    });
    this.scene.time.delayedCall(ENEMY_SPAWN.respawnDelay, () => this.spawn(typeName));
  }
}
