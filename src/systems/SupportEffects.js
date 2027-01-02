import { getPyreTargets } from '../skills/basicAttack.js';
import { SUPPORT_RULES as RULES } from '../config/supports.js';
import { DELIVERY, getSpellDamage } from '../config/attack.js';
import { ENERGY_COLORS } from '../ui/SupportArt.js';

const MOST_PROJECTILES = 160; // trava para não pesar no celular
const less = (value) => 1 - value / 100;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const aim = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);

// O que os suportes fazem durante a luta: jeito de soltar o tiro, totens, miragem, fantasmas, redemoinhos e explosões.
// Os números parados (menos dano, mais projéteis) entram na conta em AttackSystem.build.
// Tudo usa o relógio da partida: pausou, para junto.
export class SupportEffects {
  constructor({ player, enemySystem, combatSystem, attacks, art, hurtPlayer, random = Math.random }) {
    Object.assign(this, { player, enemySystem, combatSystem, attacks, art, hurtPlayer, random });
    this.queue = []; // { at, run }
    this.time = 0;
    this.ready = {}; // recargas
    this.totems = []; this.phantasms = []; this.sparks = []; this.winds = [];
    this.mirage = null;
    this.traumas = []; // quando cada pilha acaba
    this.walked = 0;
    this.last = { x: player.x, y: player.y };
    this.caster = { idle: 0, seals: 0 }; // selos da Magia Represada do próprio personagem
    this.casts = 0; this.gluttonyUntil = 0;
    attacks.getTrauma = () => this.traumas.length;
  }

  after(delay, run) { this.queue.push({ at: this.time + delay, run }); }
  cool(name, time) {
    if ((this.ready[name] ?? 0) > this.time) return false;
    this.ready[name] = this.time + time;
    return true;
  }
  enemies() { return [...this.enemySystem.group.getChildren()].filter((enemy) => enemy.active && !enemy.ghost && !(enemy.invulnerable > 0)); }
  nearest(from, range, skip) {
    return this.enemies().filter((enemy) => !skip?.has(enemy) && distance(enemy, from) <= range + enemy.type.radius)
      .sort((a, b) => distance(a, from) - distance(b, from))[0] ?? null;
  }

  // ---- Soltar a habilidade ----

  // from: quem solta (personagem, totem ou miragem). caster: de quem são os selos.
  launch(from, angle, target, attack, caster = null) {
    this.fire(from, angle, target, attack);
    if (from === this.player && attack.gems.has('gluttony')) this.feedGluttony(attack);
    if (attack.gems.has('gluttony') && this.time < this.gluttonyUntil) this.ring(from, { ...attack, color: ENERGY_COLORS.gluttony }, RULES.gluttony.projectiles, from);
    if (!caster || !attack.gems.has('unleash')) return;
    // A repetição do Eco solta os mesmos selos de novo ("tipo 6 de uma vez", Carlos)
    if (!attack.repeat) {
      caster.seals = Math.min(RULES.unleash.limit, Math.floor(caster.idle / RULES.unleash.seal + 1e-6));
      caster.idle = 0;
    }
    const copy = { ...attack, boost: (attack.boost ?? 1) * less(RULES.unleash.less) };
    for (let i = 1; i <= caster.seals; i++) {
      this.after(i * RULES.unleash.gap, () => {
        const now = target?.active ? target : this.nearest(from, attack.range);
        this.fire(from, now ? aim(from, now) : angle, now, copy);
      });
    }
  }

  fire(from, angle, target, attack) {
    if (attack.pyre) { // uma pira por projétil, nunca duas no mesmo; o gesto é um só
      getPyreTargets(this.enemySystem, from, attack, attack.projectiles, target)
        .forEach((enemy, i) => this.combatSystem.ignite(enemy, attack, i ? null : from, angle));
      return;
    }
    if (this.combatSystem.projectiles.size > MOST_PROJECTILES) return;
    const gap = attack.gems.has('barrage') ? RULES.barrage.gap : 0;
    if (attack.gems.has('nova')) return this.nova(from, angle, target, attack, gap);
    if (attack.split) return this.split(from, angle, target, attack, gap);
    for (let i = 0; i < attack.projectiles; i++) {
      if (!gap) { this.combatSystem.fireProjectile(from, angle + (i - (attack.projectiles - 1) / 2) * attack.spread, attack); continue; }
      // Rajada: cada tiro mira de novo
      this.after(i * gap, () => {
        const now = target?.active ? target : this.nearest(from, attack.range);
        this.combatSystem.fireProjectile(from, now ? aim(from, now) : angle, attack);
      });
    }
  }

  // Tiros Múltiplos: cada tiro tem o seu alvo e atravessa os alvos dos outros. Os que sobram abrem em leque.
  // Com a Rajada, saem um atrás do outro e dão a volta nos alvos: um chefe sozinho leva todos
  split(from, angle, target, attack, gap) {
    const targets = this.enemies().filter((enemy) => distance(enemy, from) <= attack.range + enemy.type.radius)
      .sort((a, b) => (b === target) - (a === target) || distance(a, from) - distance(b, from)).slice(0, attack.projectiles);
    for (let i = 0; i < attack.projectiles; i++) {
      if (gap) {
        this.after(i * gap, () => {
          const now = targets[i % (targets.length || 1)];
          const next = now?.active ? now : this.nearest(from, attack.range);
          this.combatSystem.fireProjectile(from, next ? aim(from, next) : angle, attack);
        });
      } else if (targets[i]) this.combatSystem.fireProjectile(from, aim(from, targets[i]), attack, { hits: targets.filter((enemy) => enemy !== targets[i]) });
      else {
        const side = i - targets.length + 1;
        this.combatSystem.fireProjectile(from, angle + (side % 2 ? 1 : -1) * Math.ceil(side / 2) * 0.28, attack, { hits: targets });
      }
    }
  }

  // O tiro cai no alvo, e os outros saem em círculo sem acertar o mesmo alvo de novo
  nova(from, angle, target, attack, gap) {
    const fall = target ?? { x: from.x + Math.cos(angle) * 160, y: from.y + Math.sin(angle) * 160 };
    const point = { x: fall.x, y: fall.y };
    this.art.lob(from, point, attack.color, RULES.nova.rise);
    this.after(RULES.nova.rise, () => {
      const center = this.nearest(point, 26);
      if (center) {
        const { x, y } = center;
        this.combatSystem.damage(center, attack);
        if (attack.ring) this.openRing(x, y, attack, center);
      }
      this.ring(point, attack, attack.projectiles, from, center, gap);
    });
  }

  ring(point, attack, count, home, skip, gap = 0) {
    const turn = this.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const shoot = () => this.combatSystem.fireProjectile(point, turn + i / count * Math.PI * 2, attack, { hits: skip ? [skip] : [], home });
      if (gap) this.after(i * gap, shoot); else shoot();
    }
  }

  feedGluttony(attack) {
    if (attack.repeat) return;
    if (++this.casts < RULES.gluttony.casts) return;
    this.casts = 0;
    this.gluttonyUntil = this.time + RULES.gluttony.duration;
    this.art.say(this.player, 'GULA!', '#ff8ad8');
  }

  // ---- Corpo a corpo ----

  // target: quem levou o golpe. Cada alvo abre a sua área, e elas se sobrepõem: quem está em várias leva de todas (Carlos)
  swing(from, attack, target) {
    const struck = new Set([target]);
    const centers = [{ x: target.x, y: target.y, enemy: target, attack }];
    if (attack.gems.has('ancestral')) {
      const rule = RULES.ancestral;
      const near = new Set(this.enemies().filter((enemy) => distance(enemy, from) < rule.minimum)); // perto demais: esse é seu
      for (let i = 0; i < rule.targets; i++) {
        const enemy = this.nearest(from, rule.range, new Set([...struck, ...near]));
        if (!enemy) break;
        struck.add(enemy);
        const extra = { ...attack, boost: (attack.boost ?? 1) * less(rule.less) };
        centers.push({ x: enemy.x, y: enemy.y, enemy, attack: extra });
        this.art.ancestor(enemy, aim(from, enemy));
        this.combatSystem.damage(enemy, extra);
      }
    }
    for (const { x, y, enemy, attack: own } of centers) {
      if (own.ring) this.openRing(x, y, own, enemy);
      if (own.gems.has('splash')) this.spread(x, y, RULES.splash.radius * own.areaScale, { ...own, boost: (own.boost ?? 1) * less(RULES.splash.less) }, enemy, 0.35);
    }
    if (attack.gems.has('trauma')) {
      const own = this.traumas.length * RULES.trauma.self;
      this.traumas.push(this.time + RULES.trauma.duration);
      if (own) this.hurtPlayer?.(own);
    }
  }

  // ---- Ao acertar ----

  // A área do Ataque Elemental: um círculo em volta de quem levou o golpe
  openRing(x, y, attack, except) { this.spread(x, y, attack.ring * attack.areaScale, attack, except, 0.6); }

  // O tiro bateu no chão ou na parede
  touchGround(x, y, attack) {
    this.art.dust(x, y, attack.color);
    if (attack.ring) this.openRing(x, y, attack, null);
  }

  spread(x, y, radius, attack, except, alpha) {
    if (attack.ring && attack.element && this.art.field) this.art.field(x, y, radius, attack.element);
    else this.art.ring(x, y, radius, attack.color, alpha);
    const area = { ...attack, delivery: 'area', boost: (attack.boost ?? 1) * (attack.areaMore ?? 1) };
    for (const enemy of this.enemies()) if (enemy !== except && enemy.active && distance(enemy, { x, y }) <= radius + enemy.type.radius) this.combatSystem.damage(enemy, area);
  }

  // Os efeitos esperam o próximo quadro: nenhum monstro some no meio da conta de outro golpe
  onHit(enemy, attack, dead) {
    const { gems } = attack;
    if (!gems?.size || attack.triggered) return;
    const { x, y } = enemy;
    const strong = ['rare', 'unique'].includes(enemy.type.category);
    const own = { ...attack, triggered: true, boost: 1 };
    if (gems.has('shockwave') && this.cool('shockwave', RULES.shockwave.cooldown)) {
      this.after(0, () => this.blast(x, y, RULES.shockwave.radius * attack.areaScale, { ...own, boost: RULES.shockwave.damage / 100 * (attack.areaMore ?? 1) }, ENERGY_COLORS.shockwave));
    }
    if (gems.has('prismatic') && this.cool('prismatic', RULES.prismatic.cooldown)) this.after(0, () => this.prismatic(x, y));
    if (gems.has('windburst') && this.walked >= RULES.windburst.distance) {
      this.walked = 0;
      this.after(0, () => this.releaseWinds(x, y, own));
    }
    if (gems.has('spark') && attack.damage.lightning && this.sparks.length < RULES.spark.limit) {
      this.sparks.push({ x, y, hits: RULES.spark.hits, wait: RULES.spark.pace / 2, life: 6000, view: this.art.spark(x, y) });
    }
    if (gems.has('phantasm') && this.phantasms.length < RULES.phantasm.limit &&
      this.random() * 100 < (dead ? RULES.phantasm.kill : strong ? RULES.phantasm.strong : 0)) {
      this.phantasms.push({ x, y, wait: 400, life: RULES.phantasm.duration, phase: this.phantasms.length, view: this.art.phantasm(x, y) });
    }
    if (gems.has('mirage')) {
      if (!this.mirage) this.mirage = { x: this.player.x, y: this.player.y, wait: 0, view: this.art.mirage(this.player.x, this.player.y) };
      this.mirage.life = RULES.mirage.duration;
      this.mirage.hand = attack.hand;
    }
  }

  blast(x, y, radius, attack, color) {
    this.art.ring(x, y, radius, color, 0.5);
    for (const enemy of this.enemies()) {
      if (enemy.active && distance(enemy, { x, y }) <= radius + enemy.type.radius) this.combatSystem.damage(enemy, { ...attack, delivery: 'area' });
    }
  }

  // FOR puxa fogo, DES puxa gelo, INT puxa raio
  prismatic(x, y) {
    const { strength: str = 0, dexterity: dex = 0, intelligence: int = 0 } = this.attacks.stats.values;
    const weights = [['fire', 10 + str], ['cold', 10 + dex], ['lightning', 10 + int]];
    let roll = this.random() * weights.reduce((total, [, weight]) => total + weight, 0);
    const [type] = weights.find(([, weight]) => (roll -= weight) < 0) ?? weights[0];
    const attack = this.attacks.getTriggeredSpell(type);
    if (attack) this.blast(x, y, RULES.prismatic.radius * attack.areaScale, attack, ENERGY_COLORS[type]);
  }

  releaseWinds(x, y, attack) {
    const rule = RULES.windburst;
    for (let i = 0; i < rule.count; i++) {
      this.winds.push({
        x, y, attack, angle: this.random() * Math.PI * 2, turn: 0, life: rule.duration, hits: new Set(), view: this.art.wind(x, y)
      });
    }
  }

  // Dano de criatura: cresce com o nível e não usa os bônus do personagem
  getMinionAttack(type, color) {
    return {
      ...DELIVERY.spell, color, damage: { [type]: getSpellDamage(this.attacks.stats.level) }, criticalChance: 5, criticalMultiplier: 2, doubleChance: 0,
      projectiles: 1, pierce: 99, gems: new Set(), triggered: true, minion: true, areaScale: 1
    };
  }

  // ---- Totens ----

  // Devolve quanto o personagem espera. Se já há totens de sobra por perto, não faz nada
  placeTotem(attack, target) {
    const rule = attack.totem;
    const near = this.totems.filter((totem) => distance(totem, target) <= rule.reach);
    this.placed = near.length < rule.limit;
    if (!this.placed) return 200;
    if (this.totems.length >= rule.limit) this.removeTotem(this.totems.find((totem) => !near.includes(totem)));
    const angle = aim(this.player, target) + (this.totems.length % 3 - 1) * 0.8;
    const x = this.player.x + Math.cos(angle) * 46, y = this.player.y + Math.sin(angle) * 46;
    this.totems.push({ x, y, wait: 250, life: rule.duration, hand: attack.hand, idle: 0, seals: 0, view: this.art.totem(x, y, attack.spell) });
    return RULES.totemPlacing;
  }

  removeTotem(totem) {
    this.totems = this.totems.filter((other) => other !== totem);
    totem.view.destroy();
  }

  // Some com tudo que está na tela
  clear() {
    for (const { view } of [...this.totems, ...this.phantasms, ...this.sparks, ...this.winds, ...(this.mirage ? [this.mirage] : [])]) view.destroy();
    this.totems = []; this.phantasms = []; this.sparks = []; this.winds = []; this.mirage = null; this.queue = [];
  }

  // ---- A cada quadro ----

  update(delta) {
    this.time += delta;
    const walked = distance(this.player, this.last);
    if (walked < 400) this.walked = Math.min(RULES.windburst.distance, this.walked + walked);
    this.last = { x: this.player.x, y: this.player.y };
    this.caster.idle = Math.min(RULES.unleash.seal * RULES.unleash.limit, this.caster.idle + delta);
    this.traumas = this.traumas.filter((end) => end > this.time);
    const due = this.queue.filter(({ at }) => at <= this.time);
    this.queue = this.queue.filter(({ at }) => at > this.time);
    for (const { run } of due) run();
    this.updateTotems(delta);
    this.updateMirage(delta);
    this.updatePhantasms(delta);
    this.updateSparks(delta);
    this.updateWinds(delta);
  }

  updateTotems(delta) {
    for (const totem of [...this.totems]) {
      totem.life -= delta; totem.wait -= delta;
      totem.idle = Math.min(RULES.unleash.seal * RULES.unleash.limit, totem.idle + delta);
      const attack = this.attacks.getAttacks().find(({ hand, totem: rule }) => rule && hand === totem.hand);
      if (totem.life <= 0 || !attack) { this.removeTotem(totem); continue; }
      if (totem.wait > 0) continue;
      const target = this.nearest(totem, attack.range);
      if (!target) continue;
      const { repeats } = attack.totem;
      for (let i = 0; i <= repeats; i++) {
        this.after(i * attack.interval * 0.55, () => {
          const now = target.active ? target : this.nearest(totem, attack.range);
          if (now) this.launch(totem, aim(totem, now), now, { ...attack, repeat: i > 0 }, totem);
        });
      }
      totem.wait = attack.interval * (repeats + 1);
    }
  }

  updateMirage(delta) {
    const { mirage, player } = this;
    if (!mirage) return;
    mirage.life -= delta; mirage.wait -= delta;
    const pull = Math.min(1, delta / 140);
    mirage.x += (player.x - 46 - mirage.x) * pull; mirage.y += (player.y - 30 - mirage.y) * pull;
    mirage.view.setPosition(mirage.x, mirage.y);
    if (mirage.life <= 0) { mirage.view.destroy(); this.mirage = null; return; }
    if (mirage.wait > 0) return;
    const attack = this.attacks.getAttacks().find(({ hand, gems }) => hand === mirage.hand && gems.has('mirage'));
    const target = attack && this.nearest(mirage, attack.range);
    if (!target) return;
    this.fire(mirage, aim(mirage, target), target, { ...attack, triggered: true });
    mirage.wait = attack.interval / (RULES.mirage.speed / 100);
  }

  updatePhantasms(delta) {
    for (const ghost of [...this.phantasms]) {
      ghost.life -= delta; ghost.wait -= delta;
      if (ghost.life <= 0) { ghost.view.destroy(); this.phantasms = this.phantasms.filter((other) => other !== ghost); continue; }
      const angle = this.time / 1400 + ghost.phase * Math.PI * 0.4;
      const pull = Math.min(1, delta / 300);
      ghost.x += (this.player.x + Math.cos(angle) * 74 - ghost.x) * pull;
      ghost.y += (this.player.y + Math.sin(angle) * 54 - ghost.y) * pull;
      ghost.view.setPosition(ghost.x, ghost.y);
      const target = ghost.wait <= 0 && this.nearest(ghost, RULES.phantasm.range);
      if (!target) continue;
      ghost.wait = RULES.phantasm.pace;
      this.combatSystem.fireProjectile(ghost, aim(ghost, target), this.getMinionAttack('physical', ENERGY_COLORS.phantasm));
    }
  }

  updateSparks(delta) {
    const rule = RULES.spark;
    for (const spark of [...this.sparks]) {
      spark.life -= delta; spark.wait -= delta;
      const target = this.nearest(spark, 600);
      if (target && distance(spark, target) > 60) {
        const angle = aim(spark, target), step = rule.speed * delta / 1000;
        spark.x += Math.cos(angle) * step; spark.y += Math.sin(angle) * step;
        spark.view.setPosition(spark.x, spark.y);
      }
      if (spark.wait <= 0 && target && distance(spark, target) <= rule.range) {
        const attack = this.getMinionAttack('lightning', ENERGY_COLORS.lightning);
        const struck = new Set();
        let from = { x: spark.x, y: spark.y };
        for (let next = target; next && struck.size <= rule.chains; next = this.nearest(from, rule.range * 0.7, struck)) {
          struck.add(next);
          const point = { x: next.x, y: next.y };
          this.art.bolt(from, point);
          this.combatSystem.damage(next, attack);
          from = point;
        }
        spark.wait = rule.pace; spark.hits--;
      }
      if (spark.hits <= 0 || spark.life <= 0) { spark.view.destroy(); this.sparks = this.sparks.filter((other) => other !== spark); }
    }
  }

  updateWinds(delta) {
    const rule = RULES.windburst;
    for (const wind of [...this.winds]) {
      wind.life -= delta;
      if ((wind.turn -= delta) <= 0) { wind.angle += (this.random() - 0.5) * 2.6; wind.turn = 350; }
      wind.x += Math.cos(wind.angle) * rule.speed * delta / 1000;
      wind.y += Math.sin(wind.angle) * rule.speed * delta / 1000;
      wind.view.setPosition(wind.x, wind.y); wind.view.rotation += delta / 90;
      for (const enemy of this.enemies()) {
        if (wind.hits.has(enemy) || distance(enemy, wind) > 22 + enemy.type.radius) continue;
        wind.hits.add(enemy);
        this.combatSystem.damage(enemy, { ...wind.attack, boost: rule.damage / 100 });
      }
      if (wind.life > 0) continue;
      wind.view.destroy();
      this.winds = this.winds.filter((other) => other !== wind);
      this.blast(wind.x, wind.y, rule.radius * wind.attack.areaScale, { ...wind.attack, boost: rule.damage / 100 * rule.explosion / 100 * (wind.attack.areaMore ?? 1) }, ENERGY_COLORS.wind);
    }
  }
}
