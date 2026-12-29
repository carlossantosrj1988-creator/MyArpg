export const DEFENSE_LOSS_PER_LEVEL = 1; // pontos percentuais por nível acima do 1

// Valores-base do jogador. Flats de itens e passivas entram depois como modificadores.
export const BASE_STATS = {
  strength: 0,
  dexterity: 0,
  intelligence: 0,
  life: 50,
  mana: 20,
  energyShield: 0,
  aura: 0,
  defense: 0, // armadura, em %
  evasion: 0,
  maxDefense: 20, // limite da Defesa efetiva, em %
  maxEvasionBonus: 0
};

// A cada "every" pontos completos do atributo, soma "value" em "flat" ou "increased" (%)
export const CONVERSIONS = [
  { from: 'strength', every: 5, stat: 'life', kind: 'flat', value: 1 },
  { from: 'strength', every: 10, stat: 'defense', kind: 'flat', value: 0.2 },
  { from: 'strength', every: 100, stat: 'maxDefense', kind: 'flat', value: 1 },
  { from: 'dexterity', every: 10, stat: 'evasion', kind: 'increased', value: 0.1 },
  { from: 'dexterity', every: 100, stat: 'maxEvasionBonus', kind: 'flat', value: 1 },
  { from: 'intelligence', every: 5, stat: 'mana', kind: 'flat', value: 1 },
  { from: 'intelligence', every: 10, stat: 'energyShield', kind: 'increased', value: 1 },
  { from: 'intelligence', every: 100, stat: 'aura', kind: 'increased', value: 1 }
];
