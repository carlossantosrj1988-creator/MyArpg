import { CHARACTER_LEVEL_CAP, getExperienceRequired } from '../config/progression.js';

// Guarda nível e XP do personagem. Quem usa (GameScene) repassa o nível ao PlayerStats.
export class ExperienceSystem {
  constructor({ level = 1, experience = 0 } = {}) {
    this.level = level;
    this.experience = experience;
    this.enabled = false;
    this.validateState();
  }

  validateState() {
    if (!Number.isInteger(this.level) || this.level < 1 || this.level > CHARACTER_LEVEL_CAP) {
      throw new RangeError('Nível de personagem inválido.');
    }
    if (!Number.isFinite(this.experience) || this.experience < 0) {
      throw new RangeError('Experiência deve ser um número finito não negativo.');
    }
  }

  get experienceToNextLevel() {
    return this.level >= CHARACTER_LEVEL_CAP
      ? 0
      : getExperienceRequired(this.level) - this.experience;
  }

  addExperience(amount) {
    if (!this.enabled) return { gained: 0, levelsGained: 0, level: this.level, experience: this.experience, disabled: true };
    if (!Number.isFinite(amount) || amount < 0) throw new RangeError('Quantidade de XP inválida.');

    this.experience += amount;
    let levelsGained = 0;
    while (this.level < CHARACTER_LEVEL_CAP) {
      const required = getExperienceRequired(this.level);
      if (this.experience < required) break;
      this.experience -= required;
      this.level += 1;
      levelsGained += 1;
    }
    if (this.level === CHARACTER_LEVEL_CAP) this.experience = 0;
    return { gained: amount, levelsGained, level: this.level, experience: this.experience, disabled: false };
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  snapshot() {
    return {
      enabled: this.enabled,
      level: this.level,
      experience: this.experience,
      experienceToNextLevel: this.experienceToNextLevel
    };
  }
}
