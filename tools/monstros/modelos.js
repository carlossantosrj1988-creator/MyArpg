// Os corpos dos monstros, montados peça por peça em 3D, como os da abertura. Só a ferramenta usa: o jogo carrega as folhas prontas.
// Cada um devolve a view que o PlaneRenderer desenha. Olha para +z (de frente) com body.rotation.y = 0. Unidades: 1 = 1 metro.
let T;
const lit = (color) => new T.MeshLambertMaterial({ color, flatShading: true });
const glow = (color) => new T.MeshBasicMaterial({ color });
function put(parent, geometry, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(geometry, typeof color === 'number' ? lit(color) : color);
  mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cone = (r, h, sides = 5) => new T.ConeGeometry(r, h, sides);
const tube = (top, bottom, h, sides = 6) => new T.CylinderGeometry(top, bottom, h, sides);
const ball = (r, detail = 1) => new T.IcosahedronGeometry(r, detail);
const group = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// O jogo é visto de cima, meio inclinado
function studio(height, tall) {
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xdfe8ff, 0x2a2836, 1.5));
  const sun = new T.DirectionalLight(0xffffff, 2.3); sun.position.set(-4, 8, 5); scene.add(sun);
  const camera = new T.PerspectiveCamera(2 * Math.atan(tall / 2 / 20) * 180 / Math.PI, 1, 0.1, 100);
  camera.position.set(0, height + 20 * Math.sin(0.62), 20 * Math.cos(0.62));
  camera.lookAt(0, height, 0);
  return { scene, camera };
}
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
// Pontos [quando, valor] ao longo do golpe
const track = (t, ...keys) => {
  const next = keys.findIndex(([at]) => at >= t);
  if (next <= 0) return keys[next < 0 ? keys.length - 1 : 0][1];
  const [[a, from], [b, to]] = [keys[next - 1], keys[next]];
  return mix(from, to, ease((t - a) / (b - a)));
};

// ---- Os náufragos canibais: pele cinza de sal, trapo de vela, osso e pintura ----
const LOOKS = {
  a: { skin: 0xb9b6a2, dark: 0x8b8a7a, cloth: 0x6a5138, paint: 0xe8e4d4, hair: 0x2a2624, build: 1, tall: 1 },
  b: { skin: 0xa59c88, dark: 0x786f60, cloth: 0x7a2c28, paint: 0xc8382e, hair: 0xa8481e, build: 1.28, tall: 1.05 },
  c: { skin: 0xc4c0b0, dark: 0x94927f, cloth: 0x3f5a50, paint: 0x3a8a80, hair: 0x4a6a48, build: 0.86, tall: 0.9 },
  dead: { skin: 0x7f9a78, dark: 0x546a52, cloth: 0x4a4434, paint: 0xcfd8b8, hair: 0x26302a, build: 0.96, tall: 1 }
};
export function cannibal(three, { look, weapon }) {
  T = three;
  const { skin, dark, cloth, paint, hair, build, tall } = LOOKS[look];
  const dead = look === 'dead';
  const { scene, camera } = studio(0.98, 3);
  const body = new T.Group(); scene.add(body);
  const trunk = group(body, 0, 0, 0); trunk.scale.set(1, tall, 1);
  const legs = [-1, 1].map((side) => {
    const leg = group(trunk, side * 0.19 * build, 0.82, 0);
    put(leg, box(0.24 * build, 0.5, 0.25), dark, 0, -0.24, 0);
    put(leg, box(0.2 * build, 0.34, 0.21), skin, 0, -0.6, 0.02);
    put(leg, box(0.23, 0.13, 0.36), dark, 0, -0.76, 0.08);
    if (look !== 'c') put(leg, box(0.25, 0.1, 0.26), paint, 0, -0.5, 0.01);
    return leg;
  });
  const torso = group(trunk, 0, 0.84, 0);
  put(torso, box(0.66 * build, 0.24, 0.4), cloth, 0, 0, 0);
  put(torso, box(0.34 * build, 0.38, 0.08), cloth, 0, -0.22, 0.2); // o trapo da frente
  put(torso, box(0.38 * build, 0.34, 0.08), cloth, 0, -0.2, -0.2);
  put(torso, box(0.58 * build, 0.34, 0.34), skin, 0, 0.26, 0);
  put(torso, box(0.76 * build, 0.34, 0.4), skin, 0, 0.56, 0);
  if (dead) { // as costelas de fora
    for (const y of [0.36, 0.48, 0.6]) put(torso, box(0.42, 0.045, 0.06), 0xe0dcc0, 0.05, y, 0.2);
    put(torso, box(0.3, 0.34, 0.04), 0x3a1c20, 0.05, 0.48, 0.19);
  } else {
    put(torso, box(0.09, 0.42, 0.05), paint, -0.14 * build, 0.5, 0.2); put(torso, box(0.09, 0.42, 0.05), paint, 0.14 * build, 0.5, 0.2);
    put(torso, tube(0.2, 0.28, 0.09, 7), 0xe6dfc6, 0, 0.72, 0.02); // colar de dentes
  }
  const head = group(torso, 0, 0.96, 0.03);
  put(head, box(0.42, 0.42, 0.42), skin, 0, 0.05, 0);
  put(head, box(0.3, 0.14, 0.1), dark, 0, -0.1, 0.19);
  for (const side of [-1, 1]) put(head, box(0.1, 0.09, 0.05), dead ? glow(0xd8ff7a) : glow(0xffd84a), side * 0.11, 0.07, 0.215);
  put(head, box(0.24, 0.05, 0.05), glow(0x2a0c0c), 0, -0.09, 0.235);
  if (look === 'a') { // caveira de bicho na cabeça
    put(head, box(0.5, 0.2, 0.5), 0xe6dfc6, 0, 0.3, 0.03); put(head, box(0.3, 0.14, 0.24), 0xe6dfc6, 0, 0.24, 0.34);
    for (const side of [-1, 1]) put(head, cone(0.07, 0.42), 0xcfc6a8, side * 0.27, 0.46, 0, 0, 0, side * -0.55);
  }
  if (look === 'b') { // crista
    for (let i = 0; i < 5; i++) put(head, box(0.11, 0.34 - Math.abs(i - 2) * 0.05, 0.13), hair, 0, 0.36, 0.2 - i * 0.12);
    put(head, box(0.44, 0.1, 0.05), paint, 0, 0.08, 0.2);
  }
  if (look === 'c') { // cabelo comprido de alga
    put(head, box(0.5, 0.2, 0.48), hair, 0, 0.24, -0.03);
    put(head, box(0.5, 0.6, 0.16), hair, 0, -0.1, -0.22);
    for (const side of [-1, 1]) put(head, box(0.1, 0.5, 0.26), hair, side * 0.24, -0.08, -0.06);
  }
  if (dead) { put(head, box(0.44, 0.1, 0.44), hair, 0, 0.27, -0.03); put(head, box(0.16, 0.3, 0.08), hair, -0.18, 0.06, -0.2); }
  const arms = [-1, 1].map((side) => {
    const arm = group(torso, side * 0.47 * build, 0.66, 0);
    put(arm, box(0.22 * build, 0.24, 0.26), dead && side < 0 ? 0xe0dcc0 : side > 0 && look === 'b' ? 0xe6dfc6 : skin, 0, 0, 0);
    put(arm, box(0.17 * build, 0.36, 0.2), skin, 0, -0.24, 0);
    const fore = group(arm, 0, -0.42, 0);
    put(fore, box(0.16 * build, 0.34, 0.18), dead && side < 0 ? 0xe0dcc0 : skin, 0, -0.14, 0);
    put(fore, box(0.2, 0.16, 0.2), dark, 0, -0.36, 0);
    if (!dead) put(fore, box(0.2 * build, 0.1, 0.22), paint, 0, -0.1, 0);
    return Object.assign(arm, { fore });
  });
  const right = arms[0]; // a mão direita dele, que aparece à esquerda de quem olha
  const held = group(right.fore, 0, -0.38, 0);
  if (weapon === 'club') {
    held.rotation.x = Math.PI / 2;
    put(held, tube(0.05, 0.05, 0.5), 0x5a3c24, 0, 0.1, 0);
    put(held, tube(0.17, 0.08, 0.66), 0x7a5230, 0, 0.62, 0);
    for (let i = 0; i < 6; i++) put(held, cone(0.05, 0.2, 4), 0xefe8d0, Math.cos(i * 2.1) * 0.17, 0.5 + i * 0.07, Math.sin(i * 2.1) * 0.17, Math.sin(i * 2.1) * 1.5, 0, -Math.cos(i * 2.1) * 1.5);
  }
  const rock = weapon === 'rock' ? put(held, ball(0.17, 0), 0x8f9690, 0, -0.1, 0.03) : null;
  if (weapon === 'rock') { const bag = group(torso, 0.3 * build, 0.06, -0.24); put(bag, box(0.34, 0.34, 0.2), 0x5a4a34); put(bag, ball(0.12, 0), 0x8f9690, 0, 0.2, 0); }

  return {
    scene, camera, body, hero: true,
    palette: [0x120e16, 0x2a2624, skin, dark, cloth, paint, hair, 0xe6dfc6, 0xcfc6a8, 0x5a3c24, 0x7a5230, 0xa07044, 0x8f9690, 0xd8ded2, 0x5a605c, dead ? 0xd8ff7a : 0xffd84a, 0x2a0c0c, 0x3a1c20,
      ...[skin, dark, cloth, hair].map((hex) => [16, 8, 0].reduce((all, k) => all | Math.round((hex >> k & 255) * 0.66) << k, 0)),
      ...[skin, cloth].map((hex) => [16, 8, 0].reduce((all, k) => all | Math.min(255, Math.round((hex >> k & 255) * 1.2)) << k, 0))],
    update(t, pose) {
      body.position.y = 0; trunk.rotation.set(0, 0, 0); trunk.position.set(0, 0, 0);
      torso.rotation.set(0.14, 0, 0); head.rotation.set(-0.1, 0, 0);
      legs.forEach((leg) => leg.rotation.set(0, 0, 0));
      arms.forEach((arm, i) => { arm.rotation.set(0, 0, (i ? 1 : -1) * 0.16); arm.fore.rotation.set(-0.35, 0, 0); });
      if (rock) rock.visible = true;
      if (pose === 'walk') {
        const step = Math.sin(t * Math.PI * 2), lift = Math.abs(Math.cos(t * Math.PI * 2));
        legs.forEach((leg, i) => { leg.rotation.x = (i ? -1 : 1) * step * (dead ? 0.42 : 0.85); });
        if (dead) { // arrasta o pé, com os braços na frente
          torso.rotation.set(0.3, step * 0.12, step * 0.1); head.rotation.z = -step * 0.16 + 0.2;
          arms.forEach((arm, i) => { arm.rotation.x = -1.15 + (i ? step : -step) * 0.14; arm.fore.rotation.x = -0.2; });
        } else {
          torso.rotation.set(0.34, step * 0.2, 0);
          arms[1].rotation.x = step * 0.8; arms[1].fore.rotation.x = -0.7;
          right.rotation.x = -step * 0.5 - 0.25; right.fore.rotation.x = -0.9;
        }
        body.position.y = lift * (dead ? 0.02 : 0.08);
      }
      if (pose === 'strike') {
        const up = weapon === 'rock' ? -0.9 : -2.9; // de mão vazia é um soco, com a clava é por cima da cabeça
        const reach = weapon === 'rock' ? -1.75 : -0.35;
        right.rotation.x = track(t, [0, -0.3], [0.4, weapon === 'rock' ? 0.9 : up], [0.56, reach], [0.72, reach + 0.15], [1, -0.3]);
        right.fore.rotation.x = track(t, [0, -0.5], [0.4, weapon === 'rock' ? -1.9 : -0.5], [0.56, -0.05], [1, -0.5]);
        torso.rotation.x = track(t, [0, 0.14], [0.4, -0.24], [0.58, 0.62], [0.74, 0.55], [1, 0.14]);
        torso.rotation.y = track(t, [0, 0], [0.4, -0.5], [0.58, 0.45], [1, 0]);
        arms[1].rotation.x = track(t, [0, 0], [0.4, -0.8], [0.58, 0.5], [1, 0]);
        legs[0].rotation.x = track(t, [0, 0], [0.4, 0.25], [0.58, -0.45], [1, 0]); legs[1].rotation.x = -legs[0].rotation.x;
        trunk.position.z = track(t, [0, 0], [0.4, -0.08], [0.58, 0.2], [1, 0]);
      }
      if (pose === 'throw') {
        right.rotation.x = track(t, [0, -0.3], [0.38, -3.5], [0.54, -1], [0.72, -0.4], [1, -0.3]);
        right.fore.rotation.x = track(t, [0, -0.5], [0.38, -0.9], [0.54, -0.05], [1, -0.5]);
        torso.rotation.y = track(t, [0, 0], [0.38, -0.8], [0.56, 0.6], [1, 0]);
        torso.rotation.x = track(t, [0, 0.14], [0.38, -0.3], [0.56, 0.5], [1, 0.14]);
        arms[1].rotation.x = track(t, [0, 0], [0.38, -1.5], [0.56, 0.4], [1, 0]);
        legs[1].rotation.x = track(t, [0, 0], [0.38, -0.6], [0.56, -0.3], [1, 0]); legs[0].rotation.x = -legs[1].rotation.x * 0.8;
        rock.visible = t < 0.5 || t > 0.86;
      }
    }
  };
}

// ---- O Inchado: o contramestre que a maré devolveu, estufado de água, com um pedaço de mastro na mão ----
export function bloated(three) {
  T = three;
  const SKIN = 0x93ab94, DARK = 0x62796a, PALE = 0xbccbb0, CLOTH = 0x3a4660, WOOD = 0x6a4a30, ROPE = 0xb89c68, BARN = 0xd0c8b4;
  const { scene, camera } = studio(1.5, 6.82);
  const body = new T.Group(); scene.add(body);
  const trunk = group(body, 0, 0, 0);
  const legs = [-1, 1].map((side) => {
    const leg = group(trunk, side * 0.48, 0.95, 0);
    put(leg, box(0.56, 0.6, 0.6), CLOTH, 0, -0.22, 0); put(leg, box(0.5, 0.4, 0.5), SKIN, 0, -0.62, 0.02); put(leg, box(0.56, 0.2, 0.76), DARK, 0, -0.85, 0.14);
    return leg;
  });
  const torso = group(trunk, 0, 1, 0);
  const belly = put(torso, ball(0.98, 1), SKIN, 0, 0.5, 0.18); belly.scale.set(1.06, 0.94, 1);
  put(torso, ball(0.6, 1), PALE, 0, 0.42, 0.66).scale.set(1.1, 1, 0.9);
  put(torso, box(0.06, 0.8, 0.06), 0x5a2430, 0.02, 0.5, 1.19, -0.1); // a costura da barriga
  for (const y of [0.2, 0.42, 0.64, 0.84]) put(torso, box(0.24, 0.05, 0.05), 0x5a2430, 0.02, y, 1.2 - Math.abs(y - 0.45) * 0.25);
  put(torso, box(1.66, 0.3, 1.3), CLOTH, 0, -0.16, 0.04);
  put(torso, box(1.5, 0.62, 0.9), SKIN, 0, 1.16, -0.06);
  put(torso, box(1.58, 0.5, 0.34), CLOTH, 0, 1.12, -0.42); // o que sobrou do casaco
  for (const side of [-1, 1]) put(torso, box(0.3, 0.8, 0.5), CLOTH, side * 0.72, 0.94, -0.1);
  for (let i = 0; i < 9; i++) put(torso, cone(0.13 + i % 3 * 0.03, 0.2, 6), BARN, -0.75 + i * 0.17, 1.36 + i % 2 * 0.1, -0.5 + i % 3 * 0.12, -0.5, 0, 0); // cracas
  put(torso, tube(0.94, 1.0, 0.14, 10), ROPE, 0, 0.9, 0.06, 0.25, 0, 0.35);
  const head = group(torso, 0, 1.58, 0.2);
  put(head, box(0.56, 0.52, 0.54), SKIN, 0, 0.1, 0); put(head, box(0.62, 0.26, 0.5), PALE, 0, -0.1, 0.1);
  put(head, box(0.44, 0.13, 0.06), glow(0x2a0c12), 0, -0.05, 0.36);
  for (let i = -1; i <= 1; i++) put(head, box(0.07, 0.07, 0.04), 0xe6dfc6, i * 0.13, -0.01, 0.39);
  for (const side of [-1, 1]) put(head, box(0.13, 0.11, 0.05), glow(0xc8fff0), side * 0.15, 0.17, 0.275);
  put(head, box(0.66, 0.14, 0.62), 0x26304a, 0, 0.38, 0); put(head, box(0.5, 0.2, 0.44), 0x26304a, 0, 0.5, -0.02); // gorro
  for (let i = 0; i < 3; i++) put(head, box(0.1, 0.5 - i * 0.1, 0.07), 0x4a6a48, -0.28 + i * 0.1, 0.06, -0.32 + i * 0.02); // alga
  const arms = [-1, 1].map((side) => {
    const arm = group(torso, side * 0.98, 1.22, 0);
    put(arm, ball(0.34, 1), SKIN, 0, 0, 0); put(arm, box(0.4, 0.62, 0.42), SKIN, side * 0.05, -0.36, 0);
    const fore = group(arm, side * 0.06, -0.66, 0);
    put(fore, box(0.42, 0.56, 0.44), SKIN, 0, -0.2, 0); put(fore, box(0.46, 0.34, 0.48), DARK, 0, -0.56, 0.02); put(fore, box(0.46, 0.1, 0.48), ROPE, 0, -0.34, 0);
    return Object.assign(arm, { fore });
  });
  const right = arms[0];
  const log = group(right.fore, 0, -0.58, 0.05); log.rotation.x = Math.PI / 2;
  put(log, tube(0.2, 0.15, 2.3, 7), WOOD, 0, 0.75, 0);
  put(log, tube(0.25, 0.25, 0.14, 7), 0x8a8f98, 0, 1.5, 0); put(log, tube(0.22, 0.22, 0.12, 7), ROPE, 0, 0.9, 0);
  for (let i = 0; i < 4; i++) put(log, cone(0.06, 0.34, 4), 0x8a8f98, Math.cos(i * 1.57) * 0.26, 1.62, Math.sin(i * 1.57) * 0.26, Math.sin(i * 1.57) * 1.5, 0, -Math.cos(i * 1.57) * 1.5);
  return {
    scene, camera, body, hero: true,
    palette: [0x100e18, SKIN, DARK, PALE, CLOTH, WOOD, ROPE, BARN, 0x26304a, 0x20283a, 0x46584e, 0x748c7a, 0xa8bea2, 0xd4dec4, 0x5a2430, 0x2a0c12, 0xc8fff0, 0xe6dfc6, 0x4a6a48, 0x324a36, 0x8a8f98, 0x5c6068, 0x46301f, 0x8a6440, 0x8a7448, 0x9a9484, 0x52607e],
    update(t, pose) {
      trunk.position.set(0, 0, 0); trunk.rotation.set(0, 0, 0); torso.rotation.set(0.06, 0, 0); head.rotation.set(0, 0, 0);
      legs.forEach((leg) => leg.rotation.set(0, 0, 0));
      arms.forEach((arm, i) => { arm.rotation.set(0, 0, (i ? 1 : -1) * 0.34); arm.fore.rotation.set(-0.45, 0, 0); });
      right.fore.rotation.x = -0.15; log.rotation.x = Math.PI / 2 + 0.5;
      belly.scale.set(1.06, 0.94, 1);
      if (pose === 'walk') {
        const step = Math.sin(t * Math.PI * 2);
        legs.forEach((leg, i) => { leg.rotation.x = (i ? -1 : 1) * step * 0.55; });
        trunk.rotation.z = step * 0.1; trunk.position.y = Math.abs(Math.cos(t * Math.PI * 2)) * 0.08;
        arms[1].rotation.x = step * 0.5; right.rotation.x = -step * 0.25; head.rotation.z = -step * 0.08;
        belly.scale.y = 0.94 + Math.abs(step) * 0.05;
      }
      if (pose === 'slap') {
        arms[1].rotation.z = track(t, [0, 0.34], [0.42, 1.5], [0.58, 0.5], [1, 0.34]); arms[1].rotation.x = track(t, [0, 0], [0.42, 0.5], [0.58, -1.5], [0.7, -1.4], [1, 0]);
        torso.rotation.y = track(t, [0, 0], [0.42, 0.75], [0.6, -0.75], [0.72, -0.7], [1, 0]); torso.rotation.x = track(t, [0, 0.06], [0.58, 0.3], [1, 0.06]);
      }
      if (pose === 'log') {
        right.rotation.x = track(t, [0, 0], [0.42, -0.4], [0.58, -1.35], [0.7, -1.3], [1, 0]); right.rotation.z = track(t, [0, -0.34], [0.42, -1.6], [0.6, -0.1], [1, -0.34]);
        torso.rotation.y = track(t, [0, 0], [0.42, -0.95], [0.62, 1], [0.74, 0.95], [1, 0]); torso.rotation.x = track(t, [0, 0.06], [0.6, 0.28], [1, 0.06]);
      }
      if (pose === 'wave') { // ergue o mastro com as duas mãos e desce no chão
        const lift = track(t, [0, 0], [0.42, -2.9], [0.54, -2.9], [0.6, -0.75], [0.8, -0.7], [1, 0]);
        arms.forEach((arm, i) => { arm.rotation.x = lift; arm.rotation.z = (i ? -1 : 1) * 0.16 * Math.min(1, -lift); arm.fore.rotation.x = -0.1; });
        torso.rotation.x = track(t, [0, 0.06], [0.5, -0.3], [0.6, 0.62], [0.8, 0.55], [1, 0.06]); log.rotation.x = Math.PI / 2 + 0.2;
        trunk.position.y = track(t, [0, 0], [0.5, 0.14], [0.6, -0.1], [1, 0]);
      }
      if (pose === 'charge') { // abaixa e pega embalo
        const low = track(t, [0, 0], [0.5, 1], [1, 1]);
        torso.rotation.x = 0.06 + low * 0.62; trunk.position.y = -low * 0.14; trunk.position.x = Math.sin(t * 50) * 0.04 * low;
        legs[0].rotation.x = low * 0.6; legs[1].rotation.x = -low * 0.5; arms[1].rotation.x = low * 0.8; right.rotation.x = low * 0.7; head.rotation.x = -low * 0.5;
      }
      if (pose === 'roar') {
        const open = track(t, [0, 0], [0.35, 1], [0.8, 1], [1, 0]);
        torso.rotation.x = 0.06 - open * 0.42; head.rotation.x = -open * 0.5; head.rotation.z = Math.sin(t * 60) * 0.06 * open;
        arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (0.34 + open * 1.1); arm.rotation.x = -open * 0.3; });
        belly.scale.set(1.06 + open * 0.1, 0.94 + open * 0.08, 1 + open * 0.1);
      }
    }
  };
}

export const MODELS = {
  'clubber-a': (three) => cannibal(three, { look: 'a', weapon: 'club' }), 'clubber-b': (three) => cannibal(three, { look: 'b', weapon: 'club' }), 'clubber-c': (three) => cannibal(three, { look: 'c', weapon: 'club' }),
  'thrower-a': (three) => cannibal(three, { look: 'a', weapon: 'rock' }), 'thrower-b': (three) => cannibal(three, { look: 'b', weapon: 'rock' }), 'thrower-c': (three) => cannibal(three, { look: 'c', weapon: 'rock' }),
  'undead-a': (three) => cannibal(three, { look: 'dead', weapon: null }), bloated
};

// ---- O que fica em pé na praia ----
const shades = (...colors) => [0x0e0c14, ...colors.flatMap((hex) => [0.5, 0.74, 1, 1.18].map((k) => [16, 8, 0].reduce((all, at) => all | Math.min(255, Math.round((hex >> at & 255) * k)) << at, 0)))].slice(0, 48);
const STONE = 0x7e8280, MOSS = 0x56664e, PLANK = 0x6e5a44, OLD = 0x8c7a62, BONE = 0xd8d0b4, HIDE = 0x8a7054, RED = 0x8a2f2a, ROPES = 0xa08a60, IRON = 0x5a606a, CHAR = 0x2c2826;
function prop(height, colors, build) {
  return (three) => {
    T = three;
    const { scene, camera } = studio(height, 8);
    const body = new T.Group(); scene.add(body);
    build(body);
    return { scene, camera, body, hero: true, palette: shades(...colors), update() {} };
  };
}
const stones = (seed, parts) => prop(0.9, [STONE, MOSS], (body) => {
  const random = (n) => Math.abs(Math.sin(seed * 12.9 + n * 78.2) * 43758.5) % 1;
  for (let i = 0; i < parts; i++) {
    const r = 1.05 - i * 0.24 + random(i) * 0.2;
    const one = put(body, ball(r, 0), STONE, (i ? (random(i + 9) - 0.5) * 2.4 : 0), r * 0.35, i ? 0.2 + random(i + 3) * 0.5 : 0, random(i) * 3, random(i + 1) * 3, 0);
    one.scale.set(1.25, 0.9, 0.85);
  }
  for (let i = 0; i < 4; i++) put(body, box(0.5, 0.1, 0.34), MOSS, (random(i + 20) - 0.5) * 1.6, 0.85 + random(i) * 0.2, 0.2 + random(i + 30) * 0.3, 0.3, random(i) * 3, 0.1);
});
const PROPS = {
  rockA: stones(1, 1), rockB: stones(4, 2), rockC: stones(7, 3),
  // Meio casco virado, com as costelas de fora
  hull: prop(0.9, [PLANK, OLD, IRON, MOSS], (body) => {
    const ship = group(body, 0, 0, 0); ship.rotation.set(0.1, 0.12, -0.06);
    for (let i = 0; i < 9; i++) {
      const x = -2.9 + i * 0.72, k = 1 - (Math.abs(i - 3.5) / 5) ** 2;
      for (const side of [-1, 1]) { put(ship, box(0.14, 1.5 * k + 0.5, 0.14), OLD, x, 0.75 * k, side * 0.75 * k + 0.05, side * 0.5); }
    }
    for (let row = 0; row < 4; row++) { const long = [5.4, 4.3, 3.6, 2.1][row]; put(ship, box(long, 0.3, 0.1), row % 2 ? PLANK : OLD, -2.9 + long / 2 + row * 0.1, 0.25 + row * 0.34, 0.66 + row * 0.13, -0.42); put(ship, box(long * 0.8, 0.3, 0.1), PLANK, -2.4 + long * 0.4, 0.25 + row * 0.34, -0.62 - row * 0.13, 0.42); }
    put(ship, box(6.2, 0.22, 0.26), PLANK, 0.1, 0.06, 0); put(ship, box(0.24, 1.9, 0.24), PLANK, -3.1, 0.9, 0, 0, 0, 0.35);
    for (let i = 0; i < 6; i++) put(ship, box(0.4, 0.1, 0.2), MOSS, -2 + i * 0.9, 0.5 + i % 3 * 0.3, 0.84 + i % 3 * 0.1);
  }),
  mast: prop(0.5, [PLANK, OLD, 0xa8a490, ROPES], (body) => {
    put(body, tube(0.16, 0.22, 4, 7), PLANK, 0, 0.28, 0, 0, 0.1, Math.PI / 2 - 0.06); put(body, tube(0.09, 0.09, 2, 6), OLD, 0.9, 0.34, 0.1, Math.PI / 2, 0, 0.3);
    for (let i = 0; i < 4; i++) put(body, box(0.55, 0.05, 1 - i * 0.14), 0xa8a490, 0.1 + i * 0.5, 0.16 + i % 2 * 0.06, 0.7, 0.1, i * 0.1, i % 2 * 0.2);
    for (const x of [-1.3, 0.2, 1.5]) put(body, tube(0.25, 0.25, 0.18, 7), ROPES, x, 0.29, 0, 0, 0, Math.PI / 2);
  }),
  tent: prop(1.1, [HIDE, BONE, RED, PLANK], (body) => {
    const cover = put(body, cone(1.75, 2.5, 7), HIDE, 0, 1.2, -0.1); cover.scale.set(1, 1, 0.8);
    put(body, cone(0.62, 1.5, 3), new T.MeshBasicMaterial({ color: 0x0e0c14 }), 0, 0.6, 1.02, -0.3, Math.PI / 3);
    for (let i = 0; i < 4; i++) put(body, tube(0.05, 0.05, 1.1, 5), PLANK, -0.15 + i * 0.1, 2.7, -0.1, (i - 1.5) * 0.25, 0, (i - 1.5) * 0.35);
    for (const side of [-1, 1]) { put(body, box(0.3, 0.9, 0.06), RED, side * 0.95, 0.95, 0.68, -0.5, side * 0.5, side * 0.32); put(body, cone(0.1, 0.8), BONE, side * 1.45, 0.4, 0.85, 0, 0, side * 0.3); }
    put(body, box(0.36, 0.34, 0.3), BONE, 0, 1.72, 0.66);
  }),
  totem: prop(1.1, [PLANK, BONE, RED, CHAR], (body) => {
    put(body, tube(0.1, 0.14, 2.5, 6), PLANK, 0, 1.2, 0); put(body, tube(0.06, 0.06, 1.2, 5), PLANK, 0, 1.75, 0, 0, 0, Math.PI / 2 - 0.1);
    put(body, box(0.48, 0.46, 0.44), BONE, 0, 2.5, 0.04); put(body, box(0.34, 0.16, 0.3), BONE, 0, 2.2, 0.1);
    for (const side of [-1, 1]) { put(body, box(0.14, 0.14, 0.06), new T.MeshBasicMaterial({ color: 0x0e0c14 }), side * 0.12, 2.52, 0.26); put(body, cone(0.07, 0.5), BONE, side * 0.34, 2.76, 0, 0, 0, side * -0.7); put(body, box(0.07, 0.6, 0.05), RED, side * 0.5, 1.42, 0.05); put(body, box(0.16, 0.16, 0.14), BONE, side * 0.5, 1.1, 0.05); }
    for (let i = 0; i < 5; i++) put(body, ball(0.2, 0), 0x7e8280 && CHAR, Math.cos(i * 1.3) * 0.34, 0.06, Math.sin(i * 1.3) * 0.3);
  }),
  pit: prop(0.4, [STONE, PLANK, CHAR, BONE], (body) => {
    for (let i = 0; i < 9; i++) put(body, ball(0.22, 0), STONE, Math.cos(i * 0.7) * 0.72, 0.1, Math.sin(i * 0.7) * 0.6, i, i, 0);
    for (let i = 0; i < 4; i++) put(body, tube(0.09, 0.09, 1.2, 5), i % 2 ? PLANK : CHAR, 0, 0.2, 0, Math.PI / 2 - 0.25, i * 0.8, 0);
    for (const side of [-1, 1]) put(body, tube(0.05, 0.05, 1.7, 5), PLANK, side * 1.05, 0.75, 0); put(body, tube(0.045, 0.045, 2.4, 5), PLANK, 0, 1.55, 0, 0, 0, Math.PI / 2);
    for (const x of [-0.4, 0, 0.45]) put(body, box(0.12, 0.34, 0.12), BONE, x, 1.34, 0);
  }),
  ruinA: prop(1, [STONE, CHAR, PLANK, MOSS], (body) => {
    for (let i = 0; i < 6; i++) { const tall = [1.9, 2.3, 1.6, 0.8, 0.5, 1.1][i]; for (let k = 0; k * 0.4 < tall; k++) put(body, box(0.6, 0.36, 0.56), STONE, -1.6 + i * 0.64 + (k % 2) * 0.1, 0.2 + k * 0.4, 0, 0, (i * 7 + k) % 3 * 0.05); }
    put(body, box(0.24, 3, 0.24), CHAR, -1.1, 1.5, 0.3, 0, 0, 0.3); put(body, box(0.2, 2.4, 0.2), CHAR, 0.9, 0.7, 0.5, 0.2, 0, 1.2);
    for (let i = 0; i < 6; i++) put(body, box(0.4, 0.3, 0.36), STONE, -1.4 + i * 0.6, 0.12, 0.6 + i % 2 * 0.25, 0, i, 0.2);
    for (let i = 0; i < 4; i++) put(body, box(0.4, 0.1, 0.2), MOSS, -1.5 + i * 0.5, 1.6 - i * 0.3, 0.3);
  }),
  ruinB: prop(1, [CHAR, PLANK, RED, OLD], (body) => { // paliçada queimada
    for (let i = 0; i < 8; i++) { const tall = [2.4, 2.2, 1.1, 0.6, 1.5, 2.3, 1.9, 0.8][i]; const lean = (i * 5 % 3 - 1) * 0.08; put(body, tube(0.17, 0.19, tall, 6), i % 3 ? PLANK : CHAR, -1.5 + i * 0.42, tall / 2, 0, 0, 0, lean); if (tall > 1.8) put(body, cone(0.19, 0.4, 6), CHAR, -1.5 + i * 0.42 - lean * tall / 2, tall + 0.15, 0); }
    put(body, box(3.1, 0.14, 0.14), OLD, 0, 1, 0.2, 0, 0, 0.1); put(body, box(0.5, 0.9, 0.05), RED, -1, 1.3, 0.28);
  }),
  // O portão da vila: duas torres de tronco. A porta é desenhada à parte, para poder levantar
  gate: prop(2, [PLANK, OLD, IRON, RED, BONE], (body) => {
    put(body, box(3.2, 3.2, 0.2), new T.MeshBasicMaterial({ color: 0x0e0c14 }), 0, 1.6, -0.5);
    for (const side of [-1, 1]) { for (let i = 0; i < 4; i++) { const x = side * (1.75 + i * 0.44), tall = 4.1 - i * 0.28; put(body, tube(0.23, 0.25, tall, 7), i % 2 ? PLANK : OLD, x, tall / 2, 0); put(body, cone(0.25, 0.5, 7), PLANK, x, tall + 0.24, 0); } put(body, box(1.9, 0.2, 0.2), PLANK, side * 2.4, 2.6, 0.24); put(body, box(1.9, 0.2, 0.2), PLANK, side * 2.4, 1, 0.24); put(body, box(0.6, 1.3, 0.06), RED, side * 2.4, 1.9, 0.38); put(body, box(0.3, 0.3, 0.1), BONE, side * 2.4, 2.1, 0.44); }
    put(body, box(4.2, 0.44, 0.5), PLANK, 0, 3.6, 0); put(body, box(4, 0.16, 0.6), IRON, 0, 3.32, 0);
    for (let i = -1; i <= 1; i++) put(body, box(0.34, 0.34, 0.3), BONE, i * 0.9, 3.66, 0.34);
  }),
  door: prop(2, [OLD, PLANK, IRON], (body) => {
    for (let i = 0; i < 7; i++) put(body, tube(0.17, 0.17, 3.1, 6), i % 2 ? OLD : PLANK, -1.26 + i * 0.42, 1.6, 0);
    for (const y of [0.6, 1.6, 2.7]) put(body, box(2.9, 0.2, 0.16), IRON, 0, y, 0.2);
    for (let i = 0; i < 7; i++) put(body, cone(0.15, 0.34, 6), IRON, -1.26 + i * 0.42, 0.02, 0, Math.PI);
  })
};
export const PROP_MODELS = PROPS;
