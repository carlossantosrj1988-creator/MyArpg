// Cada tipo de inimigo é só dados. Para criar outro, adicione uma entrada aqui.
export const ENEMY_TYPES = {
  grunt: { radius: 16, speed: 110, hp: 60, damage: 10, color: 0xd9534f }
};

export const ENEMY_SPAWN = {
  types: ['grunt'],   // um inimigo para cada item da lista
  distance: 420,      // distância do jogador ao nascer
  respawnDelay: 2000  // ms
};
