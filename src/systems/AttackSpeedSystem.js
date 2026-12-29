// Fórmula compartilhada de APS para jogadores, monstros e habilidades.
export class AttackSpeedSystem {
  static calculate(baseAPS = 1, increasedPercent = 0, moreMultipliers = []) {
    const increased = 1 + increasedPercent / 100;
    const more = moreMultipliers.reduce((value, modifier) => value * (1 + modifier / 100), 1);
    return Math.max(0.05, baseAPS * increased * more);
  }

  static durationMs(baseDurationMs, aps) {
    return baseDurationMs / Math.max(0.05, aps);
  }
}
