// As cenas de quando acaba: ele caído, esperando o CONTINUE, e as do GAME OVER.
// As do GAME OVER contam o segredo do jogo (Claude/decisoes/07-historia.md): só aparecem ali, e nada antes pode dar pista.
import { T, useThree, seeded, glow, put, box, cone, tube, ball, stage, wanderer } from './planes.js';

const ease = (value) => { const v = Math.min(1, Math.max(0, value)); return v * v * (3 - 2 * v); };
// Valor que passa por vários pontos no tempo: [[segundo, valor], ...]
const track = (t, points) => {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (t < points[i][0]) { const [[a, from], [b, to]] = [points[i - 1], points[i]]; return from + (to - from) * ease((t - a) / (b - a)); }
  return points.at(-1)[1];
};

// Ele no chão, um resto de luz e olhos no escuro chegando perto. left: segundos que faltam, de 10 a 0
export function buildFallen(three) {
  useThree(three);
  const random = seeded(313);
  const { scene, camera } = stage({ sky: 0x07080e, sun: [0x8a94c0, 0.35], sunFrom: [-4, 8, 5], ambient: [0x6a78a8, 0x1a1218, 0.75], position: [0, 2.9, 5.1], target: [0, 1.02, 0] });
  const lamp = new T.PointLight(0xffeedc, 60, 13, 1.5);
  lamp.position.set(0.2, 4.2, 1.6);
  scene.add(lamp);
  put(scene, box(60, 0.4, 40), 0x8a806a, 0, -0.2, 0);
  for (let i = 0; i < 70; i++) put(scene, box(0.4 + random() * 1.5, 0.03, 0.2 + random() * 0.5), random() < 0.5 ? 0x766c58 : 0xa39a7e, (random() - 0.5) * 18, 0.01, (random() - 0.5) * 11, 0, random() * 3);
  for (let i = 0; i < 12; i++) { const turn = i * 2.4; put(scene, ball(0.12 + random() * 0.3, 0), 0x5e5a52, Math.cos(turn) * (3 + random() * 3), 0.05, Math.sin(turn) * (2 + random() * 2), random(), random()); }

  const hero = wanderer();
  hero.update(0, 'stand');
  hero.hold(null, null, false); // as armas ficaram no chão
  hero.body.rotation.y = -2.5;
  const lying = new T.Group();
  lying.rotation.z = Math.PI / 2;
  lying.position.set(1.15, 0.34, 0.3);
  lying.add(hero.body);
  scene.add(lying);
  hero.legs[0].rotation.x = 0.55; hero.legs[1].rotation.x = -0.12;
  for (const [x, z, w, d, turn] of [[-0.1, 0.55, 1.5, 0.9, 0.2], [0.5, 0.75, 1.1, 0.7, -0.3], [-0.5, 0.2, 1, 1.2, 0.5], [0.9, 0.4, 0.7, 0.8, 0.1]]) put(scene, box(w, 0.06, d), hero.pyro ? turn > 0 ? 0x1c181e : 0x2c262c : turn > 0 ? 0xb01830 : 0xd42a40, x, 0.04, z, 0, turn); // a capa aberta no chão

  const sword = new T.Group();  sword.position.set(0.5, 0.06, 1.5); sword.rotation.y = 0.35; scene.add(sword);
  if (hero.pyro) { put(sword, tube(0.04, 0.05, 1.1, 5), 0x8a5a34, 0.3, 0, 0, 0, 0, Math.PI / 2); put(sword, ball(0.13, 0), glow(0xff8a2a), 0.9, 0.03, 0); } // a varinha, ainda acesa
  else put(sword, box(1.5, 0.05, 0.13), glow(0xe8f0ff), 0.6, 0, 0); if (!hero.pyro) { put(sword, box(0.1, 0.1, 0.5), 0xd79a2b, -0.2, 0, 0); put(sword, box(0.4, 0.09, 0.1), 0x5a3a2a, -0.44, 0, 0); }

  const eyes = Array.from({ length: 7 }, (_, i) => {
    const pair = new T.Group();
    for (const side of [-1, 1]) put(pair, box(0.15, 0.11, 0.05), glow(0xffd84a), side * 0.17, 0, 0);
    scene.add(pair);
    return { pair, turn: Math.PI * (1.02 + i / 6 * 0.96), high: 1.2 + random() * 0.9, seed: random() * 6 };
  });
  const rain = Array.from({ length: 30 }, () => [put(scene, box(0.025, 0.42, 0.025), glow(0x7a88a8)), random() * 13 - 6.5, random() * 7, random() * 6 - 3]);
  return {
    scene, camera, palette: [0x04050a, 0x0a0c14, 0x14161f, 0x20222c, 0x2f2d2c, 0x433e36, 0x5e5a52, 0x766c58, 0x8a806a, 0xa39a7e, 0xc8bc98, 0xffe0a8, 0xffd84a, 0x7a88a8, 0x20243a, 0x2a2a4a, 0x3a3f66, 0x6a7498, 0x9aa8c8, 0xe8f0ff, 0x3a2418, 0x5a3a2a, 0x9a6a3a, 0x3a0a14, 0x6a1024, 0xa01830, 0xd42a40, 0xff6a60, 0x21e6ff, 0x8a5636, 0xb07a50, ...(hero.pyro ? [0x1c181e, 0x2c262c, 0x62545c, 0xe8501a, 0xff8a2a, 0xffd868, 0xf0b488, 0xff3fd0] : [])],
    update(t, state) {
      const left = state?.left ?? 10, hope = Math.max(0, left / 10);
      lamp.intensity = (14 + 50 * hope) * (0.94 + Math.sin(t * 7) * 0.06);
      // A cada segundo ele tenta levantar, cada vez mais fraco
      const push = Math.max(0, Math.sin((left % 1) * Math.PI)) ** 2 * (state ? 1 : Math.sin(t) ** 2);
      hero.arms[1].rotation.x = 0.35 + push * 1.5 * hope; hero.arms[0].rotation.x = -0.25 + push * 0.4 * hope;
      hero.hood.rotation.x = -push * 0.5 * hope;
      lying.position.y = 0.34 + Math.sin(t * 2.2) * 0.012 * (0.3 + hope);
      const near = 9.5 - (1 - hope) * 5.4;
      eyes.forEach(({ pair, turn, high, seed }) => {
        pair.position.set(Math.cos(turn) * near * 1.15, high + Math.sin(t * 1.3 + seed) * 0.06, Math.sin(turn) * near * 0.75);
        pair.scale.y = Math.sin(t * 0.9 + seed * 3) > 0.96 ? 0.1 : 1; // pisca
      });
      rain.forEach(([drop, x, y, z]) => drop.position.set(x, 7 - ((y + t * 9) % 7), z));
    }
  };
}

// De manhã, no quarto: a criança acorda, senta na cama e se espreguiça. end: quando o letreiro pode entrar
function bedroom() {
  const random = seeded(606);
  const { scene, camera } = stage({ sky: 0x9ac8e8, sun: [0xfff0c8, 1.9], sunFrom: [3, 6, 6], ambient: [0xf4f2ff, 0xb08a78, 1.9], position: [0.3, 3.5, 9.2], target: [0.2, 1.95, 0], fov: 42 });
  // Piso de tábua, paredes e rodapé
  for (let i = 0; i < 16; i++) put(scene, box(20, 0.2, 0.68), i % 2 ? 0xb07a4a : 0xa06c40, 0, -0.1, 5.6 - i * 0.7);
  put(scene, box(20, 9, 0.3), 0x8fb8c8, 0, 4.5, -3.4); put(scene, box(20, 0.34, 0.2), 0xf0e6d2, 0, 0.17, -3.2); put(scene, box(20, 0.14, 0.16), 0xf0e6d2, 0, 2.3, -3.2);
  put(scene, box(20, 2.1, 0.06), 0x7aa4b8, 0, 1.2, -3.22);
  for (let i = 0; i < 26; i++) { const [x, y] = [-9 + (i % 13) * 1.5 + (i > 12 ? 0.75 : 0), i > 12 ? 5.6 : 3.4]; put(scene, box(0.16, 0.16, 0.04), 0xb8d8dc, x, y, -3.22, 0, 0, Math.PI / 4); }

  // Janela com o sol entrando
  put(scene, box(2.9, 2.7, 0.1), glow(0xbfe8ff), 2.9, 4.1, -3.2); put(scene, ball(0.5, 1), glow(0xfff0b0), 3.5, 4.8, -3.12); put(scene, box(2.9, 0.7, 0.06), glow(0x7ac06a), 2.9, 3.05, -3.12);
  for (const [x, y, w, h] of [[2.9, 5.5, 3.3, 0.22], [2.9, 2.7, 3.5, 0.26], [1.35, 4.1, 0.22, 2.8], [4.45, 4.1, 0.22, 2.8], [2.9, 4.1, 0.14, 2.7], [2.9, 4.1, 2.9, 0.14]]) put(scene, box(w, h, 0.26), 0xf7f0e0, x, y, -3.1);
  const curtains = [-1, 1].map((side) => { const one = new T.Group(); one.position.set(2.9 + side * 1.95, 5.8, -2.9); scene.add(one); for (let i = 0; i < 4; i++) put(one, box(0.26, 3.5, 0.14), i % 2 ? 0xe86a4a : 0xf0845a, (i - 1.5) * 0.25, -1.75, i % 2 ? 0.06 : 0); return one; });
  put(scene, tube(0.07, 0.07, 5.4, 6), 0x8a5a34, 2.9, 5.85, -2.8, 0, 0, Math.PI / 2);
  const shafts = [0, 1].map((i) => put(scene, new T.PlaneGeometry(1.1, 7.4), glow(0xfff4c0, 0.2), 1.7 - i * 1.5, 2.5, -1.2 + i * 0.3, 0, 0, -0.62));
  put(scene, box(3.6, 0.02, 2), glow(0xe8b878), -0.7, 0.02, 3.3, 0, 0.3);
  const dust = Array.from({ length: 14 }, () => [put(scene, box(0.05, 0.05, 0.05), glow(0xfffbe0)), random() * 4.4 - 2.6, random(), random() * 2 - 0.6]);

  // Cama: cabeceira à esquerda
  const wood = 0x9a6236, dark = 0x7a4a28;
  put(scene, box(0.24, 2.5, 2.5), wood, -3.5, 1.25, -1); put(scene, box(0.3, 0.2, 2.7), dark, -3.5, 2.5, -1); put(scene, box(0.24, 1.3, 2.5), wood, 2, 0.65, -1); put(scene, box(5.4, 0.42, 2.3), dark, -0.75, 0.5, -1);
  put(scene, box(5.2, 0.42, 2.2), 0xf4f0e6, -0.75, 0.9, -1);
  const pillow = put(scene, box(1.15, 0.36, 1.6), 0xffffff, -2.75, 1.26, -1, 0, 0, 0.16);

  // A criança. Olha para os pés da cama (+x); inner vira ela para nós
  const SKIN = 0xe8a878, PAJAMA = 0x5a8ad8, HAIR = 0x4a2c1c;
  const child = new T.Group(); child.position.set(-1.35, 1.24, -0.9); scene.add(child);
  const inner = new T.Group(); child.add(inner);
  put(inner, box(0.5, 0.95, 0.74), PAJAMA, 0, 0.5, 0); put(inner, box(0.54, 0.12, 0.78), 0x3f68b4, 0, 0.06, 0); put(inner, box(0.04, 0.8, 0.07), 0xf4f0e6, 0.26, 0.52, 0);
  for (const [y, z] of [[0.3, 0.22], [0.66, -0.2], [0.78, 0.2], [0.26, -0.24]]) put(inner, box(0.04, 0.12, 0.12), 0xffe14a, 0.26, y, z, Math.PI / 4);
  const head = new T.Group(); head.position.set(0, 1.02, 0); inner.add(head);
  put(head, box(0.78, 0.74, 0.82), SKIN, 0, 0.4, 0); put(head, box(0.12, 0.1, 0.14), 0xd8946a, 0.42, 0.3, 0);
  for (const side of [-1, 1]) { put(head, box(0.14, 0.2, 0.1), 0xd8946a, 0, 0.36, side * 0.45); put(head, box(0.03, 0.08, 0.15), 0xf08a7a, 0.4, 0.2, side * 0.28); }
  put(head, box(0.86, 0.3, 0.9), HAIR, -0.03, 0.82, 0); put(head, box(0.3, 0.62, 0.9), HAIR, -0.34, 0.5, 0);
  for (const [x, y, z, rx, rz] of [[0.34, 0.74, 0.24, 0.2, -0.5], [0.36, 0.76, -0.1, -0.2, -0.7], [0.1, 1.02, 0.1, 0.3, 0.3], [-0.2, 1.04, -0.2, -0.4, 0.5], [-0.38, 0.86, 0.24, 0.5, 0.9], [0.06, 0.98, -0.32, -0.7, 0]]) put(head, cone(0.17, 0.42, 4), HAIR, x, y, z, rx, 0, rz); // cabelo de quem acabou de acordar
  const shut = [-1, 1].map((side) => put(head, box(0.03, 0.045, 0.19), glow(0x2a1810), 0.4, 0.4, side * 0.2));
  const open = [-1, 1].map((side) => { const eye = new T.Group(); eye.position.set(0.4, 0.43, side * 0.2); head.add(eye); put(eye, box(0.03, 0.19, 0.15), glow(0x2a1810)); put(eye, box(0.04, 0.07, 0.06), glow(0xffffff), 0.01, 0.04, 0.03); return eye; });
  const mouth = put(head, box(0.04, 0.22, 0.2), glow(0x7a2a2a), 0.4, 0.14, 0);
  const smile = put(head, box(0.03, 0.045, 0.2), glow(0x8a3a30), 0.4, 0.14, 0);
  const arms = [-1, 1].map((side) => {
    const arm = new T.Group(); arm.position.set(0, 0.86, side * 0.45); inner.add(arm);
    put(arm, box(0.24, 0.5, 0.24), PAJAMA, 0, -0.2, 0);
    const fore = new T.Group(); fore.position.y = -0.44; arm.add(fore);
    put(fore, box(0.21, 0.34, 0.21), PAJAMA, 0, -0.14, 0); put(fore, box(0.22, 0.2, 0.22), SKIN, 0, -0.4, 0);
    return { arm, fore, side };
  });
  // Coberta vermelha: as pernas embaixo, e a dobra que cai quando ela senta
  const red = 0xc82a40;
  put(scene, box(3.1, 0.5, 2.3), red, 0.35, 1.28, -0.98); put(scene, box(2.9, 0.16, 0.7), 0xe04a58, 0.35, 1.56, -1.25); put(scene, box(3.1, 0.9, 0.12), 0xa81c34, 0.35, 0.95, 0.22);
  for (const x of [-0.7, 0.4, 1.5]) put(scene, box(0.34, 0.03, 0.34), 0xffc62a, x, 1.545, -0.2, 0, Math.PI / 4);
  const fold = put(scene, box(1.5, 0.46, 2.34), 0xe04a58, -1.7, 1.5, -0.98);

  // Prateleira: os brinquedos. Quem jogou reconhece
  put(scene, box(4.4, 0.14, 0.7), wood, -3.4, 4.1, -2.9); for (const x of [-5.2, -1.6]) put(scene, box(0.14, 0.4, 0.5), dark, x, 3.85, -2.95);
  const doll = new T.Group(); doll.position.set(-2.5, 4.17, -2.75); doll.rotation.y = 0.2; scene.add(doll);
  put(doll, box(0.44, 0.5, 0.3), 0x3a3f66, 0, 0.52, 0); for (const side of [-1, 1]) { put(doll, box(0.15, 0.3, 0.2), 0x2a2a4a, side * 0.11, 0.15, 0); put(doll, box(0.13, 0.44, 0.18), 0x3a3f66, side * 0.3, 0.54, 0); }
  put(doll, cone(0.34, 0.62, 5), 0xb01830, 0, 1.02, -0.02); put(doll, box(0.26, 0.2, 0.1), 0x8a5636, 0, 0.92, 0.2); put(doll, box(0.6, 0.74, 0.07), 0xd42a40, 0, 0.48, -0.2); put(doll, box(0.06, 0.7, 0.05), glow(0xe8f0ff), -0.38, 0.62, 0.16, 0, 0, 0.3);
  const ogre = new T.Group(); ogre.position.set(-3.6, 4.17, -2.75); scene.add(ogre); // um bicho gordo com um pau na mão
  put(ogre, ball(0.44, 1), 0x8aa884, 0, 0.44, 0); put(ogre, box(0.3, 0.24, 0.28), 0xa8bea2, 0, 0.94, 0.04); put(ogre, box(0.34, 0.1, 0.32), 0x26304a, 0, 1.08, 0.02); put(ogre, tube(0.1, 0.06, 0.8, 6), 0x8a6440, 0.5, 0.5, 0.1, 0, 0, -0.4);
  for (const side of [-1, 1]) put(ogre, box(0.05, 0.06, 0.03), glow(0x1c1410), side * 0.07, 0.96, 0.19);
  put(scene, box(0.34, 0.5, 0.3), 0xd8ded2, -4.6, 4.42, -2.8); put(scene, box(0.26, 0.24, 0.26), 0xa8b0b8, -4.6, 4.8, -2.8); for (const side of [-1, 1]) put(scene, box(0.06, 0.06, 0.04), glow(0x21e6ff), -4.6 + side * 0.06, 4.82, -2.66); // robô
  for (let i = 0; i < 4; i++) put(scene, box(0.13, 0.66 - i % 2 * 0.1, 0.4), [0x4a7ac0, 0xe0a030, 0x5a9a5a, 0xc05040][i], -1.95 + i * 0.14, 4.48, -2.9);

  // Desenhos colados na parede
  const paper = (x, y, turn, marks) => { const one = new T.Group(); one.position.set(x, y, -3.18); one.rotation.z = turn; scene.add(one); put(one, box(1.05, 0.82, 0.03), 0xfdf8ea); for (const [color, px, py, w, h] of marks) put(one, box(w, h, 0.03), glow(color), px, py, 0.02); put(one, box(0.24, 0.1, 0.03), 0xffe9a0, 0, 0.4, 0.03); };
  paper(-5.3, 2.95, 0.08, [[0xf0b030, 0, -0.1, 0.12, 0.26], [0xe86a2c, 0, -0.14, 0.24, 0.12], [0x3a4a8a, 0, 0.26, 0.9, 0.12], [0xc82a40, -0.28, -0.08, 0.13, 0.3], [0x7a5030, 0, -0.28, 0.8, 0.06]]); // uma fogueira à noite
  paper(-0.15, 3.75, -0.06, [[0x6aa870, 0.12, -0.02, 0.36, 0.42], [0xc82a40, -0.3, -0.12, 0.13, 0.28], [0xe0c48c, 0, -0.32, 0.95, 0.1], [0x7a5030, 0.38, 0.1, 0.07, 0.36]]); // o grandão e o de vermelho
  // Abajur no criado-mudo
  put(scene, box(1, 1.3, 1), wood, -4.9, 0.65, -1.6); put(scene, box(0.8, 0.36, 0.06), dark, -4.9, 0.9, -1.08); put(scene, tube(0.08, 0.16, 0.5, 6), 0xf0e6d2, -4.9, 1.55, -1.6); put(scene, tube(0.26, 0.46, 0.5, 8), 0xffc86a, -4.9, 2, -1.6);

  // Chão: tapete, caixa de brinquedos como um baú, espada de pau, pistola d'água, bola e blocos
  put(scene, tube(2.3, 2.3, 0.05, 20), 0x3f8a8a, 0.2, 0.03, 2.3); put(scene, tube(1.8, 1.8, 0.06, 20), 0xf0e0b0, 0.2, 0.04, 2.3); put(scene, tube(1.3, 1.3, 0.07, 20), 0xd86a4a, 0.2, 0.05, 2.3);
  put(scene, box(1.9, 0.9, 1.1), 0x6e4a2c, 4.5, 0.45, -1.6); for (const x of [3.8, 4.5, 5.2]) put(scene, box(0.15, 0.94, 1.14), 0xf0b030, x, 0.47, -1.6); put(scene, box(2, 0.16, 1.2), 0x8a5a34, 4.5, 1.5, -2.2, -1.1);
  put(scene, ball(0.34, 1), 0x5ac0e0, 4.1, 1.05, -1.5); put(scene, box(0.5, 0.5, 0.5), 0xe0505a, 4.9, 1, -1.5, 0.3, 0.4); put(scene, tube(0.1, 0.1, 1, 6), 0x8ad05a, 5.2, 1.3, -1.8, 0.2, 0, -0.3);
  const sword = new T.Group(); sword.position.set(2.5, 0, 0.1); sword.rotation.z = -0.24; scene.add(sword); put(sword, box(0.15, 1.5, 0.08), 0xd8b078, 0, 1, 0); put(sword, cone(0.1, 0.24, 4), 0xd8b078, 0, 1.86, 0); put(sword, box(0.56, 0.12, 0.14), 0xa06c40, 0, 0.32, 0); put(sword, box(0.11, 0.36, 0.11), 0x7a4a28, 0, 0.1, 0);
  const pistol = new T.Group(); pistol.position.set(-1.9, 0.16, 2.5); pistol.rotation.set(Math.PI / 2, 0, 0.5); scene.add(pistol); put(pistol, box(0.8, 0.2, 0.2), 0x3ac86a, 0, 0, 0); put(pistol, box(0.18, 0.36, 0.18), 0xf08a2c, -0.26, -0.24, 0); put(pistol, tube(0.14, 0.14, 0.34, 7), 0x5ad0f0, -0.05, 0.2, 0);
  put(scene, ball(0.42, 1), 0xe0505a, 3.2, 0.42, 2.9); put(scene, box(0.86, 0.14, 0.86), 0xfdf8ea, 3.2, 0.42, 2.9, 0.4, 0.3);
  for (const [x, y, z, color] of [[1.3, 0.2, 3.2, 0x4a90d8], [1.74, 0.2, 3.1, 0xf0b030], [1.5, 0.58, 3.15, 0x5ab05a]]) put(scene, box(0.38, 0.38, 0.38), color, x, y, z, 0, x);

  return {
    scene, camera, end: 7.4,
    palette: [0x1c1410, 0x3a2418, 0x5a3822, 0x7a4a28, 0x9a6236, 0xb07a4a, 0xd0a068, 0xe8c890, 0xfdf8ea, 0xffffff, 0xf0e6d2, 0xc8bca8, 0x7aa4b8, 0x8fb8c8, 0xa8ccd6, 0xbfe8ff, 0x5a7c90, 0xa81c34, 0xc82a40, 0xe04a58, 0xf0845a, 0xe86a4a, 0xffc62a, 0xfff0b0, 0x3f68b4, 0x5a8ad8, 0x8ab0f0, 0x2a2a4a, 0x3a3f66, 0xe8a878, 0xf4c49a, 0xc8845c, 0x6aa870, 0x8aa884, 0x3ac86a, 0x3f8a8a, 0x21e6ff, 0xffe14a, 0x7ac06a, 0x701424],
    update(t) {
      const back = track(t, [[0, 0], [1.2, 0], [4.4, 1]]); // a câmera começa no travesseiro e abre para o quarto
      camera.position.set(-1.9 + back * 2.2, 2.7 + back * 0.8, 5.4 + back * 3.8); camera.lookAt(-1.7 + back * 1.9, 1.75 + back * 0.2, -0.6 + back * 0.6);
      // Dorme, mexe, senta, boceja esticando os braços, e fica olhando em volta
      const rise = track(t, [[2.3, 0], [2.7, 0.1], [2.95, 0.05], [3.9, 1]]);
      child.rotation.z = Math.PI / 2 * (1 - rise) * 0.94;
      child.position.x = -1.35 - 0.1 * (1 - rise);
      inner.rotation.y = -0.15 - rise * 0.85;
      const breath = Math.sin(t * 2.1) * (1 - rise);
      fold.position.set(-1.7 + rise * 1.05, 1.5 - rise * 0.06 + breath * 0.03, -0.98);
      fold.scale.set(1 - rise * 0.45, 1 + breath * 0.06 + rise * 0.25, 1);
      const stretch = track(t, [[4.3, 0], [5.3, 1], [6.3, 1], [7, 0]]);
      const shake = stretch > 0.95 ? Math.sin(t * 38) * 0.02 : 0;
      arms.forEach(({ arm, fore, side }) => { // de baixo para cima, abrindo para os lados
        arm.rotation.x = -side * (0.1 + stretch * 2.65 + shake); arm.rotation.z = (1 - stretch) * rise * 0.5;
        fore.rotation.x = side * (Math.sin(Math.min(1, stretch) * Math.PI) * 1.1 + stretch * 0.35); fore.rotation.z = (1 - stretch) * rise * 0.7;
      });
      head.rotation.z = stretch * 0.42 - track(t, [[3.5, 0], [3.9, 0.22], [4.3, 0]]);
      head.rotation.y = track(t, [[7.1, 0], [7.8, 0.35], [9.4, 0.35], [10.2, -0.4], [12, -0.4], [12.8, 0]]);
      inner.scale.y = 1 + stretch * 0.06;
      const awake = t > 3.3 && stretch < 0.2 && Math.sin(t * 1.7) < 0.97;
      shut.forEach((eye) => { eye.visible = !awake; }); open.forEach((eye) => { eye.visible = awake; });
      mouth.visible = stretch > 0.3; mouth.scale.set(1, 0.5 + stretch, 0.6 + stretch * 0.5); smile.visible = !mouth.visible && t > 7;
      pillow.scale.y = 1 + rise * 0.25;
      curtains.forEach((curtain, i) => { curtain.rotation.x = Math.sin(t * 1.3 + i) * 0.05; curtain.rotation.z = Math.sin(t * 0.9 + i * 2) * 0.03; });
      shafts.forEach((shaft, i) => { shaft.position.x = 1.7 - i * 1.5 + Math.sin(t * 0.3 + i) * 0.08; });
      dust.forEach(([mote, x, phase, z]) => { const p = (t * 0.06 + phase) % 1; mote.position.set(x + Math.sin(t * 0.5 + phase * 9) * 0.4, 4.6 - p * 3.6, z); });
    }
  };
}

// Vão entrar outras (Carlos): é só criar a cena e pôr aqui. Uma é sorteada a cada GAME OVER
const ENDINGS = { bedroom };
export const ENDING_NAMES = Object.keys(ENDINGS);

export function buildEnding(three, name) {
  useThree(three);
  return ENDINGS[name]();
}
