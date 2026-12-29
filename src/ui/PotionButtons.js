// Dois botões touch de poção, posicionados juntos no centro inferior da tela.
export class PotionButtons {
  constructor(scene, potionSystem) {
    this.scene = scene;
    this.potionSystem = potionSystem;
    this.buttons = {};
    this.buttons.life = this.createButton('life', 'VIDA', 0xd9534f);
    this.buttons.mana = this.createButton('mana', 'MANA', 0x397bd5);
    this.layout = () => this.position();
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));
    this.position();
    this.update();
  }

  createButton(type, label, color) {
    const bg = this.scene.add.rectangle(0, 0, 88, 48, color, 0.92)
      .setStrokeStyle(2, 0xffffff, 0.75).setDepth(100).setInteractive();
    const text = this.scene.add.text(0, 0, label, {
      fontFamily: 'sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#ffffff', align: 'center'
    }).setOrigin(0.5).setDepth(101);
    bg.on('pointerdown', () => this.potionSystem.use(type));
    return { bg, text, label };
  }

  position() {
    const center = this.scene.scale.width / 2;
    const y = this.scene.scale.height - 38;
    this.buttons.life.bg.setPosition(center - 48, y);
    this.buttons.life.text.setPosition(center - 48, y);
    this.buttons.mana.bg.setPosition(center + 48, y);
    this.buttons.mana.text.setPosition(center + 48, y);
  }

  contains(x, y) {
    return Object.values(this.buttons).some(({ bg }) => Math.abs(x - bg.x) <= 44 && Math.abs(y - bg.y) <= 24);
  }

  update() {
    for (const [type, button] of Object.entries(this.buttons)) {
      const state = this.potionSystem.getState(type);
      let detail = state.charges > 0 ? '1' : `${Math.ceil(state.cooldown / 1000)}s`;
      if (state.active) detail = 'ATIVA';
      button.text.setText(`${button.label}\n${detail}`);
      button.bg.setAlpha(state.charges > 0 ? 0.95 : 0.48);
    }
  }
}
