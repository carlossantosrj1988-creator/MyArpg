import { MAP, COLORS } from '../config/constants.js';

// A arena dos testes. x, y (centro), largura, altura
const ARENA = { width: 2400, height: 2400 };
const WALLS = [
  [900, 900, 240, 80],
  [1500, 1050, 80, 320],
  [1000, 1520, 160, 160],
  [1650, 1650, 320, 80],
  [500, 1200, 80, 240]
];

// map: o que src/systems/beachMap.js sorteou, ou null para a arena. Devolve o que é sólido; o desenho da praia está em BeachArt
export function createMap(scene, map = null) {
  const { width, height } = Object.assign(MAP, map ? { width: map.width, height: map.height } : ARENA);
  scene.physics.world.setBounds(0, 0, width, height);
  const walls = scene.physics.add.staticGroup();
  if (map) {
    walls.terrain = map.terrain;
    for (const { x, y, w, h } of map.solids) walls.add(scene.add.zone(x, y, w, h));
    return walls;
  }
  const floor = scene.add.graphics();
  floor.fillStyle(COLORS.floor).fillRect(0, 0, width, height);
  floor.lineStyle(2, COLORS.grid);
  for (let x = 0; x <= width; x += MAP.tile) floor.lineBetween(x, 0, x, height);
  for (let y = 0; y <= height; y += MAP.tile) floor.lineBetween(0, y, width, y);
  for (const [x, y, w, h] of WALLS) walls.add(scene.add.rectangle(x, y, w, h, COLORS.wall));
  return walls;
}
