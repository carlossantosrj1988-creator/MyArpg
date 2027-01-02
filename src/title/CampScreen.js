import { PlaneRenderer } from './PlaneRenderer.js';
import { PixelScreen, OFF, inside } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { GEAR } from '../ui/icons.js';
import { textWidth } from './pixelFont.js';
import { padControl } from '../systems/PadControl.js';

const SPOTS = [
  { id: 'portal', name: 'FASES' }, { id: 'tree', name: 'PASSIVAS' }, { id: 'forge', name: 'OFICINA' },
  { id: 'rack', name: 'EQUIPAR' }, { id: 'chest', name: 'BAÚ' }, { id: 'post', name: 'TREINO' },
  { id: 'banner', name: 'HABILIDADES' },
  { id: 'hero', name: 'STATUS' }
];
const OPENING = 0.45; // o objeto acende antes de a tela dele abrir
const HINT = 1.4;

// A base, no espírito do Darkest Dungeon: só a cena. Nada escrito; os objetos são os botões.
// O nome aparece só no instante do toque. Tocar no vazio mostra onde dá para tocar.
export class CampScreen extends PixelScreen {
  // hasPoints(): há passiva para gastar. hasSkillPoints(): há ponto de habilidade. onOpen(ponto). onOptions(). onExit(): volta à tela de save
  constructor({ hasPoints, hasSkillPoints, onOpen, onOptions, onExit }) {
    super('camp-screen');
    Object.assign(this, { hasPoints, hasSkillPoints, onOpen, onOptions, onExit });
    this.sound = new ArcadeSound();
    this.boxes = {};
    this.root.setAttribute('aria-label', 'Base. Teclas: 1 fases, 2 passivas, 3 oficina, 4 equipar, 5 baú, 6 treino, 7 habilidades, 8 status.');
    this.open();
  }

  arrange(width, height, wide) {
    this.layout = { width, height, exit: { x: 6, y: 6, w: 26, h: 16 }, options: { x: width - 32, y: 6, w: 26, h: 18 } };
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
      this.builtAt = this.time;
    } catch (error) {
      console.warn('Base sem o 3D:', error);
      this.failed = true;
    }
    this.place();
  }

  place() {
    const { width, height } = this.layout;
    this.camp?.resize(width + 2, height + 2, 0); // sobra que esconde a moldura do plano
    SPOTS.forEach(({ id }, i) => {
      if (!this.camp) { // sem 3D, vira uma lista
        this.boxes[id] = { x: Math.round((width - 90) / 2), y: 34 + i * 22, w: 90, h: 18 };
        return;
      }
      const { x, z, tall } = this.camp.views[0].spots[id];
      const foot = this.camp.project(0, x, 0, z + 0.8);
      const head = this.camp.project(0, x, tall, z);
      const w = 42;
      this.boxes[id] = { x: Math.max(0, Math.min(width - w, foot.x - w / 2)), y: head.y - 3, w, h: foot.y - head.y + 8 };
    });
  }

  getPadSpots() {
    if (this.busy || this.chosen || (!this.camp && !this.failed)) return [];
    const { exit, options } = this.layout;
    return [...SPOTS.map(({ id }) => ({ ...this.boxes[id], key: id, home: id === 'portal', own: Boolean(this.camp), run: () => this.choose(id) })), { ...exit, key: 'exit', label: 'SAIR' }, { ...options, key: 'options', label: 'OPÇÕES' }];
  }
  padCancel() {} // sair da base é só no botão

  touch(x, y) {
    if (this.busy || this.chosen) return;
    this.sound.start();
    if (inside(x, y, this.layout.exit, 6)) { this.sound.tap(); this.onExit(); return; }
    if (inside(x, y, this.layout.options, 6)) { this.sound.tap(); this.busy = true; this.onOptions(); return; }
    if (!this.camp && !this.failed) return;
    // Entre dois objetos encostados, vale o mais perto do dedo
    const near = SPOTS.filter(({ id }) => inside(x, y, this.boxes[id], 2))
      .map(({ id }) => ({ id, away: Math.hypot(x - this.boxes[id].x - this.boxes[id].w / 2, y - this.boxes[id].y - this.boxes[id].h / 2) }))
      .sort((a, b) => a.away - b.away);
    if (near.length) this.choose(near[0].id);
    else this.hintAt = this.time;
  }

  key(key) {
    if (this.busy || this.chosen) return;
    const spot = SPOTS[Number(key) - 1];
    if (spot) this.choose(spot.id);
    else if (key === 'Escape') this.onExit();
  }

  choose(id) {
    this.chosen = id;
    this.chosenAt = this.time;
    this.sound.tap();
  }

  // O objeto marcado: o que foi tocado, ou onde o controle está
  get marked() {
    if (this.chosen) return this.chosen;
    if (padControl.mode !== 'pad') return null;
    const key = this.padHandler.spot?.key;
    return SPOTS.some(({ id }) => id === key) ? key : null;
  }

  // O contorno no formato do objeto
  drawMark(t) {
    const { context: c } = this;
    const on = this.chosen ? Math.floor(t * 14) % 2 : Math.floor(t * 3) % 2;
    c.drawImage(this.camp.outline(0, this.marked, on ? '#ffffff' : '#ffe14a'), -1, -1);
  }

  drawName() {
    const { width } = this.layout;
    const { x, y, w } = this.boxes[this.marked];
    const { name } = SPOTS.find(({ id }) => id === this.marked);
    const wide = textWidth(name) + 14;
    const plate = { x: Math.max(3, Math.min(width - wide - 3, Math.round(x + w / 2 - wide / 2))), y: Math.max(4, Math.round(y) - 17), w: wide, h: 14 };
    this.panel(plate, { line: '#ffe14a', side: '#8a6a18', a: '#1c1412', b: '#17100e' }, 3);
    this.center(name, plate, '#fff0b0');
  }

  draw(t) {
    if (this.busy) return; // tem painel por cima: não gasta bateria
    const { context: c, layout: { width, height, exit, options } } = this;
    c.globalAlpha = 1;
    c.fillStyle = '#070a14';
    c.fillRect(0, 0, width, height);
    if (this.camp) {
      this.camp.render(t, { active: this.marked, bright: this.hasPoints(), call: this.hasSkillPoints() });
      this.camp.copy(c, 0, -1, -1);
      if (this.marked) this.drawMark(t);
      const dark = 1 - (t - this.builtAt) / 0.7; // a cena surge do escuro
      if (dark > 0) {
        c.globalAlpha = Math.min(1, dark);
        c.fillStyle = '#000000';
        c.fillRect(0, 0, width, height);
        c.globalAlpha = 1;
      }
    } else if (this.failed) for (const { id, name } of SPOTS) { this.panel(this.boxes[id], OFF, 3); this.center(name, this.boxes[id], '#ffffff'); }

    this.panel(exit, OFF, 3);
    this.center('<', exit, OFF.text);
    this.panel(options, OFF, 3);
    this.bitmap(GEAR, options, OFF.text);
    const hint = t - (this.hintAt ?? -9);
    if (this.camp && hint < HINT) for (const { id } of SPOTS) {
      const { x, y, w, h } = this.boxes[id];
      const size = 1 + Math.round(Math.sin(hint / HINT * Math.PI) * 2);
      c.fillStyle = '#fff0b0';
      for (let row = -size; row <= size; row++) c.fillRect(Math.round(x + w / 2) - size + Math.abs(row), Math.round(y + h / 2) + row, (size - Math.abs(row)) * 2 + 1, 1);
    }
    if (this.camp && this.marked) this.drawName();
    if (!this.chosen) return;
    if (t - this.chosenAt > OPENING) {
      const { chosen } = this;
      this.chosen = null;
      this.onOpen(chosen);
    }
  }

  close() {
    super.close();
    this.camp?.dispose();
  }
}
