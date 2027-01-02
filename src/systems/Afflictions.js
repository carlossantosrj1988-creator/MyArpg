import { IGNITE, AFFLICTION_PULSE } from '../config/afflictions.js';

// Quanto do dano com o tempo passa: só a resistência, com o que foi tirado dela. Defesa não conta
export function getBurnTaken(enemy) {
  const { resist, elements } = enemy.type;
  return (elements?.fire ?? 1) * Math.max(0, 1 - ((resist?.fire ?? 0) - (enemy.exposed > 0 ? enemy.exposure : 0)) / 100);
}

// O que continua queimando nos monstros. Cada fonte (ignição, raio, manto) tem a sua conta, e elas somam entre si.
// Ignição em cima de ignição não soma: todas correm, e só a mais forte dói.
export class Afflictions {
  constructor(enemySystem) { Object.assign(this, { enemySystem, sick: new Set() }); }

  of(enemy) {
    this.sick.add(enemy);
    return enemy.burns ??= { ignites: [], sources: new Map(), wait: 0 };
  }

  ignite(enemy, dps, duration = IGNITE.duration) { if (dps > 0) this.of(enemy).ignites.push({ dps, left: duration }); }
  // Uma fonte que se renova enquanto dura o contato
  burn(enemy, source, dps, left) { this.of(enemy).sources.set(source, { dps, left }); }
  expose(enemy, exposure, time) { this.of(enemy); enemy.exposure = exposure; enemy.exposed = time; }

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
      if (enemy.exposed > 0) enemy.exposed -= delta;
      burns.wait += delta;
      if (burns.wait < AFFLICTION_PULSE) continue;
      const time = burns.wait;
      burns.wait = 0;
      // Cada uma vale só pelo tempo que ainda tinha
      const strongest = burns.ignites.reduce((best, one) => one.dps > (best?.dps ?? 0) ? one : best, null);
      let amount = strongest ? strongest.dps * Math.min(time, strongest.left) / 1000 : 0;
      for (const one of burns.sources.values()) amount += one.dps * Math.min(time, one.left) / 1000;
      burns.ignites = burns.ignites.filter((one) => (one.left -= time) > 0);
      for (const [source, one] of burns.sources) if ((one.left -= time) <= 0) burns.sources.delete(source);
      this.hurt(enemy, amount * getBurnTaken(enemy));
      if (enemy.active && !burns.ignites.length && !burns.sources.size && !(enemy.exposed > 0)) { enemy.burns = null; this.sick.delete(enemy); }
    }
  }

  // Fração guardada: fogo fraco também mata. Os modificadores do monstro que seguram dano seguram este também
  hurt(enemy, amount) {
    enemy.ash = (enemy.ash ?? 0) + amount;
    if (enemy.ash < 1) return;
    const whole = Math.floor(enemy.ash);
    enemy.ash -= whole;
    if (enemy.immune) return;
    const rules = this.enemySystem.monsterMods;
    const passed = rules ? rules.soften(enemy, whole) : whole;
    if (!enemy.active) return;
    if (enemy.wither(passed)) this.enemySystem.kill(enemy);
  }
}
