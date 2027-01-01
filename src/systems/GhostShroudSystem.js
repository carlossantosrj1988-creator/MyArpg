import { getShieldLimit } from './EnergyShieldSystem.js';

export const MAX_SHROUDS = 3;
export const SHROUD_INTERVAL = 2000; // ms para nascer cada espírito

// Keystone Valsa dos Mortos (Ghost Dance do PoE 1). O espelho do Escudo da Fé: lá é Defesa, aqui é Evasão.
//
//   1. A cada 2 segundos nasce um espírito, até ter 3. Com os 3 cheios o relógio para.
//   2. Levou um GOLPE: perde um espírito e recupera, na hora, Escudo de Vida igual a 3% do VALOR da Evasão.
//      Com 200 de Evasão: 6 por espírito. É o número da Evasão, não a % de chance.
//   3. Golpe evitado (Evasão ou Bloqueio) não gasta espírito, porque não acertou.
//      O espírito é gasto mesmo com o Escudo cheio, como no PoE.
//
// O Escudo volta depois do dano do golpe, então não salva do golpe que mata.
// O preço está em getShieldLimit: nada recupera o Escudo acima do valor da Evasão.
// Dano por segundo e perda direta de Vida não são golpes e não mexem nos espíritos.
export class GhostShroudSystem {
  constructor(stats) {
    this.stats = stats;
    this.count = 0;
    this.elapsed = 0;
  }

  get percent() { return this.stats.sum('evasionToShieldPerShroud'); }

  update(delta) {
    if (this.percent <= 0) { this.count = this.elapsed = 0; return; } // sem a Keystone
    if (this.count >= MAX_SHROUDS) return;
    this.elapsed += delta;
    while (this.elapsed >= SHROUD_INTERVAL && this.count < MAX_SHROUDS) { this.elapsed -= SHROUD_INTERVAL; this.count++; }
    if (this.count >= MAX_SHROUDS) this.elapsed = 0;
  }

  // Um golpe acertou. Devolve quanto recuperou.
  onHit() {
    if (this.count <= 0 || this.percent <= 0) return 0;
    this.count--;
    const { energyShield, values } = this.stats;
    const limit = getShieldLimit(this.stats);
    const before = energyShield.hp;
    if (before < limit) energyShield.set(Math.min(limit, before + values.evasion * this.percent / 100 * this.stats.product('moreRecovery')));
    return energyShield.hp - before;
  }
}
