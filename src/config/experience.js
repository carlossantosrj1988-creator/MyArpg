import { CHARACTER_LEVEL_CAP } from './progression.js';
import { SYSTEM_FEATURES } from './features.js';

// A curva aprovada está em progression.js; não duplicar a tabela aqui.
export const EXPERIENCE_CONFIG = Object.freeze({
  enabled: SYSTEM_FEATURES.ExperienceSystem,
  maxLevel: CHARACTER_LEVEL_CAP,
  // Provisório: enquanto não há escolha de fase, tudo é fase 1 Normal (nível 1)
  stageLevel: 1
});

// Pontos da árvore: 1 por nível ganho, contados a partir do nível 1
export const getPassivePoints = (level) => Math.max(0, level - 1);
