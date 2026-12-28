import { BASE_STATS, CONVERSIONS, DEFENSE_LOSS_PER_LEVEL } from '../config/attributes.js';
import { Health } from './Health.js';

const ATTRIBUTES = ['strength', 'dexterity', 'intelligence'];
const round = (value) => Math.round(value * 100) / 100;

// base + modificadores -> values (calculados). Vida, mana e escudo guardam o valor atual.
export class PlayerStats {
  constructor() {
    this.base = { ...BASE_STATS };
    this.modifiers = []; // { stat, kind: 'flat' | 'increased', value }
    this.level = 1; // ainda não há experiência nem subida de nível
    this.values = this.calculate();
    // Health serve como recurso genérico: hp = atual, maxHp = máximo
    this.life = new Health(this.values.life);
    this.mana = new Health(this.values.mana);
    this.energyShield = new Health(this.values.energyShield);
  }

  addModifier(modifier) {
    this.modifiers.push(modifier);
    this.recalculate();
  }

  calculate() {
    const values = {};
    const total = (stat, extra) => {
      const sum = { flat: 0, increased: 0 };
      for (const m of [...this.modifiers, ...extra]) {
        if (m.stat === stat) sum[m.kind] += m.value;
      }
      return round((this.base[stat] + sum.flat) * (1 + sum.increased / 100));
    };

    // Atributos primeiro, porque os outros valores dependem deles
    for (const stat of ATTRIBUTES) values[stat] = total(stat, []);

    const fromAttributes = CONVERSIONS.map((c) => ({
      stat: c.stat,
      kind: c.kind,
      value: Math.floor(values[c.from] / c.every) * c.value
    }));
    for (const stat of Object.keys(this.base)) {
      if (!ATTRIBUTES.includes(stat)) values[stat] = total(stat, fromAttributes);
    }
    // defense = calculada, maxDefense = limite. A redução por nível vem antes do limite.
    const reduced = values.defense - (this.level - 1) * DEFENSE_LOSS_PER_LEVEL;
    values.effectiveDefense = round(Math.min(Math.max(reduced, 0), values.maxDefense));
    return values;
  }

  setLevel(level) {
    this.level = level;
    this.recalculate();
  }

  // O valor atual é mantido e limitado ao novo máximo
  recalculate() {
    this.values = this.calculate();
    for (const name of ['life', 'mana', 'energyShield']) {
      const resource = this[name];
      resource.maxHp = this.values[name];
      resource.set(resource.hp);
    }
  }
}
