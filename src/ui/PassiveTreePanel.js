// Cenário próprio da árvore: arte ambiental em tela cheia + grafo radial interativo.
export class PassiveTreePanel {
  constructor(scene, onClose) {
    this.scene = scene;
    this.onClose = onClose;
    this.visible = false;
    this.selected = null;
    this.ambientParticles = [];
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(240);
    this.backgroundKey = 'passive-tree-cosmos';
    this.layout = () => this.render();
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));

    if (!scene.textures.exists(this.backgroundKey)) {
      scene.load.svg(this.backgroundKey, 'public/assets/ui/passive_tree_cosmos.svg', {
        width: 1920, height: 1080
      });
      scene.load.once('complete', () => {
        if (this.root && this.root.active) this.render();
      });
      scene.load.start();
    }
    this.render();
    this.root.setVisible(false);
  }

  add(object) {
    this.root.add(object.setScrollFactor?.(0) ?? object);
    return object;
  }

  text(x, y, value, style = {}) {
    return this.add(this.scene.add.text(x, y, value, {
      fontFamily: 'sans-serif', fontSize: '11px', color: '#eaf5ff',
      stroke: '#07111d', strokeThickness: 3, align: 'center', ...style
    }).setOrigin(0.5));
  }

  line(graphics, a, b, color = 0x65c9ed, alpha = 0.82, width = 2) {
    graphics.lineStyle(width, color, alpha).beginPath()
      .moveTo(a.x, a.y).lineTo(b.x, b.y).strokePath();
  }

  point(center, radius, angle) {
    return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
  }

  node(position, kind, id, label, scale = 1) {
    const style = {
      main: { radius: 6.2, fill: 0x237cbd, stroke: 0x9eeaff },
      small: { radius: 4.0, fill: 0x7650b8, stroke: 0xd8baff },
      medium: { radius: 9.0, fill: 0xc06a37, stroke: 0xffd99b },
      core: { radius: 23, fill: 0x172f55, stroke: 0x7ff3ff }
    }[kind];
    const circle = this.add(this.scene.add.circle(position.x, position.y,
      style.radius * scale, style.fill, 0.98)
      .setStrokeStyle(kind === 'medium' ? 2.5 : 1.7, style.stroke, 1)
      .setInteractive({ useHandCursor: true }));
    circle.on('pointerdown', () => this.select({ id, label, kind }));
    return circle;
  }

  select(node) {
    this.selected = node;
    if (!this.info) return;
    const description = node.kind === 'medium'
      ? node.label + '\\nNó médio • especialização principal\\nConteúdo e bônus serão definidos depois.'
      : node.kind === 'core'
        ? 'NÚCLEO CENTRAL\\nEspaço reservado para retrato e ascendência.'
        : node.label + '\\nNó pequeno • seleção apenas informativa nesta etapa.';
    this.info.setText(description);
  }

  render() {
    if (!this.root || !this.scene) return;
    this.root.removeAll(true);
    this.ambientParticles = [];
    this.info = null;

    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const compact = width < 560 || height < 430;
    const center = { x: width / 2, y: height * 0.49 };
    const maxRadius = Math.min(width * 0.43, height * 0.43, 270);
    const scale = maxRadius / 270;
    const s = n => n * scale;

    // O SVG é o cenário ilustrado em tela inteira. A árvore é desenhada por cima.
    if (this.scene.textures.exists(this.backgroundKey)) {
      this.add(this.scene.add.image(0, 0, this.backgroundKey)
        .setOrigin(0).setDisplaySize(width, height));
    } else {
      this.add(this.scene.add.rectangle(0, 0, width, height, 0x080d27).setOrigin(0));
    }
    this.add(this.scene.add.rectangle(0, 0, width, height, 0x050817, 0.22)
      .setOrigin(0).setInteractive());
    this.createLivingAtmosphere(width, height, center);

    this.text(center.x, compact ? 15 : 24, 'ÁRVORE DE PASSIVAS', {
      fontSize: compact ? '14px' : '19px', color: '#fff0bd', fontStyle: 'bold'
    });
    const close = this.add(this.scene.add.text(width - 22, 19, '✕', {
      fontFamily: 'sans-serif', fontSize: '22px', color: '#ffffff',
      backgroundColor: '#713d42', padding: { x: 8, y: 3 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => this.hide());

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
    const mediumNodes = [];
    const advancedNodes = [];
    const graphics = this.add(this.scene.add.graphics());

    // Seis linhas principais, cada uma com seis nós genéricos.
    for (let d = 0; d < directions.length; d++) {
      const { name, angle } = directions[d];
      const positions = mainRadii.map(radius => this.point(center, s(radius), angle));
      mainNodes.push(positions);
      const start = this.point(center, s(28), angle);
      this.line(graphics, start, positions[0], 0x9beeff, 0.98, s(3));
      for (let i = 0; i < positions.length - 1; i++) {
        this.line(graphics, positions[i], positions[i + 1], 0x8bd8f4, 0.92, s(2.5));
      }

      positions.forEach((p, i) => this.node(p, 'main', 'main-' + d + '-' + i,
        'Caminho ' + name + ' • nó ' + (i + 1) + '/6', scale));

      // Ramificações intermediárias alternativas (2 ou 3 nós) até o mesmo nó médio.
      const anchor = positions[2];
      const medium = this.point(center, s(151), angle);
      mediumNodes.push(medium);
      const routes = [
        { count: 2, side: -1, offsets: [0.16, 0.075] },
        { count: 3, side: 1, offsets: [0.28, 0.18, 0.075] }
      ];
      routes.forEach((route, routeIndex) => {
        let previous = anchor;
        for (let j = 0; j < route.count; j++) {
          const t = (j + 1) / (route.count + 1);
          const p = this.point(center, s(100 + t * 45),
            angle + route.offsets[j] * route.side);
          this.line(graphics, previous, p, 0xc18cff, 0.86, s(1.8));
          this.node(p, 'small', 'mid-' + d + '-' + routeIndex + '-' + j,
            'Rota intermediária • nó pequeno', scale);
          previous = p;
        }
        this.line(graphics, previous, medium, 0xffc77d, 0.95, s(2));
      });
      this.node(medium, 'medium', 'medium-' + d,
        'Especialização intermediária • ' + name, scale);

      // Ramificações avançadas alternativas (3 ou 4 nós) até o mesmo nó médio.
      const advancedMedium = this.point(center, s(246), angle);
      advancedNodes.push(advancedMedium);
      const advancedRoutes = [
        { count: 3, side: -1, offsets: [0.28, 0.18, 0.075] },
        { count: 4, side: 1, offsets: [0.39, 0.28, 0.17, 0.07] }
      ];
      advancedRoutes.forEach((route, routeIndex) => {
        let previous = positions[5];
        for (let j = 0; j < route.count; j++) {
          const t = (j + 1) / (route.count + 1);
          const p = this.point(center, s(184 + t * 62),
            angle + route.offsets[j] * route.side);
          this.line(graphics, previous, p, 0xb28cff, 0.82, s(1.6));
          this.node(p, 'small', 'adv-' + d + '-' + routeIndex + '-' + j,
            'Rota avançada • nó pequeno', scale);
          previous = p;
        }
        this.line(graphics, previous, advancedMedium, 0xffc77d, 0.95, s(2));
      });
      this.node(advancedMedium, 'medium', 'advanced-' + d,
        'Especialização avançada • ' + name, scale);

      const labelPoint = this.point(center, s(215), angle);
      this.text(labelPoint.x, labelPoint.y, name, {
        fontSize: compact ? '7px' : '10px', color: '#c5f2ff', fontStyle: 'bold'
      });
    }

    // Reconexões circulares reais: os seis caminhos vizinhos se unem em anéis.
    // Isso transforma os seis raios numa rede única, em vez de trilhas isoladas.
    const ringLevels = [1, 3, 5];
    ringLevels.forEach((level, ringIndex) => {
      for (let d = 0; d < 6; d++) {
        const next = (d + 1) % 6;
        this.line(graphics, mainNodes[d][level], mainNodes[next][level],
          [0x5deaff, 0xa87aff, 0xff83d7][ringIndex], 0.66, s(1.8));
      }
    });
    for (let d = 0; d < 6; d++) {
      const next = (d + 1) % 6;
      this.line(graphics, mediumNodes[d], mediumNodes[next], 0xffbd75, 0.58, s(1.5));
      this.line(graphics, advancedNodes[d], advancedNodes[next], 0x8d83ff, 0.62, s(1.7));
    }

    // Núcleo central sem HUD de combate: apenas retrato reservado e ascendência.
    graphics.lineStyle(s(2.4), 0x9cf4ff, 0.9).strokeCircle(center.x, center.y, s(34));
    graphics.lineStyle(s(1.2), 0xff8de1, 0.7).strokeCircle(center.x, center.y, s(29));
    this.node(center, 'core', 'core', 'Núcleo central', scale);
    this.add(this.scene.add.circle(center.x, center.y - s(5), s(7), 0xe6c28c, 1));
    this.add(this.scene.add.ellipse(center.x, center.y + s(9), s(22), s(14), 0x83a9c2, 1));
    this.text(center.x, center.y + s(43), 'ASCENDÊNCIA', {
      fontSize: compact ? '7px' : '8px', color: '#fff0bd', fontStyle: 'bold'
    });

    const infoY = height - (compact ? 27 : 35);
    this.info = this.text(center.x, infoY,
      'Toque em um nó para inspecionar • sem pontos ou bônus aplicados nesta etapa.',
      { fontSize: compact ? '7px' : '10px', color: '#e5f6ff' });
    if (this.selected) this.select(this.selected);
  }

  createLivingAtmosphere(width, height, center) {
    const colors = [0x5deaff, 0xb66cff, 0xffc65c, 0x58ffcf, 0xff6fcf];
    const count = Math.max(38, Math.min(82, Math.floor(width * height / 7600)));
    for (let i = 0; i < count; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 0.7 + Math.random() * 1.7;
      const color = colors[i % colors.length];
      const halo = this.add(this.scene.add.circle(x, y, radius * 3.6, color, 0.13));
      const dot = this.add(this.scene.add.circle(x, y, radius, color, 0.72));
      this.ambientParticles.push({
        halo, dot, x, y, vx: (Math.random() - 0.5) * (5 + Math.random() * 13),
        vy: -2 - Math.random() * 9, phase: Math.random() * Math.PI * 2,
        speed: 0.55 + Math.random() * 1.6
      });
    }
    const orbit = this.add(this.scene.add.graphics());
    [0.31, 0.39, 0.47].forEach((factor, index) => {
      orbit.lineStyle(1, [0x9d5cff, 0x26dcff, 0xe95fd0][index], 0.23);
      orbit.strokeEllipse(center.x, center.y, width * factor * 2, height * factor * 1.45);
    });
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

  update(time, delta) {
    if (!this.visible || !this.ambientParticles.length) return;
    const dt = Math.min((delta || 16) / 1000, 0.05);
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const now = (time ?? this.scene.time.now) / 1000;
    for (const p of this.ambientParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
      if (p.x < -8) p.x = width + 8;
      if (p.x > width + 8) p.x = -8;
      const pulse = 0.42 + (Math.sin(now * p.speed + p.phase) + 1) * 0.27;
      p.dot.setPosition(p.x, p.y).setAlpha(pulse).setScale(0.82 + pulse * 0.28);
      p.halo.setPosition(p.x, p.y).setAlpha(pulse * 0.15);
    }
  }
}
