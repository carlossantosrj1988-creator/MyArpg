// Vida e dano do comum pelo nível. Valores de teste: 4 → 300 de Vida e 6 → 60 de dano.
export function getMonsterStrength(level) {
  const progress = (Math.min(101, Math.max(1, level)) - 1) / 99;
  return { hp: Math.round(4 * 75 ** progress), damage: Math.round(6 * 10 ** progress) };
}

// Crítico base por raridade, do Carlos. O tipo do monstro aumenta essa base em %, e os modificadores vêm depois. Começa em x2
export const MONSTER_CRITICAL = { chance: { common: 0.5, magic: 1, rare: 2, unique: 3 }, multiplier: 2 };
// Defesa e Evasão de todo monstro, em valor, como as nossas: dá uns 5% em qualquer nível. Teste, até a base de cada um
export const getMonsterRating = (level) => Math.round((10 * level + 30) / 19 * 10) / 10;

// Vezes a vida e o dano do comum, por raridade. modifiers: quantos modificadores já conta para o XP.
export const MONSTER_RANKS = {
  common: { hp: 1, damage: 1, modifiers: 0, scale: 1 },
  magic: { hp: 2.5, damage: 1.2, modifiers: 1, scale: 1.12, tint: 0x9ac0ff },
  rare: { hp: 6, damage: 1.5, modifiers: 2, scale: 1.3, tint: 0xffe08a },
  unique: { hp: 15, damage: 2, modifiers: 0, scale: 1.5 }
};
export const RANK_ORDER = ['common', 'magic', 'rare', 'unique'];

// Cada tipo define dados; a duração-base da animação determina o APS natural.
export const ENEMY_TYPES = {
  grunt: {
    name: 'BRUTO CINZENTO',
    category: 'common', // define o XP (config/monsterExperience.js)
    attack: 'melee', // define o raio de visão (config/vision.js)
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
// callDistance: os chamados pelo botão de teste nascem perto, já na visão deles
// count: quantos ficam vivos ao mesmo tempo (valor de teste)
export const ENEMY_SPAWN = { types: ['grunt'], count: 8, distance: 420, callDistance: 280, respawnDelay: 2000 };
