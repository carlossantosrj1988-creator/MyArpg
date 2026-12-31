// TITÃ: a ramificação grande que o Carlos criou em cima da ponta do INT, para os danos elementais.
// Esquerda fogo, cima gelo, direita raio e centro elemental. O tronco sobe da ponta (c0-9) até o peito.
// Tudo medido a partir do peito: x para a direita, y para baixo.
const CHEST = [1615, -49];
export const ELEMENTS = {
  fogo: { name: 'FOGO', color: '#ff7a2c' },
  gelo: { name: 'GELO', color: '#6fd8ff' },
  raio: { name: 'RAIO', color: '#ffe95a' },
  elemental: { name: 'ELEMENTAL', color: '#d0a0ff' } // aceso, passa pelas três cores
};

// Braço direito: ombro, mão de cima e mão de baixo. O esquerdo é o espelho
const ARM = [[70, 0], [140, 0], [210, 0], [250, -53], [289, -105], [329, -158], [206, 62], [196, 124], [186, 186]];
const HEAD = [[0, -70], [0, -140], [0, -210], [-66, -214], [-128, -232], [-180, -274], [66, -214], [128, -232], [180, -274]];
const TRUNK = [[0, 225], [0, 150], [0, 75], [0, 0]];

const nodes = [];
const links = [];
function branch(element, spots, from) { // from: de onde sai cada trio (duas pequenas e uma média)
  spots.forEach(([x, y], index) => {
    const id = `tita-${element}-${index + 1}`;
    nodes.push({ id, tipo: index % 3 === 2 ? 'maior' : 'pequena', elemento: element, x: CHEST[0] + x, y: CHEST[1] + y });
    links.push([index % 3 ? `tita-${element}-${index}` : from[index / 3], id]);
  });
}
TRUNK.forEach(([x, y], index) => {
  const id = `tita-elemental-${index + 1}`;
  nodes.push({ id, tipo: index === 3 ? 'maior' : 'pequena', elemento: 'elemental', x: CHEST[0] + x, y: CHEST[1] + y });
  links.push([index ? `tita-elemental-${index}` : 'c0-9', id]);
});
const heart = 'tita-elemental-4';
branch('fogo', ARM.map(([x, y]) => [-x, y]), [heart, 'tita-fogo-3', 'tita-fogo-3']);
branch('gelo', HEAD, [heart, 'tita-gelo-3', 'tita-gelo-3']);
branch('raio', ARM, [heart, 'tita-raio-3', 'tita-raio-3']);

// '*' = forma cheia
const LIMB = [
  '*52,-58 150,-64 214,-52 244,-22 238,20 206,44 150,46 96,66 52,60', // peito e ombro
  '*190,-34 222,-62 268,-140 306,-122 318,-104 272,-34 240,10', // braço de cima
  '*300,-150 312,-186 336,-196 362,-182 366,-154 350,-128 318,-124', // punho
  '312,-186 322,-160;336,-196 338,-166;362,-182 352,-162',
  '*180,40 232,30 232,96 212,158 168,158 166,96', // braço de baixo
  '*162,160 212,160 220,186 206,214 176,216 156,192',
  '176,216 182,192;206,214 198,190'
];
const FIGURE = {
  elemental: [
    '*-52,-58 52,-58 52,60 84,120 62,176 36,226 12,268 0,296 -12,268 -36,226 -62,176 -84,120 -52,60',
    '0,-36 28,0 0,36 -28,0 0,-36', '-60,92 0,112 60,92;-62,136 0,156 62,136;-44,184 0,202 44,184;-24,232 0,246 24,232'
  ],
  gelo: [
    '*-24,-60 -30,-138 30,-138 24,-60', // pescoço
    '*-46,-240 -30,-268 30,-268 46,-240 44,-186 24,-148 0,-134 -24,-148 -44,-186', // cabeça
    '-34,-196 -12,-184;34,-196 12,-184;-18,-160 0,-166 18,-160',
    '*-28,-268 -20,-312 -8,-282 0,-336 8,-282 20,-312 28,-268', // coroa de gelo
    ...[-1, 1].map((side) => '*' + [[44, -240], [100, -256], [146, -286], [168, -344], [204, -290], [184, -248], [130, -208], [46, -190]].map(([x, y]) => `${x * side},${y}`).join(' '))
  ],
  raio: [...LIMB, '340,-200 356,-232 340,-238 362,-274;372,-170 398,-186 394,-170 424,-190;222,196 246,206 240,216 262,232'],
  fogo: [
    ...LIMB.map((part) => part.replace(/(^|[ ;*])(-?\d+),/g, (_, before, x) => `${before}${-x},`)),
    '*-310,-190 -306,-226 -322,-214 -328,-268 -346,-228 -358,-244 -364,-190', '-216,190 -238,196 -232,208 -252,226 -224,222 -210,240 -204,216'
  ]
};

export const TITAN = {
  name: 'TITÃ', nodes, links,
  parts: Object.entries(FIGURE).flatMap(([element, list]) => list.flatMap((text) => text.split(';')).map((part) => ({
    element, filled: part[0] === '*',
    points: part.replace('*', '').split(' ').map((pair) => pair.split(',').map(Number)).map(([x, y]) => [CHEST[0] + x, CHEST[1] + y])
  }))),
  x: CHEST[0], y: CHEST[1] - 24, size: 860,
  title: [CHEST[0], CHEST[1] - 372] // o nome vai em cima da coroa
};
