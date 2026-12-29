// Painel de status com resumo fixo e abas Ofensiva/Defensiva.
export class StatusPanel {
  constructor(scene, game, onClose) {
    this.scene = scene;
    this.game = game;
    this.onClose = onClose;
    this.visible = false;
    this.activeTab = 'offense';

    this.backdrop = scene.add.rectangle(0, 0, 1, 1, 0x080c12, 0.94)
      .setOrigin(0).setScrollFactor(0).setDepth(200).setInteractive();
    this.frame = scene.add.rectangle(0, 0, 1, 1, 0x172330, 1)
      .setStrokeStyle(2, 0x64798d, 1).setScrollFactor(0).setDepth(201);
    this.title = scene.add.text(0, 0, 'STATUS DO PERSONAGEM', {
      fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#f2b441'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(202);

    this.summaryFrame = scene.add.rectangle(0, 0, 1, 1, 0x0d1721, 1)
      .setStrokeStyle(1, 0x536779, 1).setScrollFactor(0).setDepth(202);
    this.summary = scene.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#f0f4f8',
      lineSpacing: 3, wordWrap: { width: 340 }
    }).setScrollFactor(0).setDepth(203);

    this.tabs = {
      offense: this.createTab('OFENSIVA'),
      defense: this.createTab('DEFENSIVA')
    };

    this.left = scene.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '11px', color: '#f1f5f9',
      lineSpacing: 2, wordWrap: { width: 300 }
    }).setScrollFactor(0).setDepth(202);
    this.right = scene.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '9px', color: '#e5edf5',
      lineSpacing: 2, wordWrap: { width: 300 }
    }).setScrollFactor(0).setDepth(202);

    this.close = scene.add.text(0, 0, 'FECHAR  ✕', {
      fontFamily: 'sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#75413f', padding: { x: 12, y: 7 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(203).setInteractive({ useHandCursor: true });
    this.close.on('pointerdown', () => this.hide());

    this.layout = () => this.position();
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));
    this.position();
    this.setVisible(false);
  }

  createTab(label) {
    const bg = this.scene.add.rectangle(0, 0, 1, 1, 0x34495b, 1)
      .setStrokeStyle(1, 0x8295a6, 1).setScrollFactor(0).setDepth(202)
      .setInteractive({ useHandCursor: true });
    const text = this.scene.add.text(0, 0, label, {
      fontFamily: 'sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#ffffff'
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

  buildSummary() {
    const stats = this.game.player.stats;
    const v = stats.values;
    const spirit = this.game.spirit?.getSnapshot() ?? { maximum: v.aura ?? 0, available: v.aura ?? 0 };
    return [
      `VIDA  ${this.resource(stats.life)}     MANA  ${this.resource(stats.mana)}`,
      `EV    ${this.resource(stats.energyShield)}     AURA  ${this.number(spirit.available, 0)} / ${this.number(spirit.maximum, 0)}`,
      `DEFESA  ${this.number(v.effectiveDefense)}%     EVASÃO  ${this.number(v.effectiveEvasion)}%`
    ].join('\n');
  }

  buildOffense() {
    const skills = this.game.skillSystem?.skills ?? [];
    if (!skills.length) {
      return { left: 'NENHUMA HABILIDADE EQUIPADA', right: 'Os dados ofensivos aparecerão aqui quando houver uma habilidade equipada.' };
    }

    const left = ['HABILIDADES EQUIPADAS', ''];
    const right = ['CÁLCULOS', ''];
    for (const [index, skill] of skills.entries()) {
      const config = skill.config ?? skill;
      const name = config.name ?? config.label ?? `Habilidade ${index + 1} (${config.behavior ?? 'sem tipo'})`;
      const damage = Number.isFinite(config.damage) ? config.damage : null;
      const cooldown = Number.isFinite(config.cooldown) ? config.cooldown : null;
      const dps = damage !== null && cooldown > 0 ? damage / (cooldown / 1000) : null;
      left.push(name);
      left.push(`Dano base por acerto: ${this.number(damage)}`);
      left.push(`Intervalo: ${this.number(cooldown, 0)} ms`);
      if (Number.isFinite(config.range)) left.push(`Alcance: ${this.number(config.range, 0)}`);
      if (Number.isFinite(config.speed)) left.push(`Velocidade do projétil: ${this.number(config.speed, 0)}`);
      if (Number.isFinite(config.radius)) left.push(`Raio do projétil: ${this.number(config.radius, 0)}`);
      left.push('');
      right.push(`${name}:`);
      right.push(`DPS teórico: ${this.number(dps)}`);
      right.push('Dano ÷ intervalo');
      right.push('Sem bônus de crítico ou modificadores.');
      right.push('');
    }
    return { left: left.join('\n'), right: right.join('\n') };
  }

  buildDefense() {
    const stats = this.game.player.stats;
    const v = stats.values;
    const left = [
      'DEFESA E EVASÃO',
      `Defesa: ${this.number(v.defense)}% calculada`,
      `Efetiva: ${this.number(v.effectiveDefense)}% / limite ${this.number(v.maxDefense)}%`,
      `Evasão geral: ${this.number(v.evasion)}% calculada`,
      `Efetiva: ${this.number(v.effectiveEvasion)}% / limite ${this.number(v.maxEvasion)}%`,
      `Corpo a corpo: ${this.number(v.totalEvasionMelee)}% total`,
      `Projéteis: ${this.number(v.totalEvasionProjectile)}% total`,
      `Área: ${this.number(v.totalEvasionArea)}% total`,
      '',
      'RESISTÊNCIAS (calculada → efetiva / limite)',
      `Física: ${this.number(v.resistPhysical)} → ${this.number(v.effectiveResistPhysical)} / ${this.number(v.maxResistPhysical)}%`,
      `Fogo: ${this.number(v.resistFire)} → ${this.number(v.effectiveResistFire)} / ${this.number(v.maxResistFire)}%`,
      `Frio: ${this.number(v.resistCold)} → ${this.number(v.effectiveResistCold)} / ${this.number(v.maxResistCold)}%`,
      `Raio: ${this.number(v.resistLightning)} → ${this.number(v.effectiveResistLightning)} / ${this.number(v.maxResistLightning)}%`,
      `Caos: ${this.number(v.resistChaos)} → ${this.number(v.effectiveResistChaos)} / ${this.number(v.maxResistChaos)}%`
    ];
    const spirit = this.game.spirit?.getSnapshot() ?? { maximum: v.aura ?? 0, spent: 0, available: v.aura ?? 0 };
    const right = [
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
      `Recuperação: ${this.number(v.energyShieldRecovery)}% do máximo/s`,
      '',
      'AURA',
      `Máximo: ${this.number(spirit.maximum, 0)}`,
      `Gasto/reservado: ${this.number(spirit.spent, 0)}`,
      `Disponível: ${this.number(spirit.available, 0)}`
    ];
    return { left: left.join('\n'), right: right.join('\n') };
  }

  setTab(tab) {
    if (tab !== 'offense' && tab !== 'defense') return;
    this.activeTab = tab;
    this.refresh();
  }

  refresh() {
    if (!this.visible) return;
    this.summary.setText(this.buildSummary());
    const content = this.activeTab === 'offense' ? this.buildOffense() : this.buildDefense();
    this.left.setText(content.left);
    this.right.setText(content.right);
    for (const key of ['offense', 'defense']) {
      const selected = key === this.activeTab;
      this.tabs[key].bg.setFillStyle(selected ? 0x9a6b25 : 0x34495b, 1);
      this.tabs[key].bg.setStrokeStyle(1, selected ? 0xf2b441 : 0x8295a6, 1);
      this.tabs[key].text.setColor(selected ? '#fff2d5' : '#ffffff');
    }
  }

  position() {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const panelWidth = Math.min(width - 16, 760);
    const panelHeight = Math.min(height - 10, 760);
    const x = width / 2;
    const y = height / 2;
    this.backdrop.setPosition(0, 0).setSize(width, height);
    this.frame.setPosition(x, y).setSize(panelWidth, panelHeight);
    this.title.setPosition(x, y - panelHeight / 2 + 22);

    const summaryTop = y - panelHeight / 2 + 42;
    const summaryHeight = 82;
    this.summaryFrame.setPosition(x, summaryTop + summaryHeight / 2).setSize(panelWidth - 16, summaryHeight);
    this.summary.setPosition(x - panelWidth / 2 + 16, summaryTop + 7);
    this.summary.setWordWrapWidth(panelWidth - 32);

    const tabY = summaryTop + summaryHeight + 15;
    const tabWidth = Math.min(132, (panelWidth - 28) / 2);
    for (const key of ['offense', 'defense']) {
      const tab = this.tabs[key];
      const tabX = key === 'offense' ? x - tabWidth / 2 - 4 : x + tabWidth / 2 + 4;
      tab.bg.setPosition(tabX, tabY).setSize(tabWidth, 32);
      tab.text.setPosition(tabX, tabY);
    }

    const contentTop = tabY + 22;
    const columnGap = 14;
    const columnWidth = (panelWidth - 3 * columnGap) / 2;
    this.left.setPosition(x - panelWidth / 2 + columnGap, contentTop);
    this.left.setWordWrapWidth(columnWidth);
    this.right.setPosition(x + columnGap / 2, contentTop);
    this.right.setWordWrapWidth(columnWidth);
    this.close.setPosition(x, y + panelHeight / 2 - 22);
  }

  setVisible(value) {
    this.visible = value;
    const objects = [this.backdrop, this.frame, this.title, this.summaryFrame, this.summary,
      this.left, this.right, this.close];
    for (const tab of Object.values(this.tabs)) objects.push(tab.bg, tab.text);
    for (const object of objects) object.setVisible(value);
    if (value) this.refresh();
  }

  show() {
    if (this.visible) return;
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
