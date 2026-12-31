// Pulsos de regeneração. Vida e Mana têm cada uma o próprio relógio, porque a velocidade é separada.
export class RegenerationSystem {
  constructor(stats) {
    this.stats = stats;
    this.elapsed = { life: 0, mana: 0 };
  }

  update(delta) {
    const { values } = this.stats;
    this.pulse('life', delta, values.lifeRegenerationInterval, values.lifeRegeneration);
    this.pulse('mana', delta, values.manaRegenerationInterval, values.manaRegeneration);
  }

  pulse(name, delta, interval, amount) {
    this.elapsed[name] += delta;
    while (this.elapsed[name] >= interval) {
      this.elapsed[name] -= interval;
      this.restore(this.stats[name], amount);
    }
  }

  // Arredonda para não acumular erro de ponto flutuante; Health limita ao máximo
  restore(resource, amount) {
    if (amount <= 0 || resource.hp >= resource.maxHp) return;
    resource.set(Math.round((resource.hp + amount) * 1e6) / 1e6);
  }
}
