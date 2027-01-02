// Quantidade de drops por monstro. Fonte: Claude/decisoes/05-drops-itens-e-moedas.md.
export const PHASE_COUNT = 40;

// A mesma faixa em todas as fases.
export const BASE_DROP_RANGE = Object.freeze({ minimum: 0, maximum: 3 });

// Cada modificador do monstro soma 1 no mínimo e 1 no máximo.
export const MONSTER_MODIFIERS = Object.freeze({ common: 0, magic: 1, rare: 2 });

// Chefe: sempre solta, de 1 a 3.
export const BOSS_DROP_RANGE = Object.freeze({ minimum: 1, maximum: 3 });

// Mágico e raro: cada item a mais tem um quarto do peso do anterior. Quase sempre cai o mínimo.
export const STEP_DOWN = 0.25;

// Comum: começo seco, de 1% no nível 1 a 8% no nível 100. Valores de teste.
export const COMMON_DROP = Object.freeze({
  getChance: (level) => 1 + 7 * (level - 1) / 99,
  amounts: Object.freeze({ 1: 90, 2: 8, 3: 2 })
});

// Cada fase vale 2 níveis: Normal e Difícil.
export const getPhaseOfLevel = (level) => Math.min(PHASE_COUNT, Math.max(1, Math.ceil(level / 2)));

// Equipamento raro: peso 0 na fase 1, subindo igual a cada fase até valer inteiro na 30
export const RARE_FULL_PHASE = 30;
export const getRareShare = (level) => Math.min(1, (getPhaseOfLevel(level) - 1) / (RARE_FULL_PHASE - 1));

// Quantidade aumenta os dois limites; raridade, só o mínimo. Fração sempre arredonda para baixo.
export function calculateDropRange({ minimum, maximum, quantityPercent = 0, rarityPercent = 0 }) {
  for (const value of [minimum, maximum, quantityPercent, rarityPercent]) {
    if (!Number.isFinite(value)) throw new RangeError('Faixa ou modificador de drop inválido.');
  }
  if (minimum < 0 || maximum < minimum || quantityPercent < 0 || rarityPercent < 0) {
    throw new RangeError('Faixa ou modificador de drop fora do intervalo permitido.');
  }
  const down = (value) => Math.floor(value + 1e-9); // 1e-9: 6 × 1,1 não pode virar 6,59999
  const top = down(maximum * (1 + quantityPercent / 100));
  return { minimum: Math.min(top, down(minimum * (1 + quantityPercent / 100) * (1 + rarityPercent / 100))), maximum: top };
}

// Promoção de raridade de equipamento: cada 10% concede 0,5 ponto percentual.
// A função calcula a chance de uma única promoção; não encadeia raridades.
export function getEquipmentRarityUpgradeChance(rarityPercent) {
  if (!Number.isFinite(rarityPercent) || rarityPercent < 0) throw new RangeError('Raridade inválida.');
  return rarityPercent * 0.05;
}

// Promoção de ilvl/tier/moeda tem regra parcial. Só calcula a parte confirmada:
// promoções garantidas e chance residual para a próxima promoção.
export function getGuaranteedLevelPromotions(rarityPercent) {
  if (!Number.isFinite(rarityPercent) || rarityPercent < 0) throw new RangeError('Raridade inválida.');
  return {
    guaranteed: Math.floor(rarityPercent / 100),
    residualChance: rarityPercent % 100,
    sequentialPromotionResolved: false
  };
}
