import { CURRENCY_TYPES } from '../config/currency.js';
import { STONE_TYPES } from '../config/phaseStones.js';

// Bolsa de moedas e pedras: empilham e não ocupam a mochila.
export class CurrencySystem {
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
    this.amounts = new Map(); // 'currency:spark' ou 'stone:phase:3' -> quantidade
  }

  static key({ kind, id, tier }) { return [kind, id, tier].filter((part) => part !== undefined).join(':'); }

  add(drop, amount = 1) {
    const key = CurrencySystem.key(drop);
    this.amounts.set(key, (this.amounts.get(key) ?? 0) + amount);
  }

  get(drop) { return this.amounts.get(CurrencySystem.key(drop)) ?? 0; }

  spend(drop, amount = 1) {
    const left = this.get(drop) - amount;
    if (left < 0) return false;
    if (left) this.amounts.set(CurrencySystem.key(drop), left); else this.amounts.delete(CurrencySystem.key(drop));
    return true;
  }

  // Na ordem do catálogo: moedas, depois pedras do maior tier para o menor.
  list() {
    const currencies = CURRENCY_TYPES.map(({ id }) => ({ kind: 'currency', id }));
    const stones = STONE_TYPES.flatMap(({ id }) => Array.from({ length: 20 }, (_, i) => ({ kind: 'stone', id, tier: 20 - i })));
    return [...currencies, ...stones].map((drop) => ({ ...drop, amount: this.get(drop) })).filter(({ amount }) => amount);
  }
}

export function describeDrop({ kind, id, tier }) {
  if (kind === 'currency') {
    const { name, description } = CURRENCY_TYPES.find((entry) => entry.id === id);
    return { name, description };
  }
  const { name } = STONE_TYPES.find((entry) => entry.id === id);
  return { name: `${name} T${tier}`, description: 'Será usada quando os modos de jogo existirem' };
}
