export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const style = { fontFamily: 'sans-serif', color: '#ffffff', align: 'center' };
    const title = this.add.text(0, 0, 'Action RPG\nRoguelite', { ...style, fontSize: '36px' }).setOrigin(0.5);
    const start = this.add.text(0, 0, 'Toque para jogar', { ...style, fontSize: '20px', color: '#f2b441' }).setOrigin(0.5);

    const layout = () => {
      const { width, height } = this.scale;
      title.setPosition(width / 2, height * 0.38);
      start.setPosition(width / 2, height * 0.64);
    };
    layout();
    this.scale.on('resize', layout);
    this.events.once('shutdown', () => this.scale.off('resize', layout));

    const play = () => {
      if (!this.sys.game.device.os.desktop && this.scale.fullscreen.available) {
        this.scale.startFullscreen();
      }
      this.scene.start('Game');
    };
    this.input.once('pointerup', play);
    this.input.keyboard?.once('keydown-ENTER', play);
  }
}
