import { VirtualJoystick } from '../ui/VirtualJoystick.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.joystick = new VirtualJoystick(this);
  }
}
