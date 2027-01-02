import { BASE_STATS, STATS_PER_LEVEL, CONVERSIONS, getRatingPercent, EVASION_ABSOLUTE_CAP,
  EVASION_CATEGORIES, CATEGORY_ABSOLUTE_CAP,
  RESISTANCE_TYPES, RESISTANCE_ABSOLUTE_CAP } from '../config/attributes.js';
import { ENERGY_SHIELD } from '../config/energyShield.js';
import { REGENERATION } from '../config/regeneration.js';
import { Health } from './Health.js';

const ATTRIBUTES = ['strength', 'dexterity', 'intelligence'];
const round = (value) => Math.round(value * 100) / 100;

// base + modificadores -> values (calculados). Vida, mana e escudo guardam o valor atual.
export class PlayerStats {
  constructor() {
    this.base = { ...BASE_STATS };
    this.modifiers = []; // { stat, kind: 'flat' | 'increased', value }
    this.level = 1; // muda por setLevel, chamado quando o ExperienceSystem sobe de nível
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

  // Substitui em conjunto os modificadores de uma fonte (ex.: árvore de passivas).
  setModifiers(source, modifiers) {
    this.modifiers = this.modifiers.filter((modifier) => modifier.source !== source);
    this.modifiers.push(...modifiers.map((modifier) => ({ ...modifier, source })));
    this.recalculate();
  }

  // Soma direta de um modificador que não é atributo-base (ex.: dano, bloqueio, raridade).
  sum(stat, kind = 'flat') {
    return this.modifiers.reduce((total, m) => m.stat === stat && m.kind === kind ? total + m.value : total, 0);
  }

  // Multiplicadores de "% mais" e "% menos": cada um multiplica por conta própria, e não somam entre si.
  product(...stats) {
    return this.modifiers.reduce((total, m) => stats.includes(m.stat) ? total * Math.max(0, 1 + m.value / 100) : total, 1);
  }

  // FOR, DES e INT se uma fonte tivesse outros modificadores, sem mexer em nada.
  previewAttributes(source, modifiers) {
    const all = [...this.modifiers.filter((m) => m.source !== source), ...modifiers];
    return Object.fromEntries(ATTRIBUTES.map((stat) => {
      const sum = (kind) => all.reduce((total, m) => m.stat === stat && m.kind === kind ? total + m.value : total, 0);
      return [stat, round((this.base[stat] + sum('flat')) * (1 + sum('increased') / 100))];
    }));
  }

  calculate() {
    const values = {};
    const sumOf = (stat, extra) => {
      const sum = { flat: 0, increased: 0 };
      for (const m of [...this.modifiers, ...extra]) {
        if (m.stat === stat) sum[m.kind] += m.value;
      }
      return sum;
    };
    const total = (stat, extra) => {
      const sum = sumOf(stat, extra);
      const fromLevel = (STATS_PER_LEVEL[stat] ?? 0) * (this.level - 1);
      return round((this.base[stat] + fromLevel + sum.flat) * (1 + sum.increased / 100));
    };

    // Atributos primeiro, porque os outros valores dependem deles
    for (const stat of ATTRIBUTES) values[stat] = total(stat, []);

    const lessLife = Math.min(100, sumOf('lifeFromStrengthLess', []).flat); // Keystone Duas Espadas
    const fromAttributes = CONVERSIONS.map((c) => ({
      stat: c.stat,
      kind: c.kind,
      value: Math.floor(Math.floor(values[c.from] / c.every) * c.value * (c.from === 'strength' && c.stat === 'life' ? 1 - lessLife / 100 : 1))
    }));
    this.attributeGains = fromAttributes.map(({ value }) => value); // na ordem de CONVERSIONS, para a tela de Status
    // Keystone Bateria Arcana: só o valor fixo do Escudo vira Mana, antes de qualquer %
    const converted = sumOf('shieldToMana', []).flat > 0;
    if (converted) fromAttributes.push({ stat: 'mana', kind: 'flat', value: Math.max(0, this.base.energyShield + sumOf('energyShield', []).flat) });
    for (const stat of Object.keys(this.base)) {
      if (!ATTRIBUTES.includes(stat)) values[stat] = total(stat, fromAttributes);
    }
    values.aura = round(values.aura * this.product('moreAura')); // passiva Bênção Eterna
    // Keystone Corpo de Aço (Iron Reflexes): todo o valor de Evasão vira valor de Defesa, inclusive o que vem da DES.
    // O valor convertido aproveita os dois aumentos somados, o de Evasão e o de Defesa, como no PoE:
    //   Defesa = fixo de Defesa × (1 + % de Defesa) + fixo de Evasão × (1 + % de Evasão + % de Defesa)
    // O teto da Defesa em % continua o mesmo. As evasões por tipo de golpe não são valores: não convertem, só deixam de funcionar.
    const steel = sumOf('evasionToDefense', []).flat > 0;
    // Keystone Intocável: o valor de Evasão some inteiro, então não sobra nada para o Corpo de Aço converter
    const bare = sumOf('noBaseEvasion', []).flat > 0;
    if (bare) values.evasion = 0;
    if (steel && !bare) {
      const [defense, evasion] = [sumOf('defense', fromAttributes), sumOf('evasion', fromAttributes)];
      values.defense = round((this.base.defense + defense.flat) * (1 + defense.increased / 100) +
        (this.base.evasion + evasion.flat) * (1 + (evasion.increased + defense.increased) / 100));
      values.evasion = 0;
    }
    values.defense = Math.max(0, round(values.defense - sumOf('brokenDefense', []).flat)); // quebrada por golpe de monstro
    // EV: flat e % aumentado separados; o máximo é values.energyShield
    const shield = sumOf('energyShield', fromAttributes);
    values.energyShieldFlat = converted ? 0 : round(this.base.energyShield + shield.flat);
    if (converted) values.energyShield = 0;
    values.energyShieldIncreased = round(shield.increased);

    // Recarga do EV: cada bônus divide a espera, um de cada vez (retorno decrescente)
    values.energyShieldDelay = this.modifiers
      .filter((m) => m.stat === 'energyShieldRecharge')
      .reduce((delay, m) => delay / (1 + m.value / 100), ENERGY_SHIELD.rechargeDelay);
    // Recuperação do EV: os aumentos somam sobre os 10% base
    const recovery = sumOf('energyShieldRecovery', []).increased;
    const healing = this.product('moreRecovery') * (sumOf('noRegeneration', []).flat > 0 ? 0 : 1); // mods da Pedra de Fase
    values.energyShieldRecovery = round(ENERGY_SHIELD.recovery * (1 + recovery / 100) * healing);

    // Regeneração: quantidade por pulso (sem arredondar, mana regenera frações)
    values.lifeRegeneration = REGENERATION.lifeFlat + sumOf('lifeRegeneration', []).flat +
      values.life * (REGENERATION.lifePercent + sumOf('lifeRegenerationPercent', []).flat) / 100;
    values.manaRegeneration = values.mana *
      (REGENERATION.manaPercent + sumOf('manaRegenerationPercent', []).flat) / 100 *
      (1 + sumOf('manaRegeneration', []).increased / 100);
    values.lifeRegeneration *= healing;
    if (!healing) values.manaRegeneration = 0;
    // Velocidade: só encurta o intervalo, dividindo por cada bônus. Vida e Mana são separadas
    for (const name of ['life', 'mana']) {
      values[`${name}RegenerationInterval`] = this.modifiers
        .filter((m) => m.stat === `${name}RegenerationSpeed`)
        .reduce((interval, m) => interval / (1 + m.value / 100), REGENERATION.interval);
    }

    // Número -> % pelo nível -> limite -> efetiva
    const effective = (value, limit) => round(Math.min(getRatingPercent(value, this.level), limit));
    values.effectiveDefense = effective(values.defense, values.maxDefense);
    values.maxEvasion = Math.min(values.maxEvasion, EVASION_ABSOLUTE_CAP);
    values.effectiveEvasion = effective(values.evasion, values.maxEvasion);

    // Total = geral efetiva + categoria (limitada ao próprio teto), até o teto do total
    for (const category of EVASION_CATEGORIES) {
      const max = `maxEvasion${category}`;
      values[max] = Math.min(values[max], CATEGORY_ABSOLUTE_CAP);
      const own = Math.min(Math.max(values[`evasion${category}`], 0), values[max]);
      const maxTotal = `maxTotalEvasion${category}`;
      values[maxTotal] = Math.min(values[maxTotal], CATEGORY_ABSOLUTE_CAP);
      // O golpe escolhido na Intocável passa de todos os tetos. Mas quem não pode evadir (Corpo de Aço) não evade nada
      const sure = sumOf(`evadeAll${category}`, []).flat > 0;
      values[`totalEvasion${category}`] = steel ? 0 : sure ? 100 : round(Math.min(values.effectiveEvasion + own, values[maxTotal]));
    }

    // Efetiva = calculada limitada ao máximo (sem piso: pode ser negativa)
    for (const type of RESISTANCE_TYPES) {
      const max = `maxResist${type}`;
      values[max] = Math.min(values[max], RESISTANCE_ABSOLUTE_CAP);
      values[`effectiveResist${type}`] = round(Math.min(values[`resist${type}`], values[max]));
    }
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
