import { TitleScreen } from '../title/TitleScreen.js';
import { SaveScreen } from '../title/SaveScreen.js';
import { CharacterScreen } from '../title/CharacterScreen.js';
import { SaveSystem } from '../systems/SaveSystem.js';

// Tela inicial, tela de save e seleção de personagem, que vivem em src/title. Depois delas, a arena.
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
    const save = this.registry.get('save');
    this.saves = new SaveScreen({ save, onEnter: (slot) => this.enter(slot), onNew: () => this.openCharacters(save) });
  }

  openCharacters(save) {
    this.characters = new CharacterScreen({
      onChoose: (id) => this.enter(save.create(id)),
      onBack: () => this.openSaves()
    });
  }

  enter(slot) {
    this.registry.set('slot', slot);
    this.scene.start('Game');
  }
}
