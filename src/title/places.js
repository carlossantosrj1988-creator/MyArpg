// Os lugares que aparecem atrás das telas. Cada um mistura o antigo, à esquerda, com a máquina, à direita.
// Mesmo formato dos planos: { scene, camera, palette, update(t) }. O personagem é desenhado por cima, um pouco à esquerda do meio.
// Sérios de propósito: nada aqui pode entregar a história.
import { T, useThree, seeded, glow, put, box, cone, tube, ball, stage, beach, camp } from './planes.js';

const IRON = [0x05070c, 0x0c0e14, 0x15171f, 0x20232e, 0x2e3240, 0x424858, 0x5c6478, 0x848ea4, 0xb4bece];
const WOOD = [0x1c120c, 0x2e1e14, 0x46301e, 0x64462a, 0x8a643a];
const LIGHT = [0x143844, 0x1a6a8a, 0x21a0c0, 0x21e6ff, 0x5affb0, 0x8a2a8a, 0xff3fd0];
const pick = (random, list) => list[Math.floor(random() * list.length)];

function light(scene, x, y, z, color, force, reach = 16) {
  const lamp = new T.PointLight(color, force, reach, 1.4);
  lamp.position.set(x, y, z);
  scene.add(lamp);
  return lamp;
}

// Sala: chão de laje que vira placa, parede de pedra que vira metal
function room(scene, random, { stone = [0x4a4640, 0x3c3a38, 0x56504a], metal = [0x2a2e40, 0x242838, 0x303650], back = -5 } = {}) {
  for (let row = 0; row < 7; row++) for (let i = 0; i < 15; i++) {
    const x = -12.6 + i * 1.8 + (row % 2) * 0.6;
    put(scene, box(1.72, 0.4, 1.7), pick(random, x < 2 ? stone : metal), x, -0.2 + (x < 2 ? random() * 0.08 : 0), 5.5 - row * 1.8);
  }
  for (let row = 0; row < 11; row++) for (let i = 0; i < 15; i++) {
    const x = -13 + i * 1.9 + (row % 2) * 0.9;
    const old = x < 2.4 + Math.sin(row * 2.3) * 1.3;
    put(scene, box(1.82, 0.82, 0.8), pick(random, old ? stone : metal), x, 0.4 + row * 0.9, back + (old ? random() * 0.22 : 0));
    if (!old && random() < 0.16) put(scene, box(1.2, 0.07, 0.1), glow(pick(random, [0x1a6a8a, 0x21a0c0, 0x8a2a8a])), x, 0.4 + row * 0.9, back + 0.42);
  }
}

// Fio solto entre dois pontos, com barriga
function wire(scene, from, to, sag, color, r = 0.06) {
  let last = null;
  for (let i = 0; i <= 12; i++) {
    const p = i / 12;
    const point = new T.Vector3(from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * sag, from[2] + (to[2] - from[2]) * p);
    if (last) {
      const piece = put(scene, tube(r, r, last.distanceTo(point) * 1.1, 5), color);
      piece.position.copy(last).add(point).multiplyScalar(0.5);
      piece.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), point.clone().sub(last).normalize());
    }
    last = point;
  }
}

// Armário de máquina com luzinhas. Devolve as que piscam
function rackOf(scene, random, x, z, w, h) {
  put(scene, box(w, h, 1.2), 0x2a2e40, x, h / 2, z);
  put(scene, box(w + 0.16, 0.2, 1.35), 0x5c6478, x, h, z);
  const blinking = [];
  for (let y = 0.5; y < h - 0.3; y += 0.56) {
    put(scene, box(w * 0.84, 0.38, 0.1), 0x15171f, x, y, z + 0.62);
    for (let i = 0; i < 4; i++) {
      if (random() > 0.55) continue;
      const lamp = put(scene, box(w * 0.12, 0.12, 0.06), glow(pick(random, [0x21e6ff, 0x21a0c0, 0x5affb0, 0xff3fd0])), x + (i - 1.5) * w * 0.19, y, z + 0.7);
      if (random() < 0.3) blinking.push(lamp);
    }
  }
  return (t) => blinking.forEach((lamp, i) => { lamp.visible = Math.sin(t * (1.6 + i % 4) + i * 2.1) > -0.4; });
}

function forge() {
  const random = seeded(5151);
  const { scene, camera } = stage({ sky: 0x0c0a0c, sun: [0xffd0a0, 0.7], sunFrom: [-4, 8, 8], ambient: [0x8a8494, 0x1a1210, 0.95], position: [0, 3.3, 11.5], target: [0, 3, 0] });
  room(scene, random);
  const fire = light(scene, -5.4, 1.9, -1.6, 0xff7a2c, 60);
  const spark = light(scene, 6.6, 3, 0.4, 0x38d8ff, 24, 11);

  // Fornalha: arco de pedra, brasa e chaminé
  for (const x of [-7.7, -3.1]) put(scene, box(1.1, 3, 2), 0x5a524a, x, 1.5, -3.6);
  for (let i = 0; i < 7; i++) { const angle = i / 6 * Math.PI; put(scene, box(0.95, 0.85, 2.1), i % 2 ? 0x665c52 : 0x564e48, -5.4 + Math.cos(angle) * 2.1, 3 + Math.sin(angle) * 1.3, -3.6, 0, 0, angle - Math.PI / 2); }
  put(scene, box(3, 6, 1.6), 0x4e4842, -5.4, 7.3, -3.9);
  put(scene, box(4.6, 0.7, 2.6), 0x4a423c, -5.4, 0.35, -3.2);
  put(scene, box(3.6, 3, 0.2), glow(0x3a1408), -5.4, 2, -4.4);
  const coals = Array.from({ length: 22 }, (_, i) => [put(scene, ball(0.2 + random() * 0.14, 0), glow([0xff7a2c, 0xc8401c, 0xffc050][i % 3]), -6.9 + random() * 3, 0.78 + random() * 0.2, -3.6 + random() * 1.3), random() * 6]);
  const flames = Array.from({ length: 11 }, (_, i) => put(scene, cone(0.34, 1, 5), glow([0xff7a2c, 0xffc050, 0xfff0b0][i % 3]), -6.5 + i * 0.22, 1, -3.5));

  // Bigorna com a lâmina em brasa
  put(scene, tube(0.62, 0.72, 0.95, 8), 0x46301e, -2.9, 0.48, 1.7);
  put(scene, box(0.8, 0.3, 0.6), 0x424858, -2.9, 1.05, 1.7); put(scene, box(1.9, 0.36, 0.72), 0x6a7288, -2.9, 1.36, 1.7); put(scene, cone(0.26, 0.9, 6), 0x6a7288, -4.2, 1.4, 1.7, 0, 0, Math.PI / 2);
  const blade = put(scene, box(1.9, 0.07, 0.2), glow(0xff7a2c), -2.5, 1.6, 1.75, 0, 0.16);
  put(scene, box(0.6, 0.1, 0.14), 0x46301e, -1.35, 1.6, 1.58, 0, 0.16);
  // Ferramentas na parede, tonel e lenha
  put(scene, box(3.4, 0.16, 0.2), 0x64462a, -0.4, 4.9, -4.2);
  for (const [i, x] of [-1.8, -1.1, -0.4, 0.3, 1].entries()) {
    put(scene, box(0.1, 1.5, 0.1), 0x64462a, x, 4.1, -4.1);
    put(scene, i % 2 ? box(0.6, 0.36, 0.3) : tube(0.26, 0.1, 0.5, 5), 0x848ea4, x, 3.3, -4.1);
  }
  put(scene, tube(0.75, 0.65, 1.4, 9), 0x64462a, -9.4, 0.7, 0.6); for (const y of [0.35, 1.1]) put(scene, tube(0.77, 0.77, 0.12, 9), 0x5c6478, -9.4, y, 0.6);
  for (let i = 0; i < 6; i++) put(scene, tube(0.22, 0.22, 2, 6), i % 2 ? 0x46301e : 0x64462a, -8.6 + (i % 3) * 0.5, 0.22 + Math.floor(i / 3) * 0.42, 3.4, Math.PI / 2);
  // Viga e corrente
  put(scene, box(26, 0.55, 0.6), 0x2e1e14, 0, 7.2, -1.5);
  const chains = [-8.6, -1.6, 2.2].map((x) => {
    const chain = new T.Group(); chain.position.set(x, 7, -1.3); scene.add(chain);
    for (let i = 0; i < 9; i++) put(chain, box(i % 2 ? 0.08 : 0.2, 0.26, i % 2 ? 0.2 : 0.08), 0x5c6478, 0, -0.15 - i * 0.24, 0);
    put(chain, new T.TorusGeometry(0.2, 0.06, 4, 8, 4.4), 0x848ea4, 0, -2.45, 0);
    return chain;
  });

  // A outra metade: braço que solda sozinho
  put(scene, box(3.2, 1, 1.9), 0x303650, 6.6, 0.5, 0.2); put(scene, box(3.4, 0.14, 2.1), 0x5c6478, 6.6, 1.05, 0.2);
  put(scene, box(2.1, 0.09, 0.22), glow(0x21e6ff), 6.5, 1.2, 0.5);
  const base = new T.Group(); base.position.set(8.6, 1.1, -0.5); scene.add(base);
  put(base, tube(0.5, 0.62, 0.6, 8), 0x424858, 0, 0.2, 0);
  const arm = new T.Group(); arm.position.y = 0.5; base.add(arm);
  put(arm, box(0.42, 2.5, 0.46), 0x848ea4, 0, 1.2, 0); put(arm, box(0.12, 2, 0.5), glow(0x21a0c0), 0, 1.2, 0.02); put(arm, ball(0.38, 1), 0x5c6478, 0, 2.5, 0);
  const fore = new T.Group(); fore.position.y = 2.5; arm.add(fore);
  put(fore, box(0.32, 2, 0.36), 0x848ea4, 0, 1, 0); put(fore, cone(0.17, 0.5, 6), 0xb4bece, 0, 2.2, 0);
  const bits = Array.from({ length: 9 }, (_, i) => [put(scene, box(0.08, 0.08, 0.08), glow(i % 3 ? 0x21e6ff : 0xffffff)), random() * 6]);
  const racks = [rackOf(scene, random, 4, -3.9, 1.6, 4.4), rackOf(scene, random, 10.8, -3.4, 2, 6)];
  put(scene, box(2.6, 1.6, 0.06), 0x0e2a38, 7.3, 4.9, -3.6); for (let i = 0; i < 6; i++) put(scene, box(1.9 - Math.abs(i - 2.5) * 0.5, 0.07, 0.1), glow(0x21e6ff), 7.3, 4.35 + i * 0.22, -3.5);
  wire(scene, [-3.2, 6.9, -3.4], [4, 4.6, -3.4], 1, 0x20232e, 0.09); wire(scene, [4.2, 7, -2.6], [8.7, 3.6, -0.8], 0.7, 0x20232e, 0.08); wire(scene, [3.2, 7, -3], [10.6, 6.2, -3], 1, 0x1a6a8a, 0.05);
  const embers = Array.from({ length: 14 }, () => [put(scene, box(0.07, 0.07, 0.07), glow(0xffc050)), random(), random() * 6]);
  return {
    scene, camera, palette: [...IRON, ...WOOD, 0x38302a, 0x564e48, 0x766a5e, 0x5a1c10, 0xc8401c, 0xff7a2c, 0xffc050, 0xfff0b0, ...LIGHT],
    update(t) {
      fire.intensity = 60 + Math.sin(t * 9) * 7 + Math.sin(t * 5.3) * 6;
      coals.forEach(([coal, phase]) => coal.scale.setScalar(0.9 + Math.sin(t * 2.4 + phase) * 0.2));
      flames.forEach((flame, i) => { const p = (t * 1.1 + i * 0.37) % 1; flame.position.y = 1 + p * 1.1; flame.scale.set(1.1 - p, 1.3 - p, 1.1 - p); });
      chains.forEach((chain, i) => { chain.rotation.z = Math.sin(t * 0.9 + i * 2) * 0.05; });
      embers.forEach(([ember, phase, turn]) => { const p = (t * 0.16 + phase) % 1; ember.position.set(-5.4 + Math.sin(turn + t * 0.8) * (0.7 + p * 2.6), 1.4 + p * 5.4, -1.8 + p * 1.4); ember.visible = p < 0.9; });
      const welding = Math.sin(t * 0.8) > -0.2;
      const x = Math.sin(t * 0.55) * 0.16;
      arm.rotation.z = 0.3 + x * 0.4; fore.rotation.z = 1.95 + x + (welding ? 0 : -0.35);
      spark.intensity = welding ? 20 + Math.sin(t * 31) * 12 : 5;
      bits.forEach(([bit, phase], i) => { const p = (t * 1.6 + i / 9) % 1; bit.visible = welding; bit.position.set(6.3 + x * 3 + Math.cos(phase) * p * 1.1, 1.3 + Math.sin(p * Math.PI) * 0.8 - p * 0.3, 0.6 + Math.sin(phase) * p); });
      racks.forEach((blink) => blink(t));
      blade.material.color.setHex(Math.sin(t * 1.3) > 0 ? 0xff7a2c : 0xffc050);
    }
  };
}

function vault() {
  const random = seeded(8181);
  const { scene, camera } = stage({ sky: 0x0a0c12, sun: [0xd8dcf0, 0.75], sunFrom: [-3, 8, 8], ambient: [0x8c90a8, 0x16120e, 1], position: [0, 3.3, 11.5], target: [0, 2.9, 0] });
  room(scene, random, { stone: [0x44464c, 0x383a42, 0x50525a] });
  const gold = light(scene, -2.4, 2, -0.6, 0xffc050, 34, 11);
  const candle = light(scene, -7.6, 3.4, -1.4, 0xff9a4c, 26, 10);
  light(scene, 7.6, 3.4, 0.6, 0x38c8ff, 34, 13);

  // Colunas e arco
  for (const x of [-10.6, -5, 0.9]) {
    put(scene, box(1.1, 0.5, 1.1), 0x5c5e68, x, 0.25, -3.6); put(scene, tube(0.4, 0.44, 5.4, 8), 0x565862, x, 3, -3.6); put(scene, box(1.1, 0.45, 1.1), 0x5c5e68, x, 5.8, -3.6);
  }
  for (const middle of [-7.8, -2.05]) for (let i = 0; i < 9; i++) { const angle = i / 8 * Math.PI; put(scene, box(0.75, 0.72, 1), i % 2 ? 0x5c5e68 : 0x4c4e58, middle + Math.cos(angle) * 2.75, 6 + Math.sin(angle) * 1.5, -3.6, 0, 0, angle - Math.PI / 2); }

  // Estante: potes, livros, elmo
  for (const y of [1.5, 2.9, 4.3]) put(scene, box(4.2, 0.16, 1), 0x64462a, -7.8, y, -4);
  for (const x of [-9.8, -5.8]) put(scene, box(0.18, 5, 1), 0x46301e, x, 2.5, -4);
  for (let i = 0; i < 21; i++) {
    const x = -9.4 + (i % 7) * 0.53;
    const y = 1.58 + Math.floor(i / 7) * 1.4;
    const kind = (i * 5 + Math.floor(i / 7)) % 4;
    if (kind === 0) { put(scene, tube(0.17, 0.2, 0.5, 7), pick(random, [0x8a2a34, 0x2e6a5c, 0x6a4a8a]), x, y + 0.25, -3.8); put(scene, tube(0.08, 0.08, 0.14, 6), 0x8a643a, x, y + 0.56, -3.8); } else if (kind === 1) for (let k = 0; k < 3; k++) put(scene, box(0.13, 0.6 + random() * 0.24, 0.5), pick(random, [0x6a2a24, 0x2e4a6a, 0x64462a]), x - 0.14 + k * 0.14, y + 0.36, -3.9); else if (kind === 2) put(scene, ball(0.24, 1), 0x848ea4, x, y + 0.24, -3.8); else put(scene, box(0.4, 0.34, 0.4), 0x8a643a, x, y + 0.17, -3.8);
  }

  // O baú grande, aberto e cheio
  put(scene, box(3.6, 1.3, 1.9), 0x64462a, -2.3, 0.65, -1.7); for (const x of [-3.9, -2.3, -0.7]) put(scene, box(0.24, 1.36, 2), 0x848ea4, x, 0.68, -1.7);
  const lid = new T.Group(); lid.position.set(-2.3, 1.3, -2.65); lid.rotation.x = -1.15; scene.add(lid);
  put(lid, tube(0.95, 0.95, 3.6, 9), 0x46301e, 0, 0, 0.95, 0, 0, Math.PI / 2).scale.x = 0.55; for (const x of [-1.6, 0, 1.6]) put(lid, tube(1, 1, 0.24, 9), 0x848ea4, x, 0, 0.95, 0, 0, Math.PI / 2).scale.x = 0.56;
  put(scene, box(3.3, 0.1, 1.6), glow(0xb87c2c), -2.3, 1.28, -1.7);
  const coin = (x, y, z) => put(scene, tube(0.15, 0.15, 0.06, 7), random() < 0.5 ? glow(0xffc050) : 0xd0963c, x, y, z, random() * 0.7, 0, random() * 0.7);
  for (let i = 0; i < 46; i++) { const x = (random() - 0.5) * 3; coin(-2.3 + x, 1.36 + (1 - Math.abs(x) / 1.6) * 0.34 * random(), -1.7 + (random() - 0.5) * 1.3); }
  for (const [x, z, n] of [[-4.9, 0.6, 18], [0.3, -0.6, 14], [-7.6, 2.6, 12]]) for (let i = 0; i < n; i++) { const far = random() * 0.8; const turn = random() * 6.3; coin(x + Math.cos(turn) * far, 0.05 + (0.8 - far) * 0.5 * random(), z + Math.sin(turn) * far * 0.6); }
  // Baús menores e lanças encostadas
  for (const [x, z, size, turn] of [[-8.6, 0.4, 0.85, 0.3], [-9.4, 2.6, 0.7, 0.6], [2.2, -2.8, 0.8, -0.2]]) {
    const one = new T.Group(); one.position.set(x, 0, z); one.rotation.y = turn; one.scale.setScalar(size); scene.add(one);
    put(one, box(1.9, 0.9, 1.2), 0x5a3e26, 0, 0.45, 0); put(one, tube(0.6, 0.6, 1.9, 8), 0x6e4a2c, 0, 0.9, 0, 0, 0, Math.PI / 2).scale.x = 0.6; for (const k of [-0.7, 0.7]) put(one, box(0.16, 1.3, 1.26), 0x5c6478, k, 0.6, 0); put(one, box(0.26, 0.3, 0.1), glow(0xffc050), 0, 0.84, 0.64);
  }
  for (const [i, x] of [-4.5, -4.2].entries()) { put(scene, box(0.09, 4.4, 0.09), 0x64462a, x, 2.2, -3, 0.12, 0, i * 0.08); put(scene, cone(0.15, 0.6, 4), 0xb4bece, x - i * 0.18, 4.6, -3.3); }
  const wicks = [[-7.1, 2.98], [-6.6, 2.98], [-9.2, 4.38]].map(([x, y]) => { put(scene, tube(0.1, 0.12, 0.4, 6), 0xb4a88c, x, y + 0.2, -3.5); return put(scene, cone(0.09, 0.3, 5), glow(0xffc050), x, y + 0.58, -3.5); });

  // A outra metade: cofre redondo e armários que piscam
  const door = new T.Group(); door.position.set(7.2, 3.1, -3.8); scene.add(door);
  put(door, tube(2.5, 2.5, 0.5, 20), 0x424858, 0, 0, 0, Math.PI / 2); put(door, new T.TorusGeometry(2.35, 0.13, 5, 28), glow(0x21e6ff), 0, 0, 0.32); put(door, tube(1.75, 1.85, 0.5, 16), 0x5c6478, 0, 0, 0.2, Math.PI / 2);
  for (let i = 0; i < 10; i++) put(door, ball(0.15, 0), 0x848ea4, Math.cos(i * 0.628) * 2.05, Math.sin(i * 0.628) * 2.05, 0.34);
  const wheel = new T.Group(); wheel.position.z = 0.7; door.add(wheel);
  put(wheel, new T.TorusGeometry(0.85, 0.11, 5, 14), 0xb4bece); for (let i = 0; i < 3; i++) put(wheel, box(1.7, 0.13, 0.13), 0xb4bece, 0, 0, 0, 0, 0, i * Math.PI / 3); put(wheel, ball(0.25, 1), glow(0xff3fd0));
  const racks = [rackOf(scene, random, 3.9, -3.9, 1.3, 5), rackOf(scene, random, 11.2, -3.6, 2.2, 6.2)];
  for (const [x, z, color] of [[5.2, 0.4, 0x21e6ff], [9.3, 0.8, 0xff3fd0]]) { // caixas lacradas
    put(scene, box(1.9, 1.2, 1.4), 0x2e3240, x, 0.6, z); put(scene, box(2, 0.12, 1.5), 0x5c6478, x, 1.2, z); put(scene, box(1.4, 0.1, 0.06), glow(color), x, 0.72, z + 0.74); put(scene, box(0.3, 0.3, 0.06), glow(color), x, 0.42, z + 0.74);
  }
  const beam = put(scene, box(6.6, 0.05, 0.05), glow(0xff3fd0), 7.4, 1.7, -2.2);
  wire(scene, [1, 6, -3.2], [7.2, 5.7, -3.5], 0.8, 0x20232e, 0.09); wire(scene, [0.9, 5.4, -3], [4, 4.9, -3.2], 0.9, 0x1a6a8a, 0.05);
  const dust = Array.from({ length: 16 }, () => [put(scene, box(0.05, 0.05, 0.05), glow(0xffe0a0)), random() * 9 - 7, random(), random() * 3]);
  return {
    scene, camera, palette: [...IRON, ...WOOD, 0x383a42, 0x50525a, 0x6a6c76, 0x6a2a24, 0x2e4a6a, 0x2e6a5c, 0x6a4a8a, 0xb87c2c, 0xd0963c, 0xffc050, 0xffe0a0, 0xff9a4c, ...LIGHT],
    update(t) {
      gold.intensity = 34 + Math.sin(t * 1.7) * 7;
      candle.intensity = 26 + Math.sin(t * 10) * 2.5 + Math.sin(t * 6.1) * 2.5;
      wicks.forEach((wick, i) => wick.scale.set(1, 1 + Math.sin(t * 8 + i * 2) * 0.3, 1));
      wheel.rotation.z = Math.sin(t * 0.35) * 1.4;
      beam.visible = Math.sin(t * 2.6) > -0.7; beam.position.y = 1.9 + Math.sin(t * 0.6) * 1.1;
      racks.forEach((blink) => blink(t));
      dust.forEach(([mote, x, phase, z]) => { const p = (t * 0.05 + phase) % 1; mote.position.set(x + Math.sin(t * 0.4 + phase * 9) * 0.5, 0.6 + p * 4.6, z); });
    }
  };
}

// Por trás do mundo: as engrenagens antigas que ainda movem a máquina nova
function gears() {
  const random = seeded(2626);
  const { scene, camera } = stage({ sky: 0x0a0c12, sun: [0xffe0b0, 0.9], sunFrom: [-5, 7, 9], ambient: [0x8c90a8, 0x141018, 1], position: [0, 4, 11.5], target: [0, 3.9, 0] });
  room(scene, random, { stone: [0x3e3a38, 0x343234, 0x4a4440] });
  const warm = light(scene, -7.5, 5, 1, 0xffa850, 44, 14);
  light(scene, 8, 5, 1, 0x38c8ff, 44, 14);
  light(scene, 1, 1.5, 3, 0x8a6aff, 12, 12);
  const wheels = [];
  const gear = (x, y, z, r, teeth, speed, color, neon) => {
    const one = new T.Group(); one.position.set(x, y, z); scene.add(one);
    put(one, new T.TorusGeometry(r, r * 0.16, 4, 22), color);
    for (let i = 0; i < teeth; i++) { const angle = i / teeth * Math.PI * 2; put(one, box(r * 0.26, r * 3.6 / teeth, 0.5), color, Math.cos(angle) * r * 1.2, Math.sin(angle) * r * 1.2, 0, 0, 0, angle); }
    for (let i = 0; i < 3; i++) put(one, box(r * 2, r * 0.17, 0.3), color, 0, 0, 0, 0, 0, i * Math.PI / 3);
    put(one, tube(r * 0.27, r * 0.27, 0.7, 9), neon ?? 0x5c6478, 0, 0, 0.1, Math.PI / 2);
    if (neon) put(one, new T.TorusGeometry(r * 0.78, 0.06, 4, 20), neon, 0, 0, 0.3);
    wheels.push([one, speed]);
  };
  gear(-8.3, 5.6, -2.8, 2.3, 14, 0.18, 0x8a643a); gear(-5, 2.4, -3, 1.45, 9, -0.285, 0x9a7440); gear(-10, 1.6, -2.2, 1.25, 8, -0.33, 0x6a5236); gear(-4.4, 7.4, -3.4, 1.35, 9, -0.3, 0x6a5236);
  gear(-1.2, 4.9, -3.6, 1.9, 12, 0.22, 0x7a7468);
  gear(8.6, 5.3, -2.8, 2.2, 14, -0.19, 0x424858, glow(0x21e6ff)); gear(5.2, 2.4, -3, 1.4, 9, 0.3, 0x5c6478, glow(0x21a0c0)); gear(10.6, 1.7, -2.2, 1.2, 8, 0.35, 0x424858, glow(0xff3fd0)); gear(4.7, 7.2, -3.4, 1.3, 9, 0.32, 0x5c6478, glow(0x5affb0));
  // Alavancas na pedra, chaves de luz na máquina
  put(scene, box(4.4, 1.1, 1.2), 0x5a524a, -7.4, 0.55, 1.6);
  const levers = [-8.8, -7.9, -7, -6.1].map((x, i) => { const one = new T.Group(); one.position.set(x, 1.1, 1.7); scene.add(one); put(one, box(0.12, 1.2, 0.12), 0x848ea4, 0, 0.6, 0); put(one, ball(0.2, 1), i % 2 ? 0x8a2a34 : 0xd0963c, 0, 1.25, 0); return one; });
  put(scene, box(4.4, 1.1, 1.2), 0x2e3240, 7.4, 0.55, 1.6);
  const keys = [5.9, 6.6, 7.3, 8, 8.7].map((x, i) => { put(scene, box(0.12, 1.5, 0.08), 0x143844, x, 2, 1.7); return put(scene, box(0.42, 0.2, 0.14), glow(i % 2 ? 0xff3fd0 : 0x21e6ff), x, 2, 1.75); });
  const racks = [rackOf(scene, random, 12.6, -1.6, 1.8, 7)];
  for (const [y, color] of [[8.4, 0x6a5236], [0.9, 0x5a524a]]) put(scene, tube(0.22, 0.22, 12, 7), color, -7, y, -4, 0, 0, Math.PI / 2);
  for (const y of [8.4, 0.9]) { put(scene, tube(0.22, 0.22, 12, 7), 0x424858, 6.5, y, -4, 0, 0, Math.PI / 2); put(scene, box(11, 0.07, 0.07), glow(0x21a0c0), 6.5, y, -3.72); }
  const steam = Array.from({ length: 8 }, (_, i) => put(scene, ball(0.4, 0), glow(0x848ea4, 0.3), 0, 0, 0));
  return {
    scene, camera, palette: [...IRON, ...WOOD, 0x343234, 0x4a4440, 0x6a5236, 0x9a7440, 0xd0963c, 0xffc050, 0x8a2a34, 0x7a7468, ...LIGHT],
    update(t) {
      warm.intensity = 44 + Math.sin(t * 2.2) * 5;
      wheels.forEach(([wheel, speed]) => { wheel.rotation.z = t * speed; });
      levers.forEach((lever, i) => { lever.rotation.x = Math.sin(Math.floor(t * 0.35 + i * 0.6) * 2.4) * 0.5; });
      keys.forEach((knob, i) => { knob.position.y = 2 + Math.sin(t * 0.5 + i * 1.3) * 0.6; });
      steam.forEach((puff, i) => { const p = (t * 0.22 + i / 8) % 1; puff.position.set(-10.6 + (i % 2) * 7 + p * 0.8, 1.2 + p * 3.2, -1.8); puff.scale.setScalar(0.4 + p * 1.5); puff.visible = p < 0.85; });
      racks.forEach((blink) => blink(t));
    }
  };
}

const PLACES = { camp: () => camp(true, true), beach: () => beach({ empty: true }), forge, vault, gears };

export function buildPlace(three, name) {
  useThree(three);
  return (PLACES[name] ?? PLACES.camp)();
}
