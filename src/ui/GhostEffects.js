const LOOK = [ // um espírito, em pontos
  '..###..',
  '.#####.',
  '.#o#o#.',
  '.#####.',
  '.#####.',
  '..####.',
  '...###.',
  '.....##'
];
const DOT = 2;

// Os espíritos da Keystone Valsa dos Mortos dançando em volta do personagem: um por mortalha guardada.
export class GhostEffects {
  constructor(scene) {
    this.scene = scene;
    this.ghosts = [];
    this.time = 0;
  }

  create() {
    const ghost = this.scene.add.graphics().setDepth(13).setAlpha(0.8);
    LOOK.forEach((line, row) => [...line].forEach((key, column) => {
      if (key === '.') return;
      ghost.fillStyle(key === 'o' ? 0x0a2a2a : 0xb8ffe6, 1);
      ghost.fillRect((column - LOOK[0].length / 2) * DOT, (row - LOOK.length / 2) * DOT, DOT, DOT);
    }));
    return ghost;
  }

  update(delta, { x, y }, count) {
    this.time += delta / 1000;
    while (this.ghosts.length < count) this.ghosts.push(this.create());
    while (this.ghosts.length > count) { // gasto: sobe e some
      const ghost = this.ghosts.pop();
      this.scene.tweens.add({ targets: ghost, y: ghost.y - 30, alpha: 0, scale: 1.8, duration: 350, onComplete: () => ghost.destroy() });
    }
    this.ghosts.forEach((ghost, index) => {
      const angle = this.time * 1.7 + index * Math.PI * 2 / 3;
      ghost.setPosition(x + Math.cos(angle) * 34, y - 6 + Math.sin(angle) * 18 + Math.sin(this.time * 4 + index) * 2);
      ghost.setScale(Math.cos(angle + Math.PI / 2) > 0 ? 1 : -1, 1);
    });
  }
}
