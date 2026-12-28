import { VirtualJoystick } from '../ui/VirtualJoystick.js';
import { TapToggle } from '../ui/TapToggle.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.joystick = new VirtualJoystick(this);

    // Só um aviso de estado, não é botão
    const status = this.add.text(0, 16, '', { fontFamily: 'sans-serif', fontSize: '16px' }).setOrigin(0.5, 0);
    const showStatus = (enabled) => {
      status.setText(enabled ? 'Habilidades: LIGADAS' : 'Habilidades: desligadas');
      status.setColor(enabled ? '#66d9ff' : '#8a97a6');
    };
    const layout = () => status.setX(this.scale.width / 2);
    showStatus(false);
    layout();
    this.scale.on('resize', layout);
    this.events.once('shutdown', () => this.scale.off('resize', layout));

    new TapToggle(this, this.joystick, () => {
      showStatus(this.scene.get('Game').skillSystem.toggle());
    });
  }
}
