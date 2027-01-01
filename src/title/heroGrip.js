// Como o personagem segura cada arma: um desenho de 32 x 32 vira objeto com volume e vai para a mão dele.
// O corpo olha para -z. Mão 0 é a principal. Medidas no mundo do boneco, que tem 2 de altura.
const N = 32;
const along = (angle, u, v = 0) => [16 + u * Math.cos(angle) - v * Math.sin(angle), 16 + u * Math.sin(angle) + v * Math.cos(angle)]; // o mesmo giro de turn(), em src/ui/icons/paint.js
const DIAGONAL = -Math.PI / 4;
// axis: ângulo da arma no desenho (para cima é negativo). grip: onde a mão pega. size: mundo por ponto do desenho
const SHAPES = {
  sword: { axis: DIAGONAL, grip: along(DIAGONAL, -13), size: 0.036 }, knife: { axis: DIAGONAL, grip: along(DIAGONAL, -10), size: 0.027 },
  wand: { axis: DIAGONAL, grip: along(DIAGONAL, -11), size: 0.027 }, sceptre: { axis: DIAGONAL, grip: along(DIAGONAL, -9), size: 0.03 },
  staff: { axis: DIAGONAL, grip: along(DIAGONAL, -4), size: 0.046 }, pistol: { axis: -0.28, grip: along(-0.28, -8, 5), size: 0.029 },
  rifle: { axis: -0.5, grip: along(-0.5, -7, 2), size: 0.038 }, shield: { axis: 0, grip: [16, 16], size: 0.032 }
};
// Desenhados em pé, e não na diagonal
const UPRIGHT = { 'Poste de Luz': 0.32, 'Bobina de Tesla': 0.3, 'Controle Remoto': 0.55 };
const getShape = ({ item, name }) => name in UPRIGHT ? { ...SHAPES[item], axis: UPRIGHT[name] - Math.PI / 2, grip: along(UPRIGHT[name] - Math.PI / 2, item === 'sceptre' ? -8 : -3, item === 'sceptre' ? 0 : -2) } : SHAPES[item];

const side = (hand) => (hand ? 1 : -1);
const ONE = (hand) => ({ at: [side(hand) * 0.56, 0.98, -0.42], to: [side(hand) * 0.16, 0.95, -0.22] });
const AIM = 0.95; // quem mira aparece meio de lado, senão o cano some
const POSES = {
  sword: () => ({ at: [0.02, 0.8, -0.54], to: [-0.62, 0.84, -0.12], other: -0.16 }),
  staff: () => ({ at: [-0.14, 0.84, -0.48], to: [0.26, 0.96, -0.08], other: 0.42 }),
  // Arma de fogo aponta para a frente: coronha no ombro, a outra mão no cano. A pistola vai com o braço à frente
  rifle: () => ({ at: [-0.3, 1.14, -0.42], to: [0.16, -0.02, -1], up: [0, 1, 0], other: 0.4, drop: 0.07, view: AIM }),
  pistol: (hand) => ({ at: [side(hand) * 0.42, 1.1, -0.62], to: [-side(hand) * 0.06, 0, -1], up: [0, 1, 0], view: -side(hand) * AIM }),
  shield: () => ({ at: [0.42, 1.0, -0.62], to: [-1, 0, 0], up: [0, 1, 0], reach: [0.42, 1.0, -0.5] })
};
const HOLSTER = { at: [0.47, 0.86, -0.12], to: [0.05, -0.95, -0.3], up: [0, 0.3, 1], free: true }; // a de apoio, na cintura

// main e off: bases de item, ou null. two: a principal ocupa as duas mãos
export function getHold(main, off, two) {
  const both = two && off?.item !== 'shield';
  const place = (base, hand) => {
    if (!base) return null;
    if (hand && both && main) return { shape: getShape(base), ...HOLSTER };
    const alone = base.item === 'sword' && !both;
    return { shape: getShape(base), ...(POSES[base.item] && !alone ? POSES[base.item](hand) : ONE(hand)) };
  };
  return [place(main, 0), place(off, 1)];
}

// Cada ponto do desenho vira um cubinho; só as faces de fora entram
export function buildProp(three, pixels, { grip: [gx, gy], axis, size }) {
  const thick = 1.5;
  const [c, s] = [Math.cos(axis), Math.sin(axis)];
  const positions = [];
  const colors = [];
  const color = new three.Color();
  const has = (x, y) => x >= 0 && y >= 0 && x < N && y < N && pixels.has(y * N + x);
  // No objeto: x segue a arma, y é o lado de cima dela
  const point = (x, y, z) => { const [dx, dy] = [x - gx, y - gy]; return [(dx * c + dy * s) * size, (dx * s - dy * c) * size, z * thick * size]; };
  const face = (corners, tone) => { for (const i of [0, 1, 2, 0, 2, 3]) { positions.push(...point(...corners[i])); colors.push(...tone); } };
  for (const [at, [r, g, b]] of pixels) {
    const [x, y] = [at % N, Math.floor(at / N)];
    color.setRGB(r / 255, g / 255, b / 255, 'srgb');
    const tone = [color.r, color.g, color.b];
    const dark = tone.map((value) => value * 0.45);
    for (const z of [-1, 1]) face([[x, y, z], [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z]], tone);
    if (!has(x - 1, y)) face([[x, y, -1], [x, y, 1], [x, y + 1, 1], [x, y + 1, -1]], dark);
    if (!has(x + 1, y)) face([[x + 1, y, -1], [x + 1, y, 1], [x + 1, y + 1, 1], [x + 1, y + 1, -1]], dark);
    if (!has(x, y - 1)) face([[x, y, -1], [x, y, 1], [x + 1, y, 1], [x + 1, y, -1]], dark);
    if (!has(x, y + 1)) face([[x, y + 1, -1], [x, y + 1, 1], [x + 1, y + 1, 1], [x + 1, y + 1, -1]], dark);
  }
  const geometry = new three.BufferGeometry();
  geometry.setAttribute('position', new three.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new three.Float32BufferAttribute(colors, 3));
  return new three.Mesh(geometry, new three.MeshBasicMaterial({ vertexColors: true, side: three.DoubleSide, fog: false }));
}
