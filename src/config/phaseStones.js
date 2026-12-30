// Regras de Pedras de Fase confirmadas. Nenhuma tabela probabilística foi inventada.
export const PHASE_STONES_ENABLED = false;
export const MONSTER_LEVEL_CAP = 100;

export const PHASE_STONE_DROP_START_LEVEL = Object.freeze({
  1: 5, 2: 7, 3: 9, 4: 11, 5: 13, 6: 15
});

// Retiradas explicitamente confirmadas; níveis posteriores aguardam validação da tabela.
export const PHASE_STONE_REMOVALS = Object.freeze({
  13: [1],
  15: [2]
});

export const LOWER_TIER_DROP_BONUSES = Object.freeze({
  1: [],
  2: [1],
  3: [1, 2],
  4: [1, 2, 3],
  5: [2, 3, 4],
  6: [3, 4, 5]
});

export function getPhaseStoneTierAvailability(dropLevel) {
  if (!Number.isInteger(dropLevel) || dropLevel < 1) throw new RangeError('Nível de referência inválido.');
  const availableTiers = Object.entries(PHASE_STONE_DROP_START_LEVEL)
    .filter(([, start]) => dropLevel >= start)
    .map(([tier]) => Number(tier));
  const removedTiers = Object.entries(PHASE_STONE_REMOVALS)
    .filter(([level]) => dropLevel >= Number(level))
    .flatMap(([, tiers]) => tiers);
  return {
    availableTiers: availableTiers.filter((tier) => !removedTiers.includes(tier)),
    removedTiers,
    sourceLevelSemanticsConfirmed: false
  };
}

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
  tiers: Object.freeze(Object.keys(PHASE_STONE_DROP_START_LEVEL).map(Number))
});
