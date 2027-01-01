import { PlaneRenderer } from '../title/PlaneRenderer.js';
import { getPixels } from './icons/index.js';

const FRAME = 1000 / 12;
const SMOOTH = 1000 / 40; // enquanto gira
const SPIN = 0.014; // radianos por ponto arrastado
const STICK = 0.0032; // radianos por ms, com o analógico todo de lado

// O personagem de verdade, vivo, com o que ele tem na mão. Uma tela só, que o painel põe onde quiser.
export class HeroFigure {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'it-figure';
    this.loop = this.loop.bind(this);
    this.angle = 0;
    this.goal = 0;
    // Arrastar gira o personagem
    this.canvas.addEventListener('pointerdown', (event) => { this.grab = event.clientX; this.canvas.setPointerCapture(event.pointerId); });
    this.canvas.addEventListener('pointermove', (event) => {
      if (this.grab === null || this.grab === undefined) return;
      this.goal = this.angle -= (event.clientX - this.grab) * SPIN;
      this.grab = event.clientX;
    });
    for (const type of ['pointerup', 'pointercancel']) this.canvas.addEventListener(type, () => { this.grab = null; });
  }

  // Pelo analógico direito do controle: para o mesmo lado que o dedo giraria
  turnBy(side, delta) { this.goal = this.angle -= side * STICK * delta; }

  // main e off: bases de item ou null. two: a principal usa as duas mãos
  hold(main, off, two, twin = false) {
    this.held = [main, off, two, twin];
    const key = `${main?.id}|${off?.id}|${two}|${twin}`;
    if (key === this.key || !this.painter) return;
    this.key = key;
    this.painter.hold(main && { base: main, pixels: getPixels(main) }, off && { base: off, pixels: getPixels(off) }, two, twin);
    const turn = Math.PI * 2;
    this.goal = this.painter.pose + Math.round((this.angle - this.painter.pose) / turn) * turn; // arma nova: volta ao melhor lado, pelo caminho curto
  }

  async start() {
    if (this.running) return;
    this.running = true;
    const turn = this.turn = {}; // fechar e abrir rápido: só a última vez vale
    if (!this.painter) {
      let painter;
      try { painter = await PlaneRenderer.figure(); } catch (error) { console.warn('Sem o 3D do personagem:', error); return; }
      if (turn !== this.turn) return painter.dispose();
      this.painter = painter;
      const { width, height } = this.painter.heroCell;
      Object.assign(this.canvas, { width, height });
      this.key = null;
      if (this.held) this.hold(...this.held);
      this.angle = this.goal;
    }
    this.request = requestAnimationFrame(this.loop);
  }

  loop(now) {
    if (!this.running) return;
    this.request = requestAnimationFrame(this.loop);
    const moving = this.angle !== this.drawn || this.angle !== this.goal;
    if (now - (this.last ?? 0) < (moving ? SMOOTH : FRAME)) return;
    this.angle = Math.abs(this.goal - this.angle) < 0.02 ? this.goal : this.angle + (this.goal - this.angle) * 0.3;
    this.drawn = this.angle;
    this.painter.face(this.angle);
    this.last = now;
    const context = this.canvas.getContext('2d');
    this.painter.render(now / 1000, 'stand');
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.painter.copy(context, 0, 0, 0);
  }

  stop() {
    this.running = false;
    this.turn = null;
    cancelAnimationFrame(this.request);
    this.painter?.dispose();
    this.painter = null;
  }
}
