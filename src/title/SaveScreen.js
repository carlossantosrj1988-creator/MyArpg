import { PlaneRenderer } from './PlaneRenderer.js';
import { ArcadeSound } from './arcadeSound.js';
import { eachPixel, textWidth } from './pixelFont.js';

// Tela de save: a única cinza e a única em silêncio. Homenagem à do Chrono Trigger na organização;
// moldura, letra e cursor são os da nossa tela inicial, "desligados".
const FRAME = 1000 / 20;
const INK = '#050507';
const LEAVE = 0.9; // segundos entre escolher e entrar
const OFF = { line: '#6c7078', side: '#44474e', a: '#17181c', b: '#131417', text: '#8e929c' };
const ON = { line: '#e4e6ea', side: '#9a9ea8', a: '#30323a', b: '#292b32', text: '#ffffff' };
const FAINT = '#5a5d66';

export function formatPlayed(ms) {
  const minutes = Math.floor(ms / 60000);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export class SaveScreen {
  // save: SaveSystem. onEnter(número do registro): chamado com a tela já preta
  constructor({ save, onEnter }) {
    this.save = save;
    this.onEnter = onEnter;
    this.sound = new ArcadeSound();
    this.lastFrame = 0;
    this.erasing = false;
    const { slots } = save;
    const recent = slots.findIndex((slot) => slot && slot.chest === save.data.lastChest);
    this.selected = recent >= 0 ? recent + 2 : save.hasChest ? 1 : 0; // 0 e 1 = os dois NOVO JOGO

    this.root = document.createElement('div');
    this.root.className = 'title-screen save-screen';
    this.canvas = document.createElement('canvas');
    this.root.appendChild(this.canvas);
    this.context = this.canvas.getContext('2d');
    this.root.setAttribute('role', 'application');
    this.root.addEventListener('pointerup', (event) => {
      const box = this.canvas.getBoundingClientRect();
      this.touch((event.clientX - box.left) / this.pixel, (event.clientY - box.top) / this.pixel);
    });
    this.onKey = ({ key }) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[key];
      if (step) this.press((this.selected + step + this.layout.rows.length) % this.layout.rows.length);
      else if (key === 'Enter' || key === ' ') this.press(this.selected);
    };
    window.addEventListener('keydown', this.onKey);
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    document.getElementById('game').appendChild(this.root);
    this.resize();
    this.describe();
    this.loop = this.loop.bind(this);
    this.request = requestAnimationFrame(this.loop);
    PlaneRenderer.walkSheet().then((walk) => { this.walk = walk; })
      .catch((error) => console.warn('Registro sem o boneco:', error));
  }

  resize() {
    const { clientWidth, clientHeight } = this.root;
    if (!clientWidth) return;
    const wide = clientWidth > clientHeight;
    this.pixel = Math.max(1, Math.round(wide ? clientHeight / 190 : clientWidth / 190));
    const width = this.canvas.width = Math.ceil(clientWidth / this.pixel);
    const height = this.canvas.height = Math.ceil(clientHeight / this.pixel);
    this.canvas.style.width = `${width * this.pixel}px`;
    this.canvas.style.height = `${height * this.pixel}px`;
    const w = Math.min(width - 24, 250);
    const h = wide ? 21 : 30;
    const gap = wide ? 2 : 5;
    const details = wide ? 68 : 86;
    const total = h * 4 + gap * 5 + details + 14;
    const x = Math.round((width - w) / 2) + 3;
    const y = Math.max(3, Math.round((height - total) / 2));
    const half = Math.floor((w - 3) / 2) - 4;
    const line = (i) => y + i * (h + gap) + (i ? gap : 0);
    const figure = Math.round(w * 0.36);
    this.layout = {
      width, height, h,
      rows: [
        { x, y, w: half, h }, { x: x + half + 3, y, w: w - half - 3, h },
        ...this.save.slots.map((_, i) => ({ x, y: line(i + 1), w, h }))
      ],
      figure: { x, y: line(4) + gap, w: figure, h: details },
      details: { x: x + figure - 3, y: line(4) + gap, w: w - figure + 3, h: details },
      hint: line(4) + gap + details + 5
    };
    // Botões de apagar, dentro dos detalhes
    const d = this.layout.details;
    const by = d.y + d.h - 19;
    this.layout.erase = { x: d.x + Math.round((d.w - 50) / 2), y: by, w: 50, h: 15 };
    this.layout.yes = { x: d.x + Math.round(d.w / 2) - 40, y: by, w: 34, h: 15 };
    this.layout.no = { x: d.x + Math.round(d.w / 2) + 4, y: by, w: 34, h: 15 };
  }

  get slot() { return this.selected > 1 ? this.save.slots[this.selected - 2] : null; }

  touch(x, y) {
    if (this.leaving !== undefined) return;
    this.sound.start();
    // O dedo é maior que o botão: 4 pontos de folga nos pequenos
    const inside = (b, slack = 0) => x >= b.x - slack && x <= b.x + b.w + slack && y >= b.y - slack && y <= b.y + b.h + slack;
    if (this.slot) {
      if (this.erasing) {
        if (inside(this.layout.yes, 4)) {
          this.save.erase(this.selected - 2);
          this.selected = 1;
        } else if (!inside(this.layout.no, 4)) return;
        this.erasing = false;
        this.describe();
        return;
      }
      if (inside(this.layout.erase, 4)) { this.erasing = true; return; }
    }
    const row = this.layout.rows.findIndex((b) => inside(b));
    if (row >= 0) this.press(row);
  }

  // Por que não dá para usar a linha escolhida. Vazio = dá.
  get problem() {
    if (this.selected > 1) return this.slot ? '' : 'VAZIO';
    if (this.selected === 1 && !this.save.hasChest) return 'SEM BAÚ AINDA';
    return this.save.freeSlot < 0 ? 'APAGUE UM ANTES' : '';
  }

  press(row) {
    if (this.leaving !== undefined || this.erasing) return;
    if (row !== this.selected) {
      this.selected = row;
      this.describe();
      return;
    }
    if (this.problem) { this.refusedAt = this.time; return; }
    if (row > 1) this.save.use(row - 2);
    this.target = row > 1 ? row - 2 : this.save.create({ keepChest: row === 1 });
    if (this.target < 0) return;
    this.leaving = this.time;
    this.sound.start();
    this.sound.heart();
  }

  // Para leitor de tela: o canvas não tem texto de verdade
  describe() {
    const { slot } = this;
    const name = ['Novo jogo', 'Novo jogo mais'][this.selected] ?? `Registro ${this.selected - 1}: ${slot ? `${slot.place}, nível ${slot.level}` : 'vazio'}`;
    this.root.setAttribute('aria-label', `Tela de save. ${name}. Toque de novo para entrar.`);
  }

  loop(now) {
    this.request = requestAnimationFrame(this.loop);
    if (now - this.lastFrame < FRAME - 4) return;
    this.lastFrame = now;
    this.time = now / 1000;
    this.draw(this.time);
    if (this.leaving !== undefined && this.time - this.leaving >= LEAVE) this.finish();
  }

  draw(t) {
    const { context: c, layout } = this;
    const { width, height, rows } = layout;
    c.globalAlpha = 1;
    c.fillStyle = INK;
    c.fillRect(0, 0, width, height);

    rows.forEach((row, i) => {
      const look = i === this.selected ? ON : OFF;
      if (i < 2) {
        this.panel(row, look);
        const usable = i === 0 || this.save.hasChest;
        this.center(['NOVO JOGO', 'NOVO JOGO +'][i], row, usable ? look.text : FAINT);
        return;
      }
      const slot = this.save.slots[i - 2];
      const number = { ...row, w: 26 };
      const name = { ...row, x: row.x + 25, w: row.w - 25 };
      this.panel(number, look);
      this.panel(name, look);
      this.center(String(i - 1), number, look.text);
      this.center(slot?.place ?? 'VAZIO', name, slot ? look.text : FAINT);
    });

    this.panel(layout.figure, OFF, 8);
    this.panel(layout.details, OFF, 8);
    this.drawDetails(t);
    this.drawCursor(rows[this.selected], t);
    this.drawHint(t);

    if (this.leaving === undefined) return;
    const gone = t - this.leaving;
    const chosen = rows[this.selected];
    if (gone < 0.4 && Math.floor(gone * 14) % 2) { c.globalAlpha = 0.4; c.fillStyle = '#ffffff'; c.fillRect(chosen.x, chosen.y, chosen.w, chosen.h); }
    c.globalAlpha = Math.min(1, Math.max(0, (gone - 0.35) / 0.45));
    c.fillStyle = '#000000';
    c.fillRect(0, 0, width, height);
    c.globalAlpha = 1;
  }

  drawDetails(t) {
    const { layout: { details, figure, erase, yes, no }, slot } = this;
    if (!slot) {
      const text = this.selected > 1 ? ['SEM REGISTRO'] : this.selected ? ['OUTRO HERÓI', 'MESMO BAÚ'] : ['TUDO', 'DO ZERO'];
      text.forEach((line, i) => this.text(line, details.x + Math.round((details.w - textWidth(line)) / 2), details.y + Math.round(details.h / 2) - 4 + Math.round((i - (text.length - 1) / 2) * 14), this.selected > 1 ? FAINT : OFF.text));
      return;
    }
    if (this.walk) {
      const { sheet, frames, width, height } = this.walk;
      const c = this.context;
      const x = figure.x + Math.round((figure.w - width) / 2);
      const y = figure.y + Math.round((figure.h - height) / 2) - 1;
      c.fillStyle = '#26282e';
      c.fillRect(x + 11, y + height - 5, 26, 2);
      c.drawImage(sheet, Math.floor(t * 8) % frames * width, 0, width, height, x, y, width, height);
    }
    const step = Math.floor((details.h - 24) / 3);
    if (this.erasing) {
      this.center('APAGAR?', { ...details, h: details.h - 34 }, ON.text);
      this.center('O BAÚ FICA', { ...details, h: details.h - 8 }, OFF.text);
      this.panel(yes, OFF, 3);
      this.center('SIM', yes, ON.text);
      this.panel(no, ON, 3);
      this.center('NÃO', no, ON.text);
      return;
    }
    [['NÍVEL', slot.level], ['TEMPO', formatPlayed(slot.playedMs)], ['ABATES', slot.kills]].forEach(([label, value], i) => {
      const y = details.y + 7 + i * step;
      this.text(label, details.x + 13 - i, y, OFF.text);
      this.text(String(value), details.x + details.w - 14 - i - textWidth(String(value)), y, ON.text);
    });
    this.center('APAGAR', erase, FAINT);
  }

  drawHint(t) {
    const { width, hint } = this.layout;
    const refused = this.refusedAt !== undefined && t - this.refusedAt < 1.4;
    const { problem } = this;
    const label = refused || problem ? problem : 'TOQUE DE NOVO PARA ENTRAR';
    if (!label || label === 'VAZIO' || this.erasing) {
      if (!this.save.working) this.text('O CELULAR NÃO DEIXA SALVAR', Math.round((width - textWidth('O CELULAR NÃO DEIXA SALVAR')) / 2), hint, FAINT);
      return;
    }
    const color = refused && Math.floor(t * 10) % 2 ? ON.text : OFF.text;
    if (problem || t % 1.4 < 0.95) this.text(label, Math.round((width - textWidth(label)) / 2), hint, color);
  }

  // A ficha da tela inicial, agora de prata
  drawCursor({ x, y, h }, t) {
    const c = this.context;
    const cy = y + (h >> 1);
    const cx = x - 2;
    const half = Math.max(1, Math.round(Math.abs(Math.cos(t * 4)) * 5));
    for (let dy = -5; dy <= 5; dy++) {
      const w = Math.max(1, Math.round(half * Math.sqrt(30 - dy * dy) / 5.5));
      c.fillStyle = INK;
      c.fillRect(cx - w - 1, cy + dy, w * 2 + 2, 1);
      c.fillStyle = Math.abs(dy) > 3 ? '#8a8d96' : Math.abs(dy) < 2 ? '#ffffff' : '#c4c7ce';
      c.fillRect(cx - w, cy + dy, w * 2, 1);
    }
  }

  // Janela inclinada, como as dos planos na abertura
  panel({ x, y, w, h }, look, slant = 5) {
    const c = this.context;
    const rect = (px, row, width, color) => { c.fillStyle = color; c.fillRect(px, y + row, width, 1); };
    for (let row = 0; row < h; row++) {
      const left = x + Math.round(slant * (1 - row / (h - 1)));
      const edge = row === 0 || row === h - 1;
      rect(left, row, w - slant, edge ? look.line : row % 2 ? look.a : look.b);
      if (edge) continue;
      rect(left, row, 1, look.line);
      rect(left + w - slant - 1, row, 1, look.side);
    }
  }

  center(value, { x, y, w, h }, color) {
    this.text(value, x + Math.round((w - textWidth(value)) / 2), y + Math.round((h - 7) / 2), color);
  }

  text(value, x, y, color) {
    const c = this.context;
    for (const [offset, paint] of [[1, INK], [0, color]]) {
      c.fillStyle = paint;
      eachPixel(value, (column, row) => c.fillRect(x + column + offset, y + row + offset, 1, 1));
    }
  }

  finish() {
    if (this.closed) return;
    this.closed = true;
    cancelAnimationFrame(this.request);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
    this.onEnter(this.target);
    setTimeout(() => { this.root.remove(); this.sound.context?.close(); }, 350);
    this.root.classList.add('fading');
  }
}
