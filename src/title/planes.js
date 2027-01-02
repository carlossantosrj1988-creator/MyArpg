// Os planos da abertura, montados peça por peça em 3D. Nenhum modelo pronto.
// Cada um devolve { scene, camera, palette, update(t) }. Unidades: 1 ≈ 1 metro.
import { buildFace, buildHood, FACE_COLORS } from './heroFace.js';
import { PYRO_LOOK, dressPyro } from './pyroBody.js';
import { getHold, buildProp } from './heroGrip.js';

let T; // módulo three, carregado só na abertura
export const useThree = (three) => { T = three; };
let who = 'errante'; // de quem é o boneco das próximas cenas
export const setWho = (id) => { who = id; };

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const lit = (color) => new T.MeshLambertMaterial({ color, flatShading: true });
const glow = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, fog: false });

function put(parent, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(geometry, typeof material === 'number' ? lit(material) : material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cone = (r, h, sides = 6) => new T.ConeGeometry(r, h, sides);
const tube = (top, bottom, h, sides = 7) => new T.CylinderGeometry(top, bottom, h, sides);
const ball = (r, detail = 1) => new T.IcosahedronGeometry(r, detail);

function stage({ sky, fog, sun, sunFrom, ambient, position, target, fov = 46 }) {
  const scene = new T.Scene();
  scene.background = new T.Color(sky);
  if (fog) scene.fog = new T.Fog(fog[0], fog[1], fog[2]);
  scene.add(new T.HemisphereLight(ambient[0], ambient[1], ambient[2]));
  const light = new T.DirectionalLight(sun[0], sun[1]);
  light.position.set(...sunFrom);
  scene.add(light);
  const camera = new T.PerspectiveCamera(fov, 1, 0.1, 100);
  const home = new T.Vector3(...position);
  const look = new T.Vector3(...target);
  // Balanço leve: é ele que mostra a profundidade
  const sway = (t, amount = 0.5) => {
    camera.position.set(home.x + Math.sin(t * 0.55) * amount, home.y + Math.sin(t * 0.37) * amount * 0.25, home.z);
    camera.lookAt(look);
  };
  sway(0, 0);
  return { scene, camera, sway };
}

function castle() {
  const { scene, camera, sway } = stage({
    sky: 0xf07a3c, fog: [0xe8683c, 14, 42], sun: [0xffc070, 2.6], sunFrom: [-6, 4, -8], ambient: [0xffb27a, 0x3a1438, 1.6], position: [0, 3.2, 13], target: [0, 4, 0]
  });
  put(scene, ball(4.2, 2), glow(0xffd98a), 5.6, 7.2, -24);
  for (const [x, h, z] of [[-9, 7, -16], [-3, 5, -18], [6, 8, -20], [12, 6, -16]]) put(scene, cone(6, h, 5), 0x9a3a38, x, h / 2 - 1, z, 0, x);
  put(scene, box(60, 1, 60), 0x5a2a30, 0, -0.5, 0);
  put(scene, cone(9, 3, 8), 0x6b3334, -0.5, 0.2, -3);
  const stone = 0x8a6470;
  const tower = (x, z, r, h, roof) => {
    put(scene, tube(r, r * 1.12, h), stone, x, h / 2 + 1, z);
    put(scene, tube(r * 1.25, r, 0.5), 0xa07a80, x, h + 1.1, z);
    put(scene, cone(r * 1.45, roof, 7), 0x4a2a6a, x, h + 1.3 + roof / 2, z);
    put(scene, box(0.3, 0.6, 0.1), glow(0xffd23f), x, h * 0.7 + 1, z + r + 0.05);
  };
  tower(-3, -3, 1, 4.6, 2.4); tower(2.2, -2, 0.9, 3.6, 2); tower(-0.4, -5, 1.4, 6.8, 3.2);
  put(scene, box(5, 2.6, 1.4), stone, -0.4, 2.2, -2.6);
  for (let i = 0; i < 6; i++) put(scene, box(0.5, 0.5, 1.5), 0xa07a80, -2.6 + i * 0.9, 3.7, -2.6);
  put(scene, box(1.2, 1.7, 0.2), 0x2a1024, -0.4, 1.7, -1.85);
  const flags = [[-3, 9.2, -3], [-0.4, 12, -5]].map(([x, y, z]) => {
    put(scene, box(0.08, 1.4, 0.08), 0x2a1024, x, y - 0.4, z);
    return put(scene, box(1.1, 0.5, 0.06), glow(0xe02848), x + 0.6, y, z);
  });
  // O dragão que ninguém explica
  const dragon = new T.Group();
  put(dragon, tube(0.12, 0.28, 2, 5), 0x3a1a3a, 0, 0, 0, 0, 0, Math.PI / 2);
  put(dragon, cone(0.24, 0.6, 5), 0x3a1a3a, 1.2, 0.05, 0, 0, 0, -Math.PI / 2);
  const wings = [1, -1].map((side) => {
    const pivot = new T.Group();
    put(pivot, box(0.9, 0.05, 1.6), 0x4a2040, 0, 0, side * 0.85);
    dragon.add(pivot);
    return [pivot, side];
  });
  scene.add(dragon);
  return {
    scene, camera, palette: [0x1c0a1e, 0x3a1434, 0x5a2a4a, 0x4a2a6a, 0x7a3a44, 0x8a6470, 0xb08a84, 0xa8442f, 0xe0603a, 0xf58a3e, 0xffb85a, 0xffe09a, 0xe02848, 0xffd23f],
    update(t) {
      sway(t);
      flags.forEach((flag, i) => { flag.rotation.y = Math.sin(t * 6 + i) * 0.4; });
      dragon.position.set(7 * Math.cos(t * 0.5), 9.5 + Math.sin(t * 1.3) * 0.5, -8 + 4 * Math.sin(t * 0.5));
      dragon.rotation.y = -t * 0.5 - Math.PI / 2;
      wings.forEach(([wing, side]) => { wing.rotation.x = side * Math.sin(t * 9) * 0.6; });
    }
  };
}

// A praia da primeira fase: tempo ruim, neblina, um casco encalhado e os canibais em volta do fogo
function beach({ empty = false } = {}) { // empty: sem os canibais, para o fundo das telas
  const random = seeded(31);
  const { scene, camera, sway } = stage({
    sky: 0x6e7c84, fog: [0x8a979c, 9, 34], sun: [0xe8eef0, 1.7], sunFrom: [-5, 9, 4], ambient: [0xb4c0c8, 0x4a463e, 1.5], position: [0, 3.1, 11.5], target: [0, 2.3, 0]
  });
  put(scene, box(90, 1, 60), 0x8f8870, 0, -0.5, -8);
  for (let i = 0; i < 26; i++) put(scene, box(1.2 + random() * 2.6, 0.04, 0.5 + random()), random() < 0.5 ? 0x77715e : 0xa39a7e, (random() - 0.5) * 20 - 2, 0.02, 7 - random() * 16, 0, random() * 0.6);
  // O mar entra pela direita
  const shore = (z) => 1.72 + (z + 6.93) * 0.141;
  const sea = put(scene, new T.BoxGeometry(44, 0.3, 46, 22, 1, 22), 0x3a525d, 23.5, 0, -10, 0, 0.14);
  const rest = sea.geometry.attributes.position.array.slice();
  const foam = Array.from({ length: 22 }, (_, i) => put(scene, box(0.9, 0.12, 1.25), glow(0xd6dedd), 0, 0.16, 8 - i * 1.15, 0, 0.14));
  // Casco
  const ship = new T.Group(); ship.position.set(4.3, 0.1, -3.4); ship.rotation.set(0.05, -0.5, -0.16); scene.add(ship);
  for (let i = 0; i < 9; i++) { const k = 1 - (Math.abs(i - 3.4) / 5.6) ** 2; for (const side of [-1, 1]) put(ship, box(0.2, 3.6 * k + 0.6, 0.2), 0x5a4a3a, -3.6 + i * 0.95, 1.5 * k, side * 1.35 * k, side * 0.34); }
  for (let row = 0; row < 5; row++) { const long = [7.6, 6.2, 5.2, 3.6, 2.2][row]; put(ship, box(long, 0.46, 0.14), row % 2 ? 0x46392c : 0x64523f, -3.9 + long / 2, 0.4 + row * 0.5, 1.02 + row * 0.17, -0.3); }
  put(ship, box(9, 0.36, 0.4), 0x46392c, 0.1, 0, 0); put(ship, tube(0.16, 0.24, 6.4, 6), 0x46392c, -0.6, 3.4, 0, 0.1, 0, 0.3);
  const sail = put(ship, new T.PlaneGeometry(2.4, 2.1, 5, 4), new T.MeshLambertMaterial({ color: 0xa8a490, side: T.DoubleSide, flatShading: true }), -1.9, 4.5, 0.1, 0, 0.2, 0.3);
  const cloth = sail.geometry.attributes.position.array.slice();
  // Acampamento
  for (const [x, z, size] of [[-6.2, -3.6, 1.15], [-3.4, -6.4, 1], [-8.4, -7.4, 1.2]]) {
    put(scene, cone(1.7 * size, 3 * size, 7), 0x7a6248, x, 1.5 * size, z);
    put(scene, cone(0.6 * size, 1.7 * size, 3), glow(0x15131a), x + 0.2, 0.75 * size, z + 1.15 * size, -0.3, Math.PI / 3);
    for (let i = 0; i < 3; i++) put(scene, tube(0.05, 0.05, 1.2, 4), 0x46392c, x + (i - 1) * 0.12, 3.2 * size, z, (i - 1) * 0.3, 0, (i - 1) * 0.3);
  }
  // Caveira na estaca, de perto
  const pole = new T.Group(); pole.position.set(-4.3, 0, 4.6); pole.rotation.z = 0.06; scene.add(pole);
  put(pole, tube(0.09, 0.13, 3, 6), 0x46392c, 0, 1.5, 0); put(pole, box(1.5, 0.1, 0.1), 0x46392c, 0, 2.2, 0, 0, 0, 0.1);
  const skull = put(pole, box(0.62, 0.56, 0.56), 0xd8d0b4, 0, 3.05, 0); put(skull, box(0.42, 0.2, 0.36), 0xcfc6a8, 0, -0.34, 0.08);
  for (const side of [-1, 1]) { put(skull, box(0.16, 0.16, 0.04), glow(0x15131a), side * 0.15, 0.02, 0.29); put(skull, cone(0.09, 0.7, 5), 0xcfc6a8, side * 0.42, 0.34, 0, 0, 0, side * -0.7); }
  const rags = [-1, 1].map((side) => put(pole, box(0.14, 0.9, 0.05), 0x8a2f2a, side * 0.66, 1.75, 0.06));
  // Os canibais em volta do fogo: só os olhos brilham
  const folk = [[-2.6, -0.6, 0.5], [-0.3, -1.4, -0.5], [-1.9, -2.9, 0.1]].map(([x, z, turn], i) => {
    const one = new T.Group(); one.position.set(x, 0, z); one.rotation.y = turn; one.visible = !empty; scene.add(one);
    const skin = [0x8f8c7c, 0x857c6c, 0x9a9686][i];
    for (const side of [-1, 1]) put(one, box(0.26, 0.85, 0.28), 0x6a6658, side * 0.2, 0.42, 0);
    put(one, box(0.72, 0.3, 0.42), [0x6a5138, 0x7a2c28, 0x3f5a50][i], 0, 0.92, 0); put(one, box(0.8, 0.72, 0.42), skin, 0, 1.38, 0);
    const head = put(one, box(0.44, 0.44, 0.44), skin, 0, 1.98, 0.04); put(head, box(0.5, 0.2, 0.5), [0xd8d0b4, 0xa8481e, 0x4a6a48][i], 0, 0.27, 0);
    for (const side of [-1, 1]) put(head, box(0.1, 0.08, 0.03), glow(0xffd84a), side * 0.12, 0.02, 0.23);
    const arm = new T.Group(); arm.position.set(-0.52, 1.62, 0); one.add(arm);
    put(arm, box(0.2, 0.75, 0.22), skin, 0, -0.34, 0); put(arm, tube(0.16, 0.06, 1.3, 6), 0x6a4a30, 0, -0.8, 0.5, 1.9);
    put(one, box(0.2, 0.75, 0.22), skin, 0.52, 1.28, 0);
    return { one, head, arm };
  });
  for (let i = 0; i < 7; i++) put(scene, ball(0.24, 0), 0x6e7270, -1.5 + Math.cos(i * 0.9) * 0.7, 0.1, 0.5 + Math.sin(i * 0.9) * 0.6);
  const flames = Array.from({ length: 6 }, (_, i) => put(scene, box(0.26, 0.26, 0.26), glow([0xfff0b0, 0xffc62a, 0xff7a2c][i % 3]), -1.5, 0.4, 0.5));
  const lamp = new T.PointLight(0xff8a3c, 16, 9, 1.3); lamp.position.set(-1.5, 1.2, 1); scene.add(lamp);
  const mist = Array.from({ length: 7 }, (_, i) => put(scene, new T.PlaneGeometry(15, 1.5), glow(0xb8c4c8, 0.24), 0, 0.7 + (i % 3) * 0.7, 6 - i * 2.3));
  const rain = Array.from({ length: 34 }, () => [put(scene, box(0.03, 0.5, 0.03), glow(0xc8d8de, 0.5), 0, 0, 0, 0, 0, -0.14), random() * 18 - 9, random() * 9, random() * 9 - 1]);
  return {
    scene, camera, palette: [0x15131a, 0x26303a, 0x34454f, 0x4a5f66, 0x6c8186, 0x8fa0a4, 0xb4c0c2, 0xd6dedd, 0x35312b, 0x4f463a, 0x6a5a46, 0x857b64, 0xa39a7e, 0xbcb294, 0xd8d0b4, 0x8a2f2a, 0xff7a2c, 0xffc62a, 0xfff0b0, 0x4a6a48],
    update(t) {
      sway(t, 0.6);
      const waves = sea.geometry.attributes.position;
      for (let i = 0; i < waves.count; i++) if (rest[i * 3 + 1] > 0) waves.setY(i, 0.15 + Math.sin(rest[i * 3] * 0.9 + t * 1.3) * 0.12 + Math.sin(rest[i * 3 + 2] * 0.7 - t) * 0.1);
      waves.needsUpdate = true; sea.geometry.computeVertexNormals();
      foam.forEach((piece, i) => { piece.position.x = shore(piece.position.z) - 0.1 + Math.sin(t * 0.9 + i * 0.5) * 0.45; piece.scale.x = 0.7 + Math.sin(t * 1.4 + i) * 0.3; });
      const wind = sail.geometry.attributes.position;
      for (let i = 0; i < wind.count; i++) wind.setZ(i, Math.sin(t * 4 + cloth[i * 3] * 2 + cloth[i * 3 + 1]) * 0.2 * (1.1 - cloth[i * 3 + 1]));
      wind.needsUpdate = true; sail.geometry.computeVertexNormals();
      rags.forEach((rag, i) => { rag.rotation.z = Math.sin(t * 3 + i) * 0.25 - 0.2; });
      folk.forEach(({ one, head, arm }, i) => { one.position.y = Math.abs(Math.sin(t * 1.6 + i)) * 0.05; head.rotation.y = Math.sin(t * 0.6 + i * 2) * 0.5; arm.rotation.x = Math.max(0, Math.sin(t * 1.1 + i * 1.7)) ** 6 * -2.2; });
      flames.forEach((flame, i) => { const life = (t * 1.3 + i / 6) % 1; flame.position.set(-1.5 + Math.sin(i * 2.3 + t * 4) * 0.25 * (1 - life), 0.25 + life * 1.3, 0.5); flame.scale.setScalar(1.3 - life); });
      lamp.intensity = 16 + Math.sin(t * 11) * 3;
      mist.forEach((layer, i) => { layer.position.x = ((t * (0.35 + i % 3 * 0.16) + i * 4.1) % 20) - 10; });
      rain.forEach(([drop, x, y, z]) => drop.position.set(x + ((t * 2) % 1) * 0.3, 8 - ((y + t * 11) % 9), z));
    }
  };
}

function space() {
  const random = seeded(12);
  const { scene, camera, sway } = stage({
    sky: 0x05060f, sun: [0xfff0d8, 3], sunFrom: [6, 5, 5], ambient: [0x3a4a8a, 0x120a20, 0.9], position: [0, 0, 11], target: [0, 0, 0], fov: 52
  });
  const stars = Array.from({ length: 70 }, () => put(scene, box(0.09, 0.09, 0.09), glow(random() < 0.2 ? 0x9ad0ff : 0xffffff), (random() - 0.5) * 34, (random() - 0.5) * 34, -14 - random() * 6));
  const planet = put(scene, ball(4.6, 3), 0xc0603a, -2.6, -4.6, -7);
  for (const [y, color] of [[1.2, 0xe89a5a], [-0.6, 0x8a3a3a], [2.6, 0xf0b878]]) put(planet, tube(Math.sqrt(21.6 - y * y), Math.sqrt(21.6 - y * y), 0.5, 20), color, 0, y, 0);
  put(scene, new T.RingGeometry(5.8, 7.8, 40), new T.MeshBasicMaterial({ color: 0xe8c89a, side: T.DoubleSide, fog: false }), -2.6, -4.6, -7, 1.12, 0.3, 0);
  // Cruzador: um martelo voador, desenho nosso
  const cruiser = new T.Group();
  put(cruiser, box(6, 0.8, 1.3), 0x8a94aa, 0, 0, 0);
  put(cruiser, box(1.5, 2.2, 2), 0x6c7690, 2.6, 0, 0);
  put(cruiser, box(2, 0.7, 0.8), 0xa8b2c8, -0.5, 0.7, 0);
  for (let i = 0; i < 6; i++) put(cruiser, box(0.2, 0.14, 0.1), glow(0x7ae0ff), -2 + i * 0.6, 0.1, 0.68);
  put(cruiser, box(0.4, 1.3, 1.2), glow(0x5ac8ff), 3.5, 0, 0);
  cruiser.position.set(2, 3.6, -4);
  cruiser.rotation.set(0.15, 0.35, 0.06);
  scene.add(cruiser);
  const fighter = (color, engine) => {
    const group = new T.Group();
    put(group, cone(0.3, 1.6, 5), color, 0, 0, 0, 0, 0, -Math.PI / 2);
    put(group, box(0.7, 0.08, 1.8), color, -0.4, 0, 0);
    put(group, box(0.3, 0.3, 0.3), glow(engine), -0.95, 0, 0);
    scene.add(group);
    return group;
  };
  const hunter = fighter(0xc8d0e4, 0x5ac8ff);
  const prey = fighter(0xd0583a, 0xffb040);
  for (const ship of [hunter, prey]) ship.scale.setScalar(1.35);
  const shots = Array.from({ length: 4 }, () => put(scene, box(0.9, 0.12, 0.12), glow(0x7aff6a)));
  const blast = put(scene, ball(0.7, 0), glow(0xffd23f), 0, 0, -50);
  return {
    scene, camera, palette: [0x05060f, 0x10142e, 0x2a3050, 0x4a5474, 0x6c7690, 0xa0acc6, 0xe8eeff, 0x5a2438, 0x9a4434, 0xd0703e, 0xf0b878, 0x5ac8ff, 0x7aff6a, 0xffd23f],
    update(t) {
      sway(t, 0.6);
      planet.rotation.y = t * 0.1;
      stars.forEach((star, i) => { star.visible = (Math.floor(t * 3) + i * 7) % 23 !== 0; });
      const course = (time, lag) => [(((time * 3.4 - lag) % 22) + 22) % 22 - 11, Math.sin(time * 1.4 - lag * 0.4) * 1.5 + 0.4, 1];
      const place = (ship, lag) => {
        const [x, y, z] = course(t, lag);
        ship.position.set(x, y, z);
        ship.rotation.set(Math.sin(t * 2 - lag) * 0.7, 0, Math.cos(t * 1.4 - lag * 0.4) * 0.35);
      };
      place(prey, 0);
      place(hunter, 4);
      shots.forEach((shot, i) => {
        const p = (t * 1.6 + i / 4) % 1;
        shot.position.lerpVectors(hunter.position, prey.position, p);
        shot.visible = prey.position.x > hunter.position.x;
      });
      const beat = t % 2.4;
      blast.position.set(3.4 - Math.floor(t / 2.4) % 3 * 1.6, 3.4, -2.8);
      blast.scale.setScalar(beat < 0.4 ? 0.3 + beat * 3.5 : 0.001);
    }
  };
}

function crimeCity() {
  const random = seeded(5);
  const { scene, camera, sway } = stage({
    sky: 0xff6f9c, fog: [0xff8aa0, 16, 46], sun: [0xffc08a, 2.4], sunFrom: [-4, 5, -6], ambient: [0xffb0c8, 0x40205a, 1.9], position: [0.8, 3.4, 11.5], target: [-0.3, 2.3, 0]
  });
  put(scene, ball(5, 2), glow(0xfff0a8), -3, 5.2, -34);
  for (let i = 0; i < 14; i++) {
    const h = 4 + random() * 9;
    put(scene, box(2.4, h, 2), [0x8a3a86, 0xa84a8a, 0x6a2f7a][i % 3], -17 + i * 2.6, h / 2, -19 - random() * 5);
  }
  put(scene, box(80, 0.1, 5.4), 0x3a2448, 0, 0, 0);
  put(scene, box(80, 0.2, 14), 0xe8a878, 0, -0.1, -9.6);
  put(scene, box(80, 0.2, 8), 0xe8a878, 0, -0.1, 6.6);
  const dashes = Array.from({ length: 12 }, (_, i) => put(scene, box(1.4, 0.06, 0.18), glow(0xffe08a), i * 3 - 18, 0.08, 0));
  const palms = Array.from({ length: 5 }, () => {
    const palm = new T.Group();
    for (let i = 0; i < 5; i++) put(palm, tube(0.16, 0.2, 1.1, 5), 0x6a3a40, i * i * 0.04, 0.5 + i, 0, 0, 0, -0.08 * i);
    for (let i = 0; i < 7; i++) {
      const leaf = new T.Group();
      leaf.position.set(0.7, 5.1, 0);
      leaf.rotation.y = i * 0.9;
      put(leaf, box(1.2, 0.08, 0.34), 0x2a7a5a, 0.6, 0.12, 0, 0, 0, 0.1);
      put(leaf, box(1, 0.08, 0.26), 0x1f5f4c, 1.55, -0.18, 0, 0, 0, -0.6);
      palm.add(leaf);
    }
    scene.add(palm);
    return palm;
  });
  const car = (body, roof) => {
    const group = new T.Group();
    put(group, box(3.4, 0.55, 1.5), body, 0, 0.6, 0);
    put(group, box(1.6, 0.5, 1.3), roof, -0.2, 1.1, 0);
    put(group, box(1.3, 0.34, 1.34), glow(0x8ad8ff), -0.2, 1.1, 0);
    const wheels = [[-1.1, 0.78], [1.1, 0.78], [-1.1, -0.78], [1.1, -0.78]].map(([x, z]) => put(group, tube(0.36, 0.36, 0.2, 6), 0x140a1c, x, 0.36, z, Math.PI / 2));
    put(group, box(0.1, 0.2, 1.2), glow(0xfff4c0), 1.72, 0.65, 0);
    put(group, box(0.1, 0.2, 1.2), glow(0xff2a3c), -1.72, 0.65, 0);
    scene.add(group);
    return { group, wheels };
  };
  const runaway = car(0xffd21f, 0xe0a010);
  put(runaway.group, box(0.3, 0.1, 1.6), 0xe0a010, -1.6, 1.15, 0);
  const police = car(0xe8ecff, 0x20264a);
  put(police.group, box(1.5, 0.56, 1.54), 0x20264a, 0, 0.6, 0);
  const red = put(police.group, box(0.3, 0.22, 0.5), glow(0xff1f3a), -0.2, 1.48, 0.32);
  const blue = put(police.group, box(0.3, 0.22, 0.5), glow(0x2a6bff), -0.2, 1.48, -0.32);
  const siren = new T.PointLight(0xff1f3a, 30, 9);
  scene.add(siren);
  return {
    scene, camera, palette: [0x140a1c, 0x3a2448, 0x20264a, 0x6a2f7a, 0xa84a8a, 0xff6f9c, 0xffa08a, 0xe8a878, 0xffe08a, 0xffd21f, 0xe8ecff, 0x1f5f4c, 0x2a9a6a, 0x8ad8ff, 0xff1f3a, 0x2a6bff],
    update(t) {
      sway(t, 0.4);
      const loop = (x, size) => ((x % size) + size) % size - size / 2;
      dashes.forEach((dash, i) => { dash.position.x = loop(i * 3 - t * 11, 36); });
      palms.forEach((palm, i) => { palm.position.set(loop(i * 7 - t * 8, 35), 0, -4 - (i % 2)); });
      runaway.group.position.set(1.75 + Math.sin(t * 0.8) * 0.5, Math.abs(Math.sin(t * 13)) * 0.05, 0.6);
      runaway.group.rotation.y = Math.sin(t * 0.8 + 1.5) * 0.12;
      police.group.position.set(-2.5 + Math.sin(t * 0.6 + 1) * 0.5, Math.abs(Math.sin(t * 11)) * 0.05, -0.5);
      for (const wheel of [...runaway.wheels, ...police.wheels]) wheel.rotation.y = t * 14;
      const on = Math.floor(t * 6) % 2 === 0;
      red.visible = on; blue.visible = !on;
      siren.color.set(on ? 0xff1f3a : 0x2a6bff);
      siren.position.set(police.group.position.x, 2.3, 1);
    }
  };
}

// clear: deixa o chão da frente livre, para a seleção de personagem
function cheeseVillage({ clear = false } = {}) {
  const random = seeded(31);
  const { scene, camera, sway } = stage({
    sky: 0x7fd0f2, fog: [0x9adcf0, 20, 60], sun: [0xfff2c8, 2.6], sunFrom: [5, 9, 6], ambient: [0xd8f4ff, 0x3a6a3a, 1.7], position: [0, 3, 12], target: [0, 2.9, 0]
  });
  for (const [x, z, r, color] of [[-9, -14, 9, 0x5cae52], [8, -16, 11, 0x6cc05a], [0, -9, 8, 0x4f9e4a]]) put(scene, ball(r, 2), color, x, -r * 0.62, z);
  put(scene, box(80, 1, 30), 0x62b850, 0, -0.5, 4);
  const house = (x, z, turn, wall) => {
    const group = new T.Group();
    put(group, box(2.2, 1.6, 1.8), wall, 0, 0.8, 0);
    put(group, tube(0, 1.9, 1.3, 4), 0xb04a34, 0, 2.2, 0, 0, Math.PI / 4);
    put(group, box(0.5, 0.95, 0.1), 0x5a3420, -0.4, 0.48, 0.92);
    put(group, box(0.5, 0.45, 0.1), glow(0xffe89a), 0.5, 0.9, 0.92);
    put(group, box(0.3, 0.9, 0.3), 0x8a7a70, 0.6, 2.5, -0.2);
    group.position.set(x, 0, z);
    group.rotation.y = turn;
    scene.add(group);
  };
  house(-2.9, 0.4, 0.3, 0xf4e4c0); house(3.4, -3, -0.4, 0xe8d0b0); house(-0.4, -5, 0.1, 0xf4e4c0);
  // O queijo é o orgulho da vila
  const cheese = new T.Group();
  put(cheese, tube(1.8, 1.8, 1.6, 18), 0xffc832, 0, 0.8, 0);
  for (const [a, y, r] of [[1.2, 0.9, 0.24], [2, 0.45, 0.3], [2.9, 0.85, 0.2], [0.8, 0.4, 0.17], [3.6, 0.5, 0.26]]) put(cheese, ball(r, 1), 0xd08a10, Math.sin(a - 2) * 1.76, y * 1.25, Math.cos(a - 2) * 1.76);
  for (const [x, z, r] of [[0.5, 0.6, 0.25], [-0.7, 0.2, 0.3], [0.1, -0.7, 0.2]]) put(cheese, ball(r, 1), 0xd08a10, x, 1.56, z);
  cheese.position.set(...(clear ? [0.7, 0, -1.6] : [1.5, 0, 3.4]));
  scene.add(cheese);
  put(scene, tube(0.7, 1.1, 4, 7), 0xf0e6d2, -4, 2, -5);
  put(scene, cone(1, 1.2, 7), 0xb04a34, -4, 4.6, -5);
  const mill = new T.Group();
  for (let i = 0; i < 4; i++) {
    const arm = new T.Group();
    arm.rotation.z = i * Math.PI / 2;
    put(arm, box(0.5, 2.6, 0.08), 0xfff6e0, 0, 1.5, 0);
    mill.add(arm);
  }
  mill.position.set(-4, 4, -3.8);
  scene.add(mill);
  const clouds = Array.from({ length: 4 }, (_, i) => {
    const cloud = new T.Group();
    for (let j = 0; j < 4; j++) put(cloud, ball(0.9 + random() * 0.5, 1), glow(j % 2 ? 0xffffff : 0xe4f6ff), j * 1.1, random() * 0.4, 0);
    cloud.position.set(0, 8 + i, -13 - i * 2);
    scene.add(cloud);
    return cloud;
  });
  const smoke = Array.from({ length: 4 }, () => put(scene, box(0.3, 0.3, 0.3), glow(0xf0f4f8)));
  const sheep = new T.Group();
  put(sheep, ball(0.48, 1), 0xffffff, 0, 0.62, 0).scale.x = 1.3;
  put(sheep, box(0.32, 0.32, 0.3), 0x3a3038, 0.68, 0.7, 0);
  for (const x of [-0.3, 0.3]) put(sheep, box(0.12, 0.4, 0.3), 0x3a3038, x, 0.18, 0);
  scene.add(sheep);
  return {
    scene, camera, palette: [0x3a2420, 0x5a3420, 0xb04a34, 0x8a7a70, 0x357a3a, 0x4f9e4a, 0x6cc05a, 0xa0dc74, 0x7fd0f2, 0xc0ecfa, 0xffffff, 0xf4e4c0, 0xb87410, 0xe8a820, 0xffd040, 0xffe89a],
    update(t) {
      sway(t);
      mill.rotation.z = t * 0.9;
      clouds.forEach((cloud, i) => { cloud.position.x = ((t * (0.5 + i * 0.15) + i * 9) % 34) - 17; });
      smoke.forEach((puff, i) => {
        const p = (t * 0.35 + i / 4) % 1;
        puff.position.set(-2.3 + p * 0.9, 3 + p * 2.4, 0.2);
        puff.scale.setScalar(0.6 + p * 1.6);
      });
      sheep.position.set(-1.9 + Math.sin(t * 0.35) * 0.9, Math.abs(Math.sin(t * 5)) * 0.16, clear ? 1.6 : 4.8);
      sheep.rotation.y = Math.cos(t * 0.35) > 0 ? 0 : Math.PI;
    }
  };
}

function neonCity() {
  const random = seeded(909);
  const { scene, camera, sway } = stage({
    sky: 0x140c3c, fog: [0x2a1460, 10, 46], sun: [0x8a6aff, 1.4], sunFrom: [3, 8, 4], ambient: [0x5a4ad0, 0x10062a, 1.6], position: [0, 4.4, 12], target: [0, 5.4, 0]
  });
  const signs = [0x21e6ff, 0xff3fd0, 0xffe14a, 0x5affb0];
  put(scene, box(60, 0.2, 60), 0x0c0824, 0, -0.1, 0);
  put(scene, box(3.4, 0.05, 60), glow(0x3a1a7a), 0, 0.03, 0);
  const blinking = [];
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const h = 6 + random() * 11;
    const w = 2.4 + random() * 1.3;
    const x = side * (3.6 + random() * 1.6);
    const z = 4 - i * 4.4;
    put(scene, box(w, h, 3), [0x1c1450, 0x261a66, 0x150e40][i % 3], x, h / 2, z);
    for (let y = 1; y < h - 1; y += 0.9) for (let k = -1; k <= 1; k++) {
      if (random() < 0.42) put(scene, box(0.34, 0.3, 0.1), glow(random() < 0.7 ? 0x21c8ff : 0xffb8f0), x + k * w * 0.28, y, z + 1.52);
    }
    if (i < 5) blinking.push(put(scene, box(0.2, 2.2 + random() * 1.6, 1), glow(signs[(i + (side > 0)) % 4]), x - side * (w / 2 + 0.2), h * 0.5, z + 1));
  }
  put(scene, tube(1.5, 2.1, 17, 6), 0x261a66, 0, 8.5, -24);
  const ring = put(scene, new T.TorusGeometry(2.6, 0.22, 5, 18), glow(0xff3fd0), 0, 14, -23, 1.2);
  const hologram = new T.Group();
  put(hologram, new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: 0x5affe0, wireframe: true }), 0, 0, 0);
  put(hologram, new T.OctahedronGeometry(0.5), glow(0xffffff), 0, 0, 0);
  hologram.position.set(0, 4.8, -6);
  scene.add(hologram);
  const traffic = Array.from({ length: 6 }, (_, i) => {
    const car = new T.Group();
    put(car, box(0.8, 0.26, 0.5), 0x8a90c0, 0, 0, 0);
    put(car, box(0.2, 0.16, 0.44), glow(i % 2 ? 0xff4a5a : 0xfff0b0), i % 2 ? -0.45 : 0.45, 0, 0);
    scene.add(car);
    return car;
  });
  const rain = Array.from({ length: 40 }, () => put(scene, box(0.03, 0.5, 0.03), glow(0x8ac8ff, 0.6), (random() - 0.5) * 12, random() * 14, 2 + random() * 6));
  return {
    scene, camera, palette: [0x07041a, 0x140c3c, 0x1c1450, 0x2a1a6e, 0x3a1a7a, 0x5a34b0, 0x8a90c0, 0x21a0e0, 0x21e6ff, 0x5affb0, 0xff3fd0, 0xffb8f0, 0xffe14a, 0xff4a5a, 0xffffff],
    update(t) {
      sway(t, 0.7);
      ring.rotation.z = t; ring.rotation.y = Math.sin(t * 0.7) * 0.4;
      hologram.rotation.y = t * 1.4; hologram.position.y = 4.8 + Math.sin(t * 1.6) * 0.3;
      blinking.forEach((sign, i) => { sign.visible = i % 4 !== 1 || Math.sin(t * 9 + i * 3) + Math.sin(t * 2.3 + i) > -0.6; });
      traffic.forEach((car, i) => {
        const p = ((t * (0.16 + (i % 3) * 0.04) + i * 0.29) % 1) * 2 - 1;
        car.position.set((i % 2 ? -p : p) * 11, 5.6 + (i % 4) * 1.5, -3 - i * 2.5);
        car.rotation.y = i % 2 ? Math.PI : 0;
      });
      rain.forEach((drop, i) => { drop.position.y = 14 - ((t * 16 + i * 3.7) % 14); });
    }
  };
}

// O Errante, de costas, olhando os planos.
const WALK_SPEED = Math.PI * 2; // um ciclo de passos por segundo

const ERRANTE_LOOK = { leg: 0x2a2a4a, boot: 0x5a3a2a, body: 0x3a3f66, belt: 0x7a5030, pad: 0x9aa8c8, glove: 0x7a5030 };

// O personagem: o mesmo corpo e os mesmos movimentos, com a roupa de cada um
function wanderer() {
  const pyro = who === 'piromante';
  const look = pyro ? PYRO_LOOK : ERRANTE_LOOK;
  const { scene, camera } = stage({
    sky: 0x000000, sun: [0xffffff, 2.4], sunFrom: [-4, 6, 5], ambient: [0x9ab0ff, 0x30204a, 1.7], position: [0, 1.25, 6.4], target: [0, 1.05, 0], fov: 27
  });
  scene.background = null;
  const body = new T.Group();
  const legs = [-0.2, 0.2].map((x) => {
    const leg = new T.Group();
    leg.position.set(x, 0.75, 0);
    put(leg, box(0.24, 0.62, 0.26), look.leg, 0, -0.3, 0);
    put(leg, box(0.28, 0.22, 0.38), look.boot, 0, -0.64, -0.05);
    body.add(leg);
    return leg;
  });
  put(body, box(pyro ? 0.66 : 0.74, 0.72, pyro ? 0.38 : 0.42), look.body, 0, 1.1, 0);
  put(body, box(pyro ? 0.72 : 0.8, 0.12, pyro ? 0.44 : 0.46), look.belt, 0, 0.8, 0);
  const arms = [-1, 1].map((side) => {
    const arm = new T.Group();
    arm.position.set(side * 0.5, 1.4, 0);
    put(arm, box(0.24, 0.24, 0.32), look.pad, 0, 0, 0);
    put(arm, box(pyro ? 0.17 : 0.19, 0.56, pyro ? 0.19 : 0.22), look.body, side * 0.04, -0.36, 0);
    put(arm, box(0.2, 0.18, 0.24), look.glove, side * 0.04, -0.7, 0);
    body.add(arm);
    return arm;
  });
  // Espada de um lado e pistola de laser do outro: a mistura do jogo
  const parts = { T, put, box, tube, ball, glow };
  const sword = pyro ? [
    put(arms[0], tube(0.035, 0.045, 0.8, 5), 0x8a5a34, -0.06, -1.15, -0.05), put(arms[0], ball(0.13, 0), glow(0xffa030), -0.06, -1.6, -0.05), put(arms[0], ball(0.07, 0), glow(0xfff0a0), -0.06, -1.66, -0.1)
  ] : [
    put(arms[0], box(0.08, 1.15, 0.12), glow(0xe8f0ff), -0.06, -1.35, -0.05, 0.12),
    put(arms[0], box(0.12, 0.09, 0.46), 0xd79a2b, -0.06, -0.8, 0)
  ];
  const gun = pyro ? [] : [
    put(arms[1], box(0.12, 0.34, 0.14), 0x20243a, 0.06, -0.92, 0),
    put(arms[1], box(0.1, 0.1, 0.12), glow(0x21e6ff), 0.06, -1.1, 0)
  ];
  // O irmão é o mesmo corpo em outra cor; a arma dele não muda
  const toBlue = (color) => {
    const { h, s, l } = color.getHSL({});
    return (h > 0.9 || h < 0.03) && s > 0.35 ? color.setHSL(h > 0.5 ? h - 0.37 : h + 0.63, s, l * 1.15) : color;
  };
  let own = null;
  function tint(twin) {
    if (!own) { own = new Map(); body.traverse(({ material }) => { if (material?.color && !material.vertexColors) own.set(material, material.color.clone()); }); }
    for (const [material, color] of own) { material.color.copy(color); if (twin) toBlue(material.color); }
  }
  const tintHex = (hex, twin) => twin ? toBlue(new T.Color(hex)).getHex() : hex;
  // Armas de verdade, no lugar das de sempre. held: o que está em cada mão e como
  let held = null;
  const axis = new T.Vector3(0, -1, 0);
  const ARM = 0.72; // do ombro à mão; estica um pouco para alcançar o cano
  const reach = (i, [x, y, z]) => {
    const way = new T.Vector3(x, y, z).sub(arms[i].position);
    arms[i].scale.y = Math.min(1.35, Math.max(1, way.length() / ARM));
    arms[i].quaternion.setFromUnitVectors(axis, way.normalize());
  };
  // Aponta a arma: to é para onde ela vai, up o lado de cima do desenho dela
  function aim(prop, way, above) {
    const to = new T.Vector3(...way).normalize();
    const up = new T.Vector3(...(above ?? [-to.y, to.x, 0]));
    up.sub(to.clone().multiplyScalar(up.dot(to))).normalize();
    prop.quaternion.setFromRotationMatrix(new body.matrix.constructor().makeBasis(to, up, to.clone().cross(up)));
    return to;
  }
  // Na luta, visto de cima. step: 'stand' | 'walk' | 'strike' | 'back' | 'shoot' | 'fall'. t de 0 a 1, e o andar emenda.
  function fight(t, step) {
    const turn = t * Math.PI * 2, walking = step === 'walk';
    const position = cape.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const [x, y] = [rest[i * 3], rest[i * 3 + 1]], down = (0.65 - y) / 1.3;
      const wind = Math.sin(turn - down * 3 + x * 2.4) * down;
      position.setXYZ(i, x * (1 + down * 0.3) + wind * 0.05, y + (walking ? down * 0.34 : 0), wind * (walking ? 0.14 : 0.05) + down * (walking ? 0.62 : 0.16));
    }
    position.needsUpdate = true;
    cape.computeVertexNormals();
    const stride = Math.sin(turn) * (walking ? 0.8 : 0);
    legs[0].rotation.x = stride + (walking ? 0 : 0.14); legs[1].rotation.x = -stride - (walking ? 0 : 0.14);
    body.position.y = walking ? Math.abs(Math.cos(turn)) * 0.07 : 0;
    hood.rotation.set(0, 0, 0);
    arms.forEach((arm, i) => { arm.scale.y = 1; arm.rotation.set((i ? 1 : -1) * stride * 0.6, 0, (i ? 1 : -1) * 0.14); });
    const bob = walking ? Math.sin(turn * 2) * 0.03 : 0;
    const swinging = step === 'strike' || step === 'back' ? (step === 'back' && held?.[1] && !held[1].free ? 1 : 0) : -1;
    const ease = (v) => v * v * (3 - 2 * v), part = (from, to) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))));
    if (swinging >= 0 || step === 'shoot') { legs[0].rotation.x = 0.45 * part(0, 0.5); legs[1].rotation.x = -0.45 * part(0, 0.5); }
    (held ?? []).forEach((one, i) => {
      if (!one) return;
      let at = [one.at[0], one.at[1] + bob, one.at[2]], to = one.to.toArray(), up = one.up;
      if (i === swinging) { // um arco largo na frente do corpo; o segundo golpe volta pelo outro lado
        const side = step === 'back' ? 1 : -1;
        const angle = side * (2.1 - part(0.2, 0.62) * 3.7);
        const dir = [Math.sin(angle), 0.42 - part(0.2, 0.55) * 0.5, -Math.cos(angle)];
        at = [dir[0] * 0.6, 1.08 + dir[1] * 0.3, dir[2] * 0.6]; to = dir; up = [Math.cos(angle) * side, 0, Math.sin(angle) * side];
        hood.rotation.y = -angle * 0.15;
      } else if (step === 'shoot' && !one.free) { // coice
        const kick = Math.sin(Math.min(1, t * 1.6) * Math.PI);
        at = [at[0], at[1] + kick * 0.05, at[2] + kick * 0.2]; to = [to[0], to[1] + kick * 0.34, to[2]];
      }
      one.prop.position.set(...at);
      aim(one.prop, to, up);
      if (!one.free) reach(i, at);
      if (one.other) { const way = new T.Vector3(...to).normalize(); reach(1 - i, at.map((value, n) => value + way.getComponent(n) * one.other)); }
    });
    if (swinging >= 0 && !held?.[swinging]) { arms[swinging].rotation.x = 1.7 * part(0.15, 0.45) * (1 - part(0.6, 1)) - 0.3; } // no soco
  }
  function hold(main, off, two) {
    for (const one of held ?? []) if (one) { body.remove(one.prop); one.prop.geometry.dispose(); one.prop.material.dispose(); }
    for (const part of [...sword, ...gun]) part.parent?.remove(part);
    for (const arm of arms) { arm.scale.y = 1; arm.rotation.set(0, 0, 0); }
    held = getHold(main?.base, off?.base, two).map((one, i) => {
      if (!one) return null;
      const prop = buildProp(T, [main, off][i].pixels, one.shape);
      const to = aim(prop, one.to, one.up);
      body.add(prop);
      return { ...one, to, prop };
    });
    return held.find((one) => one?.view)?.view ?? 0.28; // quanto o corpo vira para mostrar a arma
  }
  const hood = new T.Group();
  hood.position.set(0, 1.62, 0);
  const cape = pyro ? new T.PlaneGeometry(0.86, 0.92, 5, 6) : new T.PlaneGeometry(1.02, 1.3, 5, 6);
  let dress = null;
  if (pyro) dress = dressPyro(parts, { body, hood, arms, legs, cape });
  else {
    hood.add(...buildHood(T));
    const face = buildFace(T);
    face.position.set(0, 0.29, -0.2);
    hood.add(face);
    put(body, box(0.56, 0.14, 0.5), 0xb01830, 0, 1.42, -0.03); // o pano enrolado no pescoço
    put(body, cape, new T.MeshLambertMaterial({ color: 0xd42a40, side: T.DoubleSide, flatShading: true }), 0, 0.92, 0.27);
  }
  body.add(hood);
  const rest = cape.attributes.position.array.slice();
  scene.add(body);
  return {
    scene, camera, hero: true, pyro, body, legs, arms, hood, hold, tint, tintHex,
    palette: pyro ? PYRO_LOOK.palette : [0x140a1c, 0x20243a, 0x2a2a4a, 0x3a3f66, 0x6a7498, 0x9aa8c8, 0xe8f0ff, 0x5a3a2a, 0x9a6a3a, 0xd79a2b, 0x6a1024, 0xa01830, 0xd42a40, 0xff6a60, 0x21e6ff, 0x380812, 0x500c1a, ...FACE_COLORS],
    // pose: 'stand' | 'air' | 'walk' | 'strike' | 'throw' | 'cast' (nas três últimas, t vai de 0 a 1)
    update(t, pose = 'stand') {
      dress?.(t, pose);
      if (pose.startsWith('fight-')) { fight(t, pose.slice(6)); return; }
      const air = pose === 'air';
      const position = cape.attributes.position;
      for (let i = 0; i < position.count; i++) {
        const x = rest[i * 3];
        const y = rest[i * 3 + 1];
        const down = (0.65 - y) / 1.3; // 0 no ombro, 1 na barra
        const wind = Math.sin(t * (air ? 14 : 3.2) - down * 3 + x * 2.4) * down;
        position.setXYZ(i, x * (1 + down * 0.35) + wind * 0.1, y + (air ? down * 0.9 : Math.abs(wind) * 0.06), wind * 0.16 + down * (air ? 0.6 : 0.16));
      }
      position.needsUpdate = true;
      cape.computeVertexNormals();
      body.position.y = air ? 0 : Math.sin(t * 2) * 0.015;
      hood.rotation.y = air ? 0 : Math.sin(t * 0.45) * 0.16;
      legs[0].rotation.x = air ? 0.7 : 0;
      legs[1].rotation.x = air ? -0.4 : 0;
      arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (air ? 1.1 : 0.12 + Math.sin(t * 2) * 0.02); });
      // Espada jogada: a mão fica vazia até ela voltar
      for (const part of sword) part.visible = pose !== 'throw' || t < 0.25 || t > 0.85;
      if (pose === 'strike' || pose === 'throw') {
        // Arma o golpe atrás e desce
        const swing = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.3;
        arms[0].rotation.x = t < 0.35 ? 2.4 * swing : Math.max(-0.5, 2.4 * swing);
        arms[0].rotation.z = -0.3;
        legs[0].rotation.x = 0.35;
        legs[1].rotation.x = -0.35;
        hood.rotation.y = 0;
      }
      if (pose === 'cast') {
        const lift = Math.min(1, t * 4) * Math.min(1, (1 - t) * 5);
        arms.forEach((arm, i) => { arm.rotation.x = lift * (i ? 1.6 : 0.3); });
        hood.rotation.y = 0;
      }
      if (pose === 'sit') {
        legs.forEach((leg, i) => { leg.rotation.x = 1.25 + i * 0.12; });
        arms.forEach((arm, i) => { arm.rotation.x = i ? 0.75 : 0.35; });
        body.position.y = -0.42 + Math.sin(t * 1.6) * 0.012;
        hood.rotation.set(-0.12, 0, 0);
      }
      if (held && pose === 'stand') { // as mãos vão até a arma
        const bob = Math.sin(t * 2) * 0.012;
        held.forEach((one, i) => {
          if (!one) return;
          one.prop.position.set(one.at[0], one.at[1] + bob, one.at[2]);
          if (!one.free) reach(i, (one.reach ?? one.at).map((value, n) => value + (n === 1 ? bob : 0)));
          if (one.other) reach(1 - i, one.at.map((value, n) => value + one.to.getComponent(n) * one.other + (n === 1 ? bob - (one.drop ?? 0) : 0)));
        });
        return;
      }
      if (pose !== 'walk') return;
      const step = Math.sin(t * WALK_SPEED);
      legs.forEach((leg, i) => { leg.rotation.x = (i ? -1 : 1) * step * 0.65; });
      arms.forEach((arm, i) => { arm.rotation.x = (i ? 1 : -1) * step * 0.4; });
      body.position.y = Math.abs(step) * -0.05;
      hood.rotation.y = 0;
    }
  };
}

const PLANES = [castle, beach, space, crimeCity, cheeseVillage, neonCity];

// Frente de batalha: uma Primeira Guerra que aconteceu na Idade Média. Trincheira, arame farpado e canhão, com espada, catapulta e castelo.
function warfront() {
  const random = seeded(1914);
  const { scene, camera, sway } = stage({
    sky: 0x6a5240, fog: [0x7a5c44, 9, 40], sun: [0xffc88a, 2.1], sunFrom: [7, 4, -3], ambient: [0xc8a888, 0x2a2018, 1.45], position: [0, 2.5, 10.5], target: [0, 2.9, 0]
  });
  put(scene, ball(2.7, 2), glow(0xe8a05a), 5.5, 7.4, -30);
  put(scene, box(90, 1, 70), 0x4c3a2c, 0, -0.5, -10);
  for (let i = 0; i < 40; i++) put(scene, ball(0.5 + random() * 1.1, 0), random() < 0.5 ? 0x54402f : 0x3c2e24, (random() - 0.5) * 34, -0.15, 5 - random() * 24, random(), random()).scale.y = 0.3;
  // Poças nas crateras
  for (const [x, z, r] of [[-3.4, 2.2, 1.1], [4.3, 0.2, 1.4], [0.4, -4, 1.5]]) put(scene, tube(r, r, 0.04, 9), glow(0x8a7460), x, 0.03, z).scale.z = 0.5;

  // Castelo bombardeado ao longe
  const keep = (x, z, r, h, broken) => {
    put(scene, tube(r, r * 1.1, h, 8), 0x5e4c42, x, h / 2, z);
    for (let i = 0; i < 6; i++) if (!broken || i % 3) put(scene, box(r * 0.55, 0.7, r * 0.55), 0x6c584a, x + Math.cos(i * 1.05) * r * 0.85, h + (broken ? random() * 0.5 - 0.5 : 0.3), z + Math.sin(i * 1.05) * r * 0.85);
    put(scene, box(0.35, 0.8, 0.1), glow(0xff9a3c), x, h * 0.62, z + r + 0.05);
  };
  keep(-8.5, -16, 1.7, 7.4, false); keep(-3.6, -18, 1.4, 5, true); keep(-12.5, -18, 1.5, 5.6, true);
  put(scene, box(8, 3, 1), 0x564438, -8, 1.5, -17);
  for (let i = 0; i < 5; i++) put(scene, box(0.8, 0.7, 1.1), 0x6c584a, -11 + i * 1.5, 3.2 - (i === 3 ? 0.7 : 0), -17);

  // Catapulta
  const engine = new T.Group();
  for (const side of [-0.7, 0.7]) {
    put(engine, box(3.4, 0.28, 0.24), 0x4a3424, 0, 0.5, side);
    put(engine, box(0.24, 2.9, 0.24), 0x5a402c, -0.55, 1.8, side, 0, 0, -0.35);
    put(engine, box(0.24, 2.9, 0.24), 0x5a402c, 0.55, 1.8, side, 0, 0, 0.35);
    for (const x of [-1.3, 1.3]) put(engine, tube(0.5, 0.5, 0.16, 9), 0x3a281c, x, 0.5, side * 1.25, Math.PI / 2);
  }
  const arm = new T.Group();
  put(arm, box(5, 0.24, 0.24), 0x6a4c34, 0.9, 0, 0);
  put(arm, box(1, 1, 1), 0x3a3430, -1.7, -0.3, 0);
  put(arm, ball(0.42, 1), 0x3a3430, 3.4, 0.2, 0);
  arm.position.set(0, 3.1, 0);
  engine.add(arm);
  engine.position.set(8.4, 0, -8);
  engine.rotation.y = -0.5;
  scene.add(engine);

  // Canhão em roda de carroça
  const cannon = new T.Group();
  put(cannon, tube(0.3, 0.42, 2.8, 8), 0x4a4640, 0.5, 1.05, 0, 0, 0, -1.15);
  put(cannon, tube(0.38, 0.38, 0.2, 8), 0x6a645a, 1.65, 1.58, 0, 0, 0, -1.15);
  put(cannon, box(2, 0.25, 0.3), 0x5a402c, -0.9, 0.5, 0, 0, 0, 0.35);
  for (const side of [-0.5, 0.5]) {
    put(cannon, new T.TorusGeometry(0.72, 0.1, 5, 12), 0x5a402c, 0, 0.72, side);
    for (let i = 0; i < 4; i++) put(cannon, box(1.35, 0.08, 0.06), 0x6a4c34, 0, 0.72, side, 0, 0, i * Math.PI / 4);
  }
  cannon.position.set(2.9, 0, -2.4);
  scene.add(cannon);
  const muzzle = put(scene, ball(0.55, 0), glow(0xffd88a), 4.9, 1.9, -2.4);

  // Sacos de areia e tábuas: a beira da trincheira
  const bags = (x, z, across, rows) => {
    for (let row = 0; row < rows; row++) for (let i = 0; i < across - row; i++) {
      put(scene, ball(0.42, 1), (i + row) % 2 ? 0x8a7458 : 0x786448, x + (i + row / 2) * 0.72, 0.22 + row * 0.38, z, 0, random() * 0.4).scale.set(1, 0.56, 0.7);
    }
  };
  bags(-9.4, 0.6, 5, 3); bags(-5.2, -3, 5, 3); bags(7.6, 2.2, 4, 2);
  for (let i = 0; i < 9; i++) put(scene, box(0.34, 1.1 + random() * 0.5, 0.12), i % 2 ? 0x5a402c : 0x4a3424, 9 - i * 0.05 - i * 0.36, 0.5, 1.4, 0, 0, (random() - 0.5) * 0.12);

  // Arame farpado em cavaletes
  for (const [from, z] of [[-4.6, -5.6], [1, -6.2], [-11, -4.4]]) {
    for (let i = 0; i < 4; i++) for (const tilt of [-0.7, 0.7]) put(scene, box(0.11, 1.6, 0.11), 0x3a281c, from + i * 1.5, 0.6, z, 0, 0, tilt);
    for (let i = 0; i < 9; i++) put(scene, new T.TorusGeometry(0.42, 0.028, 4, 9), 0x8a8276, from + i * 0.52, 0.72, z, 0, 0.9);
  }

  // Espadas fincadas, lanças, escudos e um elmo: quem passou por aqui não voltou
  const sword = (x, z, size, lean) => {
    const group = new T.Group();
    put(group, box(0.13, 1.5, 0.05), 0xb8b4a8, 0, 0.7, 0);
    put(group, box(0.62, 0.11, 0.12), 0x9a7434, 0, 1.45, 0);
    put(group, box(0.1, 0.36, 0.1), 0x3a281c, 0, 1.68, 0);
    put(group, ball(0.09, 0), 0x9a7434, 0, 1.9, 0);
    group.position.set(x, 0, z);
    group.rotation.set(0, random() - 0.5, lean);
    group.scale.setScalar(size);
    scene.add(group);
  };
  for (const [x, z, size, lean] of [[-1.9, 0.2, 1.15, 0.16], [1.1, -2.2, 1.15, -0.2], [5.3, 0.9, 1.25, 0.14], [-7.1, 2.3, 1.1, -0.14], [-3.2, -3.6, 0.9, 0.22], [6.7, -4.4, 1, 0.1], [0.3, -7.6, 1, -0.1]]) sword(x, z, size, lean);
  for (const [x, z, lean] of [[6.4, 0.2, -0.3], [-8.2, -1.6, 0.25], [1.4, -5, 0.15]]) {
    put(scene, tube(0.04, 0.05, 3.2, 4), 0x5a402c, x, 1.5, z, 0, 0, lean);
    put(scene, cone(0.1, 0.4, 4), 0xb8b4a8, x - Math.sin(lean) * 1.75, 1.5 + Math.cos(lean) * 1.75, z, 0, 0, lean);
  }
  put(scene, tube(0.62, 0.62, 0.1, 9), 0x8a2a2a, -2.5, 0.34, 1.9, 0.95, 0, 0.3);
  put(scene, ball(0.14, 0), 0xb8b4a8, -2.5, 0.42, 1.98);
  put(scene, ball(0.34, 1), 0x8a8276, -4.9, 0.2, 3.3).scale.y = 0.8;
  put(scene, box(0.34, 0.06, 0.1), glow(0x1c140e), -4.9, 0.2, 3.62);

  // Estandartes rasgados
  const cloths = [[-6.6, -0.6, 4.4, 0x9a2430], [7.4, -2.2, 4.8, 0x9a2430], [-0.9, -10, 5, 0x6a2028]].map(([x, z, tall, color]) => {
    put(scene, tube(0.05, 0.07, tall, 4), 0x3a281c, x, tall / 2, z);
    const cloth = new T.Group();
    for (let i = 0; i < 4; i++) put(cloth, box(0.4, 1.25 - i * 0.16 - (i === 2 ? 0.28 : 0), 0.05), glow(color), 0.24 + i * 0.38, -0.55 + i * 0.05, 0);
    cloth.position.set(x, tall - 0.15, z);
    scene.add(cloth);
    return cloth;
  });
  // Dirigível com a cruz dos cavaleiros, no meio da fumaça
  const airship = new T.Group();
  put(airship, ball(1.5, 1), 0x6a584a, 0, 0, 0).scale.set(2.6, 0.9, 0.9);
  put(airship, box(1.5, 0.4, 0.5), 0x3a281c, 0, -1.6, 0);
  for (const tilt of [0, Math.PI / 2]) put(airship, box(1.1, 1, 0.1), 0x5a4638, -3.5, 0, 0, tilt);
  put(airship, box(1.1, 0.3, 0.1), glow(0x9a2430), 0.3, 0.1, 1.32);
  put(airship, box(0.3, 1.1, 0.1), glow(0x9a2430), 0.3, 0.1, 1.32);
  scene.add(airship);
  // Fumaça que sobe, clarões no horizonte e brasa no ar
  const smoke = [[-10.6, -15], [3.4, -19], [10.5, -14]].flatMap(([x, z], column) => Array.from({ length: 6 }, (_, i) => [put(scene, ball(1, 0), glow(0x4a3a30, 0.5)), x, z, i / 6 + column * 0.1]));
  const blasts = [[-2, -22], [5.5, -21], [12, -20], [-14, -21]].map(([x, z]) => put(scene, ball(1.6, 1), glow(0xffc060), x, 0.6, z));
  const embers = Array.from({ length: 26 }, () => [put(scene, box(0.06, 0.06, 0.06), glow(random() < 0.5 ? 0xffc060 : 0xff7a2c)), random() * 18 - 9, random() * 7, random() * 11 - 5]);
  return {
    scene, camera, palette: [0x1c140e, 0x2e221a, 0x3c2e24, 0x4c3a2c, 0x54402f, 0x6a5240, 0x7a5c44, 0x8a7458, 0xa88a68, 0xb8b4a8, 0x6a1c24, 0x9a2430, 0xff7a2c, 0xffc060, 0xffe8b0, 0x4a4640],
    update(t) {
      sway(t, 0.35);
      cloths.forEach((cloth, n) => { cloth.rotation.y = Math.sin(t * 2.4 + n * 2) * 0.35; cloth.children.forEach((strip, i) => { strip.position.z = Math.sin(t * 5 - i * 1.1 + n) * 0.1 * i; }); });
      airship.position.set(((t * 0.35 + 9) % 34) - 17, 9.2 + Math.sin(t * 0.4) * 0.2, -19);
      smoke.forEach(([puff, x, z, phase]) => {
        const p = (t * 0.07 + phase) % 1;
        puff.position.set(x + p * p * 5, 0.5 + p * 11, z);
        puff.scale.setScalar(0.7 + p * 2.2);
      });
      blasts.forEach((blast, i) => {
        const p = (t * 0.32 + i * 0.27) % 1;
        blast.scale.setScalar(p < 0.09 ? 0.3 + p * 13 : 0.001);
      });
      // O canhão atira de tempos em tempos e recua
      const shot = (t * 0.22) % 1;
      muzzle.scale.setScalar(shot < 0.03 ? 1.4 - shot * 20 : 0.001);
      cannon.position.x = 2.9 - (shot < 0.12 ? 0.35 * (1 - shot / 0.12) : 0);
      arm.rotation.z = 0.5 + Math.max(0, Math.sin(t * 0.5)) ** 8 * -0.9;
      embers.forEach(([ember, x, y, z], i) => ember.position.set(((x + 9 + t * (0.5 + i % 3 * 0.2)) % 18) - 9, (y + t * (0.25 + i % 4 * 0.1)) % 7, z));
    }
  };
}

// Temas de fundo dos personagens: os planos da abertura e os que só existem para eles
const SCENERY = [...PLANES, warfront];

export function buildScenery(three) {
  T = three;
  return SCENERY.map((build) => build({ clear: true }));
}

// Um tema só, para a tela de habilidades
export function buildBackdrop(three, index) {
  T = three;
  return SCENERY[index]({ clear: true });
}

// Noite, mar parado e uma luz só: a da fogueira. Usado na base e no treino.
const NIGHT = [0x070a14, 0x0e1524, 0x18223a, 0x263350, 0x3c4c6c, 0x6a7c98, 0xb4c4d6, 0x1c1412, 0x38231a, 0x5c3820, 0x8e5426, 0xc87c34, 0xf0b050, 0xfff0b0, 0x8a1c34, 0x6fd8e8];

function night({ position, target, light }) {
  const { scene, camera } = stage({
    sky: 0x0b1120, fog: [0x0e1728, 26, 62], sun: [0x9ab4e8, 1.5], sunFrom: [-7, 9, 3], ambient: [0x7f94c4, 0x1a1c2c, 1.25], position, target
  });
  const random = seeded(4242);
  put(scene, box(160, 0.1, 120), 0x142036, 0, -1.7, -20);
  put(scene, ball(2.6, 2), glow(0xb4c4d6), -3, 15, -44);
  for (let i = 0; i < 46; i++) put(scene, box(0.16, 0.16, 0.16), glow(random() < 0.3 ? 0xb4c4d6 : 0x3c4c6c), (random() - 0.5) * 90, 5 + random() * 26, -46);
  // Ilhas longe, só contorno
  for (const [x, z, r] of [[-26, -38, 7], [21, -42, 9], [34, -34, 5]]) put(scene, ball(r, 1), 0x101a2c, x, -r * 0.55, z).scale.y = 0.7;
  const glints = Array.from({ length: 26 }, () => {
    const glint = put(scene, box(0.9 + random() * 1.6, 0.02, 0.12), glow(0x3c4c6c), (random() - 0.5) * 46, -1.6, -30 + random() * 40);
    return [glint, random() * 6];
  });
  const lamp = new T.PointLight(0xff9448, light, 30, 1.25);
  scene.add(lamp);
  return {
    scene, camera, random, lamp,
    waves(t) {
      glints.forEach(([glint, phase]) => { glint.scale.x = Math.max(0.05, Math.sin(t * 0.7 + phase)); });
      lamp.intensity = light * (0.92 + Math.sin(t * 11) * 0.05 + Math.sin(t * 7.3) * 0.06);
    }
  };
}

// Chão de pedra e mato seco
function island(scene, random, across, deep) {
  put(scene, tube(1, 1.12, 1.6, 13), 0x3a3c48, 0, -0.95, 0).scale.set(across, 1, deep);
  put(scene, tube(0.94, 1, 0.24, 13), 0x4c5048, 0, -0.1, 0).scale.set(across, 1, deep);
  for (let i = 0; i < 34; i++) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * 0.86;
    put(scene, box(0.4 + random() * 0.9, 0.05, 0.3 + random() * 0.6), random() < 0.5 ? 0x5e6256 : 0x34383a, Math.cos(angle) * across * reach, 0.03, Math.sin(angle) * deep * reach, 0, random() * 3);
  }
  for (let i = 0; i < 15; i++) {
    const angle = i / 15 * Math.PI * 2 + random() * 0.3;
    put(scene, ball(0.3 + random() * 0.5, 0), 0x4a4e5c, Math.cos(angle) * across * 0.98, -0.1, Math.sin(angle) * deep * 0.98, random(), random());
  }
}

function campfire(parent) {
  for (let i = 0; i < 4; i++) put(parent, tube(0.1, 0.12, 1.2, 5), 0x5a3a22, 0, 0.14, 0, 0, i * 0.8, Math.PI / 2 - 0.12);
  for (let i = 0; i < 9; i++) put(parent, ball(0.17, 0), 0x6a6e7c, Math.cos(i * 0.7) * 0.82, 0.08, Math.sin(i * 0.7) * 0.82);
  const flames = Array.from({ length: 7 }, (_, i) => put(parent, cone(0.3 - i * 0.02, 0.85, 5), glow([0xc87c34, 0xf0b050, 0xfff0b0][i % 3])));
  const sparks = Array.from({ length: 5 }, () => put(parent, box(0.07, 0.07, 0.07), glow(0xf0b050)));
  return (t) => {
    flames.forEach((flame, i) => {
      const p = (t * 1.4 + i / 7) % 1;
      flame.position.set(Math.sin(i * 2.1 + t * 3) * 0.18, 0.35 + p * 1.05, Math.cos(i * 1.7) * 0.15);
      flame.scale.setScalar(1.2 - p * 1.05);
    });
    sparks.forEach((spark, i) => {
      const p = (t * 0.45 + i / 5) % 1;
      spark.position.set(Math.sin(i * 2.6 + t) * (0.2 + p * 0.5), 0.8 + p * 3.2, Math.cos(i * 4) * 0.3);
      spark.scale.setScalar(1.2 - p);
    });
  };
}

// Tronco de treino, marcado de tanto apanhar
function trainingPost(parent) {
  const post = new T.Group();
  put(post, tube(0.3, 0.36, 2.5, 8), 0x6e4a2c, 0, 1.25, 0);
  put(post, box(1.7, 0.22, 0.24), 0x7e5634, 0, 1.75, 0);
  for (const y of [0.95, 1.4, 2.15]) put(post, tube(0.38, 0.38, 0.16, 8), 0x9a8c74, 0, y, 0);
  for (const [y, tilt] of [[1.15, 0.5], [1.6, -0.6], [1.95, 0.3]]) put(post, box(0.5, 0.06, 0.1), 0x24160e, 0, y, 0.33, 0, 0, tilt);
  parent.add(post);
  put(parent, ball(0.55, 0), 0x5a5e6a, 0.2, 0, -0.1).scale.y = 0.4;
  return post;
}

// A base: uma ilha à noite, a fogueira e quem descansa ao lado dela. Séria de propósito:
// no começo nada pode entregar a história. wide = celular deitado.
// near: de perto e sem ele, para o fundo da tela de equipar.
function camp(wide, near = false) {
  const { scene, camera, random, lamp, waves } = night({
    position: near ? [3.7, 3.1, 12] : wide ? [0, 7, 14] : [0, 16, 20.5], target: near ? [3.7, 2.3, 0] : wide ? [0, 1, -0.4] : [0, 0.8, -0.6], light: wide ? 26 : 34
  });
  const places = wide
    ? { tree: [-7.2, -2.2], rack: [-3.9, -3], portal: [0.4, -4.7], forge: [5, -2.6], post: [7.5, 1.6], chest: [-5.4, 2.6], banner: [4.3, 3.6], fire: [0.9, 1.5] }
    : { tree: [-2.9, -4.1], rack: [-2.9, 3], portal: [0, -8.3], forge: [2.5, -4], post: [3, 3], chest: [-1, 6.9], banner: [2.5, 6.7], fire: [0.9, 0.2] };
  const groups = {};
  const at = (name) => {
    const group = groups[name] = new T.Group();
    group.position.set(places[name][0], 0, places[name][1]);
    scene.add(group);
    return group;
  };
  island(scene, random, ...(wide ? [10.4, 6.6] : [4.9, 10.6]));

  // Arco em ruínas: saída para as fases
  const portal = at('portal');
  for (let i = 0; i < 11; i++) {
    if (i === 7) continue; // falta uma pedra
    const angle = -0.35 + i / 10 * (Math.PI + 0.7);
    put(portal, box(0.8, 0.62, 0.75), i % 2 ? 0x7c8294 : 0x686e80, Math.cos(angle) * 1.8, 1.7 + Math.sin(angle) * 2, 0, 0, 0.1 * (i % 3), angle);
  }
  for (const x of [-1.75, 1.75]) put(portal, box(1, 1.1, 1), 0x686e80, x, 0.5, 0);
  put(portal, box(4.8, 0.24, 1.9), 0x565b6a, 0, 0.1, 0.2);
  put(portal, box(0.7, 0.5, 0.6), 0x7c8294, 2.9, 0.2, 0.9, 0.3, 0.6, 0.4);
  const mist = Array.from({ length: 12 }, (_, i) => put(portal, box(0.5, 0.16, 0.05), glow([0x263350, 0x3c4c6c, 0x6fd8e8][i % 3])));

  // Árvore seca com brasas nos galhos: passivas
  const tree = at('tree');
  put(tree, tube(0.2, 0.5, 2.6, 6), 0x54463e, 0, 1.3, 0, 0, 0, 0.06);
  const tips = [];
  for (const [y, turn, tilt, long] of [[2.4, 0, 0.7, 1.7], [2.3, 0.4, -0.8, 1.6], [1.7, 0.8, 1, 1.2], [2.6, 1.5, -0.15, 1.5], [1.9, 2.4, -1.1, 1.1]]) {
    const branch = new T.Group();
    branch.position.set(-0.08, y, 0);
    branch.rotation.set(0, turn, tilt);
    put(branch, tube(0.05, 0.13, long, 5), 0x54463e, 0, long / 2, 0);
    put(branch, tube(0.03, 0.07, 0.7, 4), 0x54463e, 0.18, long * 0.75, 0, 0, 0, -0.7);
    tips.push(put(branch, ball(0.17, 0), glow(0x6fd8e8), 0, long + 0.08, 0));
    tree.add(branch);
  }

  // Forja: fornalha acesa e bigorna
  const forge = at('forge');
  put(forge, box(1.8, 1.7, 1.4), 0x5e6474, 0.7, 0.85, -0.6);
  put(forge, box(2, 0.25, 1.6), 0x737a8c, 0.7, 1.8, -0.6);
  put(forge, box(0.7, 1.5, 0.7), 0x5e6474, 0.95, 2.6, -0.8);
  const ember = put(forge, box(0.95, 0.7, 0.1), glow(0xc87c34), 0.7, 0.65, 0.12);
  put(forge, box(0.7, 0.25, 0.12), glow(0xf0b050), 0.7, 0.45, 0.15);
  put(forge, tube(0.4, 0.45, 0.6, 7), 0x5a3a22, -1.05, 0.3, 0.7);
  put(forge, box(1.15, 0.3, 0.5), 0x9aa6b8, -1.05, 0.78, 0.7);
  put(forge, cone(0.17, 0.5, 5), 0x9aa6b8, -1.8, 0.8, 0.7, 0, 0, Math.PI / 2);
  put(forge, box(0.08, 0.8, 0.08), 0x7e5634, -0.8, 1.15, 0.75, 0, 0, -0.9);
  put(forge, box(0.24, 0.4, 0.24), 0x9aa6b8, -1.12, 1.05, 0.75, 0, 0, -0.9);

  // Armadura no suporte: equipar
  const rack = at('rack');
  put(rack, tube(0.5, 0.55, 0.14, 8), 0x5a3a22, 0, 0.07, 0);
  put(rack, box(0.14, 1.2, 0.14), 0x6e4a2c, 0, 0.6, 0);
  put(rack, tube(0.58, 0.42, 1.05, 7), 0x8c98ac, 0, 1.4, 0);
  for (const x of [-0.68, 0.68]) put(rack, ball(0.3, 1), 0xa8b4c6, x, 1.8, 0).scale.y = 0.75;
  put(rack, tube(0.2, 0.32, 0.55, 7), 0xa8b4c6, 0, 2.3, 0);
  put(rack, box(0.36, 0.08, 0.1), glow(0x070a14), 0, 2.3, 0.28);
  put(rack, box(0.11, 1.9, 0.08), 0xc4d0e0, 1.2, 1.1, 0.1, 0, 0, -0.14);
  put(rack, box(0.5, 0.1, 0.16), 0x8e6a30, 1.1, 0.42, 0.1, 0, 0, -0.14);
  put(rack, tube(0.6, 0.6, 0.12, 8), 0x7a2a34, -1.15, 0.66, 0.2, Math.PI / 2 - 0.25);
  put(rack, ball(0.17, 1), 0xa8b4c6, -1.15, 0.7, 0.3);

  // Baú de ferro
  const chest = at('chest');
  put(chest, box(1.8, 0.75, 1.05), 0x5e4028, 0, 0.38, 0);
  for (const x of [-0.75, 0, 0.75]) put(chest, box(0.14, 0.8, 1.1), 0x747c8c, x, 0.39, 0);
  const lid = new T.Group();
  put(lid, tube(0.52, 0.52, 1.8, 8), 0x6e4a2c, 0, 0, 0.52, 0, 0, Math.PI / 2).scale.x = 0.7;
  for (const x of [-0.75, 0.75]) put(lid, tube(0.55, 0.55, 0.14, 8), 0x747c8c, x, 0, 0.52, 0, 0, Math.PI / 2).scale.x = 0.7;
  lid.position.set(0, 0.76, -0.52);
  chest.add(lid);
  const gleam = put(chest, box(1.5, 0.06, 0.8), glow(0xf0b050), 0, 0.77, 0);

  const post = trainingPost(at('post'));

  // Estandarte com a espada ao pé: habilidades
  const banner = at('banner');
  put(banner, tube(0.06, 0.08, 3, 5), 0x6e4a2c, 0, 1.5, 0);
  put(banner, box(1.5, 0.1, 0.1), 0x6e4a2c, 0, 2.75, 0);
  put(banner, ball(0.13, 0), 0xf0b050, 0, 3.08, 0);
  const cloth = new T.Group();
  cloth.position.set(0, 2.7, 0.08);
  put(cloth, box(1.25, 1.35, 0.05), 0x8a1c34, 0, -0.7, 0);
  for (const x of [-0.42, 0, 0.42]) put(cloth, cone(0.24, 0.42, 4), 0x8a1c34, x, -1.5, 0, Math.PI).scale.z = 0.15;
  put(cloth, box(0.11, 0.86, 0.04), glow(0xf0b050), 0, -0.68, 0.05);
  put(cloth, box(0.44, 0.11, 0.04), glow(0xf0b050), 0, -0.42, 0.05);
  const shine = put(banner, ball(0.24, 0), glow(0xfff0b0), 0, 3.3, 0.1);
  banner.add(cloth);
  put(banner, box(0.1, 1.2, 0.06), 0xc4d0e0, 0.75, 0.6, 0.25, 0, 0, -0.16);
  put(banner, box(0.42, 0.09, 0.1), 0x8e6a30, 0.85, 1.18, 0.25, 0, 0, -0.16);
  put(banner, ball(0.42, 0), 0x5a5e6a, 0, 0, 0).scale.y = 0.5;

  // Fogueira, e ele sentado num tronco
  const fire = at('fire');
  const burn = campfire(fire);
  lamp.position.set(places.fire[0], 1.7, places.fire[1] + 0.2);
  const hero = wanderer();
  const seat = new T.Group();
  seat.position.set(places.fire[0] - 1.95, 0, places.fire[1] - 0.25);
  put(seat, tube(0.3, 0.32, 1.7, 7), 0x5a3a22, 0.05, 0.3, 0.1, 0, 0.75, Math.PI / 2);
  hero.body.scale.setScalar(1.15);
  hero.body.rotation.y = Math.PI + 0.85; // de lado para nós, olhando o fogo
  seat.add(hero.body);
  hero.body.visible = !near;
  scene.add(seat);

  const touched = new T.PointLight(0xffe0b0, 0, 6, 1); // acende o objeto tocado
  scene.add(touched);
  shine.visible = false;
  // Uma cópia de cada objeto, para achar o contorno dele: bake() junta os de verdade num só
  hero.update(0, 'sit'); // o contorno dele sai já sentado
  places.hero = [seat.position.x, seat.position.z];
  const shapes = Object.fromEntries(Object.entries({ ...groups, hero: seat }).filter(([name]) => name !== 'fire').map(([name, group]) => [name, group.clone(true)]));
  const height = { portal: 4.1, tree: 4.2, forge: 3.3, rack: 2.7, chest: 1.4, post: 2.6, banner: 3.1, hero: 2.1 };
  return {
    scene, camera, palette: NIGHT, shapes,
    spots: Object.fromEntries(Object.entries(height).map(([name, tall]) => [name, { x: places[name][0], z: places[name][1], tall }])),
    // active: ponto tocado. bright: há pontos de passiva para gastar
    update(t, { active = null, bright = false, call = false } = {}) {
      waves(t);
      burn(t);
      hero.update(t, 'sit');
      if (active) touched.position.set(places[active][0], height[active] * 0.6, places[active][1] + 2);
      touched.intensity = active ? 9 : 0;
      mist.forEach((piece, i) => {
        const p = (t * (active === 'portal' ? 0.5 : 0.12) + i / 12) % 1;
        const angle = i * 2.4 + p * 5;
        piece.position.set(Math.cos(angle) * 1.25 * (1 - p), 1.9 + Math.sin(angle) * 1.5 * (1 - p), 0);
        piece.rotation.z = angle + Math.PI / 2;
        piece.scale.setScalar(1.4 - p);
      });
      tips.forEach((tip, i) => tip.scale.setScalar(bright || active === 'tree' ? 1.5 + Math.sin(t * 3 + i) * 0.4 : 0.55 + Math.sin(t * 1.2 + i) * 0.12));
      ember.scale.y = 0.95 + Math.sin(t * 6) * 0.08;
      lid.rotation.x = active === 'chest' ? -0.8 : 0;
      gleam.scale.x = active === 'chest' ? 1 : 0.9;
      cloth.rotation.x = Math.sin(t * 1.7) * (active === 'banner' ? 0.28 : 0.06);
      shine.visible = call; // há ponto de habilidade
      shine.scale.setScalar(1 + Math.sin(t * 4) * 0.35);
      post.rotation.z = active === 'post' ? Math.sin(t * 24) * 0.06 : 0;
    }
  };
}

export function buildCamp(three, wide) {
  T = three;
  return camp(wide);
}

// Canto da ilha onde ele treina. O personagem é desenhado por cima, em 2D.
export function buildTraining(three, wide) {
  T = three;
  const { scene, camera, random, lamp, waves } = night({
    position: wide ? [0, 2.6, 8.6] : [0, 3.6, 17.4], target: wide ? [0, 1.5, 0] : [0, 0.2, 0], light: 20
  });
  island(scene, random, 9.5, 4.2);
  const spot = new T.Group();
  spot.position.set(1.5, 0, 0);
  scene.add(spot);
  const post = trainingPost(spot);
  const fire = new T.Group();
  fire.position.set(wide ? -5.2 : -2.6, 0, -2.4);
  scene.add(fire);
  const burn = campfire(fire);
  lamp.position.set(fire.position.x + 1.2, 1.8, -0.6);
  return {
    scene, camera, palette: NIGHT, target: { x: 1.5, y: 1.5, z: 0 },
    // shake: 0 a 1, logo depois de cada golpe
    update(t, { shake = 0 } = {}) {
      waves(t);
      burn(t);
      post.rotation.z = -Math.sin(shake * 9) * shake * 0.12;
    }
  };
}

// Imagens da escolha de fase, na ordem de STAGE_VIEWS em src/config/stages.js
export function buildStages(three) {
  T = three;
  return [beach(), cheeseVillage()];
}

// Fundo da tela de Status: a floresta de pedra que vai virando fiação, da esquerda para a direita.
// cables: o caminho de cada fio, para a luz correr por ele.
export function buildTwoWorlds(three) {
  T = three;
  const random = seeded(777);
  const { scene, camera } = stage({
    sky: 0x0a1018, sun: [0xfff0d0, 1.5], sunFrom: [-6, 8, 7], ambient: [0x8ea0b8, 0x141020, 1.1], position: [0, 3.6, 12], target: [0, 3.5, 0]
  });
  const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), Math.min(1, Math.max(0, k))).getHex();
  const side = (x) => Math.min(1, Math.max(0, (x + 5) / 9)); // 0: floresta, 1: máquina
  for (let i = 0; i < 14; i++) put(scene, box(4, 34, 0.1), glow(mix(mix(0x1a3424, 0x0e2026, i / 6), 0x1e1044, (i - 5) / 7)), -26 + i * 4, 8, -16);
  for (const [x, y, z, color, force] of [[-7, 6, 4, 0xa8ff9a, 26], [-10, 2, 3, 0xffc060, 20], [7, 6, 3, 0x38c8ff, 40], [10.5, 2, 3, 0xff3fd0, 40], [1, 1.5, 4, 0x60ffe0, 16]]) {
    const lamp = new T.PointLight(color, force, 18, 1.5);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }

  // Chão: terra e musgo, lajes, e no fim placa de metal com luz na emenda
  for (let row = 0; row < 8; row++) for (let i = 0; i < 17; i++) {
    const x = -14.5 + i * 1.8 + (row % 2) * (1 - side(-14 + i * 1.8)) * 0.9;
    const k = side(x);
    const wild = 1 - k;
    put(scene, box(1.72, 0.5, 1.5), mix(random() < 0.5 ? 0x35492c : 0x4a4636, random() < 0.5 ? 0x2a2f4a : 0x23273e, k), x, -0.25 + random() * 0.3 * wild, 5 - row * 1.6, random() * 0.14 * wild, random() * 0.5 * wild, random() * 0.12 * wild);
    if (k > 0.55 && random() < 0.45) put(scene, box(1.7, 0.04, 0.07), glow(random() < 0.6 ? 0x1a8ab0 : 0x8a2a8a), x, 0.03, 5.8 - row * 1.6);
  }

  // Árvores grossas, com raiz; quanto mais para a direita, mais metal
  const tree = (x, z, r, lean) => {
    const k = side(x);
    const bark = mix(0x4e3a28, 0x3a4060, k);
    for (let i = 0; i < 7; i++) {
      put(scene, tube(r * (0.94 - i * 0.05), r * (1 - i * 0.05), 1.75, k > 0.3 ? 8 : 6), mix(bark, i % 2 ? 0x2e2a1e : 0x5e4c34, 0.35 * (1 - k)), x + lean * i * 0.5, 0.8 + i * 1.7, z, 0, i, -lean * 0.3);
      if (k > 0.25 && i) put(scene, tube(r * 1.02, r * 1.02, 0.14, 8), i % 2 ? glow(0x21a0c0) : 0x6a7294, x + lean * i * 0.5, i * 1.7, z);
    }
    for (let i = 0; i < 5; i++) { const turn = i * 1.3 + x; put(scene, cone(r * 0.42, r * 3.2, 5), bark, x + Math.cos(turn) * r * 1.3, 0.25, z + Math.abs(Math.sin(turn)) * r * 1.3, Math.sin(turn) * 1.25, 0, -Math.cos(turn) * 1.25); }
    if (k < 0.5) for (let i = 0; i < 3; i++) put(scene, ball(r * 0.34, 0), 0x5a7c34, x + (random() - 0.5) * r, 0.9 + random() * 3, z + r * 0.8).scale.z = 0.4;
  };
  tree(-9.6, -1, 1.15, 0.12); tree(-6.1, -4, 0.8, -0.1); tree(-12.6, -5, 1.1, 0); tree(-3.1, -6, 0.75, 0.16); tree(-0.6, -3, 0.72, 0.1);
  for (let i = 0; i < 46; i++) { // copas
    const x = -14 + random() * 13.5;
    put(scene, ball(0.8 + random() * 1.1, 0), [0x2c4a26, 0x3c6230, 0x20381f, 0x56803a][i % 4], x, 8.2 + random() * 2.6 + side(x) * 1.4, -6 + random() * 6, random(), random()).scale.y = 0.6;
  }
  for (let i = 0; i < 20; i++) put(scene, box(0.07, 1 + random() * 2.6, 0.07), i % 3 ? 0x3c6230 : 0x56803a, -12 + random() * 11, 7.4 - random(), -2 + random() * 3); // cipós

  // Pedras: inteiras e com musgo, runas douradas, e as do meio rachadas com luz azul
  for (const [x, z, r] of [[-11.6, 2.6, 1.1], [-7.6, 1.6, 0.9], [-5, 2.8, 0.62], [-8.8, 4, 0.5], [-3.4, 0.2, 0.8], [-1.6, 2.4, 0.6], [0.9, 0.6, 0.7], [2.3, 2.9, 0.42]]) {
    const k = side(x);
    put(scene, ball(r, 0), mix(0x6a6e66, 0x4a5070, k), x, r * 0.45, z, x, z, 0).scale.y = 0.85;
    if (k < 0.45) put(scene, ball(r * 0.72, 0), 0x4c7030, x - r * 0.1, r * 0.98, z, z).scale.y = 0.35;
    else for (let i = 0; i < 3; i++) put(scene, box(0.06, r * 0.7, 0.06), glow(0x21e6ff), x + (i - 1) * r * 0.4, r * 0.65, z + r * 0.86, 0, 0, i - 0.9);
  }
  for (const [x, z, h, lean] of [[-4.5, -1.6, 3.4, 0.1], [-1.9, -0.9, 2.6, -0.12], [1.4, -1.6, 3.6, 0.05]]) {
    const k = side(x);
    put(scene, box(1.05, h, 0.6), mix(0x6e7268, 0x485074, k), x, h / 2, z, 0, 0.1, lean);
    for (let i = 0; i < 3; i++) put(scene, box(i % 2 ? 0.14 : 0.44, i % 2 ? 0.44 : 0.12, 0.08), glow(mix(0xffc24a, 0x21e6ff, k * 1.3)), x + lean * (0.4 - i) * 0.8, h * 0.78 - i * 0.55, z + 0.34, 0, 0.1, lean);
  }

  // Máquinas
  for (const [x, z, w, h] of [[4.1, -4, 1.7, 7], [6.4, -2.4, 1.9, 5.2], [8.9, -4, 2.2, 9], [11.6, -2, 2.2, 6.6], [6.6, -8, 2.6, 11], [13.6, -6, 3, 11]]) {
    put(scene, box(w, h, 1.6), 0x2a2e4c, x, h / 2, z);
    put(scene, box(w + 0.2, 0.25, 1.8), 0x565e86, x, h, z);
    for (let y = 0.7; y < h - 0.5; y += 0.62) {
      put(scene, box(w * 0.82, 0.42, 0.1), 0x191c34, x, y, z + 0.82);
      for (let i = 0; i < 4; i++) if (random() < 0.62) put(scene, box(w * 0.11, 0.12, 0.06), glow([0x21e6ff, 0x21a0c0, 0x5affb0, 0xff3fd0, 0xffc24a][Math.floor(random() * 5)]), x + (i - 1.5) * w * 0.19, y, z + 0.9);
    }
  }
  for (const [x, y, z, w, h, color] of [[5.2, 4.6, 0.2, 1.7, 1.1, 0x21e6ff], [9.9, 5.4, -0.4, 1.9, 1.3, 0xff3fd0]]) { // telas de luz
    put(scene, box(w, h, 0.06), 0x12203c, x, y, z, 0, -0.25);
    for (const dy of [-h / 2, h / 2]) put(scene, box(w, 0.07, 0.1), glow(color), x, y + dy, z, 0, -0.25);
    for (let i = 0; i < 4; i++) put(scene, box(w * (0.3 + random() * 0.5), 0.07, 0.1), glow(color), x - w * 0.1, y - h * 0.3 + i * h * 0.2, z + 0.05, 0, -0.25);
  }
  for (const [x, color] of [[3, 0x5affb0], [7.7, 0x21e6ff], [12.6, 0xff3fd0]]) put(scene, box(0.12, 9, 0.12), glow(color), x, 4.5, -1.5);

  // Cada raiz e cada cipó vira fio. Pedaço a pedaço, da casca para a borracha
  const cables = [];
  const cable = (from, to, sag, r) => {
    const points = Array.from({ length: 23 }, (_, i) => {
      const p = i / 22;
      return new T.Vector3(from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * sag + Math.sin(p * 17 + from[0]) * 0.16 * (1 - p), from[2] + (to[2] - from[2]) * p);
    });
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const k = side(b.x);
      const piece = put(scene, tube(r, r, a.distanceTo(b) * 1.12, 5), k > 0.6 && i % 5 === 0 ? glow(0x21e6ff) : mix(mix(0x4e6a30, 0x5a422c, r * 6), 0x20243c, k * 1.2), 0, 0, 0);
      piece.position.copy(a).add(b).multiplyScalar(0.5);
      piece.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    }
    cables.push(points.map(({ x, y, z }) => [x, y, z]));
  };
  cable([-10, 8.2, 0], [6.2, 5, -1.4], 1.6, 0.1); cable([-6, 7.6, -2], [8.8, 7.6, -3], 2.4, 0.08); cable([-9.4, 6, 0.4], [4.2, 3.4, -3], 2.6, 0.09);
  cable([-3, 7.2, -4], [11.4, 5.6, -1], 1.2, 0.08); cable([-9, 0.5, 1.4], [6.4, 1.2, -1.4], 0.3, 0.2); cable([-6.8, 0.3, 3.4], [9, 0.9, -1], 0.2, 0.15); cable([-0.5, 5, -2.4], [6.4, 3, -1.5], 0.9, 0.07);
  return {
    scene, camera, cables,
    palette: [0x05070c, 0x0a1018, 0x101c1a, 0x162a1e, 0x20381f, 0x2c4a26, 0x3c6230, 0x56803a, 0x82a850, 0x241a14, 0x3a2a1c, 0x5a422c, 0x7c5e3c, 0x34383a, 0x4e534e, 0x70766c, 0x9aa08e, 0xffc24a, 0xb87c2c,
      0x0e2026, 0x143844, 0x14122c, 0x1e1a40, 0x23273e, 0x2e3454, 0x424a70, 0x646e96, 0x1a6a8a, 0x21a0c0, 0x21e6ff, 0x5affb0, 0x4a1a58, 0x8a2a8a, 0xff3fd0],
    update() {}
  };
}

export function buildHero(three) {
  T = three;
  return wanderer();
}

export function buildPlanes(three) {
  T = three;
  return { planes: PLANES.map((build) => build()), hero: wanderer() };
}

// Junta tudo o que não se mexe em uma ou duas malhas: de centenas de desenhos por quadro para dezenas.
export function bake(plane) {
  const { scene, update } = plane;
  const meshes = [];
  scene.traverse((node) => { if (node.isMesh) meshes.push(node); });
  const shown = (node) => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  const state = (mesh) => mesh.matrixWorld.elements.map((value) => value.toFixed(4)).join() + shown(mesh);
  const sample = (t) => { update(t); scene.updateMatrixWorld(true); };
  sample(0);
  const first = new Map(meshes.map((mesh) => [mesh, state(mesh)]));
  const still = new Set(meshes.filter(({ material: m }) => !m.transparent && !m.wireframe && m.side === T.FrontSide));
  for (let i = 1; i <= 40; i++) {
    sample(i * 0.773);
    for (const mesh of still) if (state(mesh) !== first.get(mesh)) still.delete(mesh);
  }
  for (const Material of [T.MeshLambertMaterial, T.MeshBasicMaterial]) {
    const positions = [];
    const colors = [];
    const point = new T.Vector3();
    for (const mesh of still) {
      if (!(mesh.material instanceof Material)) continue;
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      const source = geometry.attributes.position;
      const { r, g, b } = mesh.material.color;
      for (let i = 0; i < source.count; i++) {
        point.fromBufferAttribute(source, i).applyMatrix4(mesh.matrixWorld);
        positions.push(point.x, point.y, point.z);
        colors.push(r, g, b);
      }
    }
    if (!positions.length) continue;
    const merged = new T.BufferGeometry();
    merged.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    merged.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    merged.computeVertexNormals();
    scene.add(new T.Mesh(merged, new Material({ vertexColors: true, ...(Material === T.MeshLambertMaterial ? { flatShading: true } : { fog: false }) })));
  }
  for (const mesh of still) { mesh.removeFromParent(); mesh.geometry.dispose(); }
}

// Peças para montar outros lugares (places.js). T vale depois de useThree().
export { T, seeded, glow, put, box, cone, tube, ball, stage, beach, camp, wanderer };
