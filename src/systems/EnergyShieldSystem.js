// Quanto o Escudo recupera neste quadro. A mesma regra para o jogador, os monstros e os chefes.
// elapsed: ms desde o último dano, já com este quadro. Só a parte que passou da espera conta.
export function getShieldRecovery({ elapsed, delta, maximum, delay, recovery }) {
  const active = Math.min(elapsed - delay, delta);
  return active > 0 ? maximum * (recovery / 100) * (active / 1000) : 0;
}

// Até onde o Escudo pode se recuperar. Normalmente, o máximo dele.
// Com a Keystone Escudo da Fé, para no valor da Defesa: 500 de Escudo com 200 de Defesa recupera só até 200.
// Com a Valsa dos Mortos, para no valor da Evasão. Com as duas, vale o menor dos dois.
// É limite de recuperação: não tira o Escudo que já estiver acima.
export function getShieldLimit(stats) {
  let limit = stats.energyShield.maxHp;
  if (stats.sum('shieldLimitedByDefense') > 0) limit = Math.min(limit, stats.values.defense);
  if (stats.sum('shieldLimitedByEvasion') > 0) limit = Math.min(limit, stats.values.evasion);
  return Math.max(0, limit);
}

// Espera sem dano e, depois, recuperação contínua do Escudo de Vida
export class EnergyShieldSystem {
  constructor(stats) {
    this.stats = stats;
    this.elapsed = 0; // ms desde o último dano (ou desde o início do mapa)
  }

  // Qualquer dano reinicia a espera, inclusive durante a recuperação
  interrupt() {
    this.elapsed = 0;
  }

  update(delta) {
    const { energyShieldDelay, energyShieldRecovery } = this.stats.values;
    this.elapsed += delta;
    const shield = this.stats.energyShield;
    const amount = getShieldRecovery({
      elapsed: this.elapsed, delta, maximum: shield.maxHp, delay: energyShieldDelay, recovery: energyShieldRecovery
    });
    const limit = getShieldLimit(this.stats);
    if (amount > 0 && shield.hp < limit) shield.set(Math.min(limit, shield.hp + amount));
  }
}
