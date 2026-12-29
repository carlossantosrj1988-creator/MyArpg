// Painel de atributos e estatísticas atuais do personagem.
export class StatusPanel {
  constructor(scene, game, onClose) {
    this.scene = scene;
    this.game = game;
    this.onClose = onClose;
    this.visible = false;

    this.backdrop = scene.add.rectangle(0, 0, 1, 1, 0x080c12, 0.94)
      .setOrigin(0).setScrollFactor(0).setDepth(200).setInteractive();
    this.frame = scene.add.rectangle(0, 0, 1, 1, 0x172330, 1)
      .setStrokeStyle(2, 0x64798d, 1).setScrollFactor(0).setDepth(201);
    this.title = scene.add.text(0, 0, 'STATUS DO PERSONAGEM', {
      fontFamily: 'sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#f2b441'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(202);
    this.left = scene.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#e5edf5',
      lineSpacing: 2, wordWrap: { width: 300 }
    }).setScrollFactor(0).setDepth(202);
    this.right = scene.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#e5edf5',
      lineSpacing: 2, wordWrap: { width: 300 }
    }).setScrollFactor(0).setDepth(202);
    this.close = scene.add.text(0, 0, 'FECHAR  ✕', {
      fontFamily: 'sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#75413f', padding: { x: 12, y: 8 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(203).setInteractive({ useHandCursor: true });
    this.close.on('pointerdown', () => this.hide());

    this.layout = () => this.position();
    scene.scale.on('resize', this.layout);
    scene.events.once('shutdown', () => scene.scale.off('resize', this.layout));
    this.position();
    this.setVisible(false);
  }

  number(value, digits = 1) {
    return Number.isFinite(value) ? Number(value.toFixed(digits)).toString() : '0';
  }

  buildColumns() {
    const stats = this.game.player.stats;
    const v = stats.values;
    const current = (resource) => `${this.number(resource.hp)} / ${this.number(resource.maxHp)}`;
    const left = [
      'ATRIBUTOS',
      `Força:       ${this.number(v.strength, 0)}`,
      `Destreza:    ${this.number(v.dexterity, 0)}`,
      `Inteligência:${this.number(v.intelligence, 0)}`,
      '',
      'RECURSOS',
      `Vida:        ${current(stats.life)}`,
      `Mana:        ${current(stats.mana)}`,
      `Escudo Vida: ${current(stats.energyShield)}`,
      `Aura:        ${this.number(v.aura)}`,
      '',
      'DEFESA',
      `Defesa: ${this.number(v.defense)}% calculada`,
      `Efetiva: ${this.number(v.effectiveDefense)}% / ${this.number(v.maxDefense)}% limite`,
      '',
      'EVASÃO',
      `Geral: ${this.number(v.evasion)}% calculada`,
      `Efetiva: ${this.number(v.effectiveEvasion)}% / ${this.number(v.maxEvasion)}% limite`,
      `Corpo a corpo: ${this.number(v.evasionMelee)} / ${this.number(v.maxEvasionMelee)} → ${this.number(v.totalEvasionMelee)}%`,
      `Projéteis: ${this.number(v.evasionProjectile)} / ${this.number(v.maxEvasionProjectile)} → ${this.number(v.totalEvasionProjectile)}%`,
      `Área: ${this.number(v.evasionArea)} / ${this.number(v.maxEvasionArea)} → ${this.number(v.totalEvasionArea)}%`
    ];
    const right = [
      'RESISTÊNCIAS',
      `Física: ${this.number(v.resistPhysical)} → ${this.number(v.effectiveResistPhysical)} / ${this.number(v.maxResistPhysical)}%`,
      `Fogo: ${this.number(v.resistFire)} → ${this.number(v.effectiveResistFire)} / ${this.number(v.maxResistFire)}%`,
      `Frio: ${this.number(v.resistCold)} → ${this.number(v.effectiveResistCold)} / ${this.number(v.maxResistCold)}%`,
      `Raio: ${this.number(v.resistLightning)} → ${this.number(v.effectiveResistLightning)} / ${this.number(v.maxResistLightning)}%`,
      `Caos: ${this.number(v.resistChaos)} → ${this.number(v.effectiveResistChaos)} / ${this.number(v.maxResistChaos)}%`,
      '',
      'REGENERAÇÃO',
      `Vida: ${this.number(v.lifeRegeneration)} por pulso`,
      `Mana: ${this.number(v.manaRegeneration)} por pulso`,
      `Intervalo: ${this.number(v.regenerationInterval / 1000, 3)} s`,
      '',
      'ESCUDO DE VIDA',
      `Recarga: ${this.number(v.energyShieldDelay / 1000, 2)} s`,
      `Recuperação: ${this.number(v.energyShieldRecovery)}% do máximo/s`,
      '',
      `NÍVEL: ${stats.level}`,
      '',
      'Calculada → efetiva. Limites exibidos separadamente.'
    ];
    return { left: left.join('\\n'), right: right.join('\\n') };
  }

  refresh() {
    if (!this.visible) return;
    const columns = this.buildColumns();
    this.left.setText(columns.left);
    this.right.setText(columns.right);
  }

  position() {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const panelWidth = Math.min(width - 20, 760);
    const panelHeight = Math.min(height - 24, 560);
    const x = width / 2;
    const y = height / 2;
    this.backdrop.setPosition(0, 0).setSize(width, height);
    this.frame.setPosition(x, y).setSize(panelWidth, panelHeight);
    this.title.setPosition(x, y - panelHeight / 2 + 24);
    const top = y - panelHeight / 2 + 52;
    const gap = 20;
    const columnWidth = (panelWidth - 3 * gap) / 2;
    this.left.setPosition(x - panelWidth / 2 + gap, top);
    this.left.setWordWrapWidth(columnWidth);
    this.right.setPosition(x + gap / 2, top);
    this.right.setWordWrapWidth(columnWidth);
    this.close.setPosition(x, y + panelHeight / 2 - 24);
  }

  setVisible(value) {
    this.visible = value;
    for (const object of [this.backdrop, this.frame, this.title, this.left, this.right, this.close]) {
      object.setVisible(value);
    }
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
