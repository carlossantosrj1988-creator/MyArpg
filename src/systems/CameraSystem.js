import { MAP } from '../config/constants.js';

export function setupCamera(scene, target) {
  const camera = scene.cameras.main;
  camera.setBounds(0, 0, MAP.width, MAP.height);
  camera.startFollow(target, true, 0.12, 0.12);
}
