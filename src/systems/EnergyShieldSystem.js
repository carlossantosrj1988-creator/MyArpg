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
    // Só a parte do quadro que passou da espera recupera
    const active = Math.min(this.elapsed - energyShieldDelay, delta);
    const shield = this.stats.energyShield;
    if (active <= 0 || shield.hp >= shield.maxHp) return;
    shield.set(shield.hp + shield.maxHp * (energyShieldRecovery / 100) * (active / 1000));
  }
}
