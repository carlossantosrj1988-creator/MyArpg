import { AURA, MOD_RULES, MONSTER_MOD_BY_ID } from '../config/monsterMods.js';
import { MonsterArt } from '../ui/MonsterArt.js';
import { Corpses } from './Corpses.js';
import { ELEMENT, Hazards } from './Hazards.js';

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
    for (const corpse of system.corpses.list.filter(({ pack, lit }) => pack === enemy.pack && !lit)) {
      const { x, y, rank, mods, share, pack, typeName } = corpse;
      system.corpses.remove(corpse);
      const back = system.enemySystem.spawn(typeName, { category: rank, once: true, at: { x, y }, mods, share, pack, free: true });
      pack.members.add(back);
      back.vision.awake = true;
      system.art.raise(enemy, back);
    }
  },
  furious(system, enemy, delta) {
    if (enemy.fury > 0 && (enemy.fury -= delta) <= 0) { enemy.glow = null; enemy.paint(); system.wait = 0; }
    if (!system.every(enemy, 'furious', MOD_RULES.furious.every, delta)) return;
    enemy.fury = MOD_RULES.furious.time;
    enemy.glow = 0xff6a50; enemy.paint();
    system.wait = 0;
    system.art.wave(enemy, 60, 0xff4030);
  },
  blastFire: (system, enemy, delta) => system.blast(enemy, 'fire', delta),
  blastCold: (system, enemy, delta) => system.blast(enemy, 'cold', delta),
  blastLightning: (system, enemy, delta) => system.blast(enemy, 'lightning', delta),
  bombardier(system, enemy, delta) {
    const rule = MOD_RULES.bombardier;
    if (!system.every(enemy, 'bombardier', rule.every, delta)) return;
    for (const at of system.scatter(system.getPrey(enemy), rule)) {
      system.hazards.mark({ ...at, ...rule, kind: 'physical', amount: system.getBlow(enemy) });
      system.art.shell(enemy, at, rule.wait);
    }
  },
  orbs(system, enemy, delta) {
    const rule = MOD_RULES.orbs;
    if (!system.every(enemy, 'orbs', rule.every, delta)) return;
    for (let i = 0; i < rule.count; i++) {
      const angle = i / rule.count * Math.PI * 2;
      system.hazards.orbs.push({ x: enemy.x + Math.cos(angle) * 40, y: enemy.y + Math.sin(angle) * 40, life: rule.life, amount: system.getBlow(enemy) });
    }
  },
  detonator(system, enemy, delta) {
    const rule = MOD_RULES.detonator;
    if (!system.every(enemy, 'detonator', rule.every, delta)) return;
    const prey = system.getPrey(enemy);
    const near = system.corpses.list.filter((corpse) => !corpse.lit && distance(corpse, prey) <= rule.range).sort((a, b) => distance(a, prey) - distance(b, prey)).slice(0, rule.count);
    for (const corpse of near) {
      corpse.lit = true;
      corpse.view.setTint(0xff7a3c);
      system.hazards.mark({ x: corpse.x, y: corpse.y, ...rule, kind: 'fire', amount: system.getBlow(enemy), onEnd: () => system.corpses.remove(corpse) });
    }
  },
  // A contagem começa no primeiro dano. Estourou, 5 s depois ela volta
  barrier(system, enemy, delta) {
    const rule = MOD_RULES.barrier;
    const state = enemy.barrier ??= { held: 0, left: rule.time, back: 0 };
    if (state.back > 0) { if ((state.back -= delta) <= 0) Object.assign(state, { held: 0, left: rule.time }); return; }
    if (state.held > 0 && (state.left -= delta) <= 0) system.breakBarrier(enemy);
  },
  chameleon(system, enemy, delta) {
    const rule = MOD_RULES.chameleon;
    if (enemy.face !== undefined && !system.every(enemy, 'chameleon', rule.every, delta)) return;
    enemy.face = enemy.face === undefined ? Math.floor(Math.random() * 3) : (enemy.face + 1) % 3;
    enemy.glow = ELEMENT[rule.order[enemy.face]]; enemy.paint();
    system.wait = 0;
  },
  clones(system, enemy, delta) {
    const rule = MOD_RULES.clones;
    if (!system.every(enemy, 'clones', rule.every, delta)) return;
    for (let i = 0; i < rule.count; i++) {
      const at = system.enemySystem.findSpotNear(enemy, 50, i * Math.PI + Math.random());
      const copy = system.enemySystem.spawn(enemy.typeName, { category: enemy.base.category, once: true, at, free: true });
      Object.assign(copy, { clone: true, leaves: rule.time, glow: 0xb49aff });
      copy.paint(); copy.setAlpha(0.75);
      copy.vision.awake = true;
      system.art.burst(at.x, at.y - 20, [0xb49aff, 0xffffff], { count: 10 });
    }
    system.wait = 0;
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
    this.hazards = new Hazards(this);
  }

  get enemies() { return this.enemySystem.group.getChildren(); }

  // Quem pode sofrer: o personagem e a duplicata
  get victims() {
    const { player, playerLife, mobility, potions, skillSystem, fighter, twin } = this.scene;
    const list = [{ body: player, stats: player.stats, life: playerLife, mobility, potions, skills: skillSystem }];
    if (fighter?.active) list.push({ body: fighter.body, stats: twin.stats, life: fighter.life, mobility: fighter.mobility, skills: fighter.skills });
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
      if (enemy.leaves > 0 && (enemy.leaves -= delta) <= 0) { this.vanish(enemy); continue; }
      if (enemy.mods.size && enemy.vision.awake) for (const id of enemy.mods) ACTS[id]?.(this, enemy, delta);
    }
    if ((this.wait -= delta) <= 0) {
      this.wait = CHECK;
      this.auras = this.enemies.flatMap((enemy) => [...enemy.mods].filter((id) => MONSTER_MOD_BY_ID.get(id).aura).map((id) => ({ enemy, id })));
      for (const enemy of this.enemies) this.check(enemy);
      for (const victim of this.victims) this.curse(victim);
    }
    for (const victim of this.victims) this.press(victim, delta);
    this.hazards.update(delta);
    this.art.update(delta, this.enemies);
  }

  clear() { this.corpses.clear(); this.signs.clear(); this.hazards.clear(); }

  // Clone ou fantasma que acabou: some sem corpo, XP ou item
  vanish(enemy) {
    this.art.burst(enemy.x, enemy.y - 20, [0xb49aff, 0xffffff], { count: 10 });
    this.enemySystem.group.remove(enemy); enemy.destroy();
  }

  // Um golpe inteiro dele, para as explosões. O bando que herdou vale metade
  getBlow(enemy) { return Object.values(enemy.type.hit).reduce((total, part) => total + part, 0) * enemy.share; }
  getPrey(enemy) { return this.victims.map(({ body }) => body).sort((a, b) => distance(a, enemy) - distance(b, enemy))[0]; }
  // O primeiro em cima do alvo, e os outros em volta
  scatter({ x, y }, { count, around }) {
    return Array.from({ length: count }, (_, i) => {
      const angle = Math.random() * Math.PI * 2, far = i ? around * (0.5 + Math.random() * 0.5) : 0;
      return { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far };
    });
  }
  blast(enemy, kind, delta) {
    const rule = MOD_RULES.blast;
    if (!this.every(enemy, kind, rule.every, delta)) return;
    for (const at of this.scatter(this.getPrey(enemy), rule)) this.hazards.mark({ ...at, ...rule, kind, amount: this.getBlow(enemy) });
  }
  breakBarrier(enemy) {
    const rule = MOD_RULES.barrier;
    const { held } = enemy.barrier;
    Object.assign(enemy.barrier, { held: 0, back: rule.back });
    this.hazards.explode({ x: enemy.x, y: enemy.y, radius: rule.radius, kind: 'fire', amount: held });
  }

  // Quem dos raros acordados tem este modificador e alcança o corpo
  isNear(body, id) {
    return this.enemies.some((enemy) => enemy.has(id) && distance(enemy, body) <= MOD_RULES[id].range);
  }

  // A cada quadro: Mana sugada, e até onde dá para recuperar
  press({ body, stats }, delta) {
    const rule = MOD_RULES.manaSiphon;
    const ring = this.enemies.some((enemy) => enemy.has('manaSiphon') && distance(enemy, body) >= rule.from && distance(enemy, body) <= rule.to);
    stats.mana.ceiling = ring ? 0 : null;
    if (ring) stats.mana.set(stats.mana.hp - stats.mana.maxHp * rule.drain / 100 * delta / 1000);
    stats.life.ceiling = this.isNear(body, 'reaper') ? stats.life.maxHp * MOD_RULES.reaper.limit / 100 : null;
  }

  // O que atrapalha o personagem entra como modificador dele, e só muda quando a lista muda
  curse(victim) {
    const list = this.getCurses(victim);
    const sign = list.map(({ stat, value }) => stat + value).join();
    if (sign === (this.signs.get(victim.body) ?? '')) return;
    this.signs.set(victim.body, sign);
    victim.stats.setModifiers('monster-mods', list);
  }

  getCurses({ body, mobility, potions, skills }) {
    const list = [];
    const bubble = this.isNear(body, 'timeBubble');
    body.oppressed = this.isNear(body, 'oppressor');
    const pace = bubble ? 1 - MOD_RULES.timeBubble.recharge / 100 : 1;
    mobility.pace = pace;
    if (potions) potions.pace = this.isNear(body, 'flaskSiphon') ? 0 : pace;
    skills.pace = bubble ? 1 - MOD_RULES.timeBubble.slow / 100 : 1;
    if (bubble) list.push({ stat: 'moreMovement', kind: 'more', value: -MOD_RULES.timeBubble.slow });
    if (this.isNear(body, 'slowAura')) list.push({ stat: 'moreMovement', kind: 'more', value: -MOD_RULES.slowAura.slow });
    const { muted } = body;
    if (muted && muted.until > this.time && muted.by.active) list.push({ stat: 'moreRecovery', kind: 'more', value: -MOD_RULES.healer.less });
    return list;
  }

  // Um monstro caiu: o corpo fica, e quem vive disso aproveita
  onDeath(enemy) {
    if (enemy.clone) return;
    const { mods, share, pack, base, typeName, type } = enemy;
    if (enemy.has('deathBlast')) this.hazards.mark({ x: enemy.x, y: enemy.y, ...MOD_RULES.deathBlast, kind: 'fire', amount: this.getBlow(enemy) });
    if (enemy.has('lastGasp')) {
      const ghost = this.enemySystem.spawn(typeName, { category: base.category, once: true, at: { x: enemy.x, y: enemy.y }, mods: [...mods].filter((id) => id !== 'lastGasp'), free: true });
      Object.assign(ghost, { ghost: true, leaves: MOD_RULES.lastGasp.time, glow: 0x8ff0ff });
      ghost.paint(); ghost.setAlpha(0.6);
      ghost.vision.awake = true;
    }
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
    if (enemy.face === undefined) return;
    const { order, weak, strong } = MOD_RULES.chameleon;
    enemy.type.elements = Object.fromEntries(order.map((kind, i) => [kind, i === enemy.face ? weak : strong]));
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
    if (enemy.fury > 0) { up('damage', MOD_RULES.furious.damage); up('speed', MOD_RULES.furious.speed); }
    if (enemy.clone) extra.push({ stat: 'moreDamage', kind: 'more', value: -MOD_RULES.clones.less });
    if (enemy.face !== undefined) extra.push({ stat: 'face', kind: 'flat', value: enemy.face });
    // A mesma aura de dois raros não soma
    enemy.blessed = new Set((this.auras ?? []).filter(({ enemy: from }) => from.active && distance(from, enemy) <= AURA).map(({ id }) => id));
    for (const id of enemy.blessed) for (const [stat, kind, value] of MONSTER_MOD_BY_ID.get(id).aura) extra.push({ stat, kind, value });
    return extra;
  }

  // ---- O personagem bate ----

  // Intangível: só de perto
  isOutOfReach(enemy, owner) { return Boolean(owner && enemy.has('intangible') && distance(enemy, owner) > MOD_RULES.intangible.range); }

  // Opressor: quem está perto causa menos
  getDealt(owner) { return owner?.oppressed ? 1 - MOD_RULES.oppressor.dealt / 100 : 1; }
  getTaken(body) { return body?.oppressed ? 1 + MOD_RULES.oppressor.taken / 100 : 1; }

  // Quanto do golpe passa
  // flow: dano com o tempo, que vem em frações e não arredonda
  soften(enemy, amount, flow = false) {
    amount = this.holdBack(enemy, amount);
    let left = amount * (1 - Math.min(90, enemy.type.guard ?? 0) / 100);
    if (!flow) left = Math.max(1, Math.round(left));
    if (enemy.has('coward')) left = this.passOn(enemy, left, flow);
    return left;
  }

  // Barreira: segura 90% do golpe e guarda, até encher
  holdBack(enemy, amount) {
    if (!enemy.has('barrier')) return amount;
    const rule = MOD_RULES.barrier;
    const state = enemy.barrier ??= { held: 0, left: rule.time, back: 0 };
    if (state.back > 0) return amount;
    const room = enemy.type.hp * rule.holds / 100 - state.held;
    const held = Math.min(amount * rule.guard / 100, room);
    state.held += held;
    if (held >= room) this.breakBarrier(enemy);
    return amount - held;
  }

  // Covarde: metade vai para o bando vivo, dividida
  passOn(enemy, amount, flow) {
    const shield = [...enemy.pack?.members ?? []].filter((other) => other !== enemy && other.active && !other.immune);
    if (!shield.length) return amount;
    if (flow) {
      const share = amount * MOD_RULES.coward.share / 100;
      for (const other of shield) {
        if (Math.random() < 0.03) this.art.link(enemy, other);
        if (other.wither(share / shield.length)) this.enemySystem.kill(other);
      }
      return amount - share;
    }
    const part = Math.max(1, Math.round(amount * MOD_RULES.coward.share / 100));
    for (const other of shield) {
      this.art.link(enemy, other);
      if (other.takeDamage(Math.max(1, Math.round(part / shield.length)))) this.enemySystem.kill(other);
    }
    return Math.max(1, amount - part);
  }

  // ---- O monstro bate ----

  getHitFactor({ type }, health, victim) {
    const missing = Math.floor((1 - health.hp / health.maxHp) * 10 + 1e-9);
    return (1 + (type.executioner ?? 0) * missing / 100) * this.getTaken(victim);
  }

  onMonsterHit(enemy, { damage }, victim) {
    if (!enemy.type.leech || !damage) return;
    enemy.heal(damage * enemy.type.leech / 100);
    this.art.drain(victim, enemy);
  }
}
