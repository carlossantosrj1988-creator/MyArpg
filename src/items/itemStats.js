// Lê um item gerado: valores finais da própria peça e as linhas do cartão.
import { STAT_LABELS } from '../config/items/statLabels.js';
import { getAffixName } from '../config/items/affixNames.js';
import { getItemBase } from './generateItem.js';

const DAMAGE_TYPES = ['physical', 'fire', 'cold', 'lightning', 'chaos'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);
const round = (value, digits = 0) => Math.round((value + Number.EPSILON) * 10 ** digits) / 10 ** digits;
export const formatNumber = (value) => String(value).replace('.', ',');

// Afixo escondido não vale até identificar.
const mods = (item) => [...item.implicits, ...(item.identified ? item.affixes : [])];
const total = (item, stat, index = 0) => mods(item).filter((mod) => mod.stat === stat)
  .reduce((sum, mod) => sum + mod.values[index], 0);

// changed diz o que os mods da peça alteraram: é o que o cartão pinta de azul.
export function getLocalStats(item) {
  const base = getItemBase(item);
  const stats = {};
  const changed = {};
  const put = (name, value, original) => { stats[name] = value; changed[name] = String(value) !== String(original); };

  if (base.damage) {
    const physical = 1 + total(item, 'localPhysicalDamagePercent') / 100;
    stats.damage = {};
    for (const type of DAMAGE_TYPES) {
      const range = [0, 1].map((i) => {
        const flat = (type === 'physical' ? base.damage[i] : 0) + total(item, `local${cap(type)}Damage`, i);
        return type === 'physical' ? round(flat * physical) : flat;
      });
      if (range[1] > 0) stats.damage[type] = range;
    }
    changed.damage = String(stats.damage.physical) !== String(base.damage);
    put('attacksPerSecond', round(base.attacksPerSecond * (1 + total(item, 'localAttackSpeed') / 100), 2), base.attacksPerSecond);
    put('criticalChance', round(base.criticalChance * (1 + total(item, 'localCriticalChance') / 100), 2), base.criticalChance);
    put('criticalMultiplier', 2 + total(item, 'localCriticalBonus'), 2);
    const average = Object.values(stats.damage).reduce((sum, [min, max]) => sum + (min + max) / 2, 0);
    stats.dps = round(average * stats.attacksPerSecond, 1);
  }
  if (item.defences) {
    const percent = 1 + total(item, 'localDefencesPercent') / 100;
    for (const [stat, value] of Object.entries(item.defences)) {
      put(stat, round((value + total(item, `local${cap(stat)}`)) * percent), value);
    }
  }
  if (base.block) put('block', round(base.block * (1 + total(item, 'localBlockPercent') / 100)), base.block);
  const aura = total(item, 'localAura');
  if (aura) put('aura', round(aura * (1 + total(item, 'localAuraPercent') / 100)), aura);
  return { stats, changed };
}

// P6: prefixo de tier 6. S6: sufixo
export const getModTag = ({ kind, tier }) => `${kind === 'prefix' ? 'P' : 'S'}${tier}`;

export function describeMod({ stat, values }) {
  const [first, second] = values.map(formatNumber);
  return STAT_LABELS[stat].replace('{v}', first).replace('{a}', first).replace('{b}', second);
}

export const RARITY_NAMES = Object.freeze({ normal: 'Normal', magic: 'Mágico', rare: 'Raro', unique: 'Único' });

// "Faca Tática do Vigor e da Pressa": o melhor prefixo e o melhor sufixo dão o nome.
export function getItemName(item) {
  const base = getItemBase(item).name;
  if (!item.identified) return base;
  const best = (kind) => item.affixes.filter((affix) => affix.kind === kind).sort((a, b) => a.tier - b.tier)[0];
  const words = [best('prefix'), best('suffix')].filter(Boolean).map((affix) => getAffixName(affix.stat, affix.tier));
  return [base, words.join(' e ')].filter(Boolean).join(' ');
}
