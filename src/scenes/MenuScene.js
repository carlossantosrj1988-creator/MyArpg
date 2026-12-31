import { TitleScreen } from '../title/TitleScreen.js';
import { SaveScreen } from '../title/SaveScreen.js';
import { SaveSystem } from '../systems/SaveSystem.js';

// Tela inicial e tela de save, que vivem em src/title. Até existir a seleção de personagem, o save leva à arena.
export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  // skipTitle: volta direto à tela de save (ex.: depois do Game Over)
  create({ skipTitle } = {}) {
    if (!this.registry.has('save')) this.registry.set('save', SaveSystem.open());
    if (skipTitle) { this.openSaves(); return; }
    this.title = new TitleScreen({
      onTouch: () => {
        if (this.sys.game.device.os.desktop || !this.scale.fullscreen.available || this.scale.isFullscreen) return;
        this.scale.startFullscreen();
      },
      onStart: () => this.openSaves()
    });
  }

  openSaves() {
    this.saves = new SaveScreen({
      save: this.registry.get('save'),
      onEnter: (slot) => {
        this.registry.set('slot', slot);
        this.scene.start('Game');
      }
    });
  }
}
