import { rollHit } from './AttackSystem.js';
import { IGNITE } from '../config/afflictions.js';

const MOST_PER_STEP = 40; // trava de segurança para velocidades absurdas

// Bate sem parar num alvo só, com os mesmos golpes e a mesma sorte da partida, e mede o resultado.
// O tempo contado é o dos golpes já dados: assim a medida não treme conforme o quadro.
export class DamageMeter {
  constructor(attacks, random = Math.random) {
    this.attacks = attacks;
    this.random = random;
    this.reset();
  }

  reset() {
    this.total = 0;
    this.hits = 0;
    this.criticals = 0;
    this.best = 0;
    this.elapsed = 0; // ms
    this.wait = 0;
    this.burns = []; // ignições acesas: { dps, left }
  }

  // O que as ignições queimam nesse tempo. Só a mais forte dói de cada vez
  smolder(time) {
    let total = 0;
    while (time > 0 && this.burns.length) {
      const top = this.burns.reduce((best, one) => one.dps > best.dps ? one : best);
      const part = Math.min(time, top.left);
      total += top.dps * part / 1000;
      for (const one of this.burns) one.left -= part;
      this.burns = this.burns.filter(({ left }) => left > 0);
      time -= part;
    }
    return total;
  }

  get dps() { return this.elapsed ? this.total / this.elapsed * 1000 : 0; }

  // Devolve os golpes dados nesse intervalo
  update(delta) {
    const landed = [];
    const flames = this.attacks.getFlamesDps?.() ?? 0;
    if (this.attacks.resting) { // só fogo ligado
      this.total += flames * delta / 1000;
      this.elapsed += delta;
      return landed;
    }
    this.wait -= delta;
    while (this.wait <= 0 && landed.length < MOST_PER_STEP) {
      const attack = this.attacks.current();
      this.attacks.advance();
      for (let i = 0; i < (attack.hits ?? 1); i++) {
        const hit = rollHit(attack, this.random);
        if (attack.pyre) { // não bate: vira ignição, se pegar
          if (this.random() * 100 < attack.igniteChance) this.burns.push({ dps: hit.amount * attack.pyre, left: IGNITE.duration });
          hit.amount = Math.round(hit.amount * attack.pyre);
        } else this.total += hit.amount;
        this.hits++;
        if (hit.critical) this.criticals++;
        this.best = Math.max(this.best, hit.amount);
        landed.push({ ...hit, attack });
      }
      this.total += this.smolder(attack.wait) + flames * attack.wait / 1000;
      this.elapsed += attack.wait;
      this.wait += attack.wait;
    }
    if (this.wait < 0) this.wait = 0;
    return landed;
  }
}
