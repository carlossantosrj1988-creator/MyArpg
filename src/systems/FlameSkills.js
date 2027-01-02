import { BEAM, MANTLE, getBeamFactor, getBeamTargets, getBeamRange } from '../config/afflictions.js';
import { CHARACTER_SKILLS } from '../config/skills.js';
import { SUPPORT_RULES } from '../config/supports.js';
import { stopsShot } from './walls.js';

const shortest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const SOURCE = { beam: 'beam', mantle: 'mantle' };
const TOUCH = 200; // ms: o manto se renova a cada quadro; isto é só a folga

// As habilidades de um toque da Piromante: o Feixe Solar e o Manto Ardente. Ficam ligadas enquanto ele luta.
export class FlameSkills {
  // onSelfBurn(quanto): o fogo que ela leva. onOff(id, motivo): apagou sozinha
  constructor({ player, enemySystem, attacks, walls, onSelfBurn, onOff }) {
    Object.assign(this, { player, enemySystem, attacks, walls, onSelfBurn, onOff });
    this.on = new Set();
    this.beam = null; // { rays, hits, charges, angle, length } enquanto sai fogo. rays: cada feixe, { x, y, angle, length, hits, child }
    this.idle = 0; // ms desde que o feixe queimou alguém
    this.charges = 0; // do feixe: ele cresce enquanto queima alguém
    this.wait = 0;
    this.pause = 0; // ms até o feixe poder voltar
    this.held = false; // rolando, correndo ou recém-teletransportada: o feixe espera
    this.mantle = null; // { x, y, radius, away }
    this.ring = this.prey = null; // Anel Distante: onde ele está, e em quem
    this.angle = 0;
  }

  get ids() { return this.attacks.supports.toggles; }
  isOn(id) { return this.on.has(id); }

  toggle(id) {
    if (!this.ids.includes(id)) return false;
    if (this.on.delete(id)) { this.cool(id); return false; }
    if (this.canLight(id)) { this.on.add(id); return true; }
    this.onOff?.(id, CHARACTER_SKILLS[id].toggle);
    return false;
  }

  canLight(id) {
    const { life, mana } = this.attacks.stats;
    const flame = this.attacks.getFlame(id);
    if (!flame) return false;
    if (flame.skill.toggle === 'mantle') return life.hp > life.maxHp * MANTLE.stop / 100;
    return (flame.gems.has('lifetap') ? life.hp - 1 : mana.hp) > flame.cost * 0.25;
  }

  // Apagou: o feixe recomeça sem carga
  cool(id) { if (CHARACTER_SKILLS[id].toggle === 'beam') this.charges = this.wait = 0; else this.ring = this.prey = null; }
  quench(id) { if (!this.on.delete(id)) return; this.cool(id); this.onOff?.(id, CHARACTER_SKILLS[id].toggle); }

  // Movimento corta o feixe: ele volta sozinho, sem carga nenhuma (Carlos)
  interrupt(time = 0) { this.charges = this.wait = 0; this.pause = Math.max(this.pause, time); }

  // moving: está rolando ou correndo agora
  update(delta, moving = false) {
    this.pause = Math.max(0, this.pause - delta);
    this.held = moving || this.pause > 0;
    if (this.held) this.interrupt();
    this.cold = !this.beam; // acabou de acender: já aponta certo
    this.beam = this.mantle = null;
    for (const id of [...this.on]) {
      const flame = this.attacks.getFlame(id);
      if (!flame) { this.on.delete(id); continue; }
      if (flame.skill.toggle === 'beam') { if (!this.held) this.breathe(id, flame, delta); } else this.blaze(id, flame, delta);
    }
  }

  enemies() { return this.enemySystem.group.getChildren().filter((enemy) => enemy.active && !enemy.ghost && !enemy.asleep && !enemy.waiting); }

  // Só sai fogo, e só gasta, com alguém no alcance. Com o Farol, fica sempre aceso
  breathe(id, flame, delta) {
    const { player } = this;
    const { gems } = flame;
    const spin = gems.has('lighthouse');
    const range = getBeamRange(this.charges) * flame.reach * // tamanho de área vira comprimento (Carlos)
      (spin ? 1 - SUPPORT_RULES.lighthouse.shorter / 100 : 1);
    const target = this.enemySystem.findNearest(player.x, player.y, range);
    if (!target && !spin) return this.fade(flame, delta);
    const { life, mana } = this.attacks.stats;
    const pool = gems.has('lifetap') ? life : mana;
    const cost = flame.cost * delta / 1000;
    if (pool.hp <= cost + (pool === life ? 1 : 0)) { this.quench(id); return; }
    pool.set(pool.hp - cost);
    if (spin) this.angle = shortest(this.angle + Math.PI * 2 * delta / SUPPORT_RULES.lighthouse.lap);
    else this.aimAt(target, delta);

    const rays = this.castRays(gems, range, flame.reach);
    const hits = [...new Set(rays.flatMap((ray) => ray.hits))];
    // Cada um queima uma vez só, por mais feixes que passem nele
    for (const enemy of hits) {
      this.enemySystem.afflictions.burn(enemy, SOURCE.beam, flame.dps * getBeamFactor(this.charges), BEAM.linger);
      if (this.charges >= BEAM.charges) this.enemySystem.afflictions.expose(enemy, BEAM.exposure, BEAM.exposed);
      enemy.vision.hit();
    }
    if (hits.length) this.enemySystem.focusOn(hits.includes(target) ? target : hits[0]);
    this.beam = { rays, hits, spin, charges: this.charges, angle: this.angle, length: rays[0].length };
    this.idle = hits.length ? 0 : this.idle + delta;
    // Girando, ele passa e volta: conta como queimando enquanto o fogo que deixou ainda arde
    if (hits.length || (spin && this.idle < BEAM.linger)) this.grow(flame, delta);
    else if (spin && this.idle > SUPPORT_RULES.lighthouse.lap) this.fade(flame, delta); // uma volta inteira sem ninguém
  }

  // Vira depressa, mas não de estalo
  aimAt(target, delta) {
    const gap = shortest(Math.atan2(target.y - this.player.y, target.x - this.player.x) - this.angle);
    const turn = BEAM.turn * delta / 1000;
    this.angle = this.cold || Math.abs(gap) <= turn ? this.angle + gap : this.angle + Math.sign(gap) * turn;
  }

  grow(flame, delta) {
    this.wait = Math.max(0, this.wait) + delta;
    while (this.wait >= flame.step) { this.wait -= flame.step; this.charges = Math.min(BEAM.charges, this.charges + 1); }
  }

  // Todos os feixes de agora: o dela, os do Espalhado e os do Prisma
  castRays(gems, range, reach) {
    const { beamSpread, prism, lighthouse } = SUPPORT_RULES;
    const count = 1 + (gems.has('beam-spread') ? beamSpread.beams : 0);
    const spin = gems.has('lighthouse');
    const most = Math.ceil(getBeamTargets(this.charges) * (spin ? lighthouse.targets : 1));
    const rays = Array.from({ length: count }, (_, i) => {
      // Parado: o do meio mira, os outros abrem para os lados. Girando: divididos na volta inteira
      const turn = spin ? i * Math.PI * 2 / count : Math.ceil(i / 2) * (i % 2 ? 1 : -1) * beamSpread.angle;
      return this.castRay(this.angle + turn, range, most);
    });
    if (!gems.has('prism')) return rays;
    const taken = new Set(rays.flatMap(({ hits }) => hits));
    const children = [];
    for (const { hits } of rays) {
      const from = hits.at(-1);
      if (!from) continue;
      const far = (enemy) => Math.hypot(enemy.x - from.x, enemy.y - from.y);
      const close = this.enemies().filter((enemy) => !taken.has(enemy) && this.canBurn(enemy) && far(enemy) <= prism.range * reach + enemy.type.radius).sort((a, b) => far(a) - far(b));
      let left = prism.beams;
      for (const enemy of close) {
        if (!left) break;
        const angle = Math.atan2(enemy.y - from.y, enemy.x - from.x), length = far(enemy);
        if (this.reach(angle, length, from) < length) continue; // parede no meio
        taken.add(enemy);
        left--;
        children.push({ x: from.x, y: from.y, angle, length, hits: [enemy], child: true });
      }
    }
    return [...rays, ...children];
  }

  // Um feixe que sai dela. Para no último que consegue pegar: só atravessa quem as cargas deixam
  castRay(angle, range, most) {
    const { x, y } = this.player;
    const wall = this.reach(angle, range);
    const line = this.findInLine(angle, wall).slice(0, most);
    return { x, y, angle, length: line.length === most ? Math.min(wall, line.at(-1).along) : wall, hits: line.map(({ enemy }) => enemy) };
  }

  canBurn(enemy) { return !enemy.immune && !this.enemySystem.monsterMods?.isOutOfReach(enemy, this.player); }

  // Ligado, mas sem ninguém para queimar: perde uma carga no mesmo tempo que leva para ganhar
  fade(flame, delta) {
    this.wait = Math.min(0, this.wait) - delta;
    while (this.wait <= -flame.step) { this.wait += flame.step; this.charges = Math.max(0, this.charges - 1); }
  }

  // Quem está na linha, do mais perto para o mais longe
  findInLine(angle, length) {
    const { x, y } = this.player;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return this.enemies().map((enemy) => {
      const [dx, dy] = [enemy.x - x, enemy.y - y];
      return { enemy, along: dx * cos + dy * sin, side: Math.abs(dy * cos - dx * sin) };
    }).filter(({ enemy, along, side }) => along >= 0 && along <= length + enemy.type.radius && side <= BEAM.width + enemy.type.radius && this.canBurn(enemy)).sort((a, b) => a.along - b.along);
  }

  // Até a primeira parede
  reach(angle, range, { x, y } = this.player) {
    for (let far = 24; far < range; far += 12) if (stopsShot(this.walls, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, radius: 3 })) return far;
    return range;
  }

  blaze(id, flame, delta) {
    const { player } = this;
    const { life } = this.attacks.stats;
    if (life.hp <= life.maxHp * MANTLE.stop / 100) { this.quench(id); return; }
    this.onSelfBurn?.(flame.self * delta / 1000);
    const { x, y } = this.placeRing(flame, delta);
    this.mantle = { x, y, radius: flame.radius, away: flame.gems.has('far-ring') && Math.hypot(x - player.x, y - player.y) > 1 };
    for (const enemy of this.enemies()) {
      if (!this.canBurn(enemy) || Math.hypot(enemy.x - x, enemy.y - y) > flame.radius + enemy.type.radius) continue;
      this.enemySystem.afflictions.burn(enemy, SOURCE.mantle, flame.dps, TOUCH);
      enemy.vision.hit();
    }
  }

  // Onde fica o meio do anel: nela, ou no inimigo mais perto que ela enxerga, com o Anel Distante.
  // Fica no mesmo alvo até ele morrer ou sair do alcance, e então vai para o próximo. Sem ninguém, volta para ela
  placeRing({ gems }, delta) {
    const { player } = this;
    if (!gems.has('far-ring')) { this.ring = this.prey = null; return player; }
    const { range, speed } = SUPPORT_RULES.farRing;
    const far = (enemy) => Math.hypot(enemy.x - player.x, enemy.y - player.y);
    if (!this.prey?.active || this.prey.ghost || this.prey.asleep || !this.canBurn(this.prey) || far(this.prey) > range * 1.1) {
      this.prey = this.enemies().filter((enemy) => this.canBurn(enemy) && far(enemy) <= range).sort((a, b) => far(a) - far(b))
        .find((enemy) => this.reach(Math.atan2(enemy.y - player.y, enemy.x - player.x), far(enemy)) >= far(enemy)) ?? null;
    }
    const goal = this.prey ?? player;
    const ring = this.ring ??= { x: player.x, y: player.y };
    const gap = Math.hypot(goal.x - ring.x, goal.y - ring.y), step = speed * delta / 1000;
    const part = gap <= step ? 1 : step / gap;
    ring.x += (goal.x - ring.x) * part;
    ring.y += (goal.y - ring.y) * part;
    return ring;
  }
}
