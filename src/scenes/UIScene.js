import { VirtualJoystick } from '../ui/VirtualJoystick.js';
import { TapToggle } from '../ui/TapToggle.js';
import { HealthBar } from '../ui/HealthBar.js';
import { ShieldBar } from '../ui/ShieldBar.js';
import { PotionButtons } from '../ui/PotionButtons.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.joystick = new VirtualJoystick(this);
    const game = this.scene.get('Game');
    const { life, mana, energyShield } = game.player.stats;
    new ShieldBar(this, 16, 16, energyShield);
    new HealthBar(this, 16, 16, life);
    new HealthBar(this, 16, 38, mana, 0x3d7be0);

    this.potionButtons = new PotionButtons(this, game.potions);

    // Só um aviso de estado, não é botão
    const status = this.add.text(0, 62, '', { fontFamily: 'sans-serif', fontSize: '16px' }).setOrigin(0.5, 0);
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
    }, (pointer) => this.potionButtons.contains(pointer.x, pointer.y));
  }

  update() {
    this.potionButtons?.update();
  }
}
