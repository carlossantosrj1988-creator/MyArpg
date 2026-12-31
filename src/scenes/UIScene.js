import { VirtualJoystick } from '../ui/VirtualJoystick.js';
import { TapToggle } from '../ui/TapToggle.js';
import { Hud } from '../ui/Hud.js';
import { StatusPanel } from '../ui/StatusPanel.js';
import { PassiveTreePanel } from '../ui/PassiveTreePanel.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.joystick = new VirtualJoystick(this);
    const game = this.scene.get('Game');
    this.statusPanel = new StatusPanel(this, game, () => this.scene.resume('Game'));
    this.passiveTreePanel = new PassiveTreePanel(this, () => this.scene.resume('Game'), game.player);

    const open = (panel) => {
      this.joystick.reset();
      this.scene.pause('Game');
      panel.show();
    };
    this.hud = new Hud(this, game, this.passiveTreePanel, {
      status: () => open(this.statusPanel),
      passives: () => open(this.passiveTreePanel),
      chooseMobility: () => this.showMobilityChoices(game)
    });

    new TapToggle(this, this.joystick, () => this.hud.setSkills(game.skillSystem.toggle()),
      () => this.panelOpen());
  }

  // Painéis desenhados no canvas: o HUD em HTML precisa sair da frente
  panelOpen() {
    return this.statusPanel.visible || this.passiveTreePanel.visible || !!this.mobilityChoicePanel;
  }

  showMobilityChoices(game) {
    if (this.mobilityChoicePanel) return;
    const panel = this.add.container(this.scale.width / 2, this.scale.height / 2).setDepth(220);
    const shade = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050910, 0.82).setInteractive();
    panel.add(shade);
    panel.add(this.add.text(0, -145, 'ESCOLHA SUA MOBILIDADE', {
      fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5));
    const choices = [
      ['roll', 'ROLAMENTO', '1 metro • 1 frame de invencibilidade'],
      ['teleport', 'TELETRANSPORTE', 'Deslocamento instantâneo'],
      ['sprint', 'CORRIDA', '2x velocidade • queda ao receber dano']
    ];
    choices.forEach(([id, name, description], index) => {
      const y = -65 + index * 82;
      const button = this.add.rectangle(0, y, 310, 66, 0x263b50, 1)
        .setStrokeStyle(2, 0x7edcff, 0.9).setInteractive({ useHandCursor: true });
      const text = this.add.text(0, y, name + '\n' + description, {
        fontFamily: 'sans-serif', fontSize: '13px', color: '#ffffff', align: 'center'
      }).setOrigin(0.5);
      button.on('pointerdown', () => {
        if (game.mobility.choose(id)) {
          panel.destroy();
          this.mobilityChoicePanel = null;
        }
      });
      panel.add([button, text]);
    });
    const close = this.add.text(0, 190, 'FECHAR', {
      fontFamily: 'sans-serif', fontSize: '14px', color: '#ffffff'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => { panel.destroy(); this.mobilityChoicePanel = null; });
    panel.add(close);
    this.mobilityChoicePanel = panel;
  }

  update() {
    this.hud?.setVisible(!this.panelOpen());
    this.hud?.update();
    this.statusPanel?.update();
    this.passiveTreePanel?.update();
  }
}
