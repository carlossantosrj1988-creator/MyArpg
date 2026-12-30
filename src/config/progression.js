// Regras de progressão aprovadas. Este módulo é puro e não altera o gameplay.
export const CHARACTER_LEVEL_CAP = 100;
export const XP_BASE_INCREMENT = 100;

export function getExperienceIncreasedForAdvance(fromLevel) {
  if (!Number.isInteger(fromLevel) || fromLevel < 1 || fromLevel >= CHARACTER_LEVEL_CAP) {
    throw new RangeError('O nível de origem deve ser um inteiro entre 1 e 99.');
  }
  if (fromLevel <= 9) return 0;
  if (fromLevel <= 19) return 100;
  if (fromLevel <= 29) return 200;
  if (fromLevel <= 39) return 300;
  if (fromLevel <= 49) return 400;
  if (fromLevel <= 59) return 500;
  if (fromLevel <= 69) return 600;
  if (fromLevel <= 79) return 700;
  if (fromLevel <= 89) return 800;
  if (fromLevel === 90) return 1000;
  if (fromLevel <= 98) return 1000 + (fromLevel - 90) * 100;
  return 2000; // Regra especial confirmada para 99 -> 100.
}

export function buildExperienceCurve() {
  const advances = [];
  let previousAdvanceXp = 0;
  for (let fromLevel = 1; fromLevel < CHARACTER_LEVEL_CAP; fromLevel += 1) {
    const increased = getExperienceIncreasedForAdvance(fromLevel);
    const increment = fromLevel === 1
      ? XP_BASE_INCREMENT
      : XP_BASE_INCREMENT * (fromLevel - 1) * (1 + increased / 100);
    const requiredXp = fromLevel === 1 ? increment : previousAdvanceXp + increment;
    advances.push({ fromLevel, toLevel: fromLevel + 1, increased, requiredXp });
    previousAdvanceXp = requiredXp;
  }
  return advances;
}

const EXPERIENCE_CURVE = buildExperienceCurve();

export function getExperienceRequired(fromLevel) {
  const advance = EXPERIENCE_CURVE[fromLevel - 1];
  if (!advance) throw new RangeError('Não existe avanço a partir desse nível.');
  return advance.requiredXp;
}

export function getTotalExperienceToLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > CHARACTER_LEVEL_CAP) {
    throw new RangeError('O nível deve ser um inteiro entre 1 e 100.');
  }
  return EXPERIENCE_CURVE
    .filter((advance) => advance.toLevel <= level)
    .reduce((total, advance) => total + advance.requiredXp, 0);
}

export function getExperienceCurve() {
  return EXPERIENCE_CURVE.map((advance) => ({ ...advance }));
}
