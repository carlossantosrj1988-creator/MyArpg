import { PlaneRenderer } from './PlaneRenderer.js';
import { PixelScreen, OFF, inside } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';

const SPOTS = [
  { id: 'portal', name: 'FASES', color: '#ff3fd0' }, { id: 'tree', name: 'PASSIVAS', color: '#1fff3c' },
  { id: 'forge', name: 'OFICINA', color: '#ff8a3c' }, { id: 'rack', name: 'EQUIPAR', color: '#21e6ff' },
  { id: 'chest', name: 'BAÚ', color: '#ffd23f' }, { id: 'dummy', name: 'DPS', color: '#ff5a6e' }
];
const OPENING = 0.32; // o objeto reage antes de a tela dele abrir

// A base: imagem parada em pixel 3D, e cada objeto tocado abre uma coisa.
export class CampScreen extends PixelScreen {
  // info(): { name, level, points }. onOpen(ponto). onExit(): volta à tela de save
  constructor({ info, onOpen, onExit }) {
    super('camp-screen');
    this.info = info;
    this.onOpen = onOpen;
    this.onExit = onExit;
    this.sound = new ArcadeSound();
    this.boxes = {};
    this.root.setAttribute('aria-label', 'Base. Fases, passivas, oficina, equipar, baú e DPS.');
    this.open();
  }

  arrange(width, height, wide) {
    this.layout = { width, height, exit: { x: width - 44, y: 5, w: 38, h: 16 }, badge: { x: 6, y: 5, w: 0, h: 16 } };
    if (this.wide !== wide || !this.camp) this.build(wide);
    else this.place();
  }

  // Deitado e em pé têm arrumações diferentes: girou, monta de novo
  async build(wide) {
    this.wide = wide;
    try {
      const camp = await PlaneRenderer.camp(wide);
      if (this.closed || this.wide !== wide) return camp.dispose();
      this.camp?.dispose();
      this.camp = camp;
      this.place();
    } catch (error) {
      console.warn('Base sem o 3D:', error);
      this.failed = true;
      this.place();
    }
  }

  place() {
    const { width, height } = this.layout;
    this.camp?.resize(width + 2, height + 2, 0); // sobra que esconde a moldura do plano
    SPOTS.forEach(({ id, name }, i) => {
      const w = textWidth(name) + 14;
      let box;
      if (this.camp) {
        const { x, z, tall } = this.camp.views[0].spots[id];
        const foot = this.camp.project(0, x, 0, z + 0.9);
        const head = this.camp.project(0, x, tall, z);
        const left = Math.max(2, Math.min(width - w - 2, Math.round(foot.x - w / 2)));
        const y = Math.min(height - 17, Math.round(foot.y));
        const label = { x: left, y, w, h: 14 };
        const reach = Math.max(w, 44);
        box = { label, area: { x: foot.x - reach / 2, y: head.y, w: reach, h: y + 14 - head.y } };
      } else { // sem 3D, vira uma lista
        const label = { x: Math.round((width - 90) / 2), y: 30 + i * 22, w: 90, h: 18 };
        box = { label, area: label };
      }
      this.boxes[id] = box;
    });
  }

  touch(x, y) {
    if (this.busy || this.chosen) return;
    this.sound.start();
    if (inside(x, y, this.layout.exit, 5)) { this.sound.tap(); this.onExit(); return; }
    if (!this.camp && !this.failed) return;
    // O nome ganha do desenho, porque os desenhos podem se encostar
    const spot = SPOTS.find(({ id }) => inside(x, y, this.boxes[id].label, 3)) ?? SPOTS.find(({ id }) => inside(x, y, this.boxes[id].area));
    if (spot) this.choose(spot.id);
  }

  key(key) {
    if (this.busy || this.chosen) return;
    const spot = SPOTS[Number(key) - 1];
    if (spot) this.choose(spot.id);
  }

  choose(id) {
    this.chosen = id;
    this.chosenAt = this.time;
    this.sound.tap();
  }

  draw(t) {
    if (this.busy) return; // tem painel por cima: não gasta bateria
    const { context: c, layout: { width, height, exit, badge } } = this;
    c.fillStyle = '#160c38';
    c.fillRect(0, 0, width, height);
    if (this.camp) {
      this.camp.render(t, this.chosen);
      this.camp.copy(c, 0, -1, -1);
    } else if (!this.failed) {
      c.fillStyle = '#e8f0ff';
      const line = Math.round(width * (0.2 + 0.1 * Math.sin(t * 6)));
      c.fillRect((width - line) >> 1, height >> 1, line, 1);
    }
    const { name, level, points } = this.info();
    if (this.camp || this.failed) for (const { id, name: label, color } of SPOTS) {
      const box = this.boxes[id].label;
      const on = this.chosen === id;
      this.panel(box, { line: color, side: color, a: on ? '#4a3a8e' : '#140c34', b: on ? '#40327e' : '#100a2a' }, 3);
      this.center(label, box, '#ffffff');
      if (id === 'tree' && points > 0) this.mark(String(points), box, t);
    }
    const text = `${name} NV ${level}`;
    badge.w = textWidth(text) + 14;
    this.panel(badge, { line: '#ff5a6e', side: '#7a2a4a', a: '#171038', b: '#120c2e' }, 3);
    this.center(text, badge, '#ffffff');
    this.panel(exit, OFF, 3);
    this.center('SAIR', exit, '#ffffff');
    if (this.chosen && t - this.chosenAt > OPENING) {
      const { chosen } = this;
      this.chosen = null;
      this.onOpen(chosen);
    }
  }

  // Pontos de passiva para gastar
  mark(value, { x, y, w }, t) {
    const c = this.context;
    const wide = textWidth(value) + 6;
    const top = y - 6 - Math.round(Math.abs(Math.sin(t * 4)) * 2);
    c.fillStyle = '#ffd23f';
    c.fillRect(x + w - wide + 3, top, wide, 11);
    this.text(value, x + w - wide + 6, top + 2, '#ffffff');
  }

  close() {
    super.close();
    this.camp?.dispose();
  }
}
