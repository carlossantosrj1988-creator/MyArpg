// As folhas de animação dos monstros: pose por pose, direção por direção, 8 quadros cada, SKIN_LINE por linha. Feitas por tools/monstros/ (ver o LEIA-ME de lá).
// cell: lado do quadro, em pixels do desenho; cada um vira SKIN_SCALE pontos na tela. foot: onde o pé fica, de baixo para cima.
export const SKIN_FRAMES = 8;
export const SKIN_LINE = 16; // a folha não pode passar de 4096 de altura
export const SKIN_SCALE = 2;
const small = (...states) => Object.freeze({ cell: 48, foot: 11, states: Object.freeze(states) });
export const MONSTER_SKINS = Object.freeze({
  'clubber-a': small('walk', 'strike'), 'clubber-b': small('walk', 'strike'), 'clubber-c': small('walk', 'strike'),
  'thrower-a': small('walk', 'strike', 'throw'), 'thrower-b': small('walk', 'strike', 'throw'), 'thrower-c': small('walk', 'strike', 'throw'),
  'undead-a': small('walk', 'strike'),
  bloated: Object.freeze({ cell: 120, foot: 38, states: Object.freeze(['walk', 'slap', 'log', 'wave', 'charge', 'roar']) })
});
export const getSkinFile = (skin) => `public/assets/monsters/beach/${skin}.png`;
// O que fica em pé na praia: quadros de props.png. feet: quanto o pé fica abaixo do meio do quadro, em pixels do desenho
export const BEACH_PROPS = Object.freeze({
  cell: 128,
  names: Object.freeze(['rockA', 'rockB', 'rockC', 'hull', 'mast', 'tent', 'totem', 'pit', 'ruinA', 'ruinB', 'gate', 'door']),
  feet: Object.freeze({ rockA: 12, rockB: 12, rockC: 12, hull: 12, mast: 7, tent: 14, totem: 14, pit: 5, ruinA: 13, ruinB: 13, gate: 26, door: 26 })
});
