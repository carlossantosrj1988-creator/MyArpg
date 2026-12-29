import { VirtualJoystick } from '../ui/VirtualJoystick.js';
import { TapToggle } from '../ui/TapToggle.js';
import { HealthBar } from '../ui/HealthBar.js';
import { ShieldBar } from '../ui/ShieldBar.js';
import { PotionButtons } from '../ui/PotionButtons.js';
import { StatusPanel } from '../ui/StatusPanel.js';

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
    new HealthBar(this, 16, 43, mana, 0x347bdc);

    this.potionButtons = new PotionButtons(this, game.potions);
    this.statusPanel = new StatusPanel(this, game, () => this.scene.resume('Game'));

    this.topButtons = {};
    this.topButtons.status = this.createTopButton('STATUS', 0xf2b441, () => {
      this.joystick.reset();
      this.scene.pause('Game');
      this.statusPanel.show();
    });
    this.topButtons.items = this.createTopButton('ITENS', 0x657383, null);
    this.topButtons.passives = this.createTopButton('PASSIVAS', 0x657383, null);

    const status = this.add.text(0, 70, '', {
      fontFamily: 'sans-serif', fontSize: '15px', fontStyle: 'bold',
      stroke: '#10151c', strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(95);
    const showStatus = (enabled) => {
      status.setText(enabled ? 'HABILIDADES: LIGADAS' : 'HABILIDADES: DESLIGADAS');
      status.setColor(enabled ? '#75ddff' : '#c0c9d2');
    };
    const layout = () => {
      status.setX(this.scale.width / 2);
      const compact = this.scale.width < 520;
      const y = 18;
      const gap = compact ? 4 : 6;
      const widths = compact
        ? { status: 66, items: 56, passives: 78 }
        : { status: 82, items: 70, passives: 94 };
      let x = this.scale.width - 10;
      for (const key of ['passives', 'items', 'status']) {
        const button = this.topButtons[key];
        const w = widths[key];
        x -= w;
        button.bg.setPosition(x + w / 2, y + 1).setSize(w, 34);
        button.label.setPosition(x + w / 2, y + 1);
        x -= gap;
      }
    };
    layout();
    this.scale.on('resize', layout);
    this.events.once('shutdown', () => this.scale.off('resize', layout));
    showStatus(false);

    const inTopButtons = (pointer) => pointer.y <= 42 && pointer.x >= this.scale.width - 250;
    new TapToggle(this, this.joystick, () => {
      showStatus(this.scene.get('Game').skillSystem.toggle());
    }, (pointer) => this.potionButtons.contains(pointer.x, pointer.y) ||
      inTopButtons(pointer) || this.statusPanel.visible);
  }

  createTopButton(label, color, onClick) {
    const bg = this.add.rectangle(0, 0, 1, 1, color, onClick ? 0.98 : 0.78)
      .setStrokeStyle(2, 0xffffff, 0.8).setDepth(110);
    const text = this.add.text(0, 0, label, {
      fontFamily: 'sans-serif', fontSize: '12px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#10151c', strokeThickness: 2
    }).setOrigin(0.5).setDepth(111);
    if (onClick) {
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', onClick);
    }
    return { bg, label: text };
  }

  update() {
    this.potionButtons?.update();
    this.statusPanel?.update();
  }
}
