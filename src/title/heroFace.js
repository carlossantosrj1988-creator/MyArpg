// O rosto do Combatente, como na arte da ascendência: no fundo do capuz, olhar apertado, barba fechada e a cicatriz cortando o olho.
// Cada letra é um cubinho. Outro personagem: outro desenho.
const COMBAT_COLORS = { H: 0x24140e, h: 0x46291a, K: 0x1a0c12, D: 0x7a482e, S: 0xb07448, L: 0xe0a46c, W: 0xb8a590, E: 0x0c080c, B: 0x2c1a12, b: 0x4e3020, M: 0x6e3430, X: 0xb45a46 };
const COMBAT_FACE = [
  'KKKHHHHHKKK',
  'KKHHHHHHHKK',
  'KKHHHHHHHKK',
  'KHHHHDHHXHK',
  'KHHHHDHHXHK',
  'KKKWKDKKWKK',
  'KDKKDLDKXDK',
  'KDSSDLDSXDK',
  'KbDSLLLSSXK',
  'KbbBBBBBbbK',
  '.bBBMMMBBb.',
  '.BbbbBbbbB.',
  '..BBbbbBB..'
];
export const FACE_COLORS = [0x0c060a, 0x1e110c, 0x321c14, 0x4a2c1e, 0x66402a, 0x8a5636, 0xb07a50, 0xb45a46, 0xb8a590]; // já na sombra
const CELL = 0.034;
const COMBAT_NOSE = { 5: { 6: 0.02, 7: 0.035, 8: 0.045 } }; // coluna e linha: quanto sai para a frente

// A sombra do capuz: escuro em cima e dos lados; só o meio e o queixo pegam luz
const getHoodShade = (side, row) => Math.max(0.12, Math.min(0.8, 0.12 + row * 0.08) - Math.abs(side) ** 2 * 0.02);

// A Piromante: cabelo preto caindo na testa, olho de brasa e fuligem na bochecha. Sem capuz, o rosto pega luz
export const PYRO_FACE = {
  colors: { H: 0x17121c, h: 0x5a4474, S: 0xd08a60, L: 0xf0b488, K: 0x1c1014, E: 0xffb040, F: 0xfff4c0, D: 0x9a5a40, M: 0xb8404a },
  rows: ['..HHHHHHH..', '.HHhHHHHHH.', 'HHhHHLHHHHH', 'HHLLHLLHLHH', 'HLLLLLLLLSH', 'HKKKLLLKKKH', 'HEEKLLLEEKH', 'HLLLLLLLDDH', '.LLLLSLDDS.', '.SLLMMMLLS.', '..SLLLLLS..', '...SSSSS...'],
  shade: () => 1, nose: { 5: { 7: 0.02, 8: 0.03 } }
};

export function buildFace(three, { rows: FACE = COMBAT_FACE, colors: COLORS = COMBAT_COLORS, shade: getShade = getHoodShade, nose: NOSE = COMBAT_NOSE } = {}) {
  const middle = (FACE[0].length - 1) / 2;
  const positions = [];
  const colors = [];
  const quad = (points, tone) => { for (const i of [0, 1, 2, 0, 2, 3]) { positions.push(...points[i]); colors.push(...tone); } };
  FACE.forEach((line, row) => [...line].forEach((letter, column) => {
    if (letter === '.') return;
    const shade = getShade(column - middle, row);
    const { r, g, b } = new three.Color(COLORS[{ X: 'S', W: 'K' }[letter] ?? letter]).multiplyScalar(shade);
    const [x, y] = [(middle - column) * CELL, -row * CELL]; // o rosto olha para -z: a esquerda de quem vê é +x
    const front = Math.abs(column - middle) ** 2 * 0.0026 - (NOSE[column]?.[row] ?? 0);
    const [l, t, back] = [x + CELL / 2, y, front + 0.12];
    const [right, low] = [l - CELL, t - CELL];
    quad([[l, t, front], [right, t, front], [right, low, front], [l, low, front]], [r, g, b]);
    // Por cima da pele, sem a sombra: a cicatriz é um risco; o olho, uma fresta
    const over = { X: [0.015, 0, CELL], W: [CELL / 2, 0.006, 0.03] }[letter];
    if (over) {
      const [half, top, bottom] = over;
      const mark = new three.Color(COLORS[letter]);
      quad([[x + half, t - top, front - 0.004], [x - half, t - top, front - 0.004], [x - half, t - bottom, front - 0.004], [x + half, t - bottom, front - 0.004]], [mark.r, mark.g, mark.b]);
    }
    const dark = [r * 0.6, g * 0.6, b * 0.6];
    quad([[l, t, front], [l, t, back], [l, low, back], [l, low, front]], dark);
    quad([[right, t, front], [right, t, back], [right, low, back], [right, low, front]], dark);
    quad([[l, low, front], [right, low, front], [right, low, back], [l, low, back]], dark);
  }));
  const geometry = new three.BufferGeometry();
  geometry.setAttribute('position', new three.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new three.Float32BufferAttribute(colors, 3));
  return new three.Mesh(geometry, new three.MeshBasicMaterial({ vertexColors: true, side: three.DoubleSide, fog: false }));
}

// O capuz em arco pontudo, com a boca à frente do rosto. Devolve [pano, forro escuro, beirada]
const ARCH = [[-0.31, -0.25, -0.2], [-0.3, -0.02, -0.27], [-0.27, 0.18, -0.33], [-0.16, 0.35, -0.37], [0, 0.46, -0.39]];
export function buildHood(three) {
  const arch = [...ARCH, ...ARCH.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])];
  const ring = (wide, high, z = null) => arch.map(([x, y, front]) => [x * wide, (y + 0.1) * high - 0.1, z ?? front]);
  const skin = (rings, color, light) => {
    const positions = [];
    for (let i = 1; i < rings.length; i++) for (let n = 1; n < arch.length; n++) {
      const [a, b, c, d] = [rings[i - 1][n - 1], rings[i - 1][n], rings[i][n], rings[i][n - 1]];
      for (const point of [a, b, c, a, c, d]) positions.push(...point);
    }
    const geometry = new three.BufferGeometry();
    geometry.setAttribute('position', new three.Float32BufferAttribute(positions, 3));
    const Material = light ? three.MeshLambertMaterial : three.MeshBasicMaterial;
    return new three.Mesh(geometry, new Material({ color, side: three.DoubleSide, ...(light ? { flatShading: true } : { fog: false }) }));
  };
  const inner = ring(0.84, 0.88).map(([x, y, z]) => [x, y, z + 0.02]);
  return [
    skin([ring(1, 1), ring(1.06, 1.02, -0.08), ring(1, 0.98, 0.12), ring(0.66, 0.74, 0.3), ring(0, 0.3, 0.36)], 0xb01830, true),
    skin([inner, ring(0.84, 0.88, 0.05), ring(0, 0.3, 0.06)], 0x1a0c12, false),
    skin([ring(1, 1), inner], 0xd42a40, true)
  ];
}
