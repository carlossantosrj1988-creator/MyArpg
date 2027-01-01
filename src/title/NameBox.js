import { PIXEL_CHARS } from './pixelFont.js';
import { OFF, ON, inside } from './PixelScreen.js';

export const NAME_MAX = 12;
// Só o que a letra da tela sabe desenhar; espaços sobrando saem
export const cleanName = (text) => [...text.toUpperCase().normalize('NFC')].filter((char) => PIXEL_CHARS.includes(char)).join('')
  .replace(/^ +/, '').replace(/ {2,}/g, ' ').slice(0, NAME_MAX);

// A caixa do nome, por cima de uma tela em pixel. Um campo invisível chama o teclado do celular, e a tela desenha a letra.
export class NameBox {
  constructor(screen, { onDone, onCancel }) {
    Object.assign(this, { screen, onDone, onCancel });
    this.input = document.createElement('input');
    Object.assign(this.input, { type: 'text', maxLength: NAME_MAX, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done', className: 'name-input' });
    this.input.setAttribute('aria-label', 'Nome do personagem');
    this.input.setAttribute('autocapitalize', 'characters');
    this.input.setAttribute('autocorrect', 'off');
    // O navegador tira o foco do campo ao terminar um toque fora dele
    this.hold = (event) => { if (event.target !== this.input) event.preventDefault(); };
    screen.root.addEventListener('mousedown', this.hold);
    screen.root.appendChild(this.input);
    this.place();
    this.input.focus(); // ainda dentro do toque: sem isso o teclado não abre
  }

  get name() { return cleanName(this.input.value).trim(); }

  // No alto da tela: o teclado cobre a parte de baixo
  place() {
    const { layout: { width }, pixel } = this.screen;
    const w = Math.min(width - 12, 190);
    const x = Math.round((width - w) / 2);
    this.box = { x, y: 4, w, h: 68 };
    this.field = { x: x + 10, y: 21, w: w - 20, h: 20 };
    const half = Math.floor((w - 24) / 2);
    this.back = { x: x + 10, y: 46, w: half, h: 18 };
    this.done = { x: x + w - 10 - half, y: 46, w: half, h: 18 };
    const { style } = this.input;
    [style.left, style.top, style.width, style.height] = [this.field.x, this.field.y, this.field.w, this.field.h].map((value) => `${value * pixel}px`);
  }

  touch(x, y) {
    if (inside(x, y, this.back, 2)) return this.cancel();
    if (inside(x, y, this.done, 2)) return this.confirm();
    if (inside(x, y, this.box)) this.input.focus();
  }

  key(key) {
    if (key === 'Enter') this.confirm();
    else if (key === 'Escape') this.cancel();
  }

  confirm() {
    const { name } = this;
    if (!name) { this.refusedAt = this.screen.time; this.screen.sound.refuse(); this.input.focus(); return; }
    this.remove();
    this.onDone(name);
  }

  cancel() { this.remove(); this.onCancel(); }
  remove() { this.screen.root.removeEventListener('mousedown', this.hold); this.input.blur(); this.input.remove(); }

  draw(t, color) {
    const { screen, box, field, back, done } = this;
    const { context: c, layout: { width, height } } = screen;
    c.fillStyle = 'rgba(4, 2, 16, 0.8)';
    c.fillRect(0, 0, width, height);
    screen.panel(box, { line: color, side: '#3a3470', a: '#171038', b: '#120c2e' }, 5);
    const refused = t - (this.refusedAt ?? -9) < 0.6 && Math.floor(t * 12) % 2;
    screen.center('COMO ELE SE CHAMA?', { ...box, y: box.y + 3, h: 12 }, refused ? '#ff5a6e' : '#ffe14a');
    screen.panel(field, { line: refused ? '#ff5a6e' : '#8e86c8', side: '#3a3470', a: '#07041a', b: '#07041a' }, 3);
    const text = cleanName(this.input.value);
    screen.center(text, field, '#ffffff');
    if (t % 1 < 0.55) { // cursor
      c.fillStyle = color;
      c.fillRect(Math.round(field.x + field.w / 2 + text.length * 3 + 1), field.y + 6, 4, 8);
    }
    screen.panel(back, OFF, 3);
    screen.center('VOLTAR', back, OFF.text);
    screen.panel(done, this.name ? { ...ON, line: '#ffe14a', a: '#5a3a08', b: '#4c3006' } : OFF, 3);
    screen.center('PRONTO', done, this.name ? '#ffffff' : OFF.text);
  }
}
