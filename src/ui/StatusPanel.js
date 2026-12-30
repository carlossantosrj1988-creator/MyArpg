// Painel de status: atributos em destaque, recursos e abas de combate.
export class StatusPanel {
  constructor(scene, game, onClose) {
    this.scene = scene;
    this.game = game;
    this.onClose = onClose;
    this.visible = false;
    this.activeTab = 'offense';

    const fixed = (object, depth) => object.setScrollFactor(0).setDepth(depth);
    this.backdrop = fixed(scene.add.rectangle(0, 0, 1, 1, 0x050a10, 0.94)
      .setOrigin(0).setInteractive(), 200);
    this.frame = fixed(scene.add.rectangle(0, 0, 1, 1, 0x142231, 1)
      .setStrokeStyle(2, 0x8196a9, 1), 201);
    this.headerFrame = fixed(scene.add.rectangle(0, 0, 1, 1, 0x26394b, 1)
      .setStrokeStyle(1, 0xf2b441, 0.95), 202);
    this.title = fixed(scene.add.text(0, 0, 'STATUS DO PERSONAGEM', {
      fontFamily: 'sans-serif', fontSize: '19px', fontStyle: 'bold',
      color: '#ffd477', stroke: '#101923', strokeThickness: 3
    }).setOrigin(0.5), 203);

    this.attributeFrame = fixed(scene.add.rectangle(0, 0, 1, 1, 0x0b1723, 1)
      .setStrokeStyle(1, 0x668096, 1), 202);
    this.attributes = fixed(scene.add.text(0, 0, '', {
      fontFamily: 'sans-serif', fontSize: '15px', fontStyle: 'bold',
      color: '#ffffff', align: 'center', lineSpacing: 2
    }).setOrigin(0.5), 203);

    this.summaryFrame = fixed(scene.add.rectangle(0, 0, 1, 1, 0x101d29, 1)
      .setStrokeStyle(1, 0x526b80, 1), 202);
    this.summary = fixed(scene.add.text(0, 0, '', {
      fontFamily: 'sans-serif', fontSize: '12px', fontStyle: 'bold',
      color: '#edf4fa', lineSpacing: 4
    }).setOrigin(0, 0), 203);

    this.tabs = {
      offense: this.createTab('OFENSIVA'),
      defense: this.createTab('DEFENSIVA')
    };

    this.contentFrame = fixed(scene.add.rectangle(0, 0, 1, 1, 0x0b1621, 0.96)
      .setStrokeStyle(1, 0x40576b, 1), 201);
    this.left = fixed(scene.add.text(0, 0, '', {
      fontFamily: 'sans-serif', fontSize: '12px', color: '#f0f5fa',
      lineSpacing: 4, wordWrap: { width: 300 }
    }), 203);
    this.right = fixed(scene.add.text(0, 0, '', {
      fontFamily: 'sans-serif', fontSize: '12px', color: '#f0f5fa',
      lineSpacing: 4, wordWrap: { width: 300 }
    }), 203);

    this.close = fixed(scene.add.text(0, 0, 'FECHAR  ✕', {
      fontFamily: 'sans-serif', fontSize: '14px', fontStyle: 'bold',
      color: '#ffffff', backgroundColor: '#8a4542',
      padding: { x: 16, y: 7 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 204);
    // pointerup: o toque que fecha não pode ligar/desligar as habilidades
    this.close.on('pointerup', () => this.hide());

    this.scroll = 0;
    this.scrollHint = fixed(scene.add.text(0, 0, 'arraste para ver mais ↕', {
      fontFamily: 'sans-serif', fontSize: '10px', color: '#ffd477'
    }).setOrigin(0.5), 204);
    let dragY = null;
    this.contentFrame.setInteractive();
    this.contentFrame.on('pointerdown', (pointer) => { dragY = pointer.y; });
    scene.input.on('pointerup', () => { dragY = null; });
    scene.input.on('pointermove', (pointer) => {
      if (!this.visible || dragY === null || !pointer.isDown) return;
      const step = Math.trunc((dragY - pointer.y) / 16); // uma linha a cada 16 px
      if (!step) return;
      dragY = pointer.y;
      this.scroll = Math.max(0, this.scroll + step);
      this.refresh();
    });

    this.layout = () => this.position();
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));
    this.position();
    this.setVisible(false);
  }

  createTab(label) {
    const bg = this.scene.add.rectangle(0, 0, 1, 1, 0x30465a, 1)
      .setStrokeStyle(1, 0x91a7ba, 1).setScrollFactor(0).setDepth(202)
      .setInteractive({ useHandCursor: true });
    const text = this.scene.add.text(0, 0, label, {
      fontFamily: 'sans-serif', fontSize: '13px', fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(203);
    bg.on('pointerdown', () => this.setTab(label === 'OFENSIVA' ? 'offense' : 'defense'));
    return { bg, text };
  }

  number(value, digits = 1) {
    return Number.isFinite(value) ? Number(value.toFixed(digits)).toString() : '—';
  }

  resource(resource) {
    return resource ? `${this.number(resource.hp)} / ${this.number(resource.maxHp)}` : '—';
  }

  buildAttributes() {
    const v = this.game.player.stats.values;
    return [
      { label: 'FOR', value: this.number(v.strength, 0), color: '#ffb36b' },
      { label: 'DES', value: this.number(v.dexterity, 0), color: '#83e3a5' },
      { label: 'INT', value: this.number(v.intelligence, 0), color: '#83c8ff' }
    ];
  }

  buildSummary() {
    const stats = this.game.player.stats;
    const v = stats.values;
    const aura = this.game.spirit?.getSnapshot() ?? { maximum: v.aura ?? 0, available: v.aura ?? 0 };
    return [
      `VIDA   ${this.resource(stats.life)}       MANA   ${this.resource(stats.mana)}`,
      `EV     ${this.resource(stats.energyShield)}       AURA   ${this.number(aura.available, 0)} / ${this.number(aura.maximum, 0)}`,
      `DEFESA   ${this.number(v.effectiveDefense)}%       EVASÃO   ${this.number(v.effectiveEvasion)}%`
    ].join('\n');
  }

  buildOffense() {
    const skills = this.game.skillSystem?.skills ?? [];
    if (!skills.length) {
      return {
        left: 'HABILIDADES EQUIPADAS\n\nNenhuma habilidade equipada.',
        right: 'DETALHES\n\nOs dados ofensivos aparecerão aqui quando houver uma habilidade equipada.'
      };
    }
    const left = ['HABILIDADES EQUIPADAS', ''];
    const right = ['DESEMPENHO', ''];
    for (const [index, skill] of skills.entries()) {
      const config = skill.config ?? skill;
      const name = config.name ?? config.label ?? `Habilidade ${index + 1}`;
      const damage = Number.isFinite(config.damage) ? config.damage : null;
      const cooldown = Number.isFinite(config.cooldown) ? config.cooldown : null;
      const dps = damage !== null && cooldown > 0 ? damage / (cooldown / 1000) : null;
      left.push(name.toUpperCase());
      left.push(`Dano por acerto: ${this.number(damage)}`);
      left.push(`Intervalo: ${this.number(cooldown, 0)} ms`);
      if (Number.isFinite(config.range)) left.push(`Alcance: ${this.number(config.range, 0)}`);
      if (Number.isFinite(config.speed)) left.push(`Velocidade: ${this.number(config.speed, 0)}`);
      if (Number.isFinite(config.radius)) left.push(`Raio: ${this.number(config.radius, 0)}`);
      left.push('');
      right.push(name.toUpperCase());
      right.push(`DPS teórico: ${this.number(dps)}`);
      right.push('Dano ÷ intervalo');
      right.push('Sem crítico ou modificadores.');
      right.push('');
    }
    return { left: left.join('\n'), right: right.join('\n') };
  }

  buildDefense() {
    const stats = this.game.player.stats;
    const v = stats.values;
    const aura = this.game.spirit?.getSnapshot() ?? {
      maximum: v.aura ?? 0, spent: 0, available: v.aura ?? 0
    };
    const left = [
      'DEFESA E EVASÃO',
      `Defesa: ${this.number(v.defense)}% calculada`,
      `Efetiva: ${this.number(v.effectiveDefense)}%  |  Limite: ${this.number(v.maxDefense)}%`,
      `Evasão: ${this.number(v.evasion)}% calculada`,
      `Efetiva: ${this.number(v.effectiveEvasion)}%  |  Limite: ${this.number(v.maxEvasion)}%`,
      `Corpo a corpo: ${this.number(v.totalEvasionMelee)}%`,
      `Projéteis: ${this.number(v.totalEvasionProjectile)}%`,
      `Área: ${this.number(v.totalEvasionArea)}%`,
      '',
      'RESISTÊNCIAS  |  CALCULADA → EFETIVA',
      `Física: ${this.number(v.resistPhysical)} → ${this.number(v.effectiveResistPhysical)}%`,
      `Fogo: ${this.number(v.resistFire)} → ${this.number(v.effectiveResistFire)}%`,
      `Frio: ${this.number(v.resistCold)} → ${this.number(v.effectiveResistCold)}%`,
      `Raio: ${this.number(v.resistLightning)} → ${this.number(v.effectiveResistLightning)}%`,
      `Caos: ${this.number(v.resistChaos)} → ${this.number(v.effectiveResistChaos)}%`
    ];
    const right = [
      'RECURSOS',
      'VIDA',
      `Máxima: ${this.number(stats.life.maxHp)}`,
      `Regeneração: ${this.number(v.lifeRegeneration)} por pulso`,
      '',
      'MANA',
      `Máxima: ${this.number(stats.mana.maxHp)}`,
      `Regeneração: ${this.number(v.manaRegeneration)} por pulso`,
      `Intervalo: ${this.number(v.regenerationInterval / 1000, 3)} s`,
      '',
      'ESCUDO DE VIDA',
      `Máximo: ${this.number(stats.energyShield.maxHp)}`,
      `Recarga: ${this.number(v.energyShieldDelay / 1000, 2)} s`,
      `Recuperação: ${this.number(v.energyShieldRecovery)}%/s`,
      '',
      'AURA',
      `Máxima: ${this.number(aura.maximum, 0)}`,
      `Reservada: ${this.number(aura.spent, 0)}`,
      `Disponível: ${this.number(aura.available, 0)}`
    ];
    return { left: left.join('\n'), right: right.join('\n') };
  }

  setTab(tab) {
    if (tab !== 'offense' && tab !== 'defense') return;
    this.activeTab = tab;
    this.scroll = 0;
    this.refresh();
  }

  refresh() {
    if (!this.visible) return;
    const attributes = this.buildAttributes();
    this.attributes.setText(attributes.map(a => `${a.label}   ${a.value}`).join('          '));
    this.summary.setText(this.buildSummary());
    const content = this.activeTab === 'offense' ? this.buildOffense() : this.buildDefense();
    this.showLines(content);
    for (const key of ['offense', 'defense']) {
      const selected = key === this.activeTab;
      this.tabs[key].bg.setFillStyle(selected ? 0x916522 : 0x30465a, 1);
      this.tabs[key].bg.setStrokeStyle(2, selected ? 0xffd477 : 0x91a7ba, 1);
      this.tabs[key].text.setColor(selected ? '#fff1ce' : '#ffffff');
    }
  }

  // Mostra só as linhas que cabem no quadro, a partir da posição de rolagem
  showLines(content) {
    const columns = [[this.left, content.left], [this.right, content.right]]
      .map(([object, value]) => [object, value]);
    const key = [content.left, content.right, this.scroll, this.contentFrame.width,
      this.contentFrame.height].join('|');
    if (key === this.drawnKey) return;
    for (const column of columns) column[1] = column[0].getWrappedText(column[1]);
    this.left.setText('X');
    const one = this.left.height;
    this.left.setText('X\nX');
    const lineHeight = this.left.height - one;
    const room = this.contentFrame.height - 22;
    const visible = Math.max(1, Math.floor((room - one) / lineHeight) + 1);
    const total = Math.max(...columns.map(([, lines]) => lines.length));
    this.scroll = Math.min(this.scroll, Math.max(0, total - visible));
    for (const [object, lines] of columns) {
      object.setText(lines.slice(this.scroll, this.scroll + visible).join('\n'));
    }
    this.scrollHint.setVisible(total > visible);
    this.drawnKey = [content.left, content.right, this.scroll, this.contentFrame.width,
      this.contentFrame.height].join('|');
  }

  position() {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const panelWidth = Math.min(width - 12, 780);
    const panelHeight = Math.min(height - 8, 760);
    const x = width / 2;
    const y = height / 2;
    const compact = width < 560;
    const short = height < 500; // celular deitado
    this.backdrop.setPosition(0, 0).setSize(width, height);
    this.frame.setPosition(x, y).setSize(panelWidth, panelHeight);
    const top = y - panelHeight / 2;
    this.headerFrame.setPosition(x, top + 22).setSize(panelWidth - 12, 40);
    this.title.setPosition(x, top + 22);

    const attrY = top + (short ? 56 : 68);
    this.attributeFrame.setPosition(x, attrY).setSize(panelWidth - 20, short ? 26 : 42);
    this.attributes.setPosition(x, attrY);

    const summaryTop = top + (short ? 72 : 94);
    const summaryHeight = short ? 62 : 78;
    this.summaryFrame.setPosition(x, summaryTop + summaryHeight / 2)
      .setSize(panelWidth - 20, summaryHeight);
    this.summary.setPosition(x - panelWidth / 2 + 18, summaryTop + (short ? 3 : 8));

    const tabY = summaryTop + summaryHeight + 17;
    const tabWidth = Math.min(150, (panelWidth - 28) / 2);
    for (const key of ['offense', 'defense']) {
      const tab = this.tabs[key];
      const tabX = key === 'offense' ? x - tabWidth / 2 - 4 : x + tabWidth / 2 + 4;
      tab.bg.setPosition(tabX, tabY).setSize(tabWidth, 31);
      tab.text.setPosition(tabX, tabY);
    }

    const contentTop = tabY + 24;
    const closeY = short ? top + 22 : y + panelHeight / 2 - 21;
    const contentBottom = short ? y + panelHeight / 2 - 8 : closeY - 25;
    const contentHeight = Math.max(70, contentBottom - contentTop);
    this.contentFrame.setPosition(x, contentTop + contentHeight / 2)
      .setSize(panelWidth - 20, contentHeight);
    const gap = compact ? 10 : 16;
    const colWidth = (panelWidth - 20 - gap * 3) / 2;
    this.left.setPosition(x - panelWidth / 2 + gap + 2, contentTop + 9);
    this.right.setPosition(x + gap / 2 + 2, contentTop + 9);
    this.left.setWordWrapWidth(colWidth);
    this.right.setWordWrapWidth(colWidth);
    const fontSize = compact ? '11px' : '12px';
    this.left.setFontSize(fontSize);
    this.right.setFontSize(fontSize);
    this.close.setPosition(short ? x + panelWidth / 2 - 62 : x, closeY);
    this.title.setX(short ? x - 50 : x);
    this.scrollHint.setPosition(x, contentTop + contentHeight - 7);
    this.refresh();
  }

  setVisible(value) {
    this.visible = value;
    const objects = [
      this.backdrop, this.frame, this.headerFrame, this.title,
      this.attributeFrame, this.attributes, this.summaryFrame, this.summary,
      this.contentFrame, this.left, this.right, this.close, this.scrollHint
    ];
    for (const tab of Object.values(this.tabs)) objects.push(tab.bg, tab.text);
    for (const object of objects) object.setVisible(value);
    if (value) this.refresh();
  }

  show() {
    if (this.visible) return;
    this.scroll = 0;
    this.drawnKey = null;
    this.setVisible(true);
  }

  hide() {
    if (!this.visible) return;
    this.setVisible(false);
    this.onClose?.();
  }

  update() {
    this.refresh();
  }
}
