import { MAP, PLAYER } from '../config/constants.js';
import { BOSSES } from '../config/bosses.js';
import { ENEMY_TYPES, ENEMY_SPAWN, MONSTER_RANKS, RANK_ORDER, getMonsterStrength } from '../config/enemies.js';
import { StageMods } from './StageMods.js';
import { Enemy } from '../entities/Enemy.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
const FOCUS_TIME = 3000; // ms na mira depois do último golpe
const RANK_HOLD = 1200; // um raro não perde a mira para o comum do lado logo em seguida

export class EnemySystem {
  constructor(scene, player, walls, animationSystem, movementSystem, onKill) {
    this.level = 1;
    this.mods = new StageMods();
    this.allies = new Set(); // quem mais eles atacam, além do personagem
    this.onKill = onKill; this.scene = scene; this.player = player; this.walls = walls;
    this.animationSystem = animationSystem; this.movementSystem = movementSystem;
    this.group = scene.physics.add.group();
    scene.physics.add.collider(this.group, walls); scene.physics.add.collider(this.group, this.group);
    for (let i = 0; i < ENEMY_SPAWN.count; i++) this.spawn(ENEMY_SPAWN.types[i % ENEMY_SPAWN.types.length]);
  }
  // category: raridade. bossId: chefe de config/bosses.js. once: não nasce de novo
  spawn(typeName, { category, bossId, once = false } = {}) {
    const base = ENEMY_TYPES[typeName];
    const boss = BOSSES[bossId];
    const rank = boss ? 'unique' : category ?? base.category;
    const { hp, damage } = getMonsterStrength(this.level);
    const force = boss ?? MONSTER_RANKS[rank];
    const life = Math.round(hp * force.hp);
    const type = this.mods.applyToMonster({
      ...base, category: rank, level: this.level, modifiers: MONSTER_RANKS[rank].modifiers, boss, name: boss?.name ?? base.name,
      hp: life, damage: Math.round(damage * force.damage), shield: Math.round(life * (boss?.shield ?? 0)), scale: force.scale, tint: force.tint
    });
    const { x, y } = this.findSpawnPoint(type.radius, once ? ENEMY_SPAWN.callDistance : ENEMY_SPAWN.distance);
    const enemy = new Enemy(this.scene, x, y, type, this.animationSystem);
    enemy.typeName = typeName; enemy.once = once; this.group.add(enemy); enemy.setupBody();
    return enemy;
  }
  // Quem aparece com nome no alto da tela: o último que levou golpe
  focusOn(enemy) {
    if (enemy.type.boss?.main) return; // esse tem a barra dele
    const now = this.scene.time.now;
    const current = this.focus?.enemy;
    const rank = (one) => RANK_ORDER.indexOf(one.type.category);
    if (current?.active && current !== enemy && rank(current) > rank(enemy) && now - this.focus.at < RANK_HOLD) return;
    this.focus = { enemy, at: now };
  }
  getFocus() {
    if (!this.focus?.enemy.active || this.scene.time.now - this.focus.at > FOCUS_TIME) return null;
    return this.focus.enemy;
  }
  getMainBoss() { return this.group.getChildren().find((enemy) => enemy.type.boss?.main) ?? null; }
  // Troca o nível de toda a arena (botão de teste da tela Itens)
  setLevel(level) {
    if (level !== this.level) this.rebuild(level);
  }
  // A fase começa: nível e mods da pedra
  setStage(level, mods) { this.mods = mods; this.rebuild(level); }
  // Botão de teste. Com o mod Dois chefes, o chefe da fase vem em dobro
  call(options) { for (let i = options.stageBoss && this.mods.has('twoBosses') ? 2 : 1; i > 0; i--) this.spawn('grunt', { ...options, once: true }); }
  rebuild(level) {
    this.level = level;
    for (const enemy of [...this.group.getChildren()]) { const { typeName, once } = enemy; this.group.remove(enemy); enemy.destroy(); if (!once) this.spawn(typeName); }
  }
  findSpawnPoint(radius, distance) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const x = this.player.x + Math.cos(angle) * distance;
      const y = this.player.y + Math.sin(angle) * distance;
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
    for (const enemy of enemies) enemy.updateAI(this.getTarget(enemy), delta, PLAYER.radius, this.movementSystem, enemies);
  }
  // O mais perto: o personagem ou a duplicata
  getTarget(enemy) {
    const far = (one) => Math.hypot(one.x - enemy.x, one.y - enemy.y);
    return [...this.allies].reduce((best, ally) => far(ally) < far(best) ? ally : best, this.player);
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
    const { x, y, type, typeName, once } = enemy;
    this.group.remove(enemy); enemy.destroy();
    const burst = this.scene.add.circle(x, y, type.radius, type.color, 0.6).setDepth(8);
    this.scene.tweens.add({ targets: burst, scale: 2.5, alpha: 0, duration: 250, onComplete: () => burst.destroy() });
    this.onKill?.({ x, y, type });
    if (!once) this.scene.time.delayedCall(ENEMY_SPAWN.respawnDelay, () => this.spawn(typeName));
  }
}
