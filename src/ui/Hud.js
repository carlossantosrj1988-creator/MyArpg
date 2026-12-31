import { POTIONS } from '../config/potions.js';
import { MOBILITY_UNLOCK_LEVEL } from '../config/mobility.js';
import { BOSS_INTRO } from '../config/bosses.js';
import { PixelPen } from '../title/PixelPen.js';
import { getPixelSize } from '../title/PixelScreen.js';
import { textWidth } from '../title/pixelFont.js';
import { getLifeLayer } from './lifeLayers.js';
import { drawFrame, drawShield } from './bossFrames.js';

// HUD da partida, no mesmo pixel das telas: um canvas só de desenho e, por cima, botões invisíveis.
// Só os botões recebem toque; o resto deixa o dedo passar para o joystick e as habilidades.
const FRAME = 1000 / 30;
const LEVEL_UP = 1.6;
const BREAK = 0.8; // a barra do chefe se desfaz quando ele cai
const TONES = { // claro, meio e escuro
  life: ['#ff9aa4', '#e0283c', '#8e1024'], mana: ['#9ac4ff', '#2f6fe8', '#143c9a'], xp: ['#dcb0ff', '#9a4bff', '#5a1fb0'],
  enemy: ['#c4f0a0', '#6abe3c', '#357a24'], boss: ['#ff8a80', '#cc1f2e', '#6e0c1c'],
  red: ['#7a1420', '#5a0c18', '#3a0610'], yellow: ['#fff2a0', '#ffd23f', '#b8841c'], orange: ['#ffc890', '#ff8a3c', '#a84a18'],
  green: ['#c4ffb0', '#4ed04a', '#1f7a30'], cyan: ['#c0fbff', '#2fd0e0', '#157888'], blue: ['#b0ccff', '#3f7bf0', '#1c3f9a'],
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
const ICONS = {
  lock: ['...###...', '..#...#..', '..#...#..', '.#######.', '.#######.', '.###.###.', '.###.###.', '.#######.'],
  choose: ['#...#....', '##..##...', '###.###..', '####.###.', '#####.###', '####.###.', '###.###..', '##..##...', '#...#....'],
  roll: ['...####..', '..#....#.', '.#......#', '.#..##..#', '.#..##..#', '.#.......', '..#...#.#', '...###..#', '.......##'],
  teleport: ['.....##..', '....##...', '...##....', '..#####..', '....##...', '...##....', '..##.....', '..#......'],
  sprint: ['....##...', '....##...', '..####...', '.#.##.##.', '...##....', '...###...', '..#...#..', '.#....#..', '......##.']
};
const number = (value) => (Math.floor(value * 10 + 1e-6) / 10).toLocaleString('pt-BR');

export class Hud extends PixelPen {
  // actions: { status, items, passives, chooseMobility, useMobility, pickUp, leave }. joystick: só para desenhar
  constructor(scene, game, passiveTree, actions, joystick) {
    super();
    Object.assign(this, { game, passiveTree, joystick });
    this.stats = game.player.stats;
    this.lastDraw = 0;
    this.trails = {}; // rastro do dano em cada barra
    this.pressed = null;

    this.root = document.createElement('div');
    this.root.className = 'hud';
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.root.appendChild(this.canvas);
    this.buttons = {};
    const add = (id, label, type, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = id;
      button.setAttribute('aria-label', label);
      this.bind(button, id, type, action);
      this.root.appendChild(button);
      this.buttons[id] = button;
      return button;
    };
    // Poção, pegar e movimento agem ao encostar o dedo; os menus, ao soltar
    add('status', 'Status', 'pointerup', actions.status);
    add('items', 'Itens', 'pointerup', actions.items);
    add('passives', 'Árvore de passivas', 'pointerup', actions.passives);
    add('leave', 'Voltar à base', 'pointerup', actions.leave);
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

    document.getElementById('game').appendChild(this.root);
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.resize();

    const levelUp = (level) => { this.levelUp = { level, at: performance.now() / 1000 }; };
    game.events.on('level-up', levelUp);
    scene.events.on('pause', () => this.setVisible(false)); // Game Over
    scene.events.on('resume', () => this.setVisible(true));
    scene.events.once('shutdown', () => {
      game.events.off('level-up', levelUp);
      window.removeEventListener('resize', this.onResize);
      this.root.remove();
    });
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
    const wide = clientWidth > clientHeight;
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
    const lifeW = wide ? 116 : Math.min(118, width - left - right - 40);
    const menuW = wide ? 43 : Math.floor((width - left - right - 8) / 4);
    const menuX = wide ? width - right - 4 - menuW * 4 : x;
    const menuY = wide ? y : y + 31;
    const middle = left + (width - left - right) / 2;
    const bossW = Math.min(wide ? 230 : 250, width - left - right - 26);
    const low = height - bottom;
    this.layout = {
      width, height, low, middle,
      level: { x, y, w: 25, h: 26 },
      life: { x: x + 29, y: y + 1, w: lifeW, h: 12 },
      mana: { x: x + 29, y: y + 16, w: Math.round(lifeW * 0.8), h: 9 },
      status: { x: menuX, y: menuY, w: menuW - 1, h: 17 }, items: { x: menuX + menuW, y: menuY, w: menuW - 1, h: 17 },
      passives: { x: menuX + menuW * 2, y: menuY, w: menuW - 1, h: 17 }, leave: { x: menuX + menuW * 3, y: menuY, w: menuW - 1, h: 17 },
      boss: { x: Math.round(middle - bossW / 2), y: (wide ? y + 41 : menuY + 46), w: bossW, h: 11 },
      focusY: wide ? y + 30 : menuY + 24,
      move: { x: width - right - 44, y: Math.round(height * 0.48) - 19, w: 38, h: 38 },
      pick: { x: width - right - 84, y: low - (wide ? 44 : 82), w: 78, h: 30 },
      xp: { x: 0, y: low - 4, w: width, h: 4 }
    };
    const potionW = 54;
    this.layout.lifePotion = { x: Math.round(middle - potionW - 2), y: low - 40, w: potionW, h: 31 };
    this.layout.manaPotion = { x: Math.round(middle + 2), y: low - 40, w: potionW, h: 31 };
    for (const [id, box] of Object.entries({
      status: this.layout.status, items: this.layout.items, passives: this.layout.passives, leave: this.layout.leave,
      life: this.layout.lifePotion, mana: this.layout.manaPotion, pick: this.layout.pick, move: this.layout.move
    })) {
      // O dedo precisa de uns 44 px de altura, mesmo quando o desenho é menor
      const extra = Math.max(0, 44 - box.h * p) / 2;
      Object.assign(this.buttons[id].style, {
        left: `${box.x * p}px`, top: `${Math.max(0, box.y * p - extra)}px`, width: `${box.w * p}px`, height: `${box.h * p + extra * 2}px`
      });
    }
  }

  update() {
    const now = performance.now();
    if (this.root.hidden || now - this.lastDraw < FRAME - 3) return;
    const delta = Math.min(0.1, (now - this.lastDraw) / 1000);
    this.lastDraw = now;
    const t = now / 1000;
    this.context.clearRect(0, 0, this.layout.width, this.layout.height);
    this.drawJoystick();
    this.drawPlayer(t, delta);
    this.drawMenu(t);
    this.drawPotions(t);
    this.drawMove(t);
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
    this.center('NV', { ...level, h: 12 }, '#d9b8ff');
    this.center(String(this.game.experience.level), { ...level, y: level.y + 11, h: 13 }, '#ffffff');

    const low = lifeRatio <= 0.3 && Math.floor(t * 5) % 2;
    this.bar(lifeBox, lifeRatio, TONES.life, { trail: this.trail('life', lifeRatio, delta) });
    const shield = energyShield.maxHp > 0 ? energyShield.hp / energyShield.maxHp : 0;
    this.shieldOver(lifeBox, shield);
    this.border(lifeBox, low ? '#ffffff' : shield > 0 ? '#8ae0ff' : '#ff5a70');
    this.text(`${number(life.hp)}/${number(life.maxHp)}`, lifeBox.x + 6, lifeBox.y + 3, '#ffffff');
    if (shield > 0) {
      const text = `+${Math.floor(energyShield.hp)}`;
      this.text(text, lifeBox.x + lifeBox.w - textWidth(text) - 5, lifeBox.y + 3, '#d8f8ff');
    }
    this.bar(manaBox, mana.maxHp > 0 ? mana.hp / mana.maxHp : 0, TONES.mana);
    this.border(manaBox, '#5c95ff');
    this.text(`${number(mana.hp)}/${number(mana.maxHp)}`, manaBox.x + 6, manaBox.y + 1, '#ffffff');

    const { experience, experienceToNextLevel } = this.game.experience.snapshot();
    const total = experience + experienceToNextLevel;
    this.rect(0, xp.y - 1, xp.w, 1, '#4a2a80');
    this.bar(xp, total > 0 ? experience / total : 1, TONES.xp, { slant: 0 });
  }

  drawMenu(t) {
    const { inventory } = this.game;
    const points = this.passiveTree.freePoints();
    for (const [id, label] of [['status', 'STATUS'], ['items', 'ITENS'], ['passives', 'ÁRVORE'], ['leave', 'BASE']]) {
      const box = this.layout[id];
      const glow = id === 'passives' && points > 0 && Math.floor(t * 2.5) % 2;
      this.panel(box, this.pressed === id ? DOWN : glow ? { ...LOOK, line: '#ffd23f', side: '#8a6a28' } : LOOK, 3);
      this.center(label, box, '#ffffff');
    }
    // Quanto da mochila já encheu, no pé do botão
    const { x, y, w, h } = this.layout.items;
    const full = inventory.items.length / inventory.capacity;
    this.rect(x + 2, y + h - 3, (w - 6) * full, 2, full >= 1 ? '#ff3b55' : '#ffd23f');
    if (points > 0) {
      const box = this.layout.passives;
      const text = String(points);
      this.rect(box.x + box.w - textWidth(text) - 4, box.y - 4, textWidth(text) + 5, 10, '#ffd23f');
      this.text(text, box.x + box.w - textWidth(text) - 1, box.y - 3, '#ffffff');
    }
  }

  drawPotions() {
    for (const [type, box, tones, line] of [['life', this.layout.lifePotion, TONES.life, '#ff3b55'], ['mana', this.layout.manaPotion, TONES.mana, '#3f86ff']]) {
      const { charges, cooldown, remaining, active } = this.game.potions.getState(type);
      const refill = POTIONS.rechargeTime - POTIONS.duration;
      const fill = active ? remaining / POTIONS.duration : charges > 0 ? 1 : Math.max(0, 1 - cooldown / refill);
      const ready = charges > 0 && !active;
      this.panel(box, this.pressed === type ? DOWN : ready || active ? { line, side: line, a: '#12153a', b: '#0e102e' } : DIM, 4);
      // Seringa: o êmbolo acompanha o líquido
      const x = box.x + 6;
      const y = box.y + 5;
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
      this.rect(x + 34 + Math.round(wide / 5), y + 1, 2, 7, '#dbe4ff');
      this.center(active ? 'USANDO' : ready ? (type === 'life' ? 'VIDA' : 'MANA') : `${Math.ceil(cooldown / 1000)}S`, { ...box, y: box.y + 17, h: 12 }, ready || active ? '#ffffff' : '#8e9ac8');
    }
  }

  drawMove(t) {
    const { unlocked, selected, option, cooldownRemaining, sprinting, stunned } = this.game.mobility.getState();
    const box = this.layout.move;
    const waiting = cooldownRemaining > 0;
    const ready = unlocked && !waiting && !stunned;
    const blink = unlocked && !selected && Math.floor(t * 3) % 2;
    const look = this.pressed === 'move' ? DOWN : sprinting ? { line: '#ffffff', side: '#ffd23f', a: '#8a6a18', b: '#7a5c12' }
      : ready ? { line: blink ? '#ffffff' : '#ff3fd0', side: '#8a2474', a: '#24103a', b: '#1e0c32' } : DIM;
    this.panel(box, look, 5);
    if (waiting) { // enche de baixo para cima
      const tall = Math.round((box.h - 2) * (1 - cooldownRemaining / option.cooldown));
      this.context.globalAlpha = 0.5;
      for (let row = 0; row < tall; row++) this.rect(box.x + 1 + Math.round(5 * (row + 1) / box.h), box.y + box.h - 2 - row, box.w - 7, 1, '#8a2474');
      this.context.globalAlpha = 1;
    }
    const icon = ICONS[!unlocked ? 'lock' : selected ?? 'choose'];
    icon.forEach((line, row) => [...line].forEach((key, column) => {
      if (key === '#') this.rect(box.x + 10 + column * 2, box.y + 5 + row * 2, 2, 2, ready ? '#ffffff' : '#8e9ac8');
    }));
    const label = !unlocked ? `NV ${MOBILITY_UNLOCK_LEVEL}` : !selected ? 'ESCOLHER' : stunned ? 'CAÍDO' : sprinting ? 'PARAR'
      : waiting ? `${Math.ceil(cooldownRemaining / 1000)}S` : option.short.toUpperCase();
    const width = textWidth(label);
    this.text(label, Math.min(this.layout.width - width - 3, Math.round(box.x + (box.w - width) / 2)), box.y + box.h - 11, '#ffffff');
  }

  drawPick(t) {
    const { nearest } = this.game.ground;
    this.buttons.pick.hidden = !nearest;
    if (!nearest) return;
    const box = this.layout.pick;
    this.panel(box, this.pressed === 'pick' ? DOWN : { ...LOOK, line: nearest.color, side: nearest.color }, 4);
    this.center('PEGAR', { ...box, h: 16 }, '#ffffff');
    const name = nearest.name.toUpperCase();
    const room = Math.floor((box.w - 12) / 6);
    // Nome comprido vai passando
    const start = name.length > room ? Math.floor(t * 4) % (name.length + 3) : 0;
    const shown = name.length > room ? `${name}   ${name}`.slice(start, start + room) : name;
    this.text(shown, box.x + Math.round((box.w - textWidth(shown)) / 2), box.y + 17, nearest.color);
  }

  // Quem está na mira: nome, raridade e vida, no alto da tela
  drawFocus(t, delta, bossShown) {
    const enemy = this.game.enemySystem.getFocus();
    if (!enemy) { this.focused = null; return; }
    if (this.focused !== enemy) { this.focused = enemy; delete this.trails.focus; }
    const { type } = enemy;
    const rank = RANKS[type.category] ?? RANKS.common;
    const { boss, middle } = this.layout;
    const y = bossShown ? boss.y + boss.h + (this.layout.width > this.layout.height ? 7 : 17) : this.layout.focusY;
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
    if (maxShield > 0) drawShield(this, style.shieldStyle, place, boss.shield / maxShield * step(0.75, 1), t);
    if (open > 0) drawFrame(this, style.frame, place, t, open);

    // O nome aparece letra por letra
    const name = type.name.slice(0, Math.ceil(type.name.length * (broken ? 1 : step(0.1, 0.7))));
    // Deitado sobra pouca altura: o nome fica pequeno para não tampar a luta
    const size = this.layout.width < this.layout.height && textWidth(type.name) * 2 <= place.w ? 2 : 1;
    const nameW = textWidth(type.name) * size;
    if (!broken || Math.floor(t * 14) % 2) this.text(name, Math.round(middle - nameW / 2) + shake, place.y - (size === 2 ? 25 : 18), style.color, size);
    if (p < 1 && !broken && Math.floor(t * 16) % 2) { // invencível: pisca enquanto se forma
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
