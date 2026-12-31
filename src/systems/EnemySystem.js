import { MAP, PLAYER } from '../config/constants.js';
import { ENEMY_TYPES, ENEMY_SPAWN, getMonsterStrength } from '../config/enemies.js';
import { Enemy } from '../entities/Enemy.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
export class EnemySystem {
  constructor(scene, player, walls, animationSystem, movementSystem, onKill) {
    this.level = 1;
    this.onKill = onKill; this.scene = scene; this.player = player; this.walls = walls;
    this.animationSystem = animationSystem; this.movementSystem = movementSystem;
    this.group = scene.physics.add.group();
    scene.physics.add.collider(this.group, walls); scene.physics.add.collider(this.group, this.group);
    for (let i = 0; i < ENEMY_SPAWN.count; i++) this.spawn(ENEMY_SPAWN.types[i % ENEMY_SPAWN.types.length]);
  }
  spawn(typeName) {
    const type = { ...ENEMY_TYPES[typeName], level: this.level, ...getMonsterStrength(this.level) }, { x, y } = this.findSpawnPoint(type.radius);
    const enemy = new Enemy(this.scene, x, y, type, this.animationSystem);
    enemy.typeName = typeName; this.group.add(enemy); enemy.setupBody();
  }
  // Troca o nível de toda a arena (botão de teste da tela Itens)
  setLevel(level) {
    if (level === this.level) return;
    this.level = level;
    for (const enemy of [...this.group.getChildren()]) { const { typeName } = enemy; this.group.remove(enemy); enemy.destroy(); this.spawn(typeName); }
  }
  findSpawnPoint(radius) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const x = this.player.x + Math.cos(angle) * ENEMY_SPAWN.distance;
      const y = this.player.y + Math.sin(angle) * ENEMY_SPAWN.distance;
      const inside = x > radius && x < MAP.width - radius && y > radius && y < MAP.height - radius;
      const inWall = this.walls.getChildren().some(wall => {
        const b = wall.getBounds();
        return x > b.left - radius && x < b.right + radius && y > b.top - radius && y < b.bottom + radius;
      });
      if (inside && !inWall) return { x, y };
    }
    return { x: radius * 2, y: radius * 2 };
  }
  update(delta) {
    const enemies = this.group.getChildren();
    for (const enemy of enemies) enemy.updateAI(this.player, delta, PLAYER.radius, this.movementSystem, enemies);
  }
  findNearest(x, y, range) {
    let nearest = null, best = range;
    for (const enemy of this.group.getChildren()) {
      const distance = Math.hypot(enemy.x - x, enemy.y - y);
      if (distance <= best) { nearest = enemy; best = distance; }
    }
    return nearest;
  }
  findTouching(x, y, radius) {
    for (const enemy of this.group.getChildren()) {
      if (!enemy.attackHitbox || enemy.attackHitRegistered) continue;
      if (AnimationHitboxSystem.overlapsCapsuleCircle(enemy.attackHitbox, x, y, radius)) {
        enemy.attackHitRegistered = true; enemy.attackHitbox = null; return enemy;
      }
    }
    return null;
  }
  kill(enemy) {
    const { x, y, type, typeName } = enemy;
    this.group.remove(enemy); enemy.destroy();
    const burst = this.scene.add.circle(x, y, type.radius, type.color, 0.6).setDepth(8);
    this.scene.tweens.add({ targets: burst, scale: 2.5, alpha: 0, duration: 250, onComplete: () => burst.destroy() });
    this.onKill?.({ x, y, type });
    this.scene.time.delayedCall(ENEMY_SPAWN.respawnDelay, () => this.spawn(typeName));
  }
}
