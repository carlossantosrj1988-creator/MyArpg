import { PASSIVE_TREE as treeData } from '../config/passiveTreeData.js';

// Integra a árvore real do editor ao painel do jogo.
// Bônus de nós pequenos/médios ficam neutros até serem definidos no GDD.
const ATTR_COLORS = { for: 0xff1433, des: 0x1fff3c, int: 0x2875ff };
const ATTR_NAMES = { for: 'FOR', des: 'DES', int: 'INT' };
const CENTER = treeData.lado / 2;

function mixColors(colors) {
  if (!colors.length) return 0x8793b8;
  const channels = colors.map((color) => [
    (color >> 16) & 255, (color >> 8) & 255, color & 255
  ]);
  const average = [0, 1, 2].map((channel) =>
    Math.round(channels.reduce((sum, rgb) => sum + rgb[channel], 0) / channels.length)
  );
  return (average[0] << 16) | (average[1] << 8) | average[2];
}

export class PassiveTreePanel {
  constructor(scene, onClose, player) {
    this.scene = scene;
    this.onClose = onClose;
    this.player = player;
    this.visible = false;
    this.selected = new Map([['centro', -1]]);
    this.nodes = new Map(treeData.nos.map((node) => [node.id, node]));
    this.neighbors = new Map(treeData.nos.map((node) => [node.id, []]));
    for (const [a, b] of treeData.ligacoes) {
      this.neighbors.get(a)?.push(b);
      this.neighbors.get(b)?.push(a);
    }
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(240);
    this.zoom = 1;
    this.drag = null;
    this.pan = { x: 0, y: 0 };
    this.layout = () => this.render(true);
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));
    this.render(true);
    this.root.setVisible(false);
  }

  add(object) {
    this.root.add(object.setScrollFactor?.(0) ?? object);
    return object;
  }

  text(x, y, value, style = {}) {
    return this.add(this.scene.add.text(x, y, value, {
      fontFamily: 'sans-serif', fontSize: '12px', color: '#eaf5ff',
      stroke: '#07111d', strokeThickness: 3, align: 'center',
      ...style
    }).setOrigin(0.5));
  }

  colorFor(node) {
    if (node.tipo === 'centro') return 0x9cf4ff;
    if (node.tipo === 'pequena') return 0xff55d8;
    if (node.tipo === 'maior') return 0xffd23f;
    const choice = this.selected.get(node.id);
    const attrs = node.escolha
      ? (choice >= 0 ? node.escolha[choice] : null)
      : node.atributos;
    const keys = attrs ? Object.keys(attrs).filter((key) => attrs[key] > 0) :
      (node.caminho || '').toLowerCase().split('+');
    return mixColors(keys.map((key) => ATTR_COLORS[key]).filter(Boolean));
  }

  render(resetView = false) {
    if (!this.root || !this.scene) return;
    this.root.removeAll(true);
    this.info = null;
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const compact = width < 560 || height < 430;

    const bg = this.add(this.scene.add.rectangle(0, 0, width, height, 0x050817, 0.97)
      .setOrigin(0).setInteractive());
    bg.on('pointerdown', (pointer) => {
      this.drag = { x: pointer.x, y: pointer.y, startX: pointer.x, startY: pointer.y, moved: false };
    });

    this.add(this.scene.add.rectangle(0, 0, width, compact ? 66 : 78, 0x0b1029, 0.98)
      .setOrigin(0).setStrokeStyle(1, 0x21e6ff, 0.55));
    this.text(width / 2, 17, 'ÁRVORE DE PASSIVAS', {
      fontSize: compact ? '14px' : '18px', color: '#fff0bd', fontStyle: 'bold'
    });
    const stats = this.player?.stats?.values || {};
    this.text(width / 2, compact ? 43 : 49,
      `FOR ${stats.strength ?? 0}     DES ${stats.dexterity ?? 0}     INT ${stats.intelligence ?? 0}     NÓS ${this.selected.size - 1}/480`,
      { fontSize: compact ? '10px' : '12px', color: '#d9eaff' });

    const close = this.add(this.scene.add.text(width - 25, 18, '✕', {
      fontSize: '23px', color: '#ffffff', backgroundColor: '#713d42',
      padding: { x: 8, y: 3 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => this.hide());

    const controlsY = height - 30;
    const makeButton = (x, label, action, buttonWidth = 66) => {
      const box = this.add(this.scene.add.rectangle(x, controlsY, buttonWidth, 42, 0x121638, 0.98)
        .setStrokeStyle(1.5, 0x21e6ff, 0.9).setInteractive({ useHandCursor: true }));
      this.text(x, controlsY, label, { fontSize: '12px', fontStyle: 'bold' });
      box.on('pointerdown', action);
    };
    makeButton(48, '−', () => this.setZoom(this.zoom / 1.25), 48);
    makeButton(105, '+', () => this.setZoom(this.zoom * 1.25), 48);
    makeButton(185, 'CENTRAR', () => this.fitTree(), 86);
    makeButton(width - 58, 'ZERAR', () => this.resetTree(), 82);

    const viewTop = compact ? 70 : 84;
    const viewBottom = height - 62;
    const viewHeight = Math.max(120, viewBottom - viewTop);
    const baseScale = Math.min((width - 24) / treeData.lado, viewHeight / treeData.lado);
    if (resetView || !this.pan.initialized) {
      this.zoom = baseScale;
      this.pan = {
        x: width / 2 - CENTER * this.zoom,
        y: (viewTop + viewBottom) / 2 - CENTER * this.zoom,
        initialized: true
      };
    }
    this.treeLayer = this.scene.add.container(this.pan.x, this.pan.y).setScale(this.zoom);
    // Mantém a árvore atrás do cabeçalho e dos controles fixos.
    this.root.addAt(this.treeLayer, 1);

    const lines = this.scene.add.graphics();
    this.treeLayer.add(lines);
    lines.lineStyle(3, 0x647399, 0.42);
    for (const [a, b] of treeData.ligacoes) {
      const na = this.nodes.get(a);
      const nb = this.nodes.get(b);
      const active = this.selected.has(a) && this.selected.has(b);
      lines.lineStyle(active ? 7 : 3, active ? 0x4deaff : 0x647399, active ? 0.92 : 0.35);
      lines.beginPath().moveTo(na.x, na.y).lineTo(nb.x, nb.y).strokePath();
    }

    for (const node of treeData.nos) {
      const active = this.selected.has(node.id);
      const radius = node.tipo === 'centro' ? 52 : node.tipo === 'maior' ? 22 :
        node.tipo === 'pequena' ? 13 : 14;
      const color = this.colorFor(node);
      const circle = this.scene.add.circle(node.x, node.y, radius,
        active ? color : 0x0b1027, active ? 1 : 0.95)
        .setStrokeStyle(active ? 5 : 3, color, active ? 1 : 0.82);
      this.treeLayer.add(circle);
      if (active) {
        const glow = this.scene.add.circle(node.x, node.y, radius + 8, color, 0.16);
        this.treeLayer.addAt(glow, Math.max(0, this.treeLayer.length - 1));
      }
    }

    this.info = this.text(width / 2, height - 69,
      'Toque em um nó conectado para ativá-lo. Arraste o fundo para navegar.',
      { fontSize: compact ? '9px' : '11px', color: '#e5f6ff' });
    this.refreshStats();
  }

  refreshStats() {
    const values = this.player?.stats?.values || {};
    const header = this.root.list.find((item) =>
      item.type === 'Text' && String(item.text || '').startsWith('FOR ')
    );
    if (header) header.setText(
      `FOR ${values.strength ?? 0}     DES ${values.dexterity ?? 0}     INT ${values.intelligence ?? 0}     NÓS ${this.selected.size - 1}/480`
    );
  }

  setZoom(next) {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const old = this.zoom;
    this.zoom = Phaser.Math.Clamp(next, 0.08, 2.4);
    const cx = width / 2;
    const cy = height / 2;
    this.pan.x = cx - (cx - this.pan.x) * this.zoom / old;
    this.pan.y = cy - (cy - this.pan.y) * this.zoom / old;
    this.render(false);
  }

  fitTree() {
    this.render(true);
  }

  resetTree() {
    this.selected = new Map([['centro', -1]]);
    this.applyAttributes();
    this.render(false);
  }

  activateNode(node) {
    if (node.id === 'centro') return;
    if (this.selected.has(node.id)) {
      if (!this.canRemove(node.id)) {
        this.showInfo('Remova primeiro os nós que dependem deste caminho.');
        return;
      }
      this.selected.delete(node.id);
      this.applyAttributes();
      this.render(false);
      return;
    }
    if (!this.neighbors.get(node.id).some((id) => this.selected.has(id))) {
      this.showInfo('Ative primeiro um nó vizinho conectado.');
      return;
    }
    if (node.escolha?.length) {
      this.openAttributeChoices(node);
      return;
    }
    this.selected.set(node.id, -1);
    this.applyAttributes();
    this.render(false);
    if (node.tipo === 'pequena' || node.tipo === 'maior') {
      this.showInfo('Nó liberado. O bônus desta passiva será aplicado quando estiver definido no GDD.');
    }
  }

  openAttributeChoices(node) {
    this.showInfo('Escolha o atributo deste nó.');
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const panel = this.add(this.scene.add.container(width / 2, height / 2).setDepth(20));
    const shade = this.scene.add.rectangle(0, 0, width, height, 0x02040d, 0.78).setInteractive();
    panel.add(shade);
    const card = this.scene.add.rectangle(0, 0, Math.min(width - 28, 340), 250, 0x101936, 1)
      .setStrokeStyle(2, 0x21e6ff, 0.95);
    panel.add(card);
    const title = this.scene.add.text(0, -96, 'ESCOLHA O ATRIBUTO', {
      fontSize: '16px', fontStyle: 'bold', color: '#fff0bd'
    }).setOrigin(0.5);
    panel.add(title);
    const options = node.escolha;
    options.forEach((attrs, index) => {
      const label = Object.entries(attrs).map(([key, value]) => `+${value} ${ATTR_NAMES[key]}`).join('  ');
      const y = -48 + index * 48;
      const button = this.scene.add.rectangle(0, y, Math.min(width - 58, 292), 39, 0x18264a, 1)
        .setStrokeStyle(1.5, mixColors(Object.keys(attrs).map((key) => ATTR_COLORS[key])), 1)
        .setInteractive({ useHandCursor: true });
      const text = this.scene.add.text(0, y, label, {
        fontSize: '14px', fontStyle: 'bold', color: '#ffffff'
      }).setOrigin(0.5);
      button.on('pointerdown', () => {
        panel.destroy();
        this.selected.set(node.id, index);
        this.applyAttributes();
        this.render(false);
      });
      panel.add([button, text]);
    });
    this.choicePanel = panel;
  }

  showInfo(message) {
    if (this.info?.active) this.info.setText(message);
  }

  canRemove(id) {
    const remaining = new Set(this.selected.keys());
    remaining.delete(id);
    const visited = new Set(['centro']);
    const queue = ['centro'];
    while (queue.length) {
      const current = queue.shift();
      for (const next of this.neighbors.get(current) || []) {
        if (remaining.has(next) && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    return visited.size === remaining.size;
  }

  applyAttributes() {
    const totals = { for: 0, des: 0, int: 0 };
    for (const [id, choice] of this.selected) {
      const node = this.nodes.get(id);
      const attrs = node?.escolha ? node.escolha[choice] : node?.atributos;
      if (!attrs) continue;
      for (const key of Object.keys(totals)) totals[key] += attrs[key] || 0;
    }
    this.player?.stats?.setModifiers?.('passive-tree', [
      { stat: 'strength', kind: 'flat', value: totals.for },
      { stat: 'dexterity', kind: 'flat', value: totals.des },
      { stat: 'intelligence', kind: 'flat', value: totals.int }
    ]);
  }

  show() {
    this.visible = true;
    this.root.setVisible(true);
    this.render(true);
    this.scene.input.on('pointermove', this.handleDragMove, this);
    this.scene.input.on('pointerup', this.handleDragEnd, this);
    this.scene.input.on('pointerupoutside', this.handleDragEnd, this);
  }

  handleDragMove(pointer) {
    if (!this.visible || !this.drag || !pointer.isDown) return;
    const dx = pointer.x - this.drag.x;
    const dy = pointer.y - this.drag.y;
    this.drag.x = pointer.x;
    this.drag.y = pointer.y;
    if (Math.hypot(pointer.x - this.drag.startX, pointer.y - this.drag.startY) > 9) this.drag.moved = true;
    this.pan.x += dx;
    this.pan.y += dy;
    this.treeLayer?.setPosition(this.pan.x, this.pan.y);
  }

  handleDragEnd(pointer) {
    if (!this.visible || !this.drag) return;
    const wasTap = !this.drag.moved;
    this.drag = null;
    if (!wasTap || !pointer) return;
    const worldX = (pointer.x - this.pan.x) / this.zoom;
    const worldY = (pointer.y - this.pan.y) / this.zoom;
    let nearest = null;
    let distance = Infinity;
    for (const node of treeData.nos) {
      const current = Math.hypot(node.x - worldX, node.y - worldY);
      if (current < distance) { distance = current; nearest = node; }
    }
    if (nearest && distance <= Math.max(26, 26 / this.zoom)) this.activateNode(nearest);
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.drag = null;
    this.scene.input.off('pointermove', this.handleDragMove, this);
    this.scene.input.off('pointerup', this.handleDragEnd, this);
    this.scene.input.off('pointerupoutside', this.handleDragEnd, this);
    this.root.setVisible(false);
    this.onClose?.();
  }

  update() {}
}
