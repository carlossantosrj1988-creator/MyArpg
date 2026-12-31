import { TitleScreen } from '../title/TitleScreen.js';

// A tela inicial vive em src/title. Até existir a seleção de personagem, a ficha leva direto à arena.
export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.title = new TitleScreen({
      onTouch: () => {
        if (this.sys.game.device.os.desktop || !this.scale.fullscreen.available || this.scale.isFullscreen) return;
        this.scale.startFullscreen();
      },
      onStart: () => this.scene.start('Game')
    });
  }
}
