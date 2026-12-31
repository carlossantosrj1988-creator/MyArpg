// Retrato do Errante para o centro da árvore: imagem parada, montada em 3D e gravada em PNG por gravar.mjs.
// Não entra no jogo; o jogo só usa os PNGs de assets/ascendencia/.
import * as T from '../../src/vendor/three.js';
import { buildHero } from '../../src/title/planes.js';

let seed = 4711;
const random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
const lit = (color) => new T.MeshLambertMaterial({ color, flatShading: true });
const glow = (color) => new T.MeshBasicMaterial({ color, fog: false });
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const tube = (a, b, h, s = 6) => new T.CylinderGeometry(a, b, h, s);
const cone = (r, h, s = 6) => new T.ConeGeometry(r, h, s);
const ball = (r, d = 1) => new T.IcosahedronGeometry(r, d);
function put(parent, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(geometry, typeof material === 'number' ? lit(material) : material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

export function buildPortrait() {
  seed = 4711;
  const hero = buildHero(T);
  const scene = new T.Scene();
  scene.background = new T.Color(0x140a1c);
  scene.fog = new T.Fog(0x7a2a24, 12, 46);
  scene.add(new T.HemisphereLight(0xffb080, 0x2a1434, 1.5));
  const front = new T.DirectionalLight(0xffe8d8, 2.6);
  front.position.set(-5, 6, 7);
  const rim = new T.DirectionalLight(0xff8a3c, 2.2);
  rim.position.set(5, 3, -8);
  scene.add(front, rim);
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 100);
  camera.position.set(0.25, 1.15, 7.6);
  camera.lookAt(0.05, 2.35, 0);

  // Céu: fogo no horizonte, noite em cima
  const sky = new T.PlaneGeometry(120, 60, 1, 6);
  const shades = [0x1c0a26, 0x2e1030, 0x561a30, 0x94302a, 0xd8602c, 0xffa848, 0xffc868].map((hex) => new T.Color(hex));
  const colors = [];
  for (let row = 0; row <= 6; row++) for (let i = 0; i < 2; i++) colors.push(shades[row].r, shades[row].g, shades[row].b);
  sky.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  put(scene, sky, new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true }), 0, 21, -45);
  put(scene, ball(5.6, 3), glow(0xffe0a0), 1.4, 11.5, -40); // sol atrás da cabeça

  put(scene, box(120, 1, 70), 0x3a1c22, 0, -0.5, -14);
  // Castelo em chamas
  const stone = glow(0x2e1430);
  const tower = (x, z, r, h, broken) => {
    put(scene, tube(r, r * 1.12, h, 8), stone, x, h / 2, z);
    for (let i = 0; i < 6; i++) if (!broken || i % 2) put(scene, box(r * 0.5, r * 0.6, r * 0.5), stone, x + Math.cos(i * 1.05) * r, h + 0.2, z + Math.sin(i * 1.05) * r);
    if (!broken) put(scene, cone(r * 1.35, r * 2.6, 7), glow(0x140a1c), x, h + r * 1.5, z);
    for (let i = 0; i < 2; i++) put(scene, box(0.35, 0.8, 0.2), glow(0xffd060), x + (i - 0.5) * r * 0.6, h * (0.45 + i * 0.25), z + r + 0.1);
  };
  tower(-11.5, -26, 1.7, 10.5); tower(-8, -27, 1.2, 8, true); tower(-5, -28, 1.5, 10.5, true); tower(7.6, -29, 1.4, 8.6); tower(11.4, -27, 1.8, 11.4);
  put(scene, box(9, 5.6, 1.4), stone, -8, 2.8, -27); put(scene, box(6, 5, 1.4), stone, 9.6, 2.5, -28);
  const fire = (x, y, z, size) => {
    for (const [dx, tall, wide, color] of [[0, 1, 0.5, 0xff7a2c], [-0.4, 0.62, 0.32, 0xe0482a], [0.42, 0.7, 0.34, 0xe0482a], [0.04, 0.55, 0.26, 0xffe09a]]) put(scene, cone(wide * size, tall * size * 2, 5), glow(color), x + dx * size, y + tall * size, z + (color === 0xffe09a ? 0.5 : 0), 0, dx * 4, dx * -0.2);
  };
  fire(-8, 7.8, -26, 1.2); fire(-5, 10.2, -27, 1.3); fire(9.4, 5, -26.5, 1.1);
  // Fumaça subindo torta
  for (const [x, y, z] of [[-8.4, 10.5, -31], [-5, 13.5, -31], [9.6, 8.5, -31]]) for (let i = 0; i < 7; i++) put(scene, ball(0.6 + i * 0.26, 1), new T.MeshBasicMaterial({ color: 0x4a1c2c, fog: false }), x - i * 0.75 + random() * 0.8, y + i * 1.5, z, i, i);

  // Exércitos: fileiras de lanças dos dois lados
  const soldier = (x, z, lean, color) => {
    const man = new T.Group();
    put(man, box(0.5, 0.95, 0.35), color, 0, 0.85, 0);
    put(man, ball(0.24, 1), 0x5a4048, 0, 1.55, 0);
    put(man, box(0.18, 0.5, 0.2), color, -0.14, 0.25, 0); put(man, box(0.18, 0.5, 0.2), color, 0.14, 0.25, 0);
    if (random() < 0.75) put(man, tube(0.035, 0.035, 3, 4), 0x2a1024, lean * 0.4, 1.7, 0, 0, 0, -lean * (0.25 + random() * 0.45));
    else put(man, tube(0.34, 0.34, 0.08, 8), 0x6a2a2a, lean * 0.3, 0.95, 0.25, Math.PI / 2);
    man.position.set(x, 0, z);
    scene.add(man);
  };
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    soldier(-2.4 - i * 0.95 + random() * 0.4 - row * 0.5, -11 - row * 2.3 + random(), 1, 0x2e1430);
    soldier(2.6 + i * 0.95 + random() * 0.4 + row * 0.5, -11 - row * 2.3 + random(), -1, 0x4a1c2c);
  }
  const banner = (x, z, tall, color, side) => {
    put(scene, tube(0.05, 0.06, tall, 5), 0x2a1024, x, tall / 2, z, 0, 0, side * -0.05);
    for (let i = 0; i < 5; i++) put(scene, box(0.3, 1.25 - i * 0.12 - (i % 2) * 0.1, 0.05), color, x + side * (0.2 + i * 0.29), tall - 0.7 + Math.sin(i * 1.3) * 0.12, z, 0, 0, Math.cos(i * 1.3) * 0.2);
  };
  banner(-4.3, -7, 4.3, 0xa01830, -1); banner(4.4, -8.5, 4.6, 0x3a3f66, 1); banner(-6.2, -13, 5.2, 0xa01830, -1); banner(6.6, -13, 5.4, 0x3a3f66, 1);
  // Catapulta e as pedras em chamas no ar
  put(scene, box(2.4, 0.3, 1), 0x2a1420, 6.6, 1, -14); put(scene, box(0.25, 3.6, 0.25), 0x2a1420, 6.4, 2.4, -14, 0, 0, 0.7);
  for (const x of [5.7, 7.5]) put(scene, tube(0.6, 0.6, 0.2, 9), 0x2a1420, x, 0.6, -13.4, Math.PI / 2);
  for (const [x, y, z, size] of [[5.2, 8.4, -18, 0.42], [-4.6, 9.6, -20, 0.36]]) {
    const way = Math.sign(x);
    put(scene, ball(size, 1), glow(0xffe09a), x, y, z);
    for (let i = 1; i < 7; i++) put(scene, ball(size * (1 - i * 0.12), 0), glow(i < 3 ? 0xff7a2c : 0xe0482a), x + way * i * 0.5, y - i * i * 0.05 - i * 0.12, z - 0.2);
  }
  // Corvos
  for (const [x, y, s] of [[-2.6, 7.2, 1], [-3.6, 7.9, 0.8], [3.4, 6.9, 0.9], [2.6, 10.6, 0.7]]) for (const side of [-1, 1]) put(scene, box(0.6 * s, 0.09, 0.2), glow(0x140a1c), x + side * 0.26 * s, y, -14, 0, 0, side * 0.5);

  // O monte, com o que sobrou da batalha
  put(scene, tube(1, 3.6, 1, 9), 0x5a3432, 0, 0.42, 0, 0, 0.3);
  put(scene, cone(2, 0.9, 7), 0x5a3432, -2.3, 0.1, 0.8); put(scene, cone(1.9, 0.8, 7), 0x5a3432, 2.4, 0.05, 0.9);
  for (const [x, y, z, s] of [[-0.5, 1.02, 0.55, 0.26], [-1, 0.5, 0.9, 0.24], [1.3, 0.35, 1.2, 0.22], [-0.2, 0.42, 1.5, 0.2]]) put(scene, ball(s, 0), 0x6a4a50, x, y, z, x, y, z);
  const stuck = (x, y, z, tilt, long) => { // espada cravada
    const sword = new T.Group();
    put(sword, box(0.1, long, 0.04), 0x9aa8c8, 0, long / 2, 0); put(sword, box(0.44, 0.08, 0.08), 0x9a6a3a, 0, long, 0); put(sword, box(0.07, 0.3, 0.07), 0x5a3a2a, 0, long + 0.18, 0);
    sword.position.set(x, y, z); sword.rotation.set(0.1, 0.3, tilt); scene.add(sword);
  };
  stuck(-1.75, 0.35, 0.5, 0.3, 1); stuck(1.95, 0.25, 0.2, -0.25, 1.05); stuck(2.5, 0.2, 1, -0.5, 0.8);
  for (const [x, y, z, tilt] of [[-2.3, 0.2, 0, 0.18], [-1.4, 0.4, -0.6, -0.12], [1.5, 0.4, -0.8, 0.2]]) put(scene, tube(0.03, 0.03, 2.8, 4), 0x5a3a2a, x, y + 1.2, z, 0, 0, tilt);
  put(scene, tube(0.42, 0.42, 0.08, 10), 0xa01830, -1.15, 0.5, 1.15, 1.15, 0, 0.3); put(scene, ball(0.12, 1), 0xd79a2b, -1.15, 0.56, 1.24);
  put(scene, ball(0.24, 1), 0x6a7498, 1.02, 0.36, 1.55); put(scene, box(0.3, 0.07, 0.1), glow(0x140a1c), 1, 0.36, 1.78);

  // O Errante
  hero.update(0, 'stand');
  const { body, legs } = hero;
  const [left, right] = body.children.filter((part) => part.isGroup && Math.abs(part.position.x) === 0.5);
  const hood = body.children.find((part) => part.isGroup && part.position.y > 1.6);
  body.scale.setScalar(1.16);
  body.position.set(0, 0.94, 0.15);
  body.rotation.set(0, Math.PI + 0.42, 0);
  legs[0].rotation.set(0.1, 0, -0.2); legs[1].rotation.set(-0.12, 0, 0.26);
  // Armadura de verdade no retrato
  put(body, box(0.66, 0.44, 0.1), 0x9aa8c8, 0, 1.24, -0.23); put(body, box(0.08, 0.46, 0.05), 0x6a7498, 0, 1.22, -0.29);
  put(body, box(0.14, 0.9, 0.06), 0x5a3a2a, 0, 1.18, -0.3, 0, 0, 0.75); put(body, box(0.16, 0.16, 0.06), 0xd79a2b, 0, 0.8, -0.26);
  for (const side of [-1, 1]) { put(body, ball(0.24, 1), 0x9aa8c8, side * 0.5, 1.5, 0).scale.set(1.15, 0.8, 1); put(body, cone(0.08, 0.26, 5), 0xe8f0ff, side * 0.62, 1.68, 0, 0, 0, side * -0.5); put(body, box(0.3, 0.26, 0.08), 0x6a7498, side * 0.22, 0.66, -0.18); }
  // Tira a espada da mão: agora ela está cravada na frente dele, maior, com a mão em cima
  for (const part of left.children.slice(3)) part.removeFromParent();
  left.rotation.set(0.95, 0, 0.1);
  right.rotation.set(-0.18, 0, 0.42);
  hood.rotation.set(0.05, 0.12, 0);
  const cape = body.children.find((part) => part.geometry?.type === 'PlaneGeometry');
  const position = cape.geometry.attributes.position;
  const source = new T.PlaneGeometry(1.02, 1.3, 5, 6).attributes.position;
  for (let i = 0; i < position.count; i++) { // vento forte de lado
    const [x, y] = [source.getX(i), source.getY(i)];
    const down = (0.65 - y) / 1.3;
    position.setXYZ(i, x * (1 + down * 0.7) - down * down * 2.1, y + down * 0.62 + Math.sin(down * 5 + x * 3) * 0.1 * down, 0.1 + down * 0.5 + Math.sin(down * 6 + x * 4) * 0.12 * down);
  }
  position.needsUpdate = true;
  cape.geometry.computeVertexNormals();
  scene.add(body);
  body.updateMatrixWorld(true);
  const hand = new T.Vector3(0, -0.76, 0).applyMatrix4(left.matrixWorld);
  const blade = new T.Group();
  const long = hand.y - 0.55;
  put(blade, box(0.17, long, 0.06), glow(0xe8f0ff), 0, long / 2, 0); put(blade, box(0.06, long, 0.08), 0x9aa8c8, 0.01, long / 2, 0);
  put(blade, box(0.62, 0.11, 0.13), 0xd79a2b, 0, long - 0.3, 0); put(blade, box(0.09, 0.34, 0.09), 0x5a3a2a, 0, long - 0.1, 0); put(blade, ball(0.1, 1), 0xd79a2b, 0, long + 0.08, 0);
  blade.position.set(hand.x, 0.55, hand.z); blade.rotation.y = 0.25;
  scene.add(blade);

  for (let i = 0; i < 46; i++) { // brasas
    const s = 0.025 + random() * 0.035;
    put(scene, box(s, s, s), glow(random() < 0.5 ? 0xffc060 : 0xff7a2c), random() * 7 - 3.5, random() * 5.2, 2 - random() * 5);
  }
  return {
    scene, camera, update() {},
    palette: [0x140a1c, 0x2e1430, 0x4a1c2c, 0x6a2a2a, 0x94302a, 0xd8602c, 0xffa848, 0xffe0a0, 0x3a3f66, 0x6a7498, 0x9aa8c8, 0xe8f0ff, 0xa01830, 0xd42a40, 0x5a3a2a, 0x21e6ff]
  };
}
