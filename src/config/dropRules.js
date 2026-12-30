// Dados e regras confirmadas para drops. Probabilidades não definidas ficam deliberadamente ausentes.
export const DROP_SYSTEM_ENABLED = false;

export const PHASE_DROP_QUANTITY = Object.freeze([
  { phase: 1, minimum: 0, maximum: 5 },
  { phase: 10, minimum: 0, maximum: 6 },
  { phase: 20, minimum: 0, maximum: 7 },
  { phase: 30, minimum: 0, maximum: 8 },
  { phase: 40, minimum: 1, maximum: 9 },
  { phase: 50, minimum: 1, maximum: 10 }
]);

export const DROP_GENERATION_STAGES = Object.freeze([
  'quantity',
  'generalCategory',
  'equipmentType',
  'itemLevel',
  'itemLevelAvailability',
  'specificBase',
  'initialRarity',
  'identificationAndProperties'
]);

export const ITEM_RARITIES = Object.freeze(['normal', 'magic', 'rare', 'unique']);

export function getPhaseBaseDropRange(phase) {
  if (!Number.isInteger(phase) || phase < 1 || phase > 50) {
    throw new RangeError('Fase deve ser um inteiro entre 1 e 50.');
  }
  const entry = [...PHASE_DROP_QUANTITY].reverse().find((row) => phase >= row.phase);
  return { minimum: entry.minimum, maximum: entry.maximum };
}

// Quantidade aumenta os dois limites. Raridade altera somente o mínimo.
// A distribuição final e o arredondamento ainda não foram definidos.
export function calculateDropRange({ minimum, maximum, quantityPercent = 0, rarityPercent = 0 }) {
  for (const value of [minimum, maximum, quantityPercent, rarityPercent]) {
    if (!Number.isFinite(value)) throw new RangeError('Faixa ou modificador de drop inválido.');
  }
  if (minimum < 0 || maximum < minimum || quantityPercent < 0 || rarityPercent < 0) {
    throw new RangeError('Faixa ou modificador de drop fora do intervalo permitido.');
  }
  const quantityMultiplier = 1 + quantityPercent / 100;
  return {
    minimum: minimum * quantityMultiplier * (1 + rarityPercent / 100),
    maximum: maximum * quantityMultiplier,
    distributionDefined: false,
    roundingDefined: false
  };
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
