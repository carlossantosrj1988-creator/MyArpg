// Cada tipo de inimigo é só dados. Valores de ataque em milissegundos.
export const ENEMY_TYPES = {
  grunt: {
    radius: 16,
    speed: 110,
    hp: 60,
    damage: 10,
    color: 0xd9534f,
    attackRange: 38,
    windup: 520,
    strikeDuration: 660,
    impactWindow: 360,
    impactWindowEnd: 220,
    recovery: 720
  }
};

export const ENEMY_SPAWN = {
  types: ['grunt'],
  distance: 420,
  respawnDelay: 2000
};
