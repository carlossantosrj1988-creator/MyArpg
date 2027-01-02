import { PlaneRenderer } from '../title/PlaneRenderer.js';

const PIXEL = 2; // pontos da tela por pixel do desenho
const FRAME = 1000 / 14;
const LIGHTS = 3; // luzes em cada fio
const kept = { key: null, art: null }; // vale para todas as telas de Status: só desenha de novo se a tela mudar de tamanho

// O fundo: a floresta que vira fiação. Parado, só com a luz correndo nos fios: vaga-lume que vira pulso.
export class StatusArt {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'ss-art';
    this.loop = this.loop.bind(this);
  }

  async start() {
    this.running = true;
    const turn = this.turn = {};
    const { clientWidth, clientHeight } = this.canvas;
    const [width, height] = [clientWidth, clientHeight].map((size) => Math.max(40, Math.ceil(size / PIXEL)));
    const key = `${width}x${height}`;
    if (kept.key !== key) Object.assign(kept, { key, art: PlaneRenderer.twoWorlds(width, height) });
    try {
      const art = await kept.art;
      if (turn !== this.turn) return;
      this.art = art;
    } catch (error) {
      kept.key = null;
      console.warn('Status sem o fundo em 3D:', error);
      return;
    }
    Object.assign(this.canvas, { width, height });
    this.canvas.classList.add('on');
    this.request = requestAnimationFrame(this.loop);
  }

  loop(now) {
    if (!this.running) return;
    this.request = requestAnimationFrame(this.loop);
    if (now - (this.last ?? 0) < FRAME) return;
    this.last = now;
    const c = this.canvas.getContext('2d');
    const { image, cables } = this.art;
    c.drawImage(image, 0, 0);
    cables.forEach((points, n) => {
      for (let i = 0; i < LIGHTS; i++) {
        const p = (now / 1000 * (0.05 + n % 3 * 0.012) + i / LIGHTS + n * 0.13) % 1;
        const at = p * (points.length - 1);
        const [a, b] = [points[Math.floor(at)], points[Math.min(points.length - 1, Math.floor(at) + 1)]];
        const x = Math.round(a[0] + (b[0] - a[0]) * (at % 1)), y = Math.round(a[1] + (b[1] - a[1]) * (at % 1));
        const tech = x / image.width > 0.5;
        c.fillStyle = tech ? '#21e6ff' : '#b87c2c';
        if (tech) c.fillRect(x - 3, y, 6, 1); else if (Math.sin(now / 260 + n + i) > -0.3) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } else continue;
        c.fillStyle = tech ? '#ffffff' : '#fff0b0';
        c.fillRect(x, y, 1, 1);
      }
    });
  }

  stop() {
    this.running = false;
    this.turn = null;
    cancelAnimationFrame(this.request);
  }
}
