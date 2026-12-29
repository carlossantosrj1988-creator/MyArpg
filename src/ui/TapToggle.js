import { TAP } from '../config/skills.js';

// Detecta toques curtos fora da área do joystick.
// Precisa ser criado depois do VirtualJoystick, para saber qual dedo ele pegou.
export class TapToggle {
  constructor(scene, joystick, onTap, isExcluded = () => false) {
    const starts = new Map();

    scene.input.on('pointerdown', (pointer) => {
      // Metade esquerda é do joystick: nunca conta como toque de habilidade
      if (pointer.id === joystick.pointerId || pointer.x <= scene.scale.width / 2 || isExcluded(pointer)) return;
      starts.set(pointer.id, { x: pointer.x, y: pointer.y, time: pointer.downTime });
    });

    const finish = (pointer) => {
      const start = starts.get(pointer.id);
      if (!start) return;
      starts.delete(pointer.id);
      const short = pointer.upTime - start.time <= TAP.maxTime;
      const still = Math.hypot(pointer.x - start.x, pointer.y - start.y) <= TAP.maxMove;
      if (short && still && !pointer.wasCanceled) onTap();
    };
    scene.input.on('pointerup', finish);
    scene.input.on('pointerupoutside', (pointer) => starts.delete(pointer.id));

    const reset = () => starts.clear();
    scene.game.events.on('blur', reset);
    scene.scale.on('resize', reset);
    scene.events.once('shutdown', () => {
      scene.game.events.off('blur', reset);
      scene.scale.off('resize', reset);
    });
  }
}
