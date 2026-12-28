const INPUT_DELAY = 600; // evita reiniciar sem querer com o dedo que já estava na tela

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create() {
    const shade = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.7).setOrigin(0);
    const title = this.add.text(0, 0, 'Game Over', {
      fontFamily: 'sans-serif', fontSize: '40px', color: '#d9534f'
    }).setOrigin(0.5);
    const button = this.add.text(0, 0, 'Reiniciar', {
      fontFamily: 'sans-serif', fontSize: '22px', color: '#10151c',
      backgroundColor: '#f2b441', padding: { x: 28, y: 14 }
    }).setOrigin(0.5).setAlpha(0.4);

    const layout = () => {
      const { width, height } = this.scale;
      shade.setSize(width, height);
      title.setPosition(width / 2, height * 0.35);
      button.setPosition(width / 2, height * 0.62);
    };
    layout();
    this.scale.on('resize', layout);
    this.events.once('shutdown', () => this.scale.off('resize', layout));

    this.time.delayedCall(INPUT_DELAY, () => {
      let pressed = false; // só vale um toque que começou no botão
      button.setAlpha(1).setInteractive();
      button.on('pointerdown', () => { pressed = true; });
      button.on('pointerup', () => { if (pressed) this.restart(); });
      this.input.keyboard?.once('keydown-ENTER', () => this.restart());
    });
  }

  restart() {
    this.scene.stop('UI');
    this.scene.stop('Game');
    this.scene.start('Game');
  }
}
