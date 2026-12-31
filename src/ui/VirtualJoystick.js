import { JOYSTICK } from '../config/constants.js';

// Joystick flutuante: aparece onde o dedo tocar, na metade esquerda da tela
export class VirtualJoystick {
  constructor(scene) {
    this.scene = scene;
    this.value = { x: 0, y: 0 };
    this.pointerId = null;

    this.view = null; // onde desenhar, em pontos da tela. Quem desenha é o HUD

    scene.input.on('pointerdown', this.start, this);
    scene.input.on('pointermove', this.move, this);
    scene.input.on('pointerup', this.end, this);
    scene.input.on('pointerupoutside', this.end, this);

    const reset = () => this.reset();
    scene.game.events.on('blur', reset);
    scene.scale.on('resize', reset);
    scene.events.once('shutdown', () => {
      scene.game.events.off('blur', reset);
      scene.scale.off('resize', reset);
    });
  }

  start(pointer) {
    if (this.pointerId !== null || pointer.x > this.scene.scale.width / 2) return;
    this.pointerId = pointer.id;
    const { x, y } = pointer;
    this.view = { x, y, knobX: x, knobY: y, radius: JOYSTICK.radius, knob: JOYSTICK.knob };
  }

  move(pointer) {
    if (pointer.id !== this.pointerId) return;
    const dx = pointer.x - this.view.x;
    const dy = pointer.y - this.view.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const clamped = Math.min(distance, JOYSTICK.radius);

    this.view.knobX = this.view.x + Math.cos(angle) * clamped;
    this.view.knobY = this.view.y + Math.sin(angle) * clamped;
    // Só a direção conta: saiu do centro, anda na velocidade cheia, esteja o dedo perto ou longe
    this.value = distance < JOYSTICK.radius * JOYSTICK.deadZone
      ? { x: 0, y: 0 } : { x: Math.cos(angle), y: Math.sin(angle) };
  }

  end(pointer) {
    if (pointer.id === this.pointerId) this.reset();
  }

  reset() {
    this.pointerId = null;
    this.value = { x: 0, y: 0 };
    this.view = null;
  }
}
