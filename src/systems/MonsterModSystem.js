import { AURA, MOD_RULES, MONSTER_MOD_BY_ID } from '../config/monsterMods.js';
import { MonsterArt } from '../ui/MonsterArt.js';
import { Corpses } from './Corpses.js';

const CHECK = 200; // ms entre uma olhada e outra no que muda durante a luta

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Os que agem de tempos em tempos, com o monstro acordado
const ACTS = {
  protector(system, enemy, delta) {
    const rule = MOD_RULES.protector;
    if (!system.every(enemy, 'protector', rule.every, delta)) return;
    for (const other of system.near(enemy, AURA)) other.ward = rule.time;
    system.art.wave(enemy, AURA, 0xffd23f);
  },
  healer(system, enemy, delta) {
    const rule = MOD_RULES.healer;
    if (!system.every(enemy, 'healer', rule.every, delta)) return;
    for (const other of system.near(enemy, AURA)) other.heal(other.type.hp * rule.heal / 100);
    for (const { body } of system.victims) if (distance(body, enemy) <= AURA) { body.muted = { until: system.time + rule.time, by: enemy }; system.art.say(body, 'CURA FRACA', '#9aff8a'); }
    system.art.wave(enemy, AURA, 0x6dff7a);
  },
  necromancer(system, enemy, delta) {
    if (!enemy.pack || !system.every(enemy, 'necromancer', MOD_RULES.necromancer.every, delta)) return;
    for (const corpse of system.corpses.list.filter(({ pack }) => pack === enemy.pack)) {
      const { x, y, rank, mods, share, pack, typeName } = corpse;
      system.corpses.remove(corpse);
      const back = system.enemySystem.spawn(typeName, { category: rank, once: true, at: { x, y }, mods, share, pack, free: true });
      pack.members.add(back);
      back.vision.awake = true;
      system.art.raise(enemy, back);
    }
  }
};

// O que os modificadores dos monstros fazem durante a luta. Os números parados entram na ficha deles, em EnemySystem.buildType.
// Tudo usa o relógio da partida: pausou, para junto.
export class MonsterModSystem {
  constructor(scene) {
    this.scene = scene;
    this.enemySystem = scene.enemySystem;
    this.art = new MonsterArt(scene);
    this.corpses = new Corpses(scene);
    this.time = 0;
    this.wait = 0;
    this.signs = new Map(); // o que cada um de nós está sofrendo agora
  }

  get enemies() { return this.enemySystem.group.getChildren(); }

  // Quem pode sofrer: o personagem e a duplicata
  get victims() {
    const { player, playerLife, mobility, potions, fighter, twin } = this.scene;
    const list = [{ body: player, stats: player.stats, life: playerLife, mobility, potions }];
    if (fighter?.active) list.push({ body: fighter.body, stats: twin.stats, life: fighter.life, mobility: fighter.mobility });
    return list;
  }

  near(from, range) { return this.enemies.filter((enemy) => enemy !== from && distance(enemy, from) <= range); }

  // Passou o tempo dele? O primeiro uso vem na metade da espera
  every(enemy, name, period, delta) {
    enemy.clock ??= {};
    enemy.clock[name] = (enemy.clock[name] ?? period / 2) - delta;
    if (enemy.clock[name] > 0) return false;
    enemy.clock[name] += period;
    return true;
  }

  update(delta) {
    this.time += delta;
    for (const enemy of [...this.enemies]) {
      if (enemy.type.regeneration) enemy.heal(enemy.type.hp * enemy.type.regeneration / 100 * delta / 1000);
      if (enemy.ward > 0) enemy.ward -= delta;
      if (enemy.mods.size && enemy.vision.awake) for (const id of enemy.mods) ACTS[id]?.(this, enemy, delta);
    }
    if ((this.wait -= delta) <= 0) {
      this.wait = CHECK;
      this.auras = this.enemies.flatMap((enemy) => [...enemy.mods].filter((id) => MONSTER_MOD_BY_ID.get(id).aura).map((id) => ({ enemy, id })));
      for (const enemy of this.enemies) this.check(enemy);
      for (const victim of this.victims) this.curse(victim);
    }
    this.art.update(delta, this.enemies);
  }

  clear() { this.corpses.clear(); this.signs.clear(); }

  // O que atrapalha o personagem entra como modificador dele, e só muda quando a lista muda
  curse(victim) {
    const list = this.getCurses(victim);
    const sign = list.map(({ stat, value }) => stat + value).join();
    if (sign === (this.signs.get(victim.body) ?? '')) return;
    this.signs.set(victim.body, sign);
    victim.stats.setModifiers('monster-mods', list);
  }

  getCurses({ body }) {
    const list = [];
    const { muted } = body;
    if (muted && muted.until > this.time && muted.by.active) list.push({ stat: 'moreRecovery', kind: 'more', value: -MOD_RULES.healer.less });
    return list;
  }

  // Um monstro caiu: o corpo fica, e quem vive disso aproveita
  onDeath(enemy) {
    const { mods, share, pack, base, typeName, type } = enemy;
    if (!type.boss) this.corpses.add(enemy, { mods: [...mods], share, pack, rank: base.category, typeName });
    for (const other of this.near(enemy, MOD_RULES.soulEater.range)) {
      if (!other.has('soulEater')) continue;
      other.souls = Math.min(MOD_RULES.soulEater.most, (other.souls ?? 0) + 1);
      this.art.soul(enemy, other);
    }
    if (enemy.has('union')) for (const other of pack?.members ?? []) if (other !== enemy && other.active) { other.union = (other.union ?? 0) + 1; this.art.soul(enemy, other, 0xff8ad8); }
  }

  // Refaz a ficha só quando algo mudou
  check(enemy) {
    const extra = this.getExtra(enemy);
    const sign = extra.map(({ stat, value }) => stat + value).join();
    if (sign === (enemy.sign ?? '')) return;
    enemy.sign = sign;
    enemy.refresh(this.enemySystem.buildType(enemy.base, [...enemy.mods], enemy.share, extra));
  }

  getExtra(enemy) {
    const extra = [];
    const up = (stat, value) => extra.push({ stat, kind: 'increased', value });
    const { type } = enemy;
    // Berserker: cada décimo de Vida que falta
    enemy.rage = type.berserk ? Math.floor((1 - enemy.hp / type.hp) * 10) / 10 : 0;
    if (enemy.rage) {
      up('damage', type.berserk * enemy.rage); up('speed', type.berserk * enemy.rage);
      extra.push({ stat: 'guard', kind: 'flat', value: type.berserkGuard * enemy.rage });
    }
    if (enemy.souls) { up('speed', enemy.souls); extra.push({ stat: 'guard', kind: 'flat', value: enemy.souls }); }
    if (enemy.union) { up('life', MOD_RULES.union.life * enemy.union); extra.push({ stat: 'growth', kind: 'flat', value: MOD_RULES.union.grow * enemy.union }); }
    // A mesma aura de dois raros não soma
    enemy.blessed = new Set((this.auras ?? []).filter(({ enemy: from }) => from.active && distance(from, enemy) <= AURA).map(({ id }) => id));
    for (const id of enemy.blessed) for (const [stat, kind, value] of MONSTER_MOD_BY_ID.get(id).aura) extra.push({ stat, kind, value });
    return extra;
  }

  // ---- O personagem bate ----

  isOutOfReach() { return false; }

  // Quanto do golpe passa
  soften(enemy, amount) {
    let left = Math.max(1, Math.round(amount * (1 - Math.min(90, enemy.type.guard ?? 0) / 100)));
    if (enemy.has('coward')) left = this.passOn(enemy, left);
    return left;
  }

  // Covarde: metade vai para o bando vivo, dividida
  passOn(enemy, amount) {
    const shield = [...enemy.pack?.members ?? []].filter((other) => other !== enemy && other.active && !other.immune);
    if (!shield.length) return amount;
    const part = Math.max(1, Math.round(amount * MOD_RULES.coward.share / 100));
    for (const other of shield) {
      this.art.link(enemy, other);
      if (other.takeDamage(Math.max(1, Math.round(part / shield.length)))) this.enemySystem.kill(other);
    }
    return Math.max(1, amount - part);
  }

  // ---- O monstro bate ----

  getHitFactor({ type }, health) {
    const missing = Math.floor((1 - health.hp / health.maxHp) * 10 + 1e-9);
    return 1 + (type.executioner ?? 0) * missing / 100;
  }

  onMonsterHit(enemy, { damage }, victim) {
    if (!enemy.type.leech || !damage) return;
    enemy.heal(damage * enemy.type.leech / 100);
    this.art.drain(victim, enemy);
  }
}
