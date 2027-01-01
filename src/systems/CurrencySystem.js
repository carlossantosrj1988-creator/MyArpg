import { CURRENCY_TYPES } from '../config/currency.js';
import { SUPPORT_GEMS, getSupport } from '../config/supports.js';
import { STONE_TYPES } from '../config/phaseStones.js';

// Bolsa de moedas e suportes: empilham e não ocupam a mochila. As pedras ficam em PhaseStoneSystem.
export class CurrencySystem {
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
    this.amounts = new Map(); // 'currency:spark' -> quantidade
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

  // Na ordem do catálogo
  list() {
    return this.withAmount(CURRENCY_TYPES.map(({ id }) => ({ kind: 'currency', id })));
  }

  // Os suportes soltos, do mais raro para o mais comum
  listSupports() {
    return this.withAmount([...SUPPORT_GEMS].sort((a, b) => a.weight - b.weight).map(({ id }) => ({ kind: 'support', id })));
  }

  withAmount(drops) {
    return drops.map((drop) => ({ ...drop, amount: this.get(drop) })).filter(({ amount }) => amount);
  }
}

export function describeDrop({ kind, id, tier }) {
  if (kind === 'currency') {
    const { name, description } = CURRENCY_TYPES.find((entry) => entry.id === id);
    return { name, description };
  }
  if (kind === 'support') {
    const { name, text } = getSupport(id);
    return { name, description: text };
  }
  const { name } = STONE_TYPES.find((entry) => entry.id === id);
  return { name: `${name} T${tier}`, description: id === 'phase' ? `Sobe o nível dos monstros da fase em ${tier}` : 'Encaixa no modo dela. O que ela faz vem junto com o modo' };
}
