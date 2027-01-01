import { padControl } from './PadControl.js';

// Junta teclado (testes no PC), joystick (celular) e controle em uma única direção
export class InputSystem {
  constructor(scene) {
    this.scene = scene;
    this.cursors = scene.input.keyboard?.createCursorKeys();
    this.wasd = scene.input.keyboard?.addKeys('W,A,S,D');
  }

  getDirection() {
    const stick = this.scene.scene.get('UI').joystick?.value;
    if (stick && (stick.x || stick.y)) return stick;

    if (padControl.stick.x || padControl.stick.y) return padControl.stick;

    const c = this.cursors;
    const k = this.wasd;
    if (!c || !k) return { x: 0, y: 0 };

    const x = Number(c.right.isDown || k.D.isDown) - Number(c.left.isDown || k.A.isDown);
    const y = Number(c.down.isDown || k.S.isDown) - Number(c.up.isDown || k.W.isDown);
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length };
  }
}
