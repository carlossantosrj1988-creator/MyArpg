import { MAP, COLORS } from '../config/constants.js';

// x, y (centro), largura, altura
const WALLS = [
  [900, 900, 240, 80],
  [1500, 1050, 80, 320],
  [1000, 1520, 160, 160],
  [1650, 1650, 320, 80],
  [500, 1200, 80, 240]
];

export function createMap(scene) {
  const { width, height, tile } = MAP;
  scene.physics.world.setBounds(0, 0, width, height);

  const floor = scene.add.graphics();
  floor.fillStyle(COLORS.floor).fillRect(0, 0, width, height);
  floor.lineStyle(2, COLORS.grid);
  for (let x = 0; x <= width; x += tile) floor.lineBetween(x, 0, x, height);
  for (let y = 0; y <= height; y += tile) floor.lineBetween(0, y, width, y);

  const walls = scene.physics.add.staticGroup();
  for (const [x, y, w, h] of WALLS) {
    walls.add(scene.add.rectangle(x, y, w, h, COLORS.wall));
  }
  return walls;
}
