// Quanto o Escudo recupera neste quadro. A mesma regra para o jogador, os monstros e os chefes.
// elapsed: ms desde o último dano, já com este quadro. Só a parte que passou da espera conta.
export function getShieldRecovery({ elapsed, delta, maximum, delay, recovery }) {
  const active = Math.min(elapsed - delay, delta);
  return active > 0 ? maximum * (recovery / 100) * (active / 1000) : 0;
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
    if (amount > 0 && shield.hp < shield.maxHp) shield.set(shield.hp + amount);
  }
}
