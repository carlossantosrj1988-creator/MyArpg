// Ataque básico da arena, enquanto as 5 habilidades de cada personagem não existem.
// A arma decide o jeito de bater. Valores de teste.
export const WEAPON_DELIVERY = Object.freeze({
  sword: 'melee', knife: 'melee', pistol: 'projectile', rifle: 'projectile', wand: 'spell', staff: 'spell'
});

// Ataque básico: sem Mana, ou com arma que não serve na habilidade. Corpo a corpo com qualquer arma, fraco, sem suportes
export const BASIC_SHARE = 0.5; // parte do dano da arma
export const UNARMED = Object.freeze({ damage: [1, 2], criticalChance: 1, attacksPerSecond: 1.2 });

// Todo projétil do jogo, nosso ou de monstro, parte desta velocidade. Quem muda isso diz na descrição
export const PROJECTILE_SPEED = 620;

export const DELIVERY = Object.freeze({
  melee: Object.freeze({ range: 62, arc: Math.PI * 0.7, color: 0xfff2c4 }),
  projectile: Object.freeze({ range: 340, speed: PROJECTILE_SPEED, radius: 5, color: 0xffd98a, spread: 0.16 }),
  wand: Object.freeze({ range: 340, color: 0xff8a3c }), // ataque de varinha: aparece no alvo, não voa
  spell: Object.freeze({ range: 340, speed: PROJECTILE_SPEED, radius: 8, color: 0xb98cff, spread: 0.16 })
});

// Magia usa o próprio dano, e não o da arma. Cresce com o nível do personagem
// só até existirem os níveis de habilidade comprados com ponto.
export const TEST_SPELL = Object.freeze({ criticalChance: 5, castsPerSecond: 1 });
export const getSpellDamage = (level) => [2 + level * 0.28, 4 + level * 0.52].map(Math.round);

// Cada nível de habilidade dado por item: 10% a mais, multiplicando.
export const MORE_PER_SKILL_LEVEL = 10;

export const BASE_CRITICAL_MULTIPLIER = 2;
export const LOW_LIFE = 0.5; // "pouca Vida", do personagem e dos monstros
export const BLOCK_CAP = 50; // %

// Cores do golpe e do tiro conforme o elemento
export const ELEMENT_COLORS = Object.freeze({ fire: 0xff8a3c, cold: 0x6fd8e8, lightning: 0xfff0b0 });

// Arma com que todo personagem começa.
export const STARTER_WEAPON = 'pistol-garrucha';
