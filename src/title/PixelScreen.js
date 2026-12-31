import { eachPixel, textWidth } from './pixelFont.js';

export const SHADE = '#050507';
export const OFF = { line: '#6c7078', side: '#44474e', a: '#17181c', b: '#131417', text: '#8e929c' };
export const ON = { line: '#e4e6ea', side: '#9a9ea8', a: '#30323a', b: '#292b32', text: '#ffffff' };
const FRAME = 1000 / 20;

// O dedo é maior que o botão: slack dá folga nos pequenos
export const inside = (x, y, box, slack = 0) => x >= box.x - slack && x <= box.x + box.w + slack && y >= box.y - slack && y <= box.y + box.h + slack;

// Quebra o texto em linhas de até tantas letras
export const wrap = (text, columns) => text.split(' ').reduce((lines, word) => {
  if (`${lines.at(-1)} ${word}`.trim().length <= columns) lines.push(`${lines.pop()} ${word}`.trim());
  else lines.push(word);
  return lines;
}, ['']);

// Base das telas em pixel: canvas de baixa resolução esticado, 20 quadros por segundo, toque e teclado.
// Quem herda faz arrange(largura, altura, deitado), touch(x, y), key(tecla) e draw(segundos).
export class PixelScreen {
  constructor(className) {
    this.lastFrame = 0;
    this.time = performance.now() / 1000; // já vale antes do primeiro quadro: o 3D pode ficar pronto antes dele
    this.root = document.createElement('div');
    this.root.className = `title-screen ${className}`;
    this.root.setAttribute('role', 'application');
    this.canvas = document.createElement('canvas');
    this.root.appendChild(this.canvas);
    this.context = this.canvas.getContext('2d');
    this.root.addEventListener('pointerdown', (event) => { this.downAt = event.clientX; });
    this.root.addEventListener('pointerup', (event) => {
      // Arrastar para o lado, nas telas que têm swipe(sentido)
      const drag = event.clientX - (this.downAt ?? event.clientX);
      if (this.swipe && Math.abs(drag) > 40) { this.swipe(drag < 0 ? 1 : -1); return; }
      const box = this.canvas.getBoundingClientRect();
      this.touch((event.clientX - box.left) / this.pixel, (event.clientY - box.top) / this.pixel);
    });
    this.onKey = ({ key }) => this.key(key);
    this.onResize = () => this.resize();
    this.loop = this.loop.bind(this);
  }

  // No fim do construtor de quem herda, com tudo pronto
  open() {
    document.getElementById('game').appendChild(this.root);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('resize', this.onResize);
    this.resize();
    this.request = requestAnimationFrame(this.loop);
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
    this.arrange(width, height, wide);
  }

  loop(now) {
    this.request = requestAnimationFrame(this.loop);
    if (now - this.lastFrame < FRAME - 4) return;
    this.lastFrame = now;
    this.time = now / 1000;
    this.draw(this.time);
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

  text(value, x, y, color, size = 1) {
    const c = this.context;
    for (const [offset, paint] of [[1, SHADE], [0, color]]) {
      c.fillStyle = paint;
      eachPixel(value, (column, row) => c.fillRect(x + (column + offset) * size, y + (row + offset) * size, size, size));
    }
  }

  // Some aos poucos e revela o que está embaixo
  close() {
    if (this.closed) return;
    this.closed = true;
    cancelAnimationFrame(this.request);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
    this.root.classList.add('fading');
    setTimeout(() => { this.root.remove(); this.sound?.context?.close(); }, 350);
  }
}
