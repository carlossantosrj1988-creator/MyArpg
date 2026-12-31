import { MODES, OPEN_AT_START, STAGE_CONFIG, getPlace, getStageLevel } from '../config/stages.js';
import { PixelScreen, OFF, ON, inside, wrap } from './PixelScreen.js';
import { textWidth } from './pixelFont.js';
import { ArcadeSound } from './arcadeSound.js';

const COLUMNS = 8;
const TINTS = ['#ffd23f', '#ff8a3c', '#ff3fd0', '#21e6ff']; // de 10 em 10 fases
const LEAVE = 0.8;

// Escolha da fase: modo, número e dificuldade.
export class StageScreen extends PixelScreen {
  // unlocked: última fase aberta. onEnter({ phase, hard, level }) vem com a tela já preta
  constructor({ unlocked = OPEN_AT_START, last = null, onEnter, onBack }) {
    super('stage-screen');
    Object.assign(this, { unlocked, onEnter, onBack });
    this.phase = last?.phase ?? 1;
    this.hard = last?.hard ?? false;
    this.sound = new ArcadeSound();
    this.open();
    this.describe();
  }

  arrange(width, height, wide) {
    const w = wide ? Math.min(200, Math.round(width / 2) - 9) : Math.min(width - 12, 230);
    const x = wide ? Math.round(width / 2 - w - 3) : Math.round((width - w) / 2);
    const top = wide ? 6 : 14;
    const grid = top + 20 + (wide ? 21 : 27);
    const cellH = wide ? Math.floor((height - grid - 8) / 5) - 2 : 27;
    const step = (w + 1) / COLUMNS;
    const side = wide ? x + w + 6 : x;
    const below = wide ? top : grid + 5 * (cellH + 2) + 5;
    const buttonH = wide ? 26 : 30;
    const buttonY = wide ? height - buttonH - 8 : Math.min(height - buttonH - 12, below + 134);
    // Cada modo ocupa conforme o nome
    const spare = (w + 2 - MODES.reduce((total, { name }) => total + textWidth(name), 0)) / MODES.length;
    let modeX = x;
    this.layout = {
      width, height,
      back: { x, y: top, w: 26, h: 15 }, title: { x: x + 26, y: top, w: w - 52, h: 15 },
      modes: MODES.map(({ name }) => {
        const box = { x: Math.round(modeX), y: top + 19, w: Math.round(textWidth(name) + spare - 2), h: wide ? 17 : 22 };
        modeX += textWidth(name) + spare;
        return box;
      }),
      cells: Array.from({ length: STAGE_CONFIG.count }, (_, i) => ({ x: Math.round(x + i % COLUMNS * step), y: grid + Math.floor(i / COLUMNS) * (cellH + 2), w: Math.round(step - 1), h: cellH })),
      info: { x: side, y: below, w, h: buttonY - below - buttonH - 8 },
      easy: { x: side, y: buttonY - buttonH - 4, w: Math.round(w / 2) - 1, h: buttonH }, hard: { x: side + Math.round(w / 2) + 1, y: buttonY - buttonH - 4, w: Math.round(w / 2) - 1, h: buttonH },
      enter: { x: side, y: buttonY, w, h: buttonH },
      test: { x: x + w - 42, y: top, w: 42, h: 15 }
    };
  }

  touch(x, y) {
    if (this.leaving !== undefined) return;
    this.sound.start();
    const { back, modes, cells, easy, hard, enter, test } = this.layout;
    if (inside(x, y, back, 4)) { this.sound.tap(); this.close(); this.onBack(); return; }
    if (inside(x, y, test, 2)) { this.unlocked = this.unlocked > OPEN_AT_START ? OPEN_AT_START : STAGE_CONFIG.count; this.pick(Math.min(this.phase, this.unlocked)); return; }
    const mode = modes.findIndex((box) => inside(x, y, box));
    if (mode > 0) { this.soonAt = this.time; this.sound.refuse(); return; }
    const cell = cells.findIndex((box) => inside(x, y, box, 0.5));
    if (cell >= 0) return this.pick(cell + 1);
    if (inside(x, y, easy)) this.level(false);
    else if (inside(x, y, hard)) this.level(true);
    else if (inside(x, y, enter)) this.enter();
  }

  key(key) {
    if (this.leaving !== undefined) return;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUMNS, ArrowUp: -COLUMNS }[key];
    if (step) this.pick(Math.min(STAGE_CONFIG.count, Math.max(1, this.phase + step)));
    else if (key === 'Enter') this.enter();
    else if (key === 'Escape') { this.close(); this.onBack(); }
  }

  pick(phase) {
    if (phase > this.unlocked) { this.lockedAt = this.time; this.sound.refuse(); return; }
    this.phase = phase;
    this.sound.tap();
    this.describe();
  }

  level(hard) {
    this.hard = hard;
    this.sound.tap();
    this.describe();
  }

  enter() {
    this.leaving = this.time;
    this.sound.heart();
  }

  describe() {
    const { name, text } = getPlace(this.phase, this.hard);
    this.root.setAttribute('aria-label', `Fases. ${name}, ${this.hard ? 'difícil' : 'normal'}, nível ${getStageLevel(this.phase, this.hard)}. ${text}`);
  }

  draw(t) {
    const { context: c, layout } = this;
    const { width, height, info } = layout;
    const tint = TINTS[Math.min(3, Math.floor((this.phase - 1) / 10))];
    c.globalAlpha = 1;
    c.fillStyle = '#07041a';
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 4 ? '#2a2458' : tint;
      c.fillRect((i * 67) % width, Math.floor(((i * 41.7 - t * (5 + i % 4 * 5)) % height + height) % height), 1, 1);
    }
    const look = { line: '#5a4ea0', side: '#3a3470', a: '#171038', b: '#120c2e' };
    this.panel(layout.back, look, 3);
    this.center('<', layout.back, '#ffffff');
    this.center('PRA ONDE?', layout.title, '#ffffff');
    this.panel(layout.test, OFF, 3);
    this.center('TESTE', layout.test, this.unlocked > OPEN_AT_START ? '#ffe14a' : OFF.text);
    layout.modes.forEach((box, i) => {
      const { name, ready } = MODES[i];
      this.panel(box, ready ? { ...ON, line: tint } : OFF, 3);
      this.center(name, box, ready ? '#ffffff' : '#5a5d66');
    });
    layout.cells.forEach((box, i) => {
      const open = i < this.unlocked;
      const on = i + 1 === this.phase;
      const color = TINTS[Math.min(3, Math.floor(i / 10))];
      this.panel(box, on ? { line: '#ffffff', side: '#ffffff', a: '#4a3a8e', b: '#40327e' } : open ? { ...look, line: color } : { line: '#2a2448', side: '#1e1a36', a: '#0d0922', b: '#0b081c' }, 3);
      this.center(String(i + 1), box, on ? '#ffffff' : open ? color : '#3e3764');
    });

    const { name, text } = getPlace(this.phase, this.hard);
    const columns = Math.floor((info.w - 16) / 6);
    this.panel(info, { ...look, line: tint }, 4);
    const note = t - (this.soonAt ?? -9) < 1.3 ? 'ESSE MODO VEM DEPOIS.' : t - (this.lockedAt ?? -9) < 1.3 ? 'ESSA AINDA ESTÁ FECHADA.' : text;
    const lines = [[name, tint], [`NÍVEL ${getStageLevel(this.phase, this.hard)}`, '#ffffff'], ...wrap(note, columns).map((line) => [line, '#c9c4f0'])];
    lines.slice(0, Math.floor((info.h - 6) / 11)).forEach(([line, color], i) => this.text(line, info.x + 9, info.y + 7 + i * 11 + (i > 1 ? 3 : 0), color));
    for (const [box, label, on] of [[layout.easy, 'NORMAL', !this.hard], [layout.hard, 'DIFÍCIL', this.hard]]) {
      this.panel(box, on ? { ...ON, line: label === 'NORMAL' ? '#1fff3c' : '#ff2e4a' } : look);
      this.center(label, box, on ? '#ffffff' : OFF.text);
    }
    this.panel(layout.enter, { ...ON, line: '#ffe14a', a: '#5a3a08', b: '#4c3006' });
    this.center('ENTRAR', layout.enter, '#ffffff');

    if (this.leaving === undefined) return;
    const gone = t - this.leaving;
    c.globalAlpha = Math.min(1, gone / (LEAVE - 0.2));
    c.fillStyle = '#000000';
    c.fillRect(0, 0, width, height);
    c.globalAlpha = 1;
    if (gone >= LEAVE && !this.closed) {
      this.close();
      this.onEnter({ phase: this.phase, hard: this.hard, level: getStageLevel(this.phase, this.hard) });
    }
  }
}
