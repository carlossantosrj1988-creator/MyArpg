import {
  MODES, OPEN_AT_START, STAGE_CONFIG, BOSS_COUNT, STAGE_VIEWS, getPlace, getBoss, getStageLevel, getSurvivalSeconds
} from '../config/stages.js';
import { getStonePay, shortStoneMod } from '../items/stoneMods.js';
import { StoneSocket } from './StoneSocket.js';
import { getPhaseMonsterLevel } from '../config/phaseStones.js';
import { PlaneRenderer } from './PlaneRenderer.js';
import { PixelScreen, OFF, ON, inside, wrap } from './PixelScreen.js';
import { textWidth } from './pixelFont.js';
import { ArcadeSound } from './arcadeSound.js';

const CHANGE = 0.44; // fecha na primeira metade, abre na segunda
const LEAVE = 0.9;
const INFINITE = { view: null, color: '#c98aff', name: 'O INFINITO', about: 'UM LABIRINTO SEM FIM. VOCÊ ESCOLHE O CAMINHO.', story: 'NINGUÉM VOLTOU PARA DIZER ONDE ACABA.' };
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const look = { line: '#5a4ea0', side: '#3a3470', a: '#171038', b: '#120c2e' };

// Escolha do lugar, um por vez, como carro no Need for Speed: a imagem viva grande, o que tem lá
// e a mensagem da história. FASE, TEMPO e CHEFE usam a mesma tela.
export class StageScreen extends PixelScreen {
  // stones: as pedras que o personagem carrega. onEnter({ phase, hard, level, stone }): chamado com a tela já preta. onBack(): volta à base
  constructor({ unlocked = OPEN_AT_START, last = null, stones, onEnter, onBack }) {
    super('stage-screen');
    Object.assign(this, { unlocked, onEnter, onBack });
    this.mode = 0;
    this.socket = new StoneSocket(this, stones);
    this.places = [last?.phase ?? 1, last?.phase ?? 1, 1, 1]; // onde parou em cada modo
    if (this.places[0] > unlocked) this.unlocked = STAGE_CONFIG.count; // veio do botão de teste
    this.hard = last?.hard ?? false;
    this.sound = new ArcadeSound();
    this.open();
    this.describe();
    PlaneRenderer.stages().then((views) => {
      if (this.closed) return views.dispose();
      this.views = views;
      this.resize();
      this.openedAt = this.time;
    }).catch((error) => { console.warn('Fases sem o 3D:', error); this.openedAt = this.time; });
  }

  get id() { return MODES[this.mode].id; }
  get number() { return this.places[this.mode]; }
  get count() { return { stage: STAGE_CONFIG.count, survival: STAGE_CONFIG.count, boss: BOSS_COUNT, infinite: 1 }[this.id]; }
  get place() {
    if (this.id === 'infinite') return INFINITE;
    return this.id === 'boss' ? getBoss(this.number) : getPlace(this.number, this.hard);
  }
  // Com a pedra, o nível sobe o tier dela
  get level() { return getPhaseMonsterLevel(getStageLevel(this.number, this.hard), this.socket.stone?.tier ?? 0).cappedLevel; }
  get locked() { return (this.id === 'stage' || this.id === 'survival') && this.number > this.unlocked; }

  arrange(width, height, wide) {
    const w = wide ? Math.min(width - 12, 420) : width - 10;
    const x = Math.round((width - w) / 2);
    const top = wide ? 5 : 12;
    const tabH = wide ? 16 : 22;
    const spare = (w + 2 - MODES.reduce((total, { name }) => total + textWidth(name), 0)) / MODES.length;
    let tabX = x;
    const modes = MODES.map(({ name }) => {
      const box = { x: Math.round(tabX), y: top, w: Math.round(textWidth(name) + spare - 2), h: tabH };
      tabX += textWidth(name) + spare;
      return box;
    });
    const viewY = top + tabH + 4;
    const low = wide && height < 170; // barra do navegador aberta: sobra pouca altura
    const sideW = low ? 172 : wide ? 146 : w;
    const buttonH = low ? 18 : wide ? 24 : 27;
    const view = { x, y: viewY, w: wide ? w - sideW - 4 : w, h: wide ? height - viewY - 14 : Math.max(110, Math.min(height - viewY - buttonH * 2 - 122, 215)) };
    const infoX = wide ? x + w - sideW : x;
    const stripY = view.y + view.h + 3;
    const infoY = wide ? viewY : stripY + 10;
    const enterY = wide ? height - buttonH - 6 : height - buttonH - 12;
    const levelY = enterY - buttonH - 3;
    const half = Math.round(sideW / 2) - 1;
    this.layout = {
      width, height, wide, modes, view,
      back: { x: view.x + 12, y: view.y + 5, w: 26, h: 16 },
      test: { x: view.x + view.w - 48, y: view.y + 5, w: 42, h: 14 },
      previous: { x: view.x + 5, y: view.y + (view.h >> 1) - 16, w: 24, h: 32 },
      next: { x: view.x + view.w - 29, y: view.y + (view.h >> 1) - 16, w: 24, h: 32 },
      strip: { x: view.x + 5, y: stripY, w: view.w - 10, h: 6 },
      info: { x: infoX, y: infoY, w: sideW, h: levelY - infoY - 4 },
      easy: { x: infoX, y: levelY, w: half, h: buttonH }, hard: { x: infoX + half + 2, y: levelY, w: half, h: buttonH },
      enter: { x: infoX, y: enterY, w: sideW, h: buttonH }
    };
    this.socket.arrange(view, { x, y: viewY, w, h: height - viewY - 5 });
    this.views?.resize(view.w, view.h, 8);
  }

  getPadSpots() {
    if (this.leaving !== undefined) return [];
    const { socket } = this;
    if (socket.picking) return [...socket.fitting.map((_, i) => ({ ...socket.cell(i), key: `stone${i}` })), { ...socket.close, key: 'shut' }];
    const { back, modes, previous, next, easy, hard, enter } = this.layout;
    const keyed = (boxes) => Object.entries(boxes).map(([key, box]) => ({ ...box, key }));
    return [{ ...enter, key: 'enter', home: true }, ...modes.map((box, i) => ({ ...box, key: `mode${i}` })), ...keyed({ previous, next, back }), ...(this.hasLevels ? keyed({ easy, hard }) : []), { ...socket.box, key: 'socket' }];
  }
  padSide(step) { this.swipe(step); }

  touch(x, y) {
    if (this.leaving !== undefined) return;
    this.sound.start();
    const { back, modes, view, previous, next, strip, easy, hard, enter, test } = this.layout;
    if (this.changing === undefined && this.socket.touch(x, y)) return;
    if (inside(x, y, back, 3)) return this.goBack();
    const mode = modes.findIndex((box) => inside(x, y, box, 1));
    if (mode >= 0) return this.change({ mode });
    if (this.id !== 'boss' && this.id !== 'infinite' && inside(x, y, test, 3)) {
      this.unlocked = this.unlocked > OPEN_AT_START ? OPEN_AT_START : STAGE_CONFIG.count;
      this.sound.tap();
      return;
    }
    if (inside(x, y, previous, 6)) return this.swipe(-1);
    if (inside(x, y, next, 6)) return this.swipe(1);
    if (inside(x, y, strip, 5)) return this.change({ number: Math.min(this.count, Math.max(1, Math.ceil((x - strip.x) / strip.w * this.count))) });
    if (this.hasLevels && inside(x, y, easy)) return this.setHard(false);
    if (this.hasLevels && inside(x, y, hard)) return this.setHard(true);
    if (inside(x, y, enter) || inside(x, y, view)) this.enter();
  }

  get hasLevels() { return this.id === 'stage' || this.id === 'survival'; }

  swipe(step) {
    if (this.leaving !== undefined || this.socket.picking || this.count < 2) return;
    this.sound.start();
    this.change({ number: (this.number - 1 + step + this.count) % this.count + 1 });
  }

  key(key) {
    if (this.leaving !== undefined) return;
    if (this.socket.picking) { if (key === 'Escape') this.socket.picking = false; return; }
    if (key === 'ArrowLeft') this.swipe(-1);
    else if (key === 'ArrowRight') this.swipe(1);
    else if (key === 'ArrowUp' || key === 'ArrowDown') this.setHard(key === 'ArrowUp');
    else if (key === 'Tab') this.change({ mode: (this.mode + 1) % MODES.length });
    else if (key === 'Enter') this.enter();
    else if (key === 'Escape') this.goBack();
  }

  change(target) {
    if (this.changing !== undefined || (target.mode ?? this.mode) === this.mode && (target.number ?? this.number) === this.number) return;
    this.target = target;
    this.changing = this.time;
    this.sound.swap();
  }

  setHard(hard) {
    if (!this.hasLevels || hard === this.hard) return;
    this.hard = hard;
    this.sound.tap();
    this.describe();
  }

  // Por que ainda não dá para entrar. Vazio = dá
  get problem() {
    if (this.locked) return 'FECHADA';
    return this.id === 'stage' ? '' : 'EM BREVE';
  }

  enter() {
    if (this.changing !== undefined) return;
    if (this.problem) { this.refusedAt = this.time; this.sound.refuse(); return; }
    this.leaving = this.time;
    this.sound.heart();
  }

  goBack() {
    this.sound.tap();
    this.close();
    this.views?.dispose();
    this.onBack();
  }

  describe() {
    const { name, about, story } = this.place;
    this.root.setAttribute('aria-label', `${MODES[this.mode].name}. ${name}. ${about} ${story}`);
  }

  draw(t) {
    const { context: c, layout } = this;
    const { width, height, view } = layout;
    let open = this.openedAt === undefined ? 0 : Math.min(1, Math.max(0, t - this.openedAt) / 0.3);
    if (this.changing !== undefined) {
      const p = (t - this.changing) / CHANGE;
      if (p >= 0.5 && this.target) {
        this.mode = this.target.mode ?? this.mode;
        if (this.target.number) this.places[this.mode] = this.target.number;
        this.target = null;
        this.describe();
      }
      open = Math.min(1, Math.abs(p - 0.5) * 2);
      if (p >= 1) this.changing = undefined;
    }
    const { place, locked } = this;
    c.globalAlpha = 1;
    c.fillStyle = '#07041a';
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 4 ? '#2a2458' : place.color;
      c.fillRect(Math.floor(((i * 67 - t * (5 + i % 5 * 4)) % width + width) % width), (i * 47) % height, 1 + Math.round((1 - open) * 24), 1);
    }
    layout.modes.forEach((box, i) => {
      const on = i === this.mode;
      this.panel(box, on ? { ...ON, line: place.color } : look, 3);
      this.center(MODES[i].name, box, on ? '#ffffff' : '#8e86c8');
    });
    this.drawView(t, open);
    this.drawStrip(t);
    this.drawInfo();
    if (this.hasLevels) for (const [box, label, on, line] of [[layout.easy, 'NORMAL', !this.hard, '#1fff3c'], [layout.hard, 'DIFÍCIL', this.hard, '#ff2e4a']]) {
      this.panel(box, on ? { ...ON, line } : look);
      this.center(label, box, on ? '#ffffff' : OFF.text);
    }
    const { problem } = this;
    const refused = t - (this.refusedAt ?? -9) < 0.6 && Math.floor(t * 12) % 2;
    this.panel(layout.enter, problem ? OFF : { ...ON, line: '#ffe14a', a: '#5a3a08', b: '#4c3006' });
    this.center(problem || 'ENTRAR', layout.enter, !problem || refused ? '#ffffff' : OFF.text);

    this.socket.drawPicker(t);
    if (this.leaving === undefined) return;
    const gone = t - this.leaving; // a imagem cresce, como se ele entrasse nela
    if (this.views && place.view) {
      const grow = 1 + gone * gone * 1.6;
      c.save();
      c.imageSmoothingEnabled = false;
      this.views.copy(c, STAGE_VIEWS[place.view], Math.round(view.x - view.w * (grow - 1) / 2), Math.round(view.y - view.h * (grow - 1) / 2), Math.round(view.w * grow), Math.round(view.h * grow));
      c.restore();
    }
    c.globalAlpha = Math.min(1, gone / (LEAVE - 0.15));
    c.fillStyle = '#000000';
    c.fillRect(0, 0, width, height);
    c.globalAlpha = 1;
    if (gone >= LEAVE && !this.closed) {
      this.close();
      this.views?.dispose();
      this.onEnter({ phase: this.number, hard: this.hard, level: this.level, stone: this.socket.stone });
    }
  }

  drawView(t, open) {
    const { context: c, views, place, locked, layout: { view, previous, next, test } } = this;
    const image = STAGE_VIEWS[place.view];
    if (views && image !== undefined) {
      views.open = views.open.map((_, i) => (i === image ? open : 0));
      views.flash = views.flash.map((_, i) => (i === image ? (1 - open) * 0.7 : 0));
      if (open > 0) {
        views.render(t, 'stand');
        views.copy(c, image, view.x, view.y);
      }
    } else if (this.openedAt === undefined) {
      const size = Math.round(view.w * (0.2 + 0.12 * Math.sin(t * 6)));
      c.fillStyle = '#e8f0ff';
      c.fillRect(Math.round(view.x + (view.w - size) / 2), view.y + (view.h >> 1), size, 1);
    } else this.drawUnknown(t, open);
    if (open === 1) {
      if (locked && image !== undefined) {
        c.fillStyle = 'rgba(5, 3, 18, .72)';
        c.fillRect(view.x + 9, view.y + 1, view.w - 18, view.h - 2);
      }
      if (locked) this.drawLock(view.x + view.w / 2, view.y + view.h / 2);
    }
    if (this.count > 1) {
      const nudge = Math.floor(t * 2.5) % 2;
      const glass = { line: '#ffffff', side: '#8e86c8', a: '#171038', b: '#120c2e' };
      this.panel(previous, glass, 4);
      this.panel(next, glass, 4);
      this.center('<', { ...previous, x: previous.x - nudge }, '#ffffff');
      this.center('>', { ...next, x: next.x + nudge }, '#ffffff');
    }
    this.socket.draw(t);
    const { back } = this.layout;
    this.panel(back, OFF, 3);
    this.center('X', back, '#ffffff');
    if (this.hasLevels) {
      this.panel(test, OFF, 3);
      this.center('TESTE', test, this.unlocked > OPEN_AT_START ? '#ffe14a' : OFF.text);
    }
  }

  // Lugar que ainda não existe: névoa. O Infinito: um labirinto com uma luz andando
  drawUnknown(t, open) {
    const { context: c, layout: { view }, place } = this;
    const tall = Math.round((view.h - 2) * open);
    const top = view.y + 1 + ((view.h - 2 - tall) >> 1);
    if (tall < 2) return;
    this.panel({ ...view, y: top - 1, h: tall + 2 }, { line: '#e8f0ff', side: '#e8f0ff', a: '#0c0822', b: '#0a071c' }, 8);
    if (open < 1) return;
    const infinite = this.id === 'infinite';
    const size = infinite ? 14 : 8;
    const step = Math.floor(t * 5);
    for (let row = 0; row * size + size < view.h - 5; row++) for (let column = 0; column * size < view.w - 26; column++) {
      const x = view.x + 13 + column * size;
      const y = view.y + 5 + row * size;
      if (x + size > view.x + view.w - 10) continue;
      const seed = Math.abs(Math.sin((column + (infinite ? Math.floor(t * 0.6) : 0)) * 127.1 + row * 311.7) * 43758.5) % 1;
      if (infinite) {
        c.fillStyle = seed < 0.12 ? place.color : '#3a2c74';
        if (seed < 0.5) c.fillRect(x, y, size, 2); else c.fillRect(x, y, 2, size);
        if (seed < 0.05 && step % 2) { c.fillStyle = '#ffffff'; c.fillRect(x + 6, y + 6, 3, 3); }
      } else {
        const cloud = Math.sin(column * 0.35 + t * 0.6) + Math.sin(row * 0.5 - t * 0.4 + column * 0.12);
        if (cloud + seed * 0.8 < 0.5) continue;
        c.fillStyle = cloud > 1.1 ? '#4a4280' : '#2a2458';
        c.fillRect(x + ((row + column) % 2) * 2, y, 4, 2);
      }
    }
    if (!infinite && !this.locked) this.text('?', Math.round(view.x + view.w / 2 - 10), Math.round(view.y + view.h / 2 - 14), place.color, 4);
  }

  drawLock(x, y) {
    const c = this.context;
    const rect = (dx, dy, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
    rect(-11, -3, 22, 18, '#07041a');
    rect(-8, -14, 16, 13, '#07041a');
    rect(-7, -13, 14, 3, '#aab4c8'); rect(-7, -13, 3, 12, '#aab4c8'); rect(4, -13, 3, 12, '#aab4c8');
    rect(-10, -2, 20, 16, '#c4a24a'); rect(-10, 10, 20, 4, '#8a6a28'); rect(-1, 3, 3, 6, '#07041a');
  }

  // Régua com todos os lugares: mostra onde está e leva direto ao toque
  drawStrip(t) {
    const { context: c, count, layout: { strip } } = this;
    if (count < 2) return;
    const step = strip.w / count;
    for (let i = 0; i < count; i++) {
      const on = i + 1 === this.number;
      const free = this.id === 'boss' || i < this.unlocked;
      c.fillStyle = on ? (t % 0.8 < 0.55 ? '#ffffff' : this.place.color) : free ? '#8e86c8' : '#2f2858';
      const x = Math.round(strip.x + i * step);
      c.fillRect(x, strip.y + (on ? 0 : 2), Math.max(1, Math.round(strip.x + (i + 1) * step) - x - 1), on ? 6 : 2);
    }
  }

  drawInfo() {
    const { place, locked, number, layout: { info } } = this;
    const { stone } = this.socket;
    const box = this.hasLevels ? info : { ...info, h: info.h + this.layout.enter.h + 3 };
    this.panel(box, { ...look, line: place.color }, 4);
    const columns = Math.floor((box.w - 16) / 6);
    const lead = { stage: `FASE ${number}  NÍVEL ${this.level}`, survival: `NÍVEL ${this.level}  ${clock(getSurvivalSeconds(number))}`, boss: `CHEFE ${number}`, infinite: '' }[this.id];
    const lines = [...wrap(place.name, columns).map((line) => [line, place.color])];
    if (lead) lines.push([lead, '#ffffff']);
    if (stone) lines.push([this.id === 'stage' ? `PEDRA T${stone.tier}: NÍVEL +${stone.tier}` : `PEDRA T${stone.tier}`, this.socket.rule.color]);
    if (locked) lines.push(...wrap('TERMINE AS FASES ABERTAS PARA CHEGAR AQUI.', columns).map((line) => [line, '#8e86c8']));
    else if (stone?.affixes.length) {
      const pay = getStonePay(stone);
      lines.push([[pay.rarity && `RARI. +${pay.rarity}%`, pay.quantity && `QUANT. +${pay.quantity}%`].filter(Boolean).join(' ').replaceAll('.5', ',5'), '#ffe9a8'], ...stone.affixes.map((mod) => [shortStoneMod(mod), '#ff9aa6']));
    } else {
      lines.push(...wrap(place.about, columns).map((line) => [line, '#c9c4f0']), null);
      if (place.story) lines.push(...wrap(`"${place.story}"`, columns).map((line) => [line, '#ffe9a8']));
    }
    let y = box.y + 6;
    for (const line of lines) {
      if (!line) { y += 4; continue; }
      if (y + 8 > box.y + box.h) break;
      this.text(line[0], box.x + 8, y, line[1]);
      y += 10;
    }
  }
}
