import { DROP_CATEGORY_WEIGHTS } from '../config/items/dropWeights.js';
import { CURRENCY_TYPES } from '../config/currency.js';
import { STONE_TYPES, getPhaseStoneTierWeights } from '../config/phaseStones.js';
import { getPhaseBaseDropRange, getPhaseOfLevel, COMMON_DROP, BOSS_DROP_RANGE, MONSTER_MODIFIERS, STEP_DOWN, calculateDropRange, getGuaranteedLevelPromotions } from '../config/dropRules.js';
import { SUPPORT_GEMS, SUPPORT_FIRST_PHASE } from '../config/supports.js';
import { hasStoneMods, rollStone } from '../items/stoneMods.js';
import { generateItem, pickWeighted, rollRarity } from '../items/generateItem.js';

const byWeight = (list) => list.map((entry) => [entry, entry.weight]);

// Decide o que um monstro solta: quantos → categoria → o quê.
export class DropGenerator {
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
  }

  // chanceMultiplier: só para teste na arena; multiplica a chance de o comum soltar algo.
  generate({ level, category = 'common', modifiers = MONSTER_MODIFIERS[category], rarityPercent = 0, quantityPercent = 0, chanceMultiplier = 1, random = Math.random }) {
    const amount = this.rollAmount({ level, category, modifiers, rarityPercent, quantityPercent, chanceMultiplier, random });
    return Array.from({ length: amount }, () => this.rollDrop({ level, category, rarityPercent, random }));
  }

  // O comum quase nunca solta; mágico e raro soltam sempre, puxando para o mínimo da faixa.
  rollAmount({ level, category, modifiers, rarityPercent, quantityPercent, chanceMultiplier, random }) {
    const base = getPhaseBaseDropRange(getPhaseOfLevel(level));
    if (category === 'common') {
      const chance = Math.min(100, COMMON_DROP.getChance(level) * chanceMultiplier);
      if (random() * 100 >= chance) return 0;
      return Math.min(Number(pickWeighted(Object.entries(COMMON_DROP.amounts), random)), base.maximum);
    }
    const limits = category === 'unique' ? BOSS_DROP_RANGE : { minimum: base.minimum + modifiers, maximum: base.maximum + modifiers };
    const range = calculateDropRange({ ...limits, quantityPercent, rarityPercent });
    const amounts = [];
    for (let value = range.minimum, weight = 1; value <= range.maximum; value++, weight *= STEP_DOWN) amounts.push([value, weight]);
    return pickWeighted(amounts, random) ?? range.minimum;
  }

  rollDrop({ level, category, rarityPercent, random }) {
    // Categoria sem nada para esse nível passa a vez às outras.
    const currencies = CURRENCY_TYPES.filter((entry) => level >= entry.level);
    const stones = STONE_TYPES.filter((entry) => level >= entry.level);
    const kind = pickWeighted([
      ['equipment', DROP_CATEGORY_WEIGHTS.equipment],
      ['currency', currencies.length && DROP_CATEGORY_WEIGHTS.currency],
      ['support', getPhaseOfLevel(level) >= SUPPORT_FIRST_PHASE && DROP_CATEGORY_WEIGHTS.support],
      ['stone', stones.length && DROP_CATEGORY_WEIGHTS.stone]
    ], random);
    if (kind === 'equipment') return { kind, item: generateItem({ monsterLevel: level, monsterCategory: category, rarityPercent, random }) };
    if (kind === 'currency') return { kind, id: pickWeighted(byWeight(currencies), random).id };
    if (kind === 'support') return { kind, id: pickWeighted(byWeight(SUPPORT_GEMS), random).id };
    const stone = pickWeighted(byWeight(stones), random);
    const made = { kind, id: stone.id, tier: this.rollStoneTier(level, rarityPercent, random), rarity: 'normal', affixes: [] };
    return hasStoneMods(made) ? rollStone(made, rollRarity(category, rarityPercent, random), random) : made;
  }

  // A raridade empurra o tier para cima, sem passar do tier mais alto daquele nível.
  rollStoneTier(level, rarityPercent, random) {
    const weights = getPhaseStoneTierWeights(level);
    const highest = Math.max(...Object.keys(weights).map(Number));
    const { guaranteed, residualChance } = getGuaranteedLevelPromotions(rarityPercent);
    const tier = Number(pickWeighted(Object.entries(weights), random));
    return Math.min(highest, tier + guaranteed + (random() * 100 < residualChance ? 1 : 0));
  }
}
