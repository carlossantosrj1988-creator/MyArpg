// Faz um item nascer. Regras e pesos vêm de src/config/items; aqui só fica o sorteio.
// Ordem: tipo → nível do item → promoção do nível → base → cor → promoção da cor → afixos.
import { ITEM_BASES, BASE_LEVELS, getBaseWeight } from '../config/items/bases.js';
import { getAvailableAffixes } from '../config/items/affixes.js';
import {
  EQUIPMENT_TYPE_WEIGHTS, WEAPON_WEIGHTS, ARMOUR_PIECE_WEIGHTS, FAMILY_WEIGHTS,
  RARITY_WEIGHTS, AFFIX_COUNT_WEIGHTS, AFFIX_LIMITS, getItemLevelRange
} from '../config/items/dropWeights.js';
import { getEquipmentRarityUpgradeChance, getGuaranteedLevelPromotions, getRareShare } from '../config/dropRules.js';

const NEXT_RARITY = { normal: 'magic', magic: 'rare' }; // Único entra quando existir a lista.
const AFFIX_LEVEL_FACTOR = 0.8; // Um afixo de ilv 71 pede nível 56, como no PoE.

// entries: [[valor, peso], ...]
export function pickWeighted(entries, random) {
  const valid = entries.filter(([, weight]) => weight > 0);
  if (!valid.length) return null;
  let roll = random() * valid.reduce((total, [, weight]) => total + weight, 0);
  for (const [value, weight] of valid) if ((roll -= weight) < 0) return value;
  return valid.at(-1)[0];
}
const pickFrom = (table, random) => pickWeighted(Object.entries(table), random);

export function rollRange([min, max], step, random) {
  const steps = Math.round((max - min) / step);
  return Math.round((min + Math.floor(random() * (steps + 1)) * step) * 1000) / 1000;
}

function rollType(random) {
  const type = pickFrom(EQUIPMENT_TYPE_WEIGHTS, random);
  if (type === 'weapon') return { item: pickFrom(WEAPON_WEIGHTS, random) };
  if (type === 'armour') return { item: pickFrom(ARMOUR_PIECE_WEIGHTS, random), family: pickFrom(FAMILY_WEIGHTS, random) };
  if (type === 'shield') return { item: type, family: pickFrom(FAMILY_WEIGHTS, random) };
  return { item: type };
}

function rollItemLevel(monsterLevel, rarityPercent, random) {
  const { minimum, maximum } = getItemLevelRange(monsterLevel);
  const { guaranteed, residualChance } = getGuaranteedLevelPromotions(rarityPercent);
  const level = rollRange([minimum, maximum], 1, random);
  const extra = guaranteed + (random() * 100 < residualChance ? 1 : 0);
  return Math.min(maximum, level + extra);
}

// rareShare: quanto do peso do raro vale, de 0 a 1. Segura também a promoção de mágico para raro
export function rollRarity(category, rarityPercent, random, rareShare = 1) {
  const weights = RARITY_WEIGHTS[category];
  const rarity = pickFrom({ ...weights, rare: weights.rare * rareShare }, random);
  const promoted = random() * 100 < getEquipmentRarityUpgradeChance(rarityPercent) * (rarity === 'magic' ? rareShare : 1);
  return promoted ? NEXT_RARITY[rarity] ?? rarity : rarity;
}

function rollImplicit(implicit, random) {
  const { stat, min, max, step = 1, range, pick, from } = implicit;
  if (range) return [{ stat, values: [min, max] }]; // "1 a 2 de dano": é o golpe, não um sorteio.
  const values = [rollRange([min, max], step, random)];
  if (!pick) return [{ stat, values }];
  const options = [...from];
  return Array.from({ length: pick }, () => ({ stat: options.splice(Math.floor(random() * options.length), 1)[0], values }));
}

export function rollAffix(affix, itemLevel, random) {
  const tiers = affix.tiers.filter((tier) => itemLevel >= tier.ilv);
  const tier = pickWeighted(tiers.map((entry) => [entry, entry.weight]), random);
  const ranges = affix.hit ? tier.values : [tier.values];
  return {
    id: affix.id, kind: affix.kind, group: affix.group, stat: affix.stat, tier: tier.tier, ilv: tier.ilv,
    values: ranges.map((range) => rollRange(range, affix.step, random))
  };
}

// Sorteia mais um afixo que caiba no item, ou null se não houver vaga.
export function addAffix(item, base, random, kinds = ['prefix', 'suffix'], beyond = false) { // beyond: o Vírus passa do limite
  const limits = AFFIX_LIMITS[item.rarity];
  const used = new Set(item.affixes.map((affix) => affix.group));
  const open = kinds.filter((kind) => item.affixes.filter((affix) => affix.kind === kind).length < limits[kind] || beyond);
  const pool = getAvailableAffixes(base, item.itemLevel).filter((affix) => open.includes(affix.kind) && !used.has(affix.group));
  const affix = pickWeighted(pool.map((entry) => [entry, entry.weight]), random);
  return affix && rollAffix(affix, item.itemLevel, random);
}

// As vagas são sorteadas antes, para prefixo e sufixo terem a mesma chance.
function rollSlots(rarity, random) {
  const limits = AFFIX_LIMITS[rarity];
  const slots = Object.entries(limits).flatMap(([kind, amount]) => Array(amount).fill(kind));
  const count = Number(pickFrom(AFFIX_COUNT_WEIGHTS[rarity], random));
  return Array.from({ length: count }, () => slots.splice(Math.floor(random() * slots.length), 1)[0]);
}

// Enche um item sem afixos conforme a cor dele.
export function fillAffixes(item, base, random) {
  if (item.rarity === 'normal') return;
  for (const kind of rollSlots(item.rarity, random)) {
    const affix = addAffix(item, base, random, [kind]) ?? addAffix(item, base, random);
    if (affix) item.affixes.push(affix);
  }
}

export function getRequiredLevel(base, affixes) {
  return Math.max(base.level, ...affixes.map((affix) => Math.floor(affix.ilv * AFFIX_LEVEL_FACTOR)));
}

// Tier da base, para o nome no chão e para o filtro: T1 é a melhor, como nos afixos
export const getBaseTier = ({ level }) => BASE_LEVELS.length - BASE_LEVELS.reduce((best, start, i) => (level >= start ? i : best), 0);

export const getItemBase = (item) => ITEM_BASES.find((base) => base.id === item.baseId);

const newId = (random) => `${Date.now().toString(36)}-${Math.floor(random() * 36 ** 8).toString(36)}`;

/**
 * @param {object} options
 * @param {number} options.monsterLevel nível de quem soltou o item (1 a 100)
 * @param {'common'|'magic'|'rare'} [options.monsterCategory]
 * @param {number} [options.rarityPercent] % de raridade de itens do jogador
 * @param {object} [options.force] fixa partes do sorteio: item, family, rarity, itemLevel, baseId
 */
export function generateItem({ monsterLevel, monsterCategory = 'common', rarityPercent = 0, force = {}, random = Math.random }) {
  if (!RARITY_WEIGHTS[monsterCategory]) throw new RangeError('Categoria de monstro inválida.');
  const forcedBase = force.baseId && ITEM_BASES.find((entry) => entry.id === force.baseId);
  const type = forcedBase ?? (force.item ? { item: force.item, family: force.family } : rollType(random));
  const itemLevel = force.itemLevel ?? rollItemLevel(monsterLevel, rarityPercent, random);
  const base = forcedBase ?? pickWeighted(ITEM_BASES
    .filter((entry) => entry.item === type.item && (!type.family || entry.family === type.family))
    .map((entry) => [entry, getBaseWeight(entry, itemLevel)]), random);
  if (!base) throw new RangeError('Nenhuma base disponível para este item.');

  const rarity = force.rarity ?? rollRarity(monsterCategory, rarityPercent, random, getRareShare(monsterLevel));
  const item = {
    id: newId(random), baseId: base.id, itemLevel, rarity,
    identified: rarity === 'normal',
    defences: base.defences && Object.fromEntries(Object.entries(base.defences)
      .map(([stat, range]) => [stat, rollRange(range, 1, random)])),
    implicits: base.implicits.flatMap((implicit) => rollImplicit(implicit, random)),
    affixes: []
  };
  fillAffixes(item, base, random);
  item.requiredLevel = getRequiredLevel(base, item.affixes);
  return item;
}
