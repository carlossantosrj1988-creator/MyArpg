import { rollHit } from './AttackSystem.js';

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
  }

  get dps() { return this.elapsed ? this.total / this.elapsed * 1000 : 0; }

  // Devolve os golpes dados nesse intervalo
  update(delta) {
    const landed = [];
    this.wait -= delta;
    while (this.wait <= 0 && landed.length < MOST_PER_STEP) {
      const attack = this.attacks.current();
      const hit = rollHit(attack, this.random);
      this.attacks.advance();
      this.total += hit.amount;
      this.hits++;
      if (hit.critical) this.criticals++;
      this.best = Math.max(this.best, hit.amount);
      this.elapsed += attack.interval;
      this.wait += attack.interval;
      landed.push({ ...hit, attack });
    }
    if (this.wait < 0) this.wait = 0;
    return landed;
  }
}
