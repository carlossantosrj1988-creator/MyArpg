import { MAP, PLAYER } from '../config/constants.js';
import { BOSSES, BOSS_INTRO } from '../config/bosses.js';
import { ENEMY_TYPES, ENEMY_SPAWN, MONSTER_CRITICAL, MONSTER_RANKS, RANK_ORDER, getMonsterSheet } from '../config/enemies.js';
import { INHERITED, MONSTER_MOD_BY_ID, PACKS } from '../config/monsterMods.js';
import { getInherited, rollMonsterMods, rollRareCount, toModifiers } from '../items/monsterMods.js';
import { StageMods } from './StageMods.js';
import { Afflictions } from './Afflictions.js';
import { Enemy } from '../entities/Enemy.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
import { MonsterShots } from './MonsterShots.js';
import { GroundWaves } from './GroundWaves.js';
import { isSolid, keepInside } from './walls.js';
// Longe disto do personagem, o bando da fase nem nasceu; quem já nasceu e ficou para trás dorme
const WAKE = 900, SLEEP = 1150;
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
    this.afflictions = new Afflictions(this);
    this.shots = new MonsterShots(scene); this.waves = new GroundWaves(scene);
    this.plan = null; // os bandos da fase que ainda não nasceram (src/systems/beachMap.js)
    if (!scene.stageMap) this.populate();
  }
  // A arena de teste: os soltos e, conforme o nível, um bando mágico e um de raro
  populate() {
    this.turn = (this.turn ?? 0) + 1; // quem ia renascer na arena anterior não renasce nesta
    for (let i = 0; i < ENEMY_SPAWN.count; i++) this.spawn(ENEMY_SPAWN.types[i % ENEMY_SPAWN.types.length]);
    for (const rank of ['magic', 'rare']) if (this.level >= PACKS[rank].level) this.spawnPack(null, rank);
  }
  // A ficha de antes dos modificadores: a base do tipo naquele nível, vezes a raridade
  getBase(typeName, rank, boss) {
    const kind = ENEMY_TYPES[typeName];
    const sheet = getMonsterSheet(kind, this.level);
    const force = boss ?? MONSTER_RANKS[rank];
    const life = Math.round(sheet.hp * force.hp);
    return {
      ...kind, ...sheet, category: rank, level: this.level, boss, name: boss?.name ?? kind.name,
      hp: life, damage: sheet.damage * force.damage, baseAttackSpeed: sheet.attacks * (force.attacks ?? 1),
      shield: Math.round(life * (boss?.shield ?? 0)), scale: force.scale, tint: force.tint,
      criticalChance: MONSTER_CRITICAL.chance[rank]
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
    enemy.onShoot = (from, angle) => this.shots.fire(from, angle);
    enemy.base = base; enemy.typeName = typeName; enemy.once = once; enemy.free = free; this.group.add(enemy); enemy.setupBody();
    return enemy;
  }
  // Mágicos com os mesmos modificadores, ou um raro com comuns que herdam metade. first: modificadores certos (teste)
  // typeName null: canibal armado e de pedra misturados. size e center: os da fase
  spawnPack(typeName, rank, { once = false, first = [], size: fixed, center: place, types } = {}) {
    const shoots = first.some((id) => MONSTER_MOD_BY_ID.get(id).needs);
    const kinds = shoots ? ['thrower'] : types ?? (typeName ? [typeName] : ENEMY_SPAWN.types);
    const lead = kinds[Math.floor(Math.random() * kinds.length)]; // o raro. Os mágicos dividem os modificadores, então são todos do mesmo tipo
    const extra = this.mods.getExtraModifiers(rank);
    const count = (rank === 'rare' ? rollRareCount(this.level) : 1) + extra;
    const mods = rank === 'common' ? [] : rollMonsterMods({ level: this.level, rank, count, base: ENEMY_TYPES[lead], first });
    const [least, most] = PACKS[rank]?.size ?? [1, 1];
    const size = fixed ?? least + Math.floor(Math.random() * (most - least + 1));
    const center = place ?? this.findSpawnPoint(40, once ? ENEMY_SPAWN.callDistance : ENEMY_SPAWN.distance);
    const pack = { rank, typeName, once, turn: this.turn, members: new Set(), leader: null };
    const join = (options, at, type = lead) => { const enemy = this.spawn(type, { once: true, pack, at, ...options }); pack.members.add(enemy); return enemy; };
    if (rank === 'rare') pack.leader = join({ category: 'rare', mods }, center);
    for (let i = 0; i < size; i++) {
      const at = this.findSpotNear(center, 45 + (i % 3) * 38, i / size * Math.PI * 2 + Math.random() * 0.4);
      const type = kinds[i % kinds.length];
      if (rank === 'rare') join({ category: 'common', mods: getInherited(mods), share: INHERITED }, at, type);
      else if (rank === 'magic') join({ category: 'magic', mods }, at);
      else join({ category: 'common' }, at, type);
    }
    return pack;
  }
  isFree(x, y, radius) {
    return x > radius && x < MAP.width - radius && y > radius && y < MAP.height - radius && !isSolid(this.walls, x, y, radius);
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
  getMainBoss() { return this.group.getChildren().find((enemy) => enemy.type.boss?.main && !enemy.waiting) ?? null; }
  // O grito do chefe: canibais mortos saem da areia em volta dele, já acordados. Não dão XP nem item
  raiseUndead(boss, { count, around }) {
    for (let i = 0; i < count; i++) {
      const at = this.findSpotNear(boss, around, i / count * Math.PI * 2 + 0.4);
      const enemy = this.spawn('undead', { once: true, free: true, at });
      enemy.vision.awake = true; enemy.stuck = 700;
      enemy.sprite?.setAlpha(0);
      this.scene.tweens.add({ targets: enemy.sprite, alpha: 1, y: { from: enemy.sprite.y + 26, to: enemy.sprite.y }, duration: 650 });
      this.monsterMods?.art.burst(at.x, at.y + 10, [0xe0c48c, 0x8a7a5c, 0xb8a070], { count: 12, angle: -Math.PI / 2, wide: 2, reach: 42, duration: 520 });
    }
  }
  // Troca o nível de toda a arena (botão de teste da tela Itens)
  setLevel(level) {
    if (level !== this.level) this.rebuild(level);
  }
  // A fase começa: nível e mods da pedra
  setStage(level, mods, map = null) { this.mods = mods; this.map = map; this.rebuild(level); }
  // Na fase, cada bando nasce quando o personagem chega perto, e quem ficou para trás dorme
  watch() {
    const { player } = this;
    for (const pack of [...this.plan]) {
      if (Math.hypot(pack.x - player.x, pack.y - player.y) > WAKE) continue;
      this.plan.splice(this.plan.indexOf(pack), 1);
      this.spawnPack(null, pack.rank, { once: true, size: pack.size, center: pack, types: pack.types });
    }
    for (const enemy of this.group.getChildren()) {
      const far = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (enemy.asleep ? far < WAKE : far > SLEEP && !enemy.vision.awake) enemy.sleep(!enemy.asleep);
    }
  }
  // O chefe espera parado na arena, e a luta começa quando alguém chega
  placeBoss({ id, x, y, range }) {
    for (let i = this.mods.has('twoBosses') ? 2 : 1; i > 0; i--) {
      const boss = this.spawn(BOSSES[id].type, { bossId: id, once: true, at: { x, y: y + (i - 1) * 110 } });
      Object.assign(boss, { waiting: range, invulnerable: Infinity });
    }
  }
  // Botão de teste. Mágico e raro vêm com o bando. Com o mod Dois chefes, o chefe da fase vem em dobro
  call({ category, first, ...options }) {
    if (category) { this.spawnPack(null, category, { once: true, first: first?.filter((id) => MONSTER_MOD_BY_ID.get(id).ranks.includes(category)) }); return; }
    for (let i = options.stageBoss && this.mods.has('twoBosses') ? 2 : 1; i > 0; i--) this.spawn(BOSSES[options.bossId]?.type ?? ENEMY_SPAWN.types[Math.floor(Math.random() * 3)], { ...options, once: true });
  }
  rebuild(level) {
    this.level = level;
    this.monsterMods?.clear(); this.shots.clear(); this.waves.clear();
    for (const enemy of [...this.group.getChildren()]) { this.group.remove(enemy); enemy.destroy(); }
    if (!this.map) { this.populate(); return; }
    this.turn = (this.turn ?? 0) + 1;
    this.plan = this.map.packs.map((pack) => ({ ...pack }));
    this.placeBoss(this.map.boss);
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
    if (this.plan) this.watch();
    const enemies = this.group.getChildren().filter((enemy) => !enemy.asleep);
    for (const enemy of enemies) {
      const target = this.getTarget(enemy);
      if (enemy.waiting) {
        if (Math.hypot(target.x - enemy.x, target.y - enemy.y) > enemy.waiting) { enemy.stand(); continue; }
        enemy.waiting = 0; enemy.invulnerable = BOSS_INTRO; enemy.vision.awake = true;
        enemy.facing = Math.atan2(target.y - enemy.y, target.x - enemy.x); this.animationSystem?.idle(enemy.sprite, enemy.skin, enemy.facing);
      }
      enemy.updateAI(target, delta, PLAYER.radius, this.movementSystem, enemies);
      keepInside(this.walls, enemy, enemy.type.radius);
      enemy.setDepth(9 + enemy.y / 1e4); // quem está mais embaixo fica na frente
    }
    this.afflictions.update(delta);
    this.shots.update(delta); this.waves.update(delta);
  }
  // O mais perto: o personagem ou a duplicata
  getTarget(enemy) {
    const far = (one) => Math.hypot(one.x - enemy.x, one.y - enemy.y);
    return [...this.allies].reduce((best, ally) => far(ally) < far(best) ? ally : best, this.player);
  }
  findNearest(x, y, range) {
    let nearest = null, best = range;
    for (const enemy of this.group.getChildren()) {
      if (enemy.ghost || enemy.asleep || enemy.waiting) continue; // ninguém acerta o último suspiro
      const distance = Math.hypot(enemy.x - x, enemy.y - y);
      if (distance <= best) { nearest = enemy; best = distance; }
    }
    return nearest;
  }
  findTouching(x, y, radius) {
    for (const enemy of this.group.getChildren()) {
      if (!enemy.attackHitbox || enemy.attackHitRegistered || enemy.asleep) continue;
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
