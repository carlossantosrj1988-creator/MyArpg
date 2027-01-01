// Regras de Pedras de Fase confirmadas. Fonte: Claude/decisoes/03-modos-fases-e-pedras.md.
export const PHASE_STONES_ENABLED = false;
export const MONSTER_LEVEL_CAP = 101; // só com a T21, que nasce do Vírus

export const PHASE_STONE_MAX_TIER = 20; // a maior que cai ou que sai de combinar
export const STONE_TOP_TIER = 21; // só pelo Vírus

// Peso de cada tipo de pedra e nível do monstro em que começa a cair.
export const STONE_TYPES = Object.freeze([
  Object.freeze({ id: 'phase', name: 'Pedra de Fase', weight: 60, level: 5 }),
  Object.freeze({ id: 'survival', name: 'Pedra de Sobrevivência', weight: 20, level: 5 }),
  Object.freeze({ id: 'infinite', name: 'Pedra do Infinito', weight: 12, level: 20 }),
  Object.freeze({ id: 'boss', name: 'Pedra de Chefe', weight: 8, level: 30 })
]);

// O encaixe de cada modo: só aceita a pedra dele. O formato e o símbolo também são só dele.
export const STONE_SOCKETS = Object.freeze({
  stage: { stone: 'phase', color: '#5dff7a', shape: 'hexagon' },
  survival: { stone: 'survival', color: '#ff5a5a', shape: 'circle' },
  boss: { stone: 'boss', color: '#ffe9c8', shape: 'shield' },
  infinite: { stone: 'infinite', color: '#4fe3ff', shape: 'octagon' }
});

// T1 no nível 5 e um tier novo a cada 4 níveis.
export const getPhaseStoneStartLevel = (tier) => 5 + 4 * (tier - 1);

// Chance (%) de cada tier: 70 do atual e 30 dos três abaixo, do mais fraco ao mais forte.
export function getPhaseStoneTierWeights(monsterLevel) {
  if (!Number.isInteger(monsterLevel) || monsterLevel < 1) throw new RangeError('Nível de referência inválido.');
  const current = Math.min(PHASE_STONE_MAX_TIER, Math.floor((monsterLevel - 5) / 4) + 1);
  if (current < 1) return {};
  if (current === 1) return { 1: 100 };
  const lower = current === 2 ? { 1: 30 } : current === 3 ? { 1: 19, 2: 11 }
    : { [current - 3]: 15, [current - 2]: 9, [current - 1]: 6 };
  return { ...lower, [current]: 70 };
}

export const LOWER_TIER_DROP_BONUSES = Object.freeze({
  1: [],
  2: [1],
  3: [1, 2],
  4: [1, 2, 3],
  5: [2, 3, 4],
  6: [3, 4, 5]
});

export function getLowerTierBonusTargets(usedTier) {
  const tiers = LOWER_TIER_DROP_BONUSES[usedTier];
  if (!tiers) throw new RangeError('Tier de Pedra de Fase ainda não configurado.');
  return [...tiers];
}

export function getPhaseStoneCombinedTier(inputTiers) {
  if (!Array.isArray(inputTiers) || inputTiers.length !== 3 ||
      !inputTiers.every((tier) => Number.isInteger(tier) && tier >= 1) ||
      !inputTiers.every((tier) => tier === inputTiers[0])) {
    throw new RangeError('A combinação exige exatamente três pedras do mesmo tier.');
  }
  return inputTiers[0] + 1;
}

export function getPhaseMonsterLevel(phaseDifficulty, stoneTier = 0) {
  if (!Number.isInteger(phaseDifficulty) || phaseDifficulty < 1 ||
      !Number.isInteger(stoneTier) || stoneTier < 0) {
    throw new RangeError('Dificuldade ou tier inválido.');
  }
  const requestedLevel = phaseDifficulty + stoneTier;
  return {
    requestedLevel,
    cappedLevel: Math.min(requestedLevel, MONSTER_LEVEL_CAP),
    exceedsCap: requestedLevel > MONSTER_LEVEL_CAP,
    overCapPolicyConfirmed: false
  };
}

// Resumo para os demais módulos; lê as regras acima, sem repetir valores.
export const PHASE_STONE_CONFIG = Object.freeze({
  enabled: PHASE_STONES_ENABLED,
  tiers: Object.freeze(Array.from({ length: PHASE_STONE_MAX_TIER }, (_, index) => index + 1))
});
