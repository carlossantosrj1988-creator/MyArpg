const PAD = 4;
const WIDTH = 160 + PAD * 2; // mesmas medidas da barra de vida, com a borda
const HEIGHT = 16 + PAD * 2;

// Faixa azul em volta da vida. Criar antes da HealthBar para ficar atrás dela.
export class ShieldBar {
  constructor(scene, x, y, shield) {
    const fill = scene.add.rectangle(x - PAD, y - PAD, WIDTH, HEIGHT, 0x5fe0ff).setOrigin(0);
    const label = scene.add.text(x + 160 + PAD + 6, y + 8, '', {
      fontFamily: 'sans-serif', fontSize: '12px', color: '#5fe0ff'
    }).setOrigin(0, 0.5);

    // Sem escudo máximo, nada aparece
    const draw = (value, max) => {
      fill.setVisible(value > 0);
      fill.scaleX = max ? value / max : 0;
      label.setText(max ? `EV ${Math.floor(value)} / ${Math.floor(max)}` : '');
    };
    draw(shield.hp, shield.maxHp);
    shield.on('change', draw);
    scene.events.once('shutdown', () => shield.off('change', draw));
  }
}
