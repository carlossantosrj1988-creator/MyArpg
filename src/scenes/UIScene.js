import { VirtualJoystick } from '../ui/VirtualJoystick.js';
import { TapToggle } from '../ui/TapToggle.js';
import { MobilityPanel } from '../ui/MobilityPanel.js';
import { Hud } from '../ui/Hud.js';
import { StatusPanel } from '../ui/StatusPanel.js';
import { ItemsPanel } from '../ui/ItemsPanel.js';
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

    this.passiveTreePanel.currency = game.currency;
    this.passiveTreePanel.onChange = () => game.equipment.refresh();
    game.finishLoading(this.passiveTreePanel);
    this.itemsPanel = new ItemsPanel(this, game, () => this.scene.resume('Game'));
    this.mobilityPanel = new MobilityPanel(this, game.mobility, () => this.scene.resume('Game'));

    const open = (panel) => {
      this.joystick.reset();
      this.scene.pause('Game');
      panel.show();
    };
    this.hud = new Hud(this, game, this.passiveTreePanel, {
      status: () => open(this.statusPanel),
      items: () => open(this.itemsPanel),
      passives: () => open(this.passiveTreePanel),
      chooseMobility: () => open(this.mobilityPanel),
      leave: () => game.backToCamp(),
      pickUp: () => game.ground.collectNearest(),
      useMobility: () => game.mobility.use(game.inputSystem.getDirection())
    }, this.joystick);

    new TapToggle(this, this.joystick, () => game.skillSystem.toggle(),
      () => this.panelOpen());
  }

  // Com um painel aberto, o HUD sai da frente e o toque não liga habilidades
  panelOpen() {
    return this.statusPanel.visible || this.passiveTreePanel.visible ||
      this.mobilityPanel.visible || this.itemsPanel.visible;
  }

  update() {
    this.hud?.setVisible(!this.panelOpen());
    this.hud?.update();
    this.statusPanel?.update();
    this.passiveTreePanel?.update();
  }
}
