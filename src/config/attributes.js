// Defesa e Evasão são números que geram a %: o mesmo valor protege menos a cada nível.
export const getRatingPercent = (value, level) => value > 0 ? 100 * value / (value + 10 * level + 30) : 0;

export const EVASION_ABSOLUTE_CAP = 50; // nenhum modificador passa disso

export const EVASION_CATEGORIES = ['Melee', 'Projectile', 'Area'];
export const CATEGORY_ABSOLUTE_CAP = 100; // limite absoluto da categoria e do total

export const RESISTANCE_TYPES = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
export const RESISTANCE_ABSOLUTE_CAP = 90;

// Valores-base do jogador. Flats de itens e passivas entram depois como modificadores.
export const BASE_STATS = {
  strength: 0,
  dexterity: 0,
  intelligence: 0,
  life: 50,
  mana: 20,
  energyShield: 0,
  aura: 0, // Aura máxima: capacidade de reserva; escalada por aumentos de Aura
  defense: 0, // valor numérico; a % sai de getRatingPercent
  evasion: 0, // valor numérico, igual à Defesa
  maxDefense: 20, // limite da Defesa efetiva, em %
  maxEvasion: 20, // limite da Evasão efetiva, em %
  // Categorias específicas, em %: valor próprio e limite
  evasionMelee: 0,
  evasionProjectile: 0,
  evasionArea: 0,
  maxEvasionMelee: 60,
  maxEvasionProjectile: 60,
  maxEvasionArea: 60,
  // Teto do total (geral + categoria); só efeitos especiais sobem até 100
  maxTotalEvasionMelee: 80,
  maxTotalEvasionProjectile: 80,
  maxTotalEvasionArea: 80,
  // Resistências, em %: valor (pode ser negativo) e limite
  resistPhysical: 0,
  resistFire: 0,
  resistCold: 0,
  resistLightning: 0,
  resistChaos: 0,
  maxResistPhysical: 60,
  maxResistFire: 60,
  maxResistCold: 60,
  maxResistLightning: 60,
  maxResistChaos: 60
};

// Ganho por nível acima do 1; entra na base e é escalado pelos aumentos em %
export const STATS_PER_LEVEL = { life: 1, mana: 0.5 };

// A cada "every" pontos completos do atributo, soma "value" em "flat" ou "increased" (%)
export const CONVERSIONS = [
  { from: 'strength', every: 5, stat: 'life', kind: 'flat', value: 1 },
  { from: 'strength', every: 10, stat: 'defense', kind: 'flat', value: 1 },
  { from: 'strength', every: 100, stat: 'maxDefense', kind: 'flat', value: 1 },
  { from: 'dexterity', every: 10, stat: 'evasion', kind: 'flat', value: 1 },
  { from: 'dexterity', every: 100, stat: 'maxEvasion', kind: 'flat', value: 1 },
  { from: 'intelligence', every: 5, stat: 'mana', kind: 'flat', value: 1 },
  { from: 'intelligence', every: 10, stat: 'energyShield', kind: 'increased', value: 1 },
  { from: 'intelligence', every: 100, stat: 'aura', kind: 'increased', value: 1 }
];
