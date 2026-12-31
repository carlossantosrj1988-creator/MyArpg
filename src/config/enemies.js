// Vida e dano do comum pelo nível. Valores de teste: 4 → 300 de Vida e 6 → 60 de dano.
export function getMonsterStrength(level) {
  const progress = (Math.min(100, Math.max(1, level)) - 1) / 99;
  return { hp: Math.round(4 * 75 ** progress), damage: Math.round(6 * 10 ** progress) };
}

// Cada tipo define dados; a duração-base da animação determina o APS natural.
export const ENEMY_TYPES = {
  grunt: {
    category: 'common', // define o XP (config/monsterExperience.js)
    radius: 16, speed: 110, color: 0xd9534f,
    meleeStrikeRange: 38,
    baseAttackSpeed: 1.0,
    increasedAttackSpeed: 0,
    moreAttackSpeed: [],
    attackAnimationDurationMs: 1000,
    attackAnimationFrames: 8,
    // Segmento estreito à frente do monstro: não é uma área circular ao redor dele.
    attackHitbox: { activeProgress: [0.5, 0.75], offsetStart: 18, offsetEnd: 38, halfWidth: 8 }
  }
};
// count: quantos ficam vivos ao mesmo tempo (valor de teste)
export const ENEMY_SPAWN = { types: ['grunt'], count: 8, distance: 420, respawnDelay: 2000 };
