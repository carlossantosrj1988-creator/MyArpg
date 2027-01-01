// O rosto do Combatente, como na arte da ascendência: pele queimada de sol, cabelo escuro caindo na testa e barba curta.
// Cada letra é um cubinho. Outro personagem: outro desenho.
const COLORS = { H: 0x2a1810, h: 0x50301e, K: 0x3a1c1c, D: 0x8a5638, S: 0xc08458, L: 0xe4ac78, W: 0xf4e6d4, E: 0x1a1014, B: 0x3c2418, b: 0x5c3a28, M: 0x8a4c3e };
const FACE = [
  'KHHHHHHHHHK',
  'HHhHHHhHHHH',
  'HhSSHHSSShH',
  'HDSSSHSSSDH',
  'HDHHHSHHHDH',
  'HSWESLSEWSH',
  'HSSSSLDSSDH',
  'KSLSSLDSLDK',
  'KbSSLLDSSbK',
  'KbbBBBBBbbK',
  '.BbbbMbbbB.',
  '..BbbbbbB..',
  '...BBBBB...'
];
export const FACE_COLORS = Object.values(COLORS);
const CELL = 0.034;
const NOSE = { 5: { 6: 0.02, 7: 0.035, 8: 0.045 } }; // coluna e linha: quanto sai para a frente

export function buildFace(three) {
  const middle = (FACE[0].length - 1) / 2;
  const positions = [];
  const colors = [];
  const quad = (points, tone) => { for (const i of [0, 1, 2, 0, 2, 3]) { positions.push(...points[i]); colors.push(...tone); } };
  FACE.forEach((line, row) => [...line].forEach((letter, column) => {
    if (letter === '.') return;
    const { r, g, b } = new three.Color(COLORS[letter]);
    const [x, y] = [(middle - column) * CELL, -row * CELL]; // o rosto olha para -z: a esquerda de quem vê é +x
    const front = -0.33 + Math.abs(column - middle) ** 2 * 0.0026 - (NOSE[column]?.[row] ?? 0);
    const [l, t, back] = [x + CELL / 2, y, front + 0.12];
    const [right, low] = [l - CELL, t - CELL];
    quad([[l, t, front], [right, t, front], [right, low, front], [l, low, front]], [r, g, b]);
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
