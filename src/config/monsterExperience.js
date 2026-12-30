// XP dos monstros aprovada. Mods globais de Pedra de Fase não entram neste cálculo.
export const MONSTER_XP_RULES = Object.freeze({
  common: { baseMultiplier: 1, extraMultiplierPerModifier: 0, naturalModifiers: 0 },
  magic: { baseMultiplier: 2, extraMultiplierPerModifier: 1, naturalModifiers: 1 },
  rare: { baseMultiplier: 4, extraMultiplierPerModifier: 2, naturalModifiers: 2 },
  unique: { baseMultiplier: 10, extraMultiplierPerModifier: 1, naturalModifiers: 0 }
});

export function getMonsterExperience({ phaseBaseExperience, category, individualModifiers = 0, specialModifiers = 0 }) {
  if (!Number.isFinite(phaseBaseExperience) || phaseBaseExperience < 0) {
    throw new RangeError('XP-base da fase inválida.');
  }
  if (!Number.isInteger(individualModifiers) || individualModifiers < 0 ||
      !Number.isInteger(specialModifiers) || specialModifiers < 0) {
    throw new RangeError('Quantidade de modificadores inválida.');
  }
  const rule = MONSTER_XP_RULES[category];
  if (!rule) throw new RangeError(`Categoria de monstro desconhecida: ${category}`);

  let multiplier = rule.baseMultiplier;
  if (category === 'magic') {
    if (individualModifiers < rule.naturalModifiers) throw new RangeError('Monstro mágico precisa contar seu modificador natural.');
    multiplier += (individualModifiers - rule.naturalModifiers) * rule.extraMultiplierPerModifier;
  } else if (category === 'rare') {
    if (individualModifiers < rule.naturalModifiers) throw new RangeError('Monstro raro precisa contar seus dois modificadores naturais.');
    multiplier += (individualModifiers - rule.naturalModifiers) * rule.extraMultiplierPerModifier;
  } else if (category === 'unique') {
    multiplier += specialModifiers;
  }
  return phaseBaseExperience * multiplier;
}
