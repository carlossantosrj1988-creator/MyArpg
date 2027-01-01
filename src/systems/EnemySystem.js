import { MAP, PLAYER } from '../config/constants.js';
import { BOSSES } from '../config/bosses.js';
import { ENEMY_TYPES, ENEMY_SPAWN, MONSTER_CRITICAL, MONSTER_RANKS, RANK_ORDER, getMonsterRating, getMonsterStrength } from '../config/enemies.js';
import { INHERITED, MONSTER_MOD_BY_ID, PACKS } from '../config/monsterMods.js';
import { getInherited, rollMonsterMods, rollRareCount, toModifiers } from '../items/monsterMods.js';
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
    this.populate();
  }
  // A arena de teste: os soltos e, conforme o nível, um bando mágico e um de raro
  populate() {
    this.turn = (this.turn ?? 0) + 1; // quem ia renascer na arena anterior não renasce nesta
    for (let i = 0; i < ENEMY_SPAWN.count; i++) this.spawn(ENEMY_SPAWN.types[i % ENEMY_SPAWN.types.length]);
    for (const rank of ['magic', 'rare']) if (this.level >= PACKS[rank].level) this.spawnPack(ENEMY_SPAWN.types[0], rank);
  }
  // A ficha de antes dos modificadores: a base da raridade, com o que o tipo do monstro aumenta (traits, em %)
  getBase(typeName, rank, boss) {
    const kind = ENEMY_TYPES[typeName];
    const { hp, damage } = getMonsterStrength(this.level);
    const force = boss ?? MONSTER_RANKS[rank];
    const own = (stat) => 1 + (kind.traits?.[stat] ?? 0) / 100;
    const life = Math.round(hp * force.hp * own('life'));
    return {
      ...kind, category: rank, level: this.level, boss, name: boss?.name ?? kind.name,
      hp: life, damage: Math.round(damage * force.damage * own('damage')), speed: kind.speed * own('speed'),
      shield: Math.round(life * (boss?.shield ?? 0)), scale: force.scale, tint: force.tint,
      defense: getMonsterRating(this.level) * own('defense'), evasion: getMonsterRating(this.level) * own('evasion'),
      criticalChance: MONSTER_CRITICAL.chance[rank] * own('critical')
    };
  }
  // extra: o que ele ganhou no meio da luta (aura, fúria)
  buildType(base, mods, share, extra = []) {
    const size = mods.reduce((total, id) => total * (1 + ((MONSTER_MOD_BY_ID.get(id).size ?? 1) - 1) * share), 1);
    const counted = share === 1 ? Math.max(mods.length, MONSTER_RANKS[base.category]?.modifiers ?? 0) : 0; // o bando herda, mas continua comum no XP e no que solta
    const growth = extra.reduce((total, { stat, value }) => stat === 'growth' ? total + value : total, 1);
    return this.mods.applyToMonster({ ...base, scale: base.scale * size * growth, modifiers: counted, rolled: true }, [...toModifiers(mods, share), ...extra]);
  }
  // free: não dá XP nem item (revivido, clone).
  // category: raridade. bossId: chefe de config/bosses.js. once: não nasce de novo. at: onde nasce. mods, share e pack: ver Enemy
  spawn(typeName, { category, bossId, once = false, at, mods = [], share = 1, pack = null, free = false } = {}) {
    const boss = BOSSES[bossId];
    const rank = boss ? 'unique' : category ?? ENEMY_TYPES[typeName].category;
    const base = this.getBase(typeName, rank, boss);
    const type = this.buildType(base, mods, share);
    const { x, y } = at ?? this.findSpawnPoint(type.radius, once ? ENEMY_SPAWN.callDistance : ENEMY_SPAWN.distance);
    const enemy = new Enemy(this.scene, x, y, type, this.animationSystem, { mods, share, pack });
    enemy.base = base; enemy.typeName = typeName; enemy.once = once; enemy.free = free; this.group.add(enemy); enemy.setupBody();
    return enemy;
  }
  // Mágicos com os mesmos modificadores, ou um raro com comuns que herdam metade. first: modificadores certos (teste)
  spawnPack(typeName, rank, { once = false, first = [] } = {}) {
    const extra = this.mods.getExtraModifiers(rank);
    const count = (rank === 'rare' ? rollRareCount(this.level) : 1) + extra;
    const mods = rollMonsterMods({ level: this.level, rank, count, base: ENEMY_TYPES[typeName], first });
    const [least, most] = PACKS[rank].size;
    const size = least + Math.floor(Math.random() * (most - least + 1));
    const center = this.findSpawnPoint(40, once ? ENEMY_SPAWN.callDistance : ENEMY_SPAWN.distance);
    const pack = { rank, typeName, once, turn: this.turn, members: new Set(), leader: null };
    const join = (options, at) => { const enemy = this.spawn(typeName, { once: true, pack, at, ...options }); pack.members.add(enemy); return enemy; };
    if (rank === 'rare') pack.leader = join({ category: 'rare', mods }, center);
    for (let i = 0; i < size; i++) {
      const at = this.findSpotNear(center, 55 + (i % 2) * 40, i / size * Math.PI * 2);
      if (rank === 'rare') join({ category: 'common', mods: getInherited(mods), share: INHERITED }, at); else join({ category: 'magic', mods }, at);
    }
    return pack;
  }
  isFree(x, y, radius) {
    return x > radius && x < MAP.width - radius && y > radius && y < MAP.height - radius && !this.walls.getChildren().some((wall) => {
      const b = wall.getBounds();
      return x > b.left - radius && x < b.right + radius && y > b.top - radius && y < b.bottom + radius;
    });
  }
  findSpotNear({ x, y }, distance, angle) {
    for (let i = 0; i < 8; i++) {
      const at = { x: x + Math.cos(angle + i * 0.8) * distance, y: y + Math.sin(angle + i * 0.8) * distance };
      if (this.isFree(at.x, at.y, 20)) return at;
    }
    return { x, y };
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
  // Botão de teste. Mágico e raro vêm com o bando. Com o mod Dois chefes, o chefe da fase vem em dobro
  call({ category, first, ...options }) {
    if (category) { this.spawnPack('grunt', category, { once: true, first: first?.filter((id) => MONSTER_MOD_BY_ID.get(id).ranks.includes(category)) }); return; }
    for (let i = options.stageBoss && this.mods.has('twoBosses') ? 2 : 1; i > 0; i--) this.spawn('grunt', { ...options, once: true });
  }
  rebuild(level) {
    this.level = level;
    this.monsterMods?.clear();
    for (const enemy of [...this.group.getChildren()]) { this.group.remove(enemy); enemy.destroy(); }
    this.populate();
  }
  findSpawnPoint(radius, distance) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const x = this.player.x + Math.cos(angle) * distance;
      const y = this.player.y + Math.sin(angle) * distance;
      if (this.isFree(x, y, radius)) return { x, y };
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
      if (enemy.ghost) continue; // ninguém acerta o último suspiro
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
    const { x, y, type, typeName, once, pack, free } = enemy;
    this.monsterMods?.onDeath(enemy);
    this.group.remove(enemy); enemy.destroy();
    const burst = this.scene.add.circle(x, y, type.radius, type.color, 0.6).setDepth(8);
    this.scene.tweens.add({ targets: burst, scale: 2.5, alpha: 0, duration: 250, onComplete: () => burst.destroy() });
    if (!free) this.onKill?.({ x, y, type });
    const { turn } = this;
    const again = (delay, run) => this.scene.time.delayedCall(delay, () => { if (turn === this.turn) run(); });
    if (!once) again(ENEMY_SPAWN.respawnDelay, () => this.spawn(typeName));
    if (pack?.members.delete(enemy) && !pack.members.size && !pack.once) again(PACKS.respawn, () => this.spawnPack(pack.typeName, pack.rank));
  }
}
