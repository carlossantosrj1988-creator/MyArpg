import { MAP, PLAYER } from '../config/constants.js';
import { ENEMY_TYPES, ENEMY_SPAWN } from '../config/enemies.js';
import { Enemy } from '../entities/Enemy.js';

// Cria, movimenta e controla os ataques dos inimigos
export class EnemySystem {
  constructor(scene, player, walls) {
    this.scene = scene;
    this.player = player;
    this.walls = walls;
    this.group = scene.physics.add.group();
    scene.physics.add.collider(this.group, walls);
    ENEMY_SPAWN.types.forEach((type) => this.spawn(type));
  }

  spawn(typeName) {
    const type = ENEMY_TYPES[typeName];
    const { x, y } = this.findSpawnPoint(type.radius);
    const enemy = new Enemy(this.scene, x, y, type);
    enemy.typeName = typeName;
    this.group.add(enemy);
    enemy.setupBody();
  }

  findSpawnPoint(radius) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const x = this.player.x + Math.cos(angle) * ENEMY_SPAWN.distance;
      const y = this.player.y + Math.sin(angle) * ENEMY_SPAWN.distance;
      const insideMap = x > radius && x < MAP.width - radius && y > radius && y < MAP.height - radius;
      const inWall = this.walls.getChildren().some((wall) => {
        const b = wall.getBounds();
        return x > b.left - radius && x < b.right + radius && y > b.top - radius && y < b.bottom + radius;
      });
      if (insideMap && !inWall) return { x, y };
    }
    return { x: radius * 2, y: radius * 2 };
  }

  update(delta = 16) {
    for (const enemy of this.group.getChildren()) {
      enemy.updateAI(this.player, delta, PLAYER.radius);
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

  // O jogador só recebe dano quando o golpe do inimigo está na fase de impacto.
  findTouching(x, y, radius) {
    return this.group.getChildren().find((enemy) =>
      enemy.attackImpact &&
      Math.hypot(enemy.x - x, enemy.y - y) <= enemy.type.radius + radius + 14
    );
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
