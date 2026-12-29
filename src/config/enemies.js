// Cada tipo define dados; a duração-base da animação determina o APS natural.
export const ENEMY_TYPES = {
  grunt: {
    radius: 16, speed: 110, hp: 60, damage: 10, color: 0xd9534f,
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
export const ENEMY_SPAWN = { types: ['grunt'], distance: 420, respawnDelay: 2000 };
