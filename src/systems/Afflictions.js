import { EQUILIBRIUM_TIME, IGNITE } from '../config/afflictions.js';
import { SUPPORT_RULES } from '../config/supports.js';

const ELEMENTS = ['fire', 'cold', 'lightning'];

// Resistência que ele perdeu num elemento: a passiva Equilíbrio e, no fogo, a exposição do Feixe e a Combustão. Todas somam,
// e a resistência pode ficar negativa: é a dele que cai, não é penetração (Carlos)
export function getMelted(enemy, type = 'fire') {
  const unbalanced = enemy.unbalanced?.left[type] > 0 ? enemy.unbalanced.amount : 0;
  return type !== 'fire' ? unbalanced : unbalanced + (enemy.exposed > 0 ? enemy.exposure : 0) + (enemy.burns?.ignites.reduce((most, { melt = 0 }) => Math.max(most, melt), 0) ?? 0);
}

// A ficha do monstro com a resistência de agora, para o golpe
export function getWeakened(enemy) {
  const lost = ELEMENTS.map((type) => [type, getMelted(enemy, type)]).filter(([, amount]) => amount);
  if (!lost.length) return enemy.type;
  return { ...enemy.type, resist: { ...enemy.type.resist, ...Object.fromEntries(lost.map(([type, amount]) => [type, (enemy.type.resist?.[type] ?? 0) - amount])) } };
}

// Quanto do dano com o tempo passa: só a resistência, com o que foi tirado dela. Defesa não conta
export function getBurnTaken(enemy) {
  const { resist, elements } = enemy.type;
  return (elements?.fire ?? 1) * Math.max(0, 1 - ((resist?.fire ?? 0) - getMelted(enemy)) / 100);
}

// O que continua queimando nos monstros. Cada fonte (ignição, raio, manto) tem a sua conta, e elas somam entre si.
// Ignição em cima de ignição não soma: todas correm, e só a mais forte dói.
export class Afflictions {
  constructor(enemySystem) { Object.assign(this, { enemySystem, sick: new Set() }); }

  of(enemy) {
    this.sick.add(enemy);
    return enemy.burns ??= { ignites: [], sources: new Map() };
  }

  // melt: resistência a fogo que ele perde enquanto dura. spreads: passa para os vizinhos (suporte Queimada). owner: de quem é
  ignite(enemy, dps, { duration = IGNITE.duration, melt = 0, spreads = false, owner = null } = {}) {
    if (dps > 0) this.of(enemy).ignites.push({ dps, left: duration, melt, spreads, owner, wait: SUPPORT_RULES.wildfire.pace });
  }

  // Queimada: a mais forte passa, igual, para quem está perto e queima menos que ela. Quem recebe passa adiante.
  // O tempo é o que faltava, então a corrente toda acaba junto com a primeira
  spread(enemy, fire, delta) {
    if (!fire?.spreads || (fire.wait -= delta) > 0) return;
    const { radius, pace } = SUPPORT_RULES.wildfire;
    fire.wait = pace;
    for (const other of this.enemySystem.group.getChildren()) {
      if (other === enemy || !other.active || other.ghost || other.immune || other.asleep || other.waiting || other.invulnerable > 0 || other.ward > 0) continue;
      if (Math.hypot(other.x - enemy.x, other.y - enemy.y) > radius + enemy.type.radius + other.type.radius) continue;
      if (fire.owner && this.enemySystem.monsterMods?.isOutOfReach(other, fire.owner)) continue;
      if (other.burns?.ignites.some(({ dps }) => dps >= fire.dps)) continue;
      this.ignite(other, fire.dps, { ...fire, duration: fire.left });
      other.vision?.hit();
      this.onSpread?.(other, enemy);
    }
  }

  // Uma fonte que se renova enquanto dura o contato
  burn(enemy, source, dps, left) { this.of(enemy).sources.set(source, { dps, left }); }
  expose(enemy, exposure, time) { this.of(enemy); enemy.exposure = exposure; enemy.exposed = time; }

  // Equilíbrio: acertou com um elemento, os outros dois ficam mais fracos nele. Vale a partir do golpe seguinte
  unbalance(enemy, { damage, equilibrium }) {
    const hit = ELEMENTS.filter((type) => damage[type]?.[1] > 0);
    if (!hit.length) return;
    this.of(enemy);
    enemy.unbalanced ??= { left: {} };
    enemy.unbalanced.amount = equilibrium;
    for (const type of ELEMENTS) if (hit.some((other) => other !== type)) enemy.unbalanced.left[type] = EQUILIBRIUM_TIME;
  }

  // Quanto ele perde por segundo agora, antes da resistência
  getDps(enemy) {
    const { burns } = enemy;
    if (!burns) return 0;
    return burns.ignites.reduce((most, { dps }) => Math.max(most, dps), 0) + [...burns.sources.values()].reduce((total, { dps }) => total + dps, 0);
  }
  isIgnited(enemy) { return Boolean(enemy.burns?.ignites.length); }

  update(delta) {
    for (const enemy of [...this.sick]) {
      const { burns } = enemy;
      if (!enemy.active || !burns) { this.sick.delete(enemy); continue; }
      const time = delta;
      // Cada uma vale só pelo tempo que ainda tinha
      const strongest = burns.ignites.reduce((best, one) => one.dps > (best?.dps ?? 0) ? one : best, null);
      const taken = getBurnTaken(enemy);
      let amount = strongest ? strongest.dps * Math.min(time, strongest.left) / 1000 : 0;
      for (const one of burns.sources.values()) amount += one.dps * Math.min(time, one.left) / 1000;
      burns.ignites = burns.ignites.filter((one) => (one.left -= time) > 0);
      for (const [source, one] of burns.sources) if ((one.left -= time) <= 0) burns.sources.delete(source);
      this.spread(enemy, strongest?.left > 0 ? strongest : null, delta);
      if (enemy.exposed > 0) enemy.exposed -= delta;
      const weak = enemy.unbalanced?.left;
      for (const type in weak) weak[type] -= delta;
      if (weak && !ELEMENTS.some((type) => weak[type] > 0)) enemy.unbalanced = null;
      this.hurt(enemy, amount * taken);
      if (enemy.active && !burns.ignites.length && !burns.sources.size && !(enemy.exposed > 0) && !enemy.unbalanced) { enemy.burns = null; this.sick.delete(enemy); }
    }
  }

  // Igual à regeneração, ao contrário: o dano daquele segundo escorre quadro a quadro, sem bater de uma vez (Carlos).
  // Os modificadores do monstro que seguram dano seguram este também
  hurt(enemy, amount) {
    if (!(amount > 0) || enemy.immune) return;
    const rules = this.enemySystem.monsterMods;
    const passed = rules ? rules.soften(enemy, amount, true) : amount;
    if (!enemy.active) return;
    if (enemy.wither(passed)) this.enemySystem.kill(enemy);
  }
}
