import { PlaneRenderer } from './PlaneRenderer.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';
import { PixelScreen, SHADE as INK, OFF, ON, inside } from './PixelScreen.js';

// Tela de save: a única cinza e a única em silêncio. Homenagem à do Chrono Trigger na organização;
// moldura, letra e cursor são os da nossa tela inicial, "desligados".
const LEAVE = 0.9; // segundos entre escolher e entrar
const FAINT = '#5a5d66';

export function formatPlayed(ms) {
  const minutes = Math.floor(ms / 60000);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export class SaveScreen extends PixelScreen {
  // save: SaveSystem. Os dois são chamados com a tela já preta: onEnter(número do registro) e onNew()
  constructor({ save, onEnter, onNew }) {
    super('save-screen');
    this.onNew = onNew;
    this.save = save;
    this.onEnter = onEnter;
    this.sound = new ArcadeSound();
    this.erasing = false;
    const { last } = save.data;
    // 0 = NOVO JOGO; de 1 em diante, os registros
    this.selected = 1 + (last ?? save.slots.findIndex(Boolean));

    this.open();
    this.describe();
    // Um boneco por personagem que está nos registros
    this.walks = {};
    const kinds = [...new Set(save.slots.filter(Boolean).map(({ character }) => character ?? 'errante'))];
    kinds.reduce((before, who) => before.then(() => PlaneRenderer.heroSheet({ who })).then((walk) => { this.walks[who] = walk; }), Promise.resolve())
      .catch((error) => console.warn('Registro sem o boneco:', error));
  }

  key(key) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[key];
    if (step) this.press((this.selected + step + this.layout.rows.length) % this.layout.rows.length);
    else if (key === 'Enter' || key === ' ') this.press(this.selected);
  }

  arrange(width, height, wide) {
    const w = Math.min(width - 24, 250);
    const h = wide ? 21 : 30;
    const gap = wide ? 2 : 5;
    const details = wide ? 68 : 86;
    const total = h * 4 + gap * 5 + details + 14;
    const x = Math.round((width - w) / 2) + 3;
    const y = Math.max(3, Math.round((height - total) / 2));
    const line = (i) => y + i * (h + gap) + (i ? gap : 0);
    const figure = Math.round(w * 0.36);
    this.layout = {
      width, height, h,
      rows: [
        { x, y, w, h },
        ...this.save.slots.map((_, i) => ({ x, y: line(i + 1), w, h }))
      ],
      figure: { x, y: line(4) + gap, w: figure, h: details },
      details: { x: x + figure - 3, y: line(4) + gap, w: w - figure + 3, h: details },
      hint: line(4) + gap + details + 5
    };
    if (wide && height < 170) { // barra do navegador aberta: a lista de um lado e o registro do outro
      const list = Math.min(200, Math.round(width * 0.52));
      const tall = Math.min(30, Math.floor((height - 26) / 4) - 3);
      const left = Math.round((width - list - 150) / 2) + 2;
      const from = Math.round((height - 12 - (tall + 3) * 4) / 2);
      this.layout.rows = [0, 1, 2, 3].map((i) => ({ x: left, y: from + i * (tall + 3), w: list, h: tall }));
      const side = { x: left + list + 4, y: from, h: (tall + 3) * 4 - 3 };
      this.layout.figure = { ...side, w: 54 };
      this.layout.details = { ...side, x: side.x + 50, w: 96 };
      this.layout.hint = from + (tall + 3) * 4 + 2;
    }
    // Botões de apagar, dentro dos detalhes
    const d = this.layout.details;
    const by = d.y + d.h - 19;
    this.layout.erase = { x: d.x + Math.round((d.w - 50) / 2), y: by, w: 50, h: 15 };
    this.layout.yes = { x: d.x + Math.round(d.w / 2) - 40, y: by, w: 34, h: 15 };
    this.layout.no = { x: d.x + Math.round(d.w / 2) + 4, y: by, w: 34, h: 15 };
  }

  get slot() { return this.save.slots[this.selected - 1] ?? null; }

  getPadSpots() {
    if (this.leaving !== undefined) return [];
    const { rows, erase, yes, no } = this.layout;
    if (this.erasing) return [{ ...no, key: 'no', home: true }, { ...yes, key: 'yes' }];
    return [...rows.map((box, i) => ({ ...box, key: `row${i}`, home: i === this.selected, focus: () => { if (i !== this.selected) this.press(i); } })), ...(this.slot ? [{ ...erase, key: 'erase' }] : [])];
  }
  padCancel() { this.erasing = false; }

  touch(x, y) {
    if (this.leaving !== undefined) return;
    this.sound.start();
    if (this.slot) {
      if (this.erasing) {
        if (inside(x, y, this.layout.yes, 4)) {
          this.save.erase(this.selected - 1);
          this.selected = 0;
        } else if (!inside(x, y, this.layout.no, 4)) return;
        this.erasing = false;
        this.describe();
        return;
      }
      if (inside(x, y, this.layout.erase, 4)) { this.erasing = true; return; }
    }
    const row = this.layout.rows.findIndex((b) => inside(x, y, b));
    if (row >= 0) this.press(row);
  }

  // Por que não dá para usar a linha escolhida. Vazio = dá.
  get problem() {
    if (this.selected) return this.slot ? '' : 'VAZIO';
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
    if (row) this.save.use(row - 1);
    this.target = row ? row - 1 : null; // null = escolher personagem antes de criar
    this.leaving = this.time;
    this.sound.start();
    this.sound.heart();
  }

  // Para leitor de tela: o canvas não tem texto de verdade
  describe() {
    const { slot } = this;
    const name = this.selected ? `Registro ${this.selected}: ${slot ? `${slot.name ?? ''} ${slot.place}, nível ${slot.level}` : 'vazio'}` : 'Novo jogo';
    this.root.setAttribute('aria-label', `Tela de save. ${name}. Toque de novo para entrar.`);
  }

  draw(t) {
    const { context: c, layout } = this;
    const { width, height, rows } = layout;
    c.globalAlpha = 1;
    c.fillStyle = INK;
    c.fillRect(0, 0, width, height);

    rows.forEach((row, i) => {
      const look = i === this.selected ? ON : OFF;
      if (!i) {
        this.panel(row, look);
        this.center('NOVO JOGO', row, look.text);
        return;
      }
      const slot = this.save.slots[i - 1];
      const number = { ...row, w: 26 };
      const name = { ...row, x: row.x + 25, w: row.w - 25 };
      this.panel(number, look);
      this.panel(name, look);
      this.center(String(i), number, look.text);
      this.center(slot?.name ?? slot?.place ?? 'VAZIO', name, slot ? look.text : FAINT);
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
    if (gone >= LEAVE) this.finish();
  }

  drawDetails(t) {
    const { layout: { details, figure, erase, yes, no }, slot } = this;
    if (!slot) {
      const text = this.selected ? ['SEM REGISTRO'] : ['PERSONAGEM', 'NOVO'];
      text.forEach((line, i) => this.text(line, details.x + Math.round((details.w - textWidth(line)) / 2), details.y + Math.round(details.h / 2) - 4 + Math.round((i - (text.length - 1) / 2) * 14), this.selected ? FAINT : OFF.text));
      return;
    }
    const walk = this.walks[slot.character ?? 'errante'];
    if (walk) {
      const { sheet, poses, width, height } = walk;
      const c = this.context;
      const x = figure.x + Math.round((figure.w - width) / 2);
      const y = figure.y + Math.round((figure.h - height) / 2) - 1;
      c.fillStyle = '#26282e';
      c.fillRect(x + 11, y + height - 5, 26, 2);
      c.drawImage(sheet, Math.floor(t * 8) % poses.walk * width, 0, width, height, x, y, width, height);
    }
    if (slot.name) this.center(slot.place, { ...figure, h: 16 }, FAINT);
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

  finish() {
    if (this.closed) return;
    this.close();
    if (this.target === null) this.onNew(); else this.onEnter(this.target);
  }
}
