const WIDTH = 160;
const HEIGHT = 16;

export class HealthBar {
  constructor(scene, x, y, health, color = 0xd9534f) {
    scene.add.rectangle(x, y, WIDTH, HEIGHT, 0x000000, 0.6).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.4);
    this.fill = scene.add.rectangle(x, y, WIDTH, HEIGHT, color).setOrigin(0);
    this.label = scene.add.text(x + WIDTH / 2, y + HEIGHT / 2, '', {
      fontFamily: 'sans-serif', fontSize: '12px', color: '#ffffff'
    }).setOrigin(0.5);

    const draw = (hp, maxHp) => {
      this.fill.scaleX = hp / maxHp;
      const shown = Math.floor(hp * 10 + 1e-6) / 10; // no máximo uma casa decimal
      this.label.setText(`${shown} / ${maxHp}`);
    };
    draw(health.hp, health.maxHp);
    health.on('change', draw);
    scene.events.once('shutdown', () => health.off('change', draw));
  }
}
