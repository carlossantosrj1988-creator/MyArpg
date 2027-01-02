import { PlaneRenderer } from '../title/PlaneRenderer.js';

const PIXEL = 2; // pontos da tela por pixel do desenho
const FRAME = 1000 / 12;
const photos = new Map(); // último quadro de cada lugar: aparece na hora enquanto o 3D monta de novo

// O lugar que fica atrás de uma tela, vivo: só os detalhes se mexem. Liga ao abrir e desliga ao fechar.
export class PlaceArt {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'place-art';
    this.loop = this.loop.bind(this);
  }

  // size: em pixels do desenho. Sem ele, vale o tamanho do canvas na tela
  async start(name, size) {
    if (this.name === name && this.painter) return;
    this.stop();
    const turn = this.turn = {};
    this.name = name;
    const { clientWidth, clientHeight } = this.canvas;
    const { width, height } = size ?? { width: Math.max(40, Math.ceil(clientWidth / PIXEL)), height: Math.max(40, Math.ceil(clientHeight / PIXEL)) };
    Object.assign(this.canvas, { width, height });
    const photo = photos.get(name);
    this.ready = Boolean(photo);
    if (photo) this.canvas.getContext('2d').drawImage(photo, 0, 0, width, height);
    this.canvas.classList.toggle('on', this.ready);
    await new Promise((done) => setTimeout(done, 30)); // a tela aparece antes de o 3D ocupar o celular
    if (turn !== this.turn) return;
    let painter;
    try { painter = await PlaneRenderer.place(name); } catch (error) { console.warn('Sem o cenário da tela:', error); return; }
    if (turn !== this.turn) { painter.dispose(); return; }
    painter.resize(width + 2, height + 2, 0); // a sobra esconde a moldura do plano
    this.painter = painter;
    this.last = 0;
    this.request = requestAnimationFrame(this.loop);
  }

  loop(now) {
    this.request = requestAnimationFrame(this.loop);
    if (now - this.last < FRAME) return;
    this.last = now;
    this.painter.render(now / 1000);
    this.painter.copy(this.canvas.getContext('2d'), 0, -1, -1);
    this.ready = true;
    this.canvas.classList.add('on');
  }

  stop() {
    this.turn = null;
    cancelAnimationFrame(this.request);
    if (!this.painter) return;
    const photo = document.createElement('canvas');
    Object.assign(photo, { width: this.canvas.width, height: this.canvas.height });
    photo.getContext('2d').drawImage(this.canvas, 0, 0);
    photos.set(this.name, photo);
    this.painter.dispose();
    this.painter = null;
  }
}
