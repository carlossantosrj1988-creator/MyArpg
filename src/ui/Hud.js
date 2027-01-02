import { POTIONS } from '../config/potions.js';
import { LIFE_ORDER } from '../systems/ExtraLives.js';
import { MOBILITY_UNLOCK_LEVEL } from '../config/mobility.js';
import { BOSS_INTRO } from '../config/bosses.js';
import { PixelPen } from '../title/PixelPen.js';
import { getPixelSize } from '../title/PixelScreen.js';
import { textWidth } from '../title/pixelFont.js';
import { onSettings, sizeOf } from '../systems/Settings.js';
import { HUD_BUTTONS, FLAME_BUTTONS, layoutButtons } from './hudLayout.js';
import { SKILL_ICONS } from '../title/skillIcons.js';
import { getLifeLayer } from './lifeLayers.js';
import { GEAR, PERSON, BAG, TREE, SWORDS, LOCK, CHOOSE, ROLL, TELEPORT, SPRINT } from './icons.js';
import { MiniMap } from './MiniMap.js';
import { drawFrame, drawShield } from './bossFrames.js';
import { getModLines } from '../items/monsterMods.js';
import { PAD_SIGNS } from '../config/padActions.js';
import { padControl } from '../systems/PadControl.js';
import { settings } from '../systems/Settings.js';

// HUD da partida, no mesmo pixel das telas: um canvas de fundo com as barras, e cada botão com o seu,
// para poder mudar de tamanho sozinho (tela de Opções).
// Só deitado: o polegar esquerdo anda e o direito luta. Só os botões recebem toque; o resto deixa o dedo passar para o joystick.
const PAD_SIZE = 75; // com o controle, os botões viram só aviso: menores, em %
const PAD_TAGS = { skills: 'attack', flame1: 'flame1', flame2: 'flame2', move: 'move', life: 'life', mana: 'mana', pick: 'pick', passives: 'tree' };
const FRAME = 1000 / 30;
const LEVEL_UP = 1.6;
const EDGE = 6; // sobra em volta do desenho de cada botão, para etiquetas e números
const BREAK = 0.8; // a barra do chefe se desfaz quando ele cai
const TONES = { // claro, meio e escuro
  life: ['#ff9aa4', '#e0283c', '#8e1024'], mana: ['#9ac4ff', '#2f6fe8', '#143c9a'], xp: ['#dcb0ff', '#9a4bff', '#5a1fb0'],
  enemy: ['#c4f0a0', '#6abe3c', '#357a24'], boss: ['#ff8a80', '#cc1f2e', '#6e0c1c'],
  red: ['#7a1420', '#5a0c18', '#3a0610'], yellow: ['#fff2a0', '#ffd23f', '#b8841c'], orange: ['#ffc890', '#ff8a3c', '#a84a18'],
  green: ['#c4ffb0', '#4ed04a', '#1f7a30'],
  purple: ['#e0c0ff', '#a05aff', '#5a2aa8'], pink: ['#ffc4ec', '#ff5ac0', '#a02474']
};
const EMPTY = ['#1a1430', '#120e24', '#0c0a1a'];
const LOOK = { line: '#21e6ff', side: '#1a6a8a', a: '#12153a', b: '#0e102e' };
const DOWN = { line: '#ffffff', side: '#21e6ff', a: '#2c3a86', b: '#263276' };
const DIM = { line: '#5a5f8a', side: '#3a3e60', a: '#10122a', b: '#0d0f24' };
const RANKS = {
  common: { name: 'COMUM', color: '#e8ecff' }, magic: { name: 'INCOMUM', color: '#6aa8ff' },
  rare: { name: 'RARO', color: '#ffd23f' }, unique: { name: 'ÚNICO', color: '#ff9a4a' }
};
const MOVES = { lock: LOCK, choose: CHOOSE, roll: ROLL, teleport: TELEPORT, sprint: SPRINT };
const number = (value) => (Math.floor(value * 10 + 1e-6) / 10).toLocaleString('pt-BR');

// O rosto do personagem no capuz. k: contorno, h: pano, l: pano claro, d: sombra, s: pele, e: olho, b: barba
const LIFE_FACE = [
  '.....kkk.....', '...kklllkk...', '..klhhhhllk..', '..khhdddhhk..', '.khhdddddhhk.', '.khdsssssdhk.', '.khdesdsedhk.', '.khdsssssdhk.', '.khhsbbbshhk.', '..khhbbbhhk..', '..kkhhhhhkk..', '.khhhkkkhhhk.', '.kkkk...kkkk.'
];
const LIFE_TONES = {
  backup: { k: '#050810', h: '#1f8cff', l: '#8ae8ff', d: '#0c2a5a', s: '#e0a46c', e: '#ffffff', b: '#4a2c1e' }, // azul: levanta na hora
  reboot: { k: '#050a08', h: '#2aa84a', l: '#b8f05a', d: '#0c3a20', s: '#c88a58', e: '#ffe14a', b: '#3a2418' } // verde: recomeça a fase
};

export class Hud extends PixelPen {
  // actions: { status, items, passives, chooseMobility, useMobility, pickUp, skills, options }. joystick: só para desenhar
  constructor(scene, game, passiveTree, actions, joystick) {
    super();
    Object.assign(this, { game, passiveTree, joystick });
    this.stats = game.player.stats;
    this.lastDraw = 0;
    this.trails = {}; // rastro do dano em cada barra
    this.pressed = null;
    this.places = undefined; // só a tela de tamanhos segura os lugares

    this.root = document.createElement('div');
    this.root.className = 'hud';
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.root.appendChild(this.canvas);
    this.main = this.context;
    this.buttons = {};
    this.boxes = {}; // cada botão desenha a partir do próprio canto
    this.pens = {};
    const add = (id, label, type, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = id;
      button.setAttribute('aria-label', label);
      this.bind(button, id, type, action);
      const { w, h } = HUD_BUTTONS[id] ?? FLAME_BUTTONS[id];
      const canvas = document.createElement('canvas');
      canvas.width = w + EDGE * 2;
      canvas.height = h + EDGE * 2;
      this.pens[id] = canvas.getContext('2d');
      this.pens[id].translate(EDGE, EDGE);
      this.boxes[id] = { x: 0, y: 0, w, h };
      button.appendChild(canvas);
      this.root.appendChild(button);
      this.buttons[id] = button;
      return button;
    };
    // Poção, pegar e movimento agem ao encostar o dedo; os menus, ao soltar
    add('status', 'Status', 'pointerup', actions.status);
    add('items', 'Itens', 'pointerup', actions.items);
    add('passives', 'Árvore de passivas', 'pointerup', actions.passives);
    add('options', 'Opções', 'pointerup', actions.options);
    add('skills', 'Ligar e desligar habilidades', 'pointerdown', actions.skills);
    for (const id of Object.keys(FLAME_BUTTONS)) if (actions[id]) add(id, 'Ligar e desligar habilidade', 'pointerdown', actions[id]).hidden = true;
    add('life', 'Poção de vida', 'pointerdown', () => game.potions.use('life'));
    add('mana', 'Poção de mana', 'pointerdown', () => game.potions.use('mana'));
    add('pick', 'Pegar', 'pointerdown', actions.pickUp);
    // Escolher é ao soltar: assim o toque que confirma a escolha não gasta o movimento
    let choosing = false;
    const move = add('move', 'Movimento', 'pointerdown', () => {
      const { unlocked, selected } = game.mobility.getState();
      choosing = unlocked && !selected;
      if (selected) actions.useMobility();
    });
    move.addEventListener('pointerup', () => {
      if (choosing) actions.chooseMobility();
      choosing = false;
    });

    this.map = new MiniMap(this, game);
    document.getElementById('game').appendChild(this.root);
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.stopSettings = onSettings(this.onResize);
    this.resize();

    const levelUp = (level) => { this.levelUp = { level, at: performance.now() / 1000 }; };
    game.events.on('level-up', levelUp);
    scene.events.on('pause', () => this.setVisible(false)); // Game Over
    scene.events.on('resume', () => this.setVisible(true));
    scene.events.once('shutdown', () => {
      game.events.off('level-up', levelUp);
      this.destroy();
    });
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    this.stopSettings();
    this.root.remove();
  }

  // Troca o papel: o que for desenhado em draw sai no botão
  onButton(id, draw) {
    const { w, h } = this.boxes[id];
    this.context = this.pens[id];
    this.context.clearRect(-EDGE, -EDGE, w + EDGE * 2, h + EDGE * 2);
    draw(this.boxes[id]);
    if (this.padMode && PAD_TAGS[id]) this.tag(PAD_SIGNS[settings.padMap[PAD_TAGS[id]]]);
    if (this.selected === id) this.frame(this.boxes[id]);
    this.context = this.main;
  }

  // O botão do controle que faz isto, no canto
  tag({ text, lines, color = '#ffe14a' }) {
    const w = text ? textWidth(text) + 4 : 11;
    this.rect(-5, -6, w, 11, '#050507');
    this.rect(-4, -5, w - 2, 9, '#2a2c48');
    if (text) this.text(text, -3, -4, color); else this.bitmap(lines, { x: -5, y: -6, w: 11, h: 11 }, color);
  }

  // Usando o controle, os botões de menu saem da tela. O das passivas só aparece com ponto sobrando
  followPad() {
    const padMode = padControl.mode === 'pad' && !this.root.classList.contains('editing');
    const mapHigh = padMode && !(this.passiveTree.freePoints() > 0); // no canto só quando nenhum ícone está lá
    if (padMode !== this.padMode || mapHigh !== this.mapHigh) { Object.assign(this, { padMode, mapHigh }); this.resize(); }
    for (const id of ['items', 'status', 'options', 'passives']) this.buttons[id].style.visibility = padMode && !(id === 'passives' && this.passiveTree.freePoints() > 0) ? 'hidden' : '';
  }

  // Botão escolhido na tela de tamanhos
  frame({ w, h }) {
    const color = performance.now() % 600 < 350 ? '#ffffff' : '#ffe14a';
    for (const y of [-4, h + 3]) this.rect(-4, y, w + 8, 1, color);
    for (const x of [-4, w + 3]) this.rect(x, -4, 1, h + 8, color);
  }

  // O toque no botão não chega ao jogo nem gera um clique extra no que abrir por cima
  bind(button, id, type, action) {
    for (const event of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove']) {
      button.addEventListener(event, (e) => e.stopPropagation(), { passive: true });
    }
    button.addEventListener('touchend', (e) => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); });
    button.addEventListener('pointerdown', () => { this.pressed = id; });
    for (const event of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(event, () => { this.pressed = null; });
    button.addEventListener(type, () => action());
  }

  setVisible(visible) {
    if (this.root.hidden === visible) this.root.hidden = !visible;
    if (!visible) this.pressed = null;
  }

  resize() {
    const { clientWidth, clientHeight } = document.getElementById('game');
    if (!clientWidth) return;
    const p = this.pixel = getPixelSize(clientWidth, clientHeight);
    const width = this.canvas.width = Math.ceil(clientWidth / p);
    const height = this.canvas.height = Math.ceil(clientHeight / p);
    this.canvas.style.width = `${width * p}px`;
    this.canvas.style.height = `${height * p}px`;
    // Recorte da câmera e barra de gestos: o CSS sabe, o canvas não
    const style = getComputedStyle(this.root);
    const [top, right, bottom, left] = ['Top', 'Right', 'Bottom', 'Left'].map((side) => Math.ceil((parseFloat(style[`padding${side}`]) || 0) / p));
    const x = left + 4;
    const y = top + 4;
    const edge = width - right - 5;
    const low = height - bottom;
    // Em cima: a vida à esquerda, os ícones à direita, e o alvo ou o chefe no meio.
    // Embaixo, à direita: o canto é a habilidade, e o resto cerca o polegar.
    const spots = layoutButtons({ left: x, top: y, right: edge, bottom: low }, this.padMode ? () => PAD_SIZE : sizeOf, this.places);
    const start = x + 24 + 78;
    const end = Math.max(start + 150, spots.iconsLeft);
    const middle = Math.round(Math.min(Math.max(width / 2, start + 70), end - 70));
    const bossW = Math.min(230, (Math.min(middle - start, end - middle) - 12) * 2);
    this.layout = {
      width, height, low, middle,
      level: { x, y, w: 21, h: 19 },
      life: { x: x + 23, y: y + 1, w: 78, h: 9 }, mana: { x: x + 23, y: y + 13, w: 58, h: 5 },
      boss: { x: middle - Math.round(bossW / 2), y: y + 17, w: bossW, h: 9 }, focusY: y,
      xp: { x: 0, y: low - 3, w: width, h: 3 }
    };
    // O mapa: embaixo dos ícones, e no canto quando eles saem (com o controle)
    const mapTop = this.mapHigh ? y : y + Math.ceil(spots.items.h) + 5;
    this.map.place({ right: edge, top: mapTop, room: spots.pick.y - 6 - mapTop, p });
    for (const [id, button] of Object.entries(this.buttons)) {
      const spot = spots[id];
      Object.assign(button.style, { left: `${spot.x * p}px`, top: `${spot.y * p}px`, width: `${spot.w * p}px`, height: `${spot.h * p}px` });
      const { w, h } = this.boxes[id];
      const size = p * spot.scale;
      Object.assign(button.firstChild.style, { left: `${-EDGE * size}px`, top: `${-EDGE * size}px`, width: `${(w + EDGE * 2) * size}px`, height: `${(h + EDGE * 2) * size}px` });
    }
  }

  update() {
    const now = performance.now();
    if (this.root.hidden || now - this.lastDraw < FRAME - 3) return;
    const delta = Math.min(0.1, (now - this.lastDraw) / 1000);
    this.lastDraw = now;
    const t = now / 1000;
    this.followPad();
    this.context = this.main;
    this.context.clearRect(0, 0, this.layout.width, this.layout.height);
    this.drawJoystick();
    this.map.draw(t);
    this.drawPlayer(t, delta);
    this.drawLives(t);
    this.drawMenu(t);
    this.drawPotions(t);
    const skills = this.game.getSkillButtons?.() ?? [];
    this.onButton('skills', (box) => skills[0]?.flame ? this.drawFlame(t, box, skills[0], 'skills') : this.drawSkills(t, box));
    for (const [i, id] of Object.keys(FLAME_BUTTONS).entries()) {
      if (!this.buttons[id]) continue;
      const skill = skills[i + 1];
      if (this.buttons[id].hidden === Boolean(skill)) this.buttons[id].hidden = !skill;
      if (skill) this.onButton(id, (box) => this.drawFlame(t, box, skill, id));
    }
    this.onButton('move', (box) => this.drawMove(t, box));
    this.drawPick(t);
    const bossShown = this.drawBoss(t, delta);
    this.drawFocus(t, delta, bossShown);
    this.drawLevelUp(t);
  }

  // Barra inclinada com três tons. trail: rastro claro do dano que acabou de entrar
  bar({ x, y, w, h }, ratio, tones, { trail = 0, back = EMPTY, slant = 3 } = {}) {
    const inner = w - slant;
    for (let row = 0; row < h; row++) {
      const left = x + Math.round(slant * (1 - row / Math.max(1, h - 1)));
      const tone = row === 0 ? 0 : row > h * 0.6 ? 2 : 1;
      this.rect(left, y + row, inner, 1, back[tone]);
      if (trail > ratio) this.rect(left, y + row, inner * trail, 1, '#ffe9ec');
      this.rect(left, y + row, inner * ratio, 1, tones[tone]);
    }
  }

  border({ x, y, w, h }, color, slant = 3) {
    for (let row = -1; row <= h; row++) {
      const left = x + Math.round(slant * (1 - Math.min(h - 1, Math.max(0, row)) / Math.max(1, h - 1)));
      if (row < 0 || row === h) this.rect(left - 1, y + row, w - slant + 2, 1, color);
      else { this.rect(left - 1, y + row, 1, 1, color); this.rect(left + w - slant, y + row, 1, 1, color); }
    }
  }

  trail(id, ratio, delta) {
    const before = this.trails[id] ?? ratio;
    return (this.trails[id] = ratio >= before ? ratio : Math.max(ratio, before - delta * 0.55));
  }

  // O Escudo enche por cima da Vida, como uma segunda barra
  shieldOver({ x, y, w, h }, ratio, slant = 3) {
    if (ratio <= 0) return;
    for (let row = 0; row < h; row++) {
      const left = x + Math.round(slant * (1 - row / Math.max(1, h - 1)));
      this.rect(left, y + row, (w - slant) * ratio, 1, row === 0 ? '#b8f0ff' : row > h * 0.6 ? '#1a5cb0' : '#3aa4ee');
      if (ratio < 1) this.rect(left + (w - slant) * ratio - 1, y + row, 1, 1, '#ffffff');
    }
  }

  drawPlayer(t, delta) {
    const { life, mana, energyShield } = this.stats;
    const { level, life: lifeBox, mana: manaBox, xp } = this.layout;
    const lifeRatio = life.maxHp > 0 ? life.hp / life.maxHp : 0;
    this.panel(level, { line: '#b45cff', side: '#5a2aa8', a: '#1c1240', b: '#170e36' }, 3);
    this.center(String(this.game.experience.level), level, '#ffffff');

    const low = lifeRatio <= 0.3 && Math.floor(t * 5) % 2;
    this.bar(lifeBox, lifeRatio, TONES.life, { trail: this.trail('life', lifeRatio, delta) });
    const shield = energyShield.maxHp > 0 ? energyShield.hp / energyShield.maxHp : 0;
    this.shieldOver(lifeBox, shield);
    this.border(lifeBox, low ? '#ffffff' : shield > 0 ? '#8ae0ff' : '#ff5a70');
    this.text(`${number(Math.ceil(life.hp))}/${number(life.maxHp)}`, lifeBox.x + 5, lifeBox.y + 1, '#ffffff');
    if (shield > 0) {
      const text = `+${Math.floor(energyShield.hp)}`;
      this.text(text, lifeBox.x + lifeBox.w - textWidth(text) - 4, lifeBox.y + 1, '#d8f8ff');
    }
    this.bar(manaBox, mana.maxHp > 0 ? mana.hp / mana.maxHp : 0, TONES.mana);
    this.border(manaBox, '#5c95ff');

    const { experience, experienceToNextLevel } = this.game.experience.snapshot();
    const total = experience + experienceToNextLevel;
    this.rect(0, xp.y - 1, xp.w, 1, '#4a2a80');
    this.bar(xp, total > 0 ? experience / total : 1, TONES.xp, { slant: 0 });
  }

  // Um rostinho por tipo de vida extra, na ordem em que vão: Backup e depois Reboot
  drawLives(t) {
    const { mana } = this.layout;
    const { amounts } = this.game.lives;
    let x = mana.x + 1;
    for (const id of LIFE_ORDER) {
      const before = this.livesShown?.[id] ?? amounts[id];
      if (amounts[id] > before) this.livesAt = { ...this.livesAt, [id]: t };
      const amount = amounts[id];
      if (!amount) continue;
      const jump = Math.max(0, 1 - (t - (this.livesAt?.[id] ?? -9)) / 0.5); // entrou agora: pula
      const y = Math.round(mana.y + mana.h + 4 - Math.sin(jump * Math.PI * 3) * jump * 7);
      LIFE_FACE.forEach((line, row) => [...line].forEach((letter, column) => { const color = LIFE_TONES[id][letter]; if (color) this.rect(x + column, y + row, 1, 1, jump > 0.7 && letter !== 'k' ? '#ffffff' : color); }));
      if (amount > 1) this.text(`X${amount}`, x + 15, y + 4, '#ffffff');
      x += amount > 1 ? 18 + textWidth(`X${amount}`) + 3 : 17;
    }
    this.livesShown = { ...amounts };
  }

  drawMenu(t) {
    const { inventory } = this.game;
    const points = this.passiveTree.freePoints();
    const full = inventory.items.length / inventory.capacity;
    for (const [id, icon] of [['items', BAG], ['status', PERSON], ['passives', TREE], ['options', GEAR]]) this.onButton(id, (box) => {
      const glow = id === 'passives' && points > 0 && Math.floor(t * 2.5) % 2;
      this.panel(box, this.pressed === id ? DOWN : glow ? { ...LOOK, line: '#ffd23f', side: '#8a6a28' } : LOOK, 3);
      this.bitmap(icon, { ...box, y: id === 'items' ? -1 : 0 }, id === 'options' ? '#c4cce8' : '#ffffff');
      // Quanto da mochila já encheu, no pé do botão
      if (id === 'items') this.rect(2, box.h - 3, (box.w - 6) * full, 2, full >= 1 ? '#ff3b55' : '#ffd23f');
      if (id !== 'passives' || points <= 0) return;
      const text = String(points);
      this.rect(box.w - textWidth(text) - 4, box.h - 5, textWidth(text) + 5, 10, '#d0187a');
      this.text(text, box.w - textWidth(text) - 1, box.h - 4, '#ffffff');
    });
  }

  drawPotions() {
    for (const [type, tones, line] of [['life', TONES.life, '#ff3b55'], ['mana', TONES.mana, '#3f86ff']]) this.onButton(type, (box) => {
      const { charges, cooldown, total, remaining, active } = this.game.potions.getState(type);
      const refill = total - POTIONS.duration;
      const fill = active ? remaining / POTIONS.duration : charges > 0 ? 1 : Math.max(0, 1 - cooldown / refill);
      const ready = charges > 0 && !active;
      this.panel(box, this.pressed === type ? DOWN : ready || active ? { line, side: line, a: '#12153a', b: '#0e102e' } : DIM, 4);
      // Seringa: o êmbolo acompanha o líquido
      const x = box.x + 3;
      const y = box.y + 4;
      this.rect(x, y + 4, 7, 1, '#dbe4ff');
      this.rect(x + 6, y + 2, 3, 5, '#8e9ac8');
      this.rect(x + 9, y, 25, 9, '#dbe4ff');
      this.rect(x + 10, y + 1, 23, 7, '#1a2048');
      const wide = Math.round(21 * fill);
      this.rect(x + 10, y + 1, wide, 7, tones[1]);
      this.rect(x + 10, y + 1, wide, 1, tones[0]);
      this.rect(x + 10, y + 6, wide, 2, tones[2]);
      for (let i = 0; i < 4; i++) this.rect(x + 14 + i * 5, y + 5, 1, 3, 'rgba(255, 255, 255, .5)');
      this.rect(x + 10 + wide, y + 1, 2, 7, '#dbe4ff');
      this.rect(x + 12 + wide, y + 4, 23 - wide, 1, '#dbe4ff');
      this.rect(x + 33 + Math.round(wide / 7), y + 1, 2, 7, '#dbe4ff');
      this.center(active ? 'USO' : ready ? (type === 'life' ? 'VIDA' : 'MANA') : `${Math.ceil(cooldown / 1000)}S`, { ...box, y: box.y + 15, h: 12 }, ready || active ? '#ffffff' : '#8e9ac8');
    });
  }

  // Habilidades: apagado = guardadas; aceso = atacando sem parar
  drawSkills(t, box) {
    const on = this.game.skillSystem.enabled;
    const pulse = on && Math.sin(t * 9) > 0;
    this.panel(box, this.pressed === 'skills' ? DOWN : on ? { line: pulse ? '#ffffff' : '#ff8a3c', side: '#a83a18', a: '#8a2414', b: '#741c10' } : DIM, 6);
    if (on) for (let i = 0; i < 9; i++) { // faíscas subindo
      const rise = (t * 0.9 + i / 9) % 1;
      this.rect(box.x + 7 + (i * 11) % 30 + Math.sin(t * 5 + i) * 1.5, box.y + box.h - 6 - rise * 32, 1, 1, rise < 0.5 ? '#ffd23f' : '#ff8a3c');
    }
    this.bitmap(SWORDS, { ...box, h: 32 }, on ? '#ffffff' : '#8e9ac8', 2);
    this.center(on ? 'ATIVO' : 'PARADO', { ...box, y: box.y + 31, h: 11 }, on ? '#ffe14a' : '#8e9ac8');
  }

  // Habilidade de ligar: acesa, o botão pega fogo por baixo
  drawFlame(t, box, { id, on: lit, charges, held }, button) {
    const on = lit && !held; // em pausa: continua ligado, mas apagado até o movimento acabar
    const beat = on && Math.sin(t * 9) > 0;
    this.panel(box, this.pressed === button ? DOWN : on ? { line: beat ? '#fff0a0' : '#ff8a2a', side: '#a83a18', a: '#7a1e10', b: '#64180c' } : DIM, 5);
    if (on) for (let i = 2; i < box.w - 7; i++) {
      const tall = 4 + Math.sin(i * 0.9 + t * 11) * 2.5 + Math.sin(i * 0.37 - t * 7) * 3;
      for (let h = 0; h < tall; h++) this.rect(box.x + 2 + i, box.y + box.h - 3 - h, 1, 1, h < tall * 0.35 ? '#ffe14a' : h < tall * 0.7 ? '#ff8a2a' : '#c8341a');
    }
    const big = box.h > 40;
    this.bitmap(SKILL_ICONS[id], { ...box, h: big ? 32 : 19 }, on ? '#ffffff' : '#8e9ac8', big ? 2 : 1);
    for (let i = 0; on && i < charges; i++) this.rect(box.x + 6 + i * 4, box.y + 2, 3, 2, i % 2 ? '#fff4c0' : '#ffb040'); // as cargas do feixe; a de tom claro dá mais um alvo
    this.center(on ? 'ACESO' : lit ? 'PAUSA' : 'LIGAR', { ...box, y: box.y + (big ? 31 : 17), h: 11 }, on ? '#ffe14a' : '#8e9ac8');
  }

  drawMove(t, box) {
    const { unlocked, selected, option, cooldown, cooldownRemaining, sprinting, stunned } = this.game.mobility.getState();
    const waiting = cooldownRemaining > 0;
    const ready = unlocked && !waiting && !stunned;
    const blink = unlocked && !selected && Math.floor(t * 3) % 2;
    const look = this.pressed === 'move' ? DOWN : sprinting ? { line: '#ffffff', side: '#ffd23f', a: '#8a6a18', b: '#7a5c12' }
      : ready ? { line: blink ? '#ffffff' : '#ff3fd0', side: '#8a2474', a: '#24103a', b: '#1e0c32' } : DIM;
    this.panel(box, look, 5);
    if (waiting) { // enche de baixo para cima
      const tall = Math.round((box.h - 2) * (1 - cooldownRemaining / cooldown));
      this.context.globalAlpha = 0.5;
      for (let row = 0; row < tall; row++) this.rect(box.x + 1 + Math.round(5 * (row + 1) / box.h), box.y + box.h - 2 - row, box.w - 7, 1, '#8a2474');
      this.context.globalAlpha = 1;
    }
    this.bitmap(MOVES[!unlocked ? 'lock' : selected ?? 'choose'], { ...box, h: 26 }, ready ? '#ffffff' : '#8e9ac8', 2);
    const label = !unlocked ? `NV ${MOBILITY_UNLOCK_LEVEL}` : !selected ? 'NOVO' : stunned ? 'CAÍDO' : sprinting ? 'PARAR'
      : waiting ? `${Math.ceil(cooldownRemaining / 1000)}S` : option.short.toUpperCase();
    const width = textWidth(label);
    this.text(label, Math.round(box.x + (box.w - width) / 2), box.y + box.h - 11, '#ffffff');
  }

  drawPick(t) {
    const { nearest } = this.game.ground;
    this.buttons.pick.hidden = !nearest;
    if (!nearest) return;
    this.onButton('pick', (box) => {
      this.panel(box, this.pressed === 'pick' ? DOWN : { ...LOOK, line: nearest.color, side: nearest.color }, 4);
      this.center('PEGAR', { ...box, h: 16 }, '#ffffff');
      const name = nearest.name.toUpperCase();
      const room = Math.floor((box.w - 12) / 6);
      // Nome comprido vai passando
      const start = name.length > room ? Math.floor(t * 4) % (name.length + 3) : 0;
      const shown = name.length > room ? `${name}   ${name}`.slice(start, start + room) : name;
      this.text(shown, box.x + Math.round((box.w - textWidth(shown)) / 2), box.y + 17, nearest.color);
    });
  }

  // Quem está na mira: nome, raridade e vida, no alto da tela
  drawFocus(t, delta, bossShown) {
    const enemy = this.game.enemySystem.getFocus();
    if (!enemy) { this.focused = null; return; }
    if (this.focused !== enemy) { this.focused = enemy; delete this.trails.focus; }
    const { type } = enemy;
    const rank = RANKS[type.category] ?? RANKS.common;
    const { boss, middle } = this.layout;
    const y = bossShown ? boss.y + boss.h + 8 : this.layout.focusY;
    const tag = type.boss ? 'BOSS' : rank.name;
    const w = Math.max(104, textWidth(type.name) + 16);
    const box = { x: Math.round(middle - w / 2), y: y + 10, w, h: 7 };
    const ratio = enemy.hp / type.hp;
    this.text(type.name, Math.round(middle - textWidth(type.name) / 2), y, rank.color);
    this.bar(box, ratio, TONES.boss, { trail: this.trail('focus', ratio, delta) });
    if (enemy.maxShield > 0) this.shieldOver(box, enemy.shield / enemy.maxShield);
    this.border(box, rank.color);
    const label = Math.round(middle - textWidth(tag) / 2);
    if (type.boss) this.rect(label - 4, y + 19, textWidth(tag) + 8, 10, '#7a2a12');
    this.text(tag, label, y + 21, type.boss ? '#ffe0b0' : rank.color);
    // Os modificadores, só por escrito. O bando do raro não mostra os que herdou
    if (enemy.share === 1) getModLines(enemy).forEach((line, i) => this.text(line, Math.round(middle - textWidth(line) / 2), y + 32 + i * 10, '#e8c8ff'));
    if (type.category === 'unique' && Math.floor(t * 6) % 9 === 0) this.border(box, '#ffffff');
  }

  // Chefe de fase e Uber. Devolve se há barra na tela.
  drawBoss(t, delta) {
    const enemy = this.game.enemySystem.getMainBoss();
    if (enemy && enemy !== this.boss?.enemy) { this.boss = { enemy }; delete this.trails.boss; }
    if (!this.boss) return false;
    const { boss } = this;
    if (enemy) Object.assign(boss, { hp: enemy.hp, shield: enemy.shield, forming: 1 - enemy.invulnerable / BOSS_INTRO });
    else {
      boss.endAt ??= t;
      if (t - boss.endAt > BREAK) { this.boss = null; return false; }
      boss.hp = 0;
      boss.shield = 0;
    }
    const { type, maxShield } = boss.enemy;
    const { boss: style } = type;
    const { boss: box, middle } = this.layout;
    const broken = boss.endAt === undefined ? 0 : (t - boss.endAt) / BREAK;
    const shake = broken ? Math.round(Math.sin(t * 70) * 3 * (1 - broken)) : 0;
    const place = { ...box, x: box.x + shake };
    // Forma: a borda abre do meio, depois a vida enche e por fim o escudo
    const p = broken ? 1 - broken : boss.forming;
    const step = (from, to) => Math.min(1, Math.max(0, (p - from) / (to - from)));
    const open = step(0, 0.45);
    const inner = Math.round(place.w * open);
    const left = place.x + Math.round((place.w - inner) / 2);
    this.rect(left, place.y, inner, place.h, '#0c0a1a');

    const full = broken ? 0 : step(0.35, 0.8);
    const row = (r) => (r === 0 ? 0 : r > place.h * 0.6 ? 2 : 1);
    const strip = (ratio, tones) => { for (let r = 0; r < place.h; r++) this.rect(place.x, place.y + r, place.w * ratio, 1, tones[row(r)]); };
    if (style.layers) {
      const layer = getLifeLayer(boss.hp * full, type.hp, style.layers);
      strip(open, TONES[layer.under]);
      if (this.layerLeft !== layer.left) { this.layerLeft = layer.left; delete this.trails.boss; }
      const trail = this.trail('boss', layer.ratio, delta);
      if (full === 1 && trail > layer.ratio) strip(trail, ['#ffffff', '#ffe9ec', '#e0b8c0']);
      strip(layer.ratio, TONES[layer.color]);
      if (layer.left > 1 && !broken) this.text(`X${layer.left}`, place.x + place.w - 14, place.y + place.h + 5, '#ffffff');
    } else {
      const ratio = boss.hp / type.hp * full;
      const trail = this.trail('boss', ratio, delta);
      if (full === 1 && trail > ratio) strip(trail, ['#ffffff', '#ffe9ec', '#e0b8c0']);
      strip(ratio, TONES.boss);
    }
    // Só quem tem Escudo mostra; acabou, volta a aparecer a vida
    if (maxShield > 0 && boss.shield > 0) drawShield(this, place, boss.shield / maxShield * step(0.75, 1));
    if (open > 0) drawFrame(this, style.frame, place, t, open);

    // O nome aparece letra por letra
    const name = type.name.slice(0, Math.ceil(type.name.length * (broken ? 1 : step(0.1, 0.7))));
    const nameW = textWidth(type.name); // pequeno, para não tampar a luta
    if (!broken || Math.floor(t * 14) % 2) this.text(name, Math.round(middle - nameW / 2) + shake, place.y - 17, style.color);
    if (p < 1 && !broken && t % 0.7 < 0.35) { // invencível: pulsa enquanto se forma
      this.context.globalAlpha = 0.25;
      this.rect(left, place.y, inner, place.h, '#ffffff');
      this.context.globalAlpha = 1;
    }
    return true;
  }

  drawLevelUp(t) {
    if (!this.levelUp) return;
    const p = (t - this.levelUp.at) / LEVEL_UP;
    if (p >= 1) { this.levelUp = null; return; }
    const text = `NÍVEL ${this.levelUp.level}`;
    const size = p < 0.08 ? 2 : 3;
    this.context.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1;
    this.text(text, Math.round(this.layout.middle - textWidth(text) * size / 2), Math.round(this.layout.height * 0.3 - Math.max(0, p - 0.6) * 20), Math.floor(t * 10) % 2 && p < 0.4 ? '#ffffff' : '#d9a0ff', size);
    this.context.globalAlpha = 1;
  }

  drawJoystick() {
    const view = this.joystick?.view;
    if (!view) return;
    const p = this.pixel;
    const [x, y, kx, ky] = [view.x, view.y, view.knobX, view.knobY].map((value) => value / p);
    const ring = (cx, cy, radius, size, color) => {
      const dots = Math.round(radius * 5);
      for (let i = 0; i < dots; i++) this.rect(cx + Math.cos(i / dots * Math.PI * 2) * radius - size / 2, cy + Math.sin(i / dots * Math.PI * 2) * radius - size / 2, size, size, color);
    };
    this.context.globalAlpha = 0.55;
    ring(x, y, view.radius / p, 1, '#8ae0ff');
    ring(x, y, view.radius / p - 2, 1, '#2a4a8a');
    const r = view.knob / p;
    for (let row = -Math.floor(r); row <= r; row++) {
      const half = Math.sqrt(r * r - row * row);
      this.rect(kx - half, ky + row, half * 2, 1, row < -r * 0.4 ? '#ffffff' : row > r * 0.4 ? '#5a78b8' : '#a8c4f0');
    }
    this.context.globalAlpha = 1;
  }
}
