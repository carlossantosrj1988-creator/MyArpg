import { getShieldLimit } from './EnergyShieldSystem.js';

export const FAITH_DURATION = 4000; // ms que dura cada pilha: o "recentemente" do PoE

// Keystone Escudo da Fé (Divine Shield do PoE 1, adaptada pelo Carlos).
//
// O que acontece a cada GOLPE recebido, de qualquer tipo de dano:
//   1. A Defesa segura uma parte. Golpe de 100 com 20% de Defesa: segurou 20.
//      Só a Defesa conta. Evasão, Bloqueio e Resistência não entram.
//   2. Nasce uma pilha que devolve 3% disso por segundo, por 4 segundos: 0,6 por segundo, 2,4 no total.
//   3. Cada golpe tem a própria pilha, com o próprio relógio, e não há limite: 5 golpes iguais dão 3 por segundo.
//
// É uma recuperação por fora de tudo:
//   - não é a recarga normal do Escudo, que espera 5 s sem dano (EnergyShieldSystem). Funciona apanhando.
//   - não recebe bônus de recarga nem de regeneração, e levar dano não apaga as pilhas.
//
// O preço está em getShieldLimit: nada recupera o Escudo acima do valor da Defesa, nem a recarga normal.
//
// O que NÃO cria pilha: dano por segundo e perda direta de Vida, porque não são golpes.
// O golpe que o personagem der em si mesmo cria, desde que passe por receiveHit.
export class FaithShieldSystem {
  constructor(stats) {
    this.stats = stats;
    this.stacks = []; // { rate: Escudo por segundo, left: ms que faltam }
  }

  get percent() { return this.stats.sum('heldDamageToShield'); }

  // Quanto está voltando por segundo agora, somando as pilhas
  get rate() { return this.stacks.reduce((total, { rate }) => total + rate, 0); }

  // held: quanto a Defesa segurou deste golpe
  add(held) {
    const rate = held * this.percent / 100;
    if (rate > 0) this.stacks.push({ rate, left: FAITH_DURATION });
  }

  update(delta) {
    if (!this.stacks.length) return;
    if (this.percent <= 0) { this.stacks = []; return; } // perdeu a Keystone no meio da luta
    let amount = 0;
    for (const stack of this.stacks) {
      amount += stack.rate * Math.min(stack.left, delta) / 1000; // o último quadro conta só o que faltava
      stack.left -= delta;
    }
    this.stacks = this.stacks.filter(({ left }) => left > 0);
    const { energyShield } = this.stats;
    const limit = getShieldLimit(this.stats);
    if (energyShield.hp < limit) energyShield.set(Math.min(limit, energyShield.hp + amount * this.stats.product('moreRecovery')));
  }
}
