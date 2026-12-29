// Pulsos de regeneração de Vida e Mana
export class RegenerationSystem {
  constructor(stats) {
    this.stats = stats;
    this.elapsed = 0;
  }

  update(delta) {
    const { regenerationInterval, lifeRegeneration, manaRegeneration } = this.stats.values;
    this.elapsed += delta;
    while (this.elapsed >= regenerationInterval) {
      this.elapsed -= regenerationInterval;
      this.restore(this.stats.life, lifeRegeneration);
      this.restore(this.stats.mana, manaRegeneration);
    }
  }

  // Arredonda para não acumular erro de ponto flutuante; Health limita ao máximo
  restore(resource, amount) {
    if (amount <= 0 || resource.hp >= resource.maxHp) return;
    resource.set(Math.round((resource.hp + amount) * 1e6) / 1e6);
  }
}
