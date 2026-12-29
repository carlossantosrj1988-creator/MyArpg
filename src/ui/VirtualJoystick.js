import { JOYSTICK } from '../config/constants.js';

// Joystick flutuante: aparece onde o dedo tocar, na metade esquerda da tela
export class VirtualJoystick {
  constructor(scene) {
    this.scene = scene;
    this.value = { x: 0, y: 0 };
    this.pointerId = null;

    this.base = scene.add.circle(0, 0, JOYSTICK.radius, 0xffffff, 0.12)
      .setStrokeStyle(2, 0xffffff, 0.4).setVisible(false);
    this.knob = scene.add.circle(0, 0, JOYSTICK.knob, 0xffffff, 0.5).setVisible(false);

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
    if (this.pointerId !== null || pointer.x > this.scene.scale.width / 2 ||
        this.scene.potionButtons?.contains(pointer.x, pointer.y)) return;
    this.pointerId = pointer.id;
    this.base.setPosition(pointer.x, pointer.y).setVisible(true);
    this.knob.setPosition(pointer.x, pointer.y).setVisible(true);
  }

  move(pointer) {
    if (pointer.id !== this.pointerId) return;
    const dx = pointer.x - this.base.x;
    const dy = pointer.y - this.base.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const clamped = Math.min(distance, JOYSTICK.radius);
    const strength = clamped / JOYSTICK.radius;

    this.knob.setPosition(this.base.x + Math.cos(angle) * clamped, this.base.y + Math.sin(angle) * clamped);
    this.value = strength < JOYSTICK.deadZone
      ? { x: 0, y: 0 }
      : { x: Math.cos(angle) * strength, y: Math.sin(angle) * strength };
  }

  end(pointer) {
    if (pointer.id === this.pointerId) this.reset();
  }

  reset() {
    this.pointerId = null;
    this.value = { x: 0, y: 0 };
    this.base.setVisible(false);
    this.knob.setVisible(false);
  }
}
