// A roupa da Piromante: casaco de carvão rachado, com brasa por dentro, trança preta, lampião na cintura e neon na barra.
// O corpo e os movimentos são os de planes.js. As rachaduras acendem mais quando ela ataca.
import { buildFace, PYRO_FACE } from './heroFace.js';

const COAL = 0x2c262c, SOOT = 0x1c181e, HAIR = 0x17121c, SHEEN = 0x5a4474, BRASS = 0xa8742c;
const EMBER = { calm: 0xe8501a, hot: 0xffd868 };
export const PYRO_LOOK = {
  leg: 0x3a2a30, boot: 0x5e3424, body: COAL, belt: 0x6a3a22, pad: 0x6a5a62, glove: 0x6a3a22,
  palette: [0x0c080e, 0x17121c, 0x1c181e, 0x2c262c, 0x3a2c46, 0x5a4474, 0x453a42, 0x62545c, 0x8a7a80, 0x3a2a30, 0x5e3424, 0x3a2018, 0x6a3a22, 0xa8742c, 0xe0b050, 0x8a2410, 0xe8501a, 0xff8a2a, 0xffb040, 0xffd868, 0xfff4c0,
    0xff3fd0, 0x8a2474, 0xf0b488, 0xd08a60, 0x9a5a40, 0x6a3830, 0xb8404a]
};

// Um risco torto de brasa: segmentos curtos colados na roupa
const CRACKS = [
  [[-0.26, 1.36], [-0.14, 1.24], [-0.2, 1.1], [-0.06, 0.98], [-0.12, 0.86]], [[0.25, 1.32], [0.17, 1.18], [0.24, 1.04], [0.12, 0.92]], [[-0.02, 1.4], [0.05, 1.28], [0, 1.16]]
];

export function dressPyro({ T, put, box, tube, ball, glow }, { body, hood, arms, cape }) {
  const ember = glow(EMBER.calm);
  for (const [side, far] of [[-1, 0.205], [1, 0.205]]) for (const line of CRACKS) for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    put(body, box(0.05, Math.hypot(bx - ax, by - ay) + 0.03, 0.03), ember, (ax + bx) / 2, (ay + by) / 2, side * far, 0, 0, Math.atan2(ax - bx, by - ay) + Math.PI);
  }
  for (const [i, arm] of arms.entries()) {
    const x = (i ? 1 : -1) * 0.04;
    for (const z of [-0.12, 0.12]) { put(arm, box(0.045, 0.24, 0.03), ember, x, -0.26, z, 0, 0, 0.4); put(arm, box(0.045, 0.2, 0.03), ember, x, -0.46, z, 0, 0, -0.4); }
    put(arm, box(0.2, 0.04, 0.24), BRASS, x, -0.6, 0);
  }
  // Frente do casaco, aberta, e a gola alta
  for (const side of [-1, 1]) {
    put(body, box(0.27, 0.5, 0.06), COAL, side * 0.2, 0.52, -0.2, 0.1, 0, side * 0.1);
    put(body, box(0.27, 0.05, 0.07), glow(0xff3fd0), side * 0.225, 0.27, -0.225, 0.1, 0, side * 0.1);
    put(body, box(0.1, 0.22, 0.34), 0x62545c, side * 0.25, 1.48, 0.03, 0, 0, -side * 0.4);
  }
  put(body, box(0.14, 0.16, 0.04), BRASS, 0, 0.8, -0.23);

  // Rosto e cabelo: a trança cai pelas costas, amarrada com uma brasa
  const face = buildFace(T, PYRO_FACE);
  face.position.set(0, 0.34, -0.25);
  face.scale.setScalar(1.12);
  hood.add(face);
  put(hood, ball(0.27, 1), HAIR, 0, 0.16, 0.06).scale.set(0.92, 0.98, 0.92);
  put(hood, box(0.38, 0.09, 0.34), HAIR, 0, 0.36, -0.06);
  put(hood, box(0.16, 0.04, 0.24), SHEEN, -0.08, 0.42, -0.06);
  for (const side of [-1, 1]) put(hood, box(0.06, 0.36, 0.14), HAIR, side * 0.22, 0.12, -0.16, 0, 0, side * 0.06);
  const braid = new T.Group();
  braid.position.set(0, 0.06, 0.26);
  const beads = Array.from({ length: 7 }, (_, i) => put(braid, box(0.19 - i * 0.012, 0.15, 0.15), i % 2 ? SHEEN : HAIR, 0, -i * 0.13, 0, 0, 0, i % 2 ? 0.3 : -0.3));
  const knot = put(braid, ball(0.09, 0), ember, 0, -0.94, 0);
  hood.add(braid);

  // Lampião na cintura
  const lamp = new T.Group();
  lamp.position.set(0.44, 0.82, -0.06);
  put(lamp, box(0.03, 0.14, 0.03), BRASS, 0, -0.06, 0);
  put(lamp, box(0.17, 0.05, 0.17), BRASS, 0, -0.14, 0); put(lamp, box(0.17, 0.05, 0.17), BRASS, 0, -0.34, 0);
  const flame = put(lamp, box(0.12, 0.16, 0.12), glow(0xffd868), 0, -0.24, 0);
  body.add(lamp);

  // A aba de trás: carvão que termina em neon
  const { count } = cape.attributes.position;
  const colors = [];
  for (let i = 0; i < count; i++) { const row = Math.floor(i / 6); const tone = new T.Color(row === 6 ? 0xff3fd0 : row % 2 ? 0x2c262c : 0x241e26); colors.push(tone.r, tone.g, tone.b); }
  cape.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  put(body, cape, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }), 0, 0.5, 0.22);

  const [calm, hot] = [new T.Color(EMBER.calm), new T.Color(EMBER.hot)];
  return (t, pose) => {
    const act = /strike|back|shoot|cast|throw/.test(pose);
    const turn = pose.startsWith('fight-') ? t * Math.PI * 2 : t * 2.6;
    ember.color.copy(calm).lerp(hot, act ? Math.sin(Math.min(1, t * 1.2) * Math.PI) ** 0.5 : 0.16 + Math.sin(turn) * 0.16);
    const sway = Math.sin(turn) * (/walk/.test(pose) ? 0.22 : 0.06);
    braid.rotation.set(/walk|air/.test(pose) ? 0.35 : 0.06, 0, sway);
    beads.forEach((bead, i) => { bead.position.x = Math.sin(turn - i * 0.5) * 0.012 * i; });
    knot.position.x = beads[6].position.x;
    lamp.rotation.set(sway * 1.4, 0, sway);
    flame.scale.setScalar(0.94 + Math.sin(turn * 2) * 0.06);
  };
}
