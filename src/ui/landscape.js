import { PixelPen } from '../title/PixelPen.js';
import { getPixelSize } from '../title/PixelScreen.js';

// O jogo é só deitado. Em tela cheia o Android deixa travar a posição; onde não deixa, um aviso pede para virar.
const touchDevice = () => matchMedia('(pointer: coarse)').matches;

export async function goLandscape() {
  if (!touchDevice()) return;
  const root = document.getElementById('game');
  try { if (!document.fullscreenElement) await root.requestFullscreen?.({ navigationUI: 'hide' }); } catch { /* o navegador não deixou */ }
  try { await screen.orientation?.lock?.('landscape'); } catch { /* idem: fica o aviso */ }
}
export const isFullscreen = () => Boolean(document.fullscreenElement);
export function toggleFullscreen() {
  if (isFullscreen()) document.exitFullscreen?.();
  else if (touchDevice()) goLandscape();
  else document.getElementById('game').requestFullscreen?.().catch(() => {});
}

export class RotateNotice extends PixelPen {
  // game: Phaser.Game. Com o celular em pé, a luta para.
  constructor(game) {
    super();
    this.game = game;
    this.root = document.createElement('div');
    this.root.className = 'rotate-notice';
    this.root.hidden = true;
    this.root.setAttribute('role', 'alert');
    this.root.setAttribute('aria-label', 'Vire o celular. O jogo é só deitado.');
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.root.appendChild(this.canvas);
    for (const event of ['pointerdown', 'touchstart', 'touchend', 'mousedown']) this.root.addEventListener(event, (e) => e.stopPropagation(), { passive: true });
    this.root.addEventListener('pointerup', (event) => { event.stopPropagation(); goLandscape(); });
    document.getElementById('game').appendChild(this.root);
    window.addEventListener('resize', () => this.check());
    this.check();
  }

  check() {
    const show = touchDevice() && innerHeight > innerWidth;
    if (show === !this.root.hidden) return;
    this.root.hidden = !show;
    const { scene } = this.game;
    if (show) {
      this.paused = scene.isActive('Game'); // com painel aberto a luta já estava parada
      if (this.paused) scene.pause('Game');
      this.draw();
    } else if (this.paused) {
      this.paused = false;
      if (scene.isPaused('Game')) scene.resume('Game');
    }
  }

  draw() {
    if (this.root.hidden) return;
    requestAnimationFrame(() => this.draw());
    const { clientWidth, clientHeight } = this.root;
    const p = getPixelSize(clientWidth, clientHeight);
    const width = Math.ceil(clientWidth / p);
    const height = Math.ceil(clientHeight / p);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      Object.assign(this.canvas, { width, height });
      Object.assign(this.canvas.style, { width: `${width * p}px`, height: `${height * p}px` });
    }
    const t = performance.now() / 1000;
    this.rect(0, 0, width, height, '#07041a');
    // Um celular que deita sozinho
    const turn = Math.min(1, Math.max(0, (t % 2.4 - 0.5) / 0.5)) * Math.PI / 2;
    const middle = { x: width / 2, y: height * 0.42 };
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    for (let v = -26; v <= 26; v++) for (let u = -14; u <= 14; u++) {
      const edge = Math.abs(u) > 12 || Math.abs(v) > 24;
      const screen = Math.abs(u) < 11 && Math.abs(v) < 21;
      this.rect(middle.x + u * cos - v * sin, middle.y + u * sin + v * cos, 1.6, 1.6, edge ? '#21e6ff' : screen ? ((u + v + Math.floor(t * 8)) % 9 ? '#24195c' : '#ff3fd0') : '#0c0a1a');
    }
    this.center('VIRE O CELULAR', { x: 0, y: height * 0.42 + 42, w: width, h: 10 }, '#ffffff');
    if (t % 1.2 < 0.8) this.center('OU TOQUE AQUI', { x: 0, y: height * 0.42 + 58, w: width, h: 10 }, '#ffe14a');
  }
}
