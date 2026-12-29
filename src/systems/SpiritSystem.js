import { SPIRIT } from '../config/spirit.js';

// Controla reservas de Espírito. Nenhum efeito do jogo consome/reserva enquanto disabled.
export class SpiritSystem {
  constructor(stats) {
    this.stats = stats;
    this.enabled = SPIRIT.enabled;
    this.reservations = new Map();
  }

  get maximum() {
    // Aura é o nome interno do atributo que fornece capacidade máxima de Espírito.
    return Math.max(0, this.stats.values.aura ?? 0);
  }

  get spent() {
    let total = 0;
    for (const amount of this.reservations.values()) total += amount;
    return total;
  }

  get available() {
    return Math.max(0, this.maximum - this.spent);
  }

  reserve(id, amount) {
    if (!this.enabled || typeof id !== 'string' || !id || !Number.isFinite(amount) || amount <= 0) {
      return false;
    }
    const previous = this.reservations.get(id) ?? 0;
    const nextSpent = this.spent - previous + amount;
    if (nextSpent > this.maximum) return false;
    this.reservations.set(id, amount);
    return true;
  }

  release(id) {
    return this.reservations.delete(id);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) this.reservations.clear();
  }

  getSnapshot() {
    return {
      enabled: this.enabled,
      maximum: this.maximum,
      spent: this.spent,
      available: this.available
    };
  }
}
