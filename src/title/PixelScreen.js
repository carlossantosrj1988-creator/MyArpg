import { PixelPen } from './PixelPen.js';
import { PixelPad } from '../ui/padHandlers.js';
import { padControl } from '../systems/PadControl.js';

export { SHADE } from './PixelPen.js';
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

// Quantos pontos do celular vale um pixel do jogo. A mesma conta para as telas e para o HUD.
export const getPixelSize = (width, height) => Math.max(1, Math.round(Math.min(width, height) / 170));

// Base das telas em pixel: canvas de baixa resolução esticado, 20 quadros por segundo, toque e teclado.
// Quem herda faz arrange(largura, altura, deitado), touch(x, y), key(tecla) e draw(segundos).
export class PixelScreen extends PixelPen {
  constructor(className) {
    super();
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
    padControl.add(this.root, this.padHandler ??= new PixelPad(this));
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('resize', this.onResize);
    this.resize();
    this.request = requestAnimationFrame(this.loop);
  }

  resize() {
    const { clientWidth, clientHeight } = this.root;
    if (!clientWidth) return;
    const wide = clientWidth > clientHeight;
    this.pixel = getPixelSize(clientWidth, clientHeight);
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
