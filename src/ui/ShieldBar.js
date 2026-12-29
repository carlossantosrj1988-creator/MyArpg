const PAD = 4;
const BAR_WIDTH = 184;
const BAR_HEIGHT = 21;
const WIDTH = BAR_WIDTH + PAD * 2;
const HEIGHT = BAR_HEIGHT + PAD * 2;

// Faixa azul em volta da vida. Criar antes da HealthBar para ficar atrás dela.
export class ShieldBar {
  constructor(scene, x, y, shield) {
    const fill = scene.add.rectangle(x - PAD, y - PAD, WIDTH, HEIGHT, 0x5fe0ff)
      .setOrigin(0).setDepth(88);
    const label = scene.add.text(x + BAR_WIDTH + PAD + 8, y + BAR_HEIGHT / 2, '', {
      fontFamily: 'sans-serif', fontSize: '14px', fontStyle: 'bold',
      color: '#75e7ff', stroke: '#10151c', strokeThickness: 3
    }).setOrigin(0, 0.5).setDepth(92);

    const draw = (value, max) => {
      fill.setVisible(value > 0);
      fill.scaleX = max > 0 ? value / max : 0;
      label.setText(max ? `EV ${Math.floor(value)} / ${Math.floor(max)}` : '');
    };
    draw(shield.hp, shield.maxHp);
    shield.on('change', draw);
    scene.events.once('shutdown', () => shield.off('change', draw));
  }
}
