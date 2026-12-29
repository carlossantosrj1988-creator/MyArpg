const WIDTH = 184;
const HEIGHT = 21;

export class HealthBar {
  constructor(scene, x, y, health, color = 0xd9534f) {
    const frame = scene.add.rectangle(x, y, WIDTH, HEIGHT, 0x080b10, 0.9)
      .setOrigin(0).setStrokeStyle(2, 0xffffff, 0.72).setDepth(90);
    this.fill = scene.add.rectangle(x + 2, y + 2, WIDTH - 4, HEIGHT - 4, color)
      .setOrigin(0).setDepth(91);
    this.label = scene.add.text(x + WIDTH / 2, y + HEIGHT / 2, '', {
      fontFamily: 'sans-serif', fontSize: '14px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#10151c', strokeThickness: 3
    }).setOrigin(0.5).setDepth(92);

    const draw = (hp, maxHp) => {
      const ratio = maxHp > 0 ? Phaser.Math.Clamp(hp / maxHp, 0, 1) : 0;
      this.fill.scaleX = ratio;
      const shown = Math.floor(hp * 10 + 1e-6) / 10;
      this.label.setText(`${shown} / ${maxHp}`);
    };
    draw(health.hp, health.maxHp);
    health.on('change', draw);
    scene.events.once('shutdown', () => health.off('change', draw));
  }
}
