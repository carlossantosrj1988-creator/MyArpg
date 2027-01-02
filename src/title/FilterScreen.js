import { PixelScreen, OFF, ON, inside } from './PixelScreen.js';
import { textWidth } from './pixelFont.js';
import { ArcadeSound } from './arcadeSound.js';
import { FILTER_ROWS } from '../config/itemFilter.js';
import { filterKey } from '../items/itemFilter.js';
import { settings, changeSetting } from '../systems/Settings.js';

const LOOK = { line: '#21e6ff', side: '#1a6a8a', a: '#12153a', b: '#0e102e' };
const GONE = { line: '#4a2434', side: '#341a26', a: '#140c14', b: '#100a10', text: '#75505e' };
const GAP = 3;

// Filtro de itens do chão: cada botão liga e desliga. Aceso aparece, apagado fica escondido.
export class FilterScreen extends PixelScreen {
  constructor({ onClose, backdrop = null }) {
    super('options-screen');
    Object.assign(this, { onClose, backdrop });
    this.sound = new ArcadeSound();
    this.root.setAttribute('aria-label', 'Filtro de itens: toque para esconder ou mostrar por tier, raridade e tipo.');
    this.open();
  }

  arrange(width, height) {
    const w = Math.min(width - 10, 340);
    const x = Math.round((width - w) / 2);
    const lines = FILTER_ROWS.reduce((total, row) => total + Math.ceil(row.options.length / (row.columns ?? row.options.length)), 0);
    const tall = Math.min(20, Math.floor((height - 38) / lines) - GAP);
    const h = 30 + lines * (tall + GAP) + (FILTER_ROWS.length - 1) * 2;
    const y = Math.round((height - h) / 2);
    const side = Math.max(...FILTER_ROWS.map(({ name }) => textWidth(name))) + 14;
    let top = y + 24;
    this.layout = { width, height, box: { x, y, w, h }, close: { x: x + w - 34, y: y + 4, w: 24, h: 16 }, show: { x: x + w - 120, y: y + 4, w: 80, h: 16 }, rows: [] };
    for (const row of FILTER_ROWS) {
      const columns = row.columns ?? row.options.length;
      const each = (w - side - 10 + GAP) / columns;
      const count = Math.ceil(row.options.length / columns);
      this.layout.rows.push({
        row, label: { x: x + 8, y: top, w: side - 8, h: count * (tall + GAP) - GAP },
        cells: row.options.map((option, i) => ({
          option, key: filterKey(row, option), color: option.color ?? row.color,
          box: { x: Math.round(x + side + (i % columns) * each), y: top + Math.floor(i / columns) * (tall + GAP), w: Math.round(each - GAP), h: tall }
        }))
      });
      top += count * (tall + GAP) + 2;
    }
  }

  getPadSpots() {
    const { close, show, rows } = this.layout;
    return [...rows.flatMap(({ cells }) => cells.map(({ box, key }) => ({ ...box, key }))), show, close];
  }

  touch(x, y) {
    this.sound.start();
    const { box, close, show, rows } = this.layout;
    if (inside(x, y, close, 5) || !inside(x, y, box)) return this.leave();
    if (inside(x, y, show)) { if (settings.hidden.length) { changeSetting('hidden', []); this.sound.tap(); } return; }
    for (const { cells } of rows) for (const { key, box: cell } of cells) {
      if (!inside(x, y, cell, 1)) continue;
      const { hidden } = settings;
      changeSetting('hidden', hidden.includes(key) ? hidden.filter((one) => one !== key) : [...hidden, key]);
      this.sound.tap();
      return;
    }
  }

  key(key) { if (key === 'Escape') this.leave(); }

  leave() {
    if (this.closed) return;
    this.sound.tap();
    this.close();
    this.onClose();
  }

  draw() {
    const { context: c, layout: { width, height, box, close, show, rows } } = this;
    c.clearRect(0, 0, width, height);
    if (this.backdrop) this.backdrop(c, width, height);
    c.fillStyle = `rgba(5, 3, 16, ${this.backdrop ? 0.35 : 0.72})`;
    c.fillRect(0, 0, width, height);
    this.panel(box, LOOK, 6);
    this.text('FILTRO', box.x + 14, box.y + 9, '#21e6ff');
    this.text('APAGADO SOME DO CHÃO', box.x + 64, box.y + 9, '#8e92c0');
    this.panel(close, OFF, 3);
    this.center('X', close, '#ffffff');
    const any = settings.hidden.length > 0;
    this.panel(show, any ? { ...ON, line: '#1fff3c' } : OFF, 3);
    this.center('MOSTRAR TUDO', show, any ? '#ffffff' : OFF.text);
    for (const { row, label, cells } of rows) {
      this.text(row.name, label.x + 2, label.y + Math.round((cells[0].box.h - 7) / 2), '#ffffff');
      for (const { option, key, color, box: cell } of cells) {
        const gone = settings.hidden.includes(key);
        this.panel(cell, gone ? GONE : { ...ON, line: color, side: color }, 3);
        this.center(option.name, cell, gone ? GONE.text : color);
        if (gone) this.rect(cell.x + 6, cell.y + (cell.h >> 1), cell.w - 12, 1, '#c0304a'); // riscado
      }
    }
  }
}
