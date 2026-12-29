// Primeira camada visual da árvore radial. A seleção é apenas informativa:
// pontos, custos e aplicação de modificadores serão conectados quando forem definidos.
export class PassiveTreePanel {
  constructor(scene, onClose) {
    this.scene = scene;
    this.onClose = onClose;
    this.visible = false;
    this.selected = null;
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(240);
    this.layout = () => this.render();
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));
    this.render();
    this.root.setVisible(false);
  }

  add(object) {
    this.root.add(object.setScrollFactor?.(0) ?? object);
    return object;
  }

  text(x, y, value, style = {}) {
    return this.add(this.scene.add.text(x, y, value, {
      fontFamily: 'sans-serif',
      fontSize: '11px',
      color: '#eaf5ff',
      stroke: '#07111d',
      strokeThickness: 3,
      align: 'center',
      ...style
    }).setOrigin(0.5));
  }

  line(graphics, a, b, color = 0x4c718c, alpha = 0.82, width = 2) {
    graphics.lineStyle(width, color, alpha).beginPath()
      .moveTo(a.x, a.y).lineTo(b.x, b.y).strokePath();
  }

  point(center, radius, angle) {
    return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
  }

  node(position, kind, id, label) {
    const style = {
      main: { radius: 6.2, fill: 0x4d91bd, stroke: 0xc1eaff },
      small: { radius: 4.0, fill: 0x577b91, stroke: 0xa9c8d9 },
      medium: { radius: 9.0, fill: 0xb47b35, stroke: 0xffd98b },
      core: { radius: 23, fill: 0x172f45, stroke: 0xffd477 }
    }[kind];
    const circle = this.add(this.scene.add.circle(position.x, position.y, style.radius, style.fill, 1)
      .setStrokeStyle(kind === 'medium' ? 2.5 : 1.7, style.stroke, 1)
      .setInteractive({ useHandCursor: true }));
    circle.on('pointerdown', () => this.select({ id, label, kind }));
    return circle;
  }

  select(node) {
    this.selected = node;
    if (this.info) this.info.setText(
      node.kind === 'medium'
        ? node.label + '\nNó médio • especialização principal\nConteúdo e bônus serão definidos depois.'
        : node.kind === 'core'
          ? 'NÚCLEO CENTRAL\nRetrato substituível + ascendência.'
          : node.label + '\nNó genérico • escolha de atributo será configurada na próxima etapa.'
    );
  }

  render() {
    if (!this.root || !this.scene) return;
    this.root.removeAll(true);
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const compact = width < 560;
    const center = { x: width / 2, y: height * 0.48 };
    const maxRadius = Math.min(width * 0.43, height * 0.69, 270);
    const scale = maxRadius / 270;
    const s = (n) => n * scale;

    this.add(this.scene.add.rectangle(0, 0, width, height, 0x050b13, 0.97)
      .setOrigin(0).setInteractive());
    this.add(this.scene.add.rectangle(center.x, center.y, width - 12, height - 12, 0x101e2b, 0.98)
      .setStrokeStyle(2, 0x617f96, 0.9));
    this.text(center.x, 19, 'ÁRVORE DE PASSIVAS', {
      fontSize: compact ? '15px' : '19px', color: '#ffd477', fontStyle: 'bold'
    });

    const close = this.add(this.scene.add.text(width - 22, 19, '✕', {
      fontFamily: 'sans-serif', fontSize: '22px', color: '#ffffff',
      backgroundColor: '#713d42', padding: { x: 8, y: 3 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => this.hide());

    const graphics = this.add(this.scene.add.graphics());
    const directions = [
      { name: 'INT', angle: -Math.PI / 2 },
      { name: 'INT + DES', angle: -Math.PI / 6 },
      { name: 'DES', angle: Math.PI / 6 },
      { name: 'FOR + DES', angle: Math.PI / 2 },
      { name: 'FOR', angle: Math.PI * 5 / 6 },
      { name: 'INT + FOR', angle: Math.PI * 7 / 6 }
    ];
    const mainRadii = [44, 72, 100, 128, 156, 184];
    const mainNodes = [];

    // Linhas principais: seis saídas e seis nós genéricos por direção.
    for (let d = 0; d < directions.length; d++) {
      const direction = directions[d];
      const angle = direction.angle;
      const positions = mainRadii.map(r => this.point(center, s(r), angle));
      const start = this.point(center, s(28), angle);
      this.line(graphics, start, positions[0], 0x8ab5d1, 0.95, s(3));
      for (let i = 0; i < positions.length - 1; i++) {
        this.line(graphics, positions[i], positions[i + 1], 0x648ba5, 0.9, s(2.5));
      }
      this.text(
        center.x + Math.cos(angle) * s(215),
        center.y + Math.sin(angle) * s(215),
        direction.name,
        { fontSize: compact ? '8px' : '10px', color: '#9edbff', fontStyle: 'bold' }
      );
      positions.forEach((p, i) => {
        this.node(p, 'main', 'main-' + d + '-' + i, 'Caminho ' + direction.name + ' • nó ' + (i + 1) + '/6');
        mainNodes.push(p);
      });

      // Profundidade intermediária: duas rotas alternativas convergem no mesmo nó médio.
      const anchor = positions[2];
      const medium = this.point(center, s(151), angle);
      const routes = [
        { count: 2, side: -1, offsets: [0.16, 0.075] },
        { count: 3, side: 1, offsets: [0.28, 0.18, 0.075] }
      ];
      for (let routeIndex = 0; routeIndex < routes.length; routeIndex++) {
        const route = routes[routeIndex];
        let previous = anchor;
        for (let j = 0; j < route.count; j++) {
          const t = (j + 1) / (route.count + 1);
          const radius = 100 + t * 45;
          const offset = route.offsets[j] * route.side;
          const p = this.point(center, s(radius), angle + offset);
          this.line(graphics, previous, p, 0x55778c, 0.8, s(1.6));
          this.node(p, 'small', 'mid-' + d + '-' + routeIndex + '-' + j,
            'Rota intermediária • nó pequeno');
          previous = p;
        }
        this.line(graphics, previous, medium, 0x8b704b, 0.9, s(2));
      }
      this.node(medium, 'medium', 'medium-' + d, 'Especialização intermediária • ' + direction.name);

      // Profundidade avançada: rotas de três e quatro nós pequenos até o mesmo nó médio.
      const advancedAnchor = positions[5];
      const advancedMedium = this.point(center, s(246), angle);
      const advancedRoutes = [
        { count: 3, side: -1, offsets: [0.28, 0.18, 0.075] },
        { count: 4, side: 1, offsets: [0.39, 0.28, 0.17, 0.07] }
      ];
      for (let routeIndex = 0; routeIndex < advancedRoutes.length; routeIndex++) {
        const route = advancedRoutes[routeIndex];
        let previous = advancedAnchor;
        for (let j = 0; j < route.count; j++) {
          const t = (j + 1) / (route.count + 1);
          const radius = 184 + t * 62;
          const offset = route.offsets[j] * route.side;
          const p = this.point(center, s(radius), angle + offset);
          this.line(graphics, previous, p, 0x55778c, 0.75, s(1.5));
          this.node(p, 'small', 'adv-' + d + '-' + routeIndex + '-' + j,
            'Rota avançada • nó pequeno');
          previous = p;
        }
        this.line(graphics, previous, advancedMedium, 0x8b704b, 0.9, s(2));
      }
      this.node(advancedMedium, 'medium', 'advanced-' + d,
        'Especialização avançada • ' + direction.name);
    }

    // Núcleo e espaço reservado para retrato/ascendência.
    graphics.lineStyle(s(2), 0x9cb8ca, 0.55).strokeCircle(center.x, center.y, s(34));
    this.node(center, 'core', 'core', 'Núcleo central');
    const avatar = this.add(this.scene.add.circle(center.x, center.y - s(5), s(7), 0xe6c28c, 1));
    this.add(this.scene.add.ellipse(center.x, center.y + s(9), s(22), s(14), 0x83a9c2, 1));
    this.text(center.x, center.y + s(42), 'ASCENDÊNCIA', {
      fontSize: compact ? '7px' : '8px', color: '#ffd477', fontStyle: 'bold'
    });

    // Faixa inferior de leitura/inspeção.
    const infoY = height - (compact ? 30 : 36);
    this.info = this.text(center.x, infoY,
      'Toque em um nó para inspecionar • sem pontos ou bônus aplicados nesta etapa.',
      { fontSize: compact ? '8px' : '10px', color: '#d5e4ef' });
    if (this.selected) this.select(this.selected);
  }

  show() {
    this.visible = true;
    this.root.setVisible(true);
    this.render();
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.root.setVisible(false);
    this.onClose?.();
  }

  update() {}
}
