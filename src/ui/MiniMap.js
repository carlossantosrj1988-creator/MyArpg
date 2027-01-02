import { PAD_SIGNS } from '../config/padActions.js';
import { settings } from '../systems/Settings.js';

const UNIT = 16; // px do mundo por ponto do mapa
const SEEN = 460; // px para cada lado que ele descobre ao passar
const SMALL = { w: 66, h: 42 };
const TALL = 94; // a altura do mapa aberto: a praia inteira, de cima a baixo
const SIGHT = 3; // colunas do mapa por pedaço descoberto
const COLORS = { land: [46, 62, 58, 150], sand: [150, 138, 104, 175], edge: [236, 224, 180, 255], sea: [46, 84, 104, 165], foam: [156, 208, 214, 255], solid: [70, 64, 58, 235] };

// O mapa no canto. Encostar nele, ou R2, abre o grande por cima da luta, que não para. Só mostra por onde ele já passou.
export class MiniMap {
  constructor(hud, game) {
    Object.assign(this, { hud, game, open: false });
    this.world = game.stageMap;
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.dataset.action = 'map';
    this.button.setAttribute('aria-label', 'Mapa');
    this.canvas = document.createElement('canvas');
    Object.assign(this.canvas, { width: SMALL.w, height: SMALL.h });
    this.button.appendChild(this.canvas);
    hud.bind(this.button, 'map', 'pointerdown', () => this.toggle());
    hud.root.appendChild(this.button);
    this.button.hidden = !this.world;
    if (!this.world) return;
    this.sheet = this.paint();
    this.seen = new Uint8Array(Math.ceil(this.sheet.width / SIGHT));
  }

  toggle() { if (this.world) this.open = !this.open; }

  // A praia inteira num desenho só: areia, beiradas, mar e o que está em pé
  paint() {
    const { world } = this;
    const sheet = document.createElement('canvas');
    Object.assign(sheet, { width: Math.ceil(world.width / UNIT), height: Math.ceil(world.height / UNIT) });
    const context = sheet.getContext('2d');
    const image = context.createImageData(sheet.width, sheet.height);
    for (let x = 0; x < sheet.width; x++) {
      const top = Math.round(world.cliff((x + 0.5) * UNIT) / UNIT), low = Math.round(world.water((x + 0.5) * UNIT) / UNIT);
      for (let y = 0; y < sheet.height; y++) image.data.set(y < top ? COLORS.land : y === top ? COLORS.edge : y < low ? COLORS.sand : y === low ? COLORS.foam : COLORS.sea, (y * sheet.width + x) * 4);
    }
    for (const { x, y, w, h } of world.solids) {
      const [left, right, top, low] = [(x - w / 2) / UNIT, (x + w / 2) / UNIT, (y - h / 2) / UNIT, (y + h / 2) / UNIT].map(Math.round);
      for (let row = top; row <= Math.max(top, low - 1); row++) for (let column = left; column <= Math.max(left, right - 1); column++) if (row >= 0 && column >= 0 && row < sheet.height && column < sheet.width) image.data.set(COLORS.solid, (row * sheet.width + column) * 4);
    }
    context.putImageData(image, 0, 0);
    return sheet;
  }

  // Quanto sobra até os botões de baixo muda com o celular
  place({ right, top, room, p }) {
    this.tall = Math.max(16, Math.min(SMALL.h, room));
    this.canvas.height = this.tall;
    Object.assign(this.button.style, { left: `${(right - SMALL.w) * p}px`, top: `${top * p}px`, width: `${SMALL.w * p}px`, height: `${this.tall * p}px` });
    Object.assign(this.canvas.style, { width: `${SMALL.w * p}px`, height: `${this.tall * p}px` });
    this.button.style.visibility = room < 16 ? 'hidden' : '';
  }

  discover() {
    const { x } = this.game.player;
    const from = Math.floor((x - SEEN) / UNIT / SIGHT), to = Math.floor((x + SEEN) / UNIT / SIGHT);
    for (let i = Math.max(0, from); i <= Math.min(this.seen.length - 1, to); i++) this.seen[i] = 1;
  }

  // Um pedaço do mapa centrado nele. context: onde desenhar
  view(context, left, top, w, h, t) {
    const { sheet, world, game: { player, enemySystem, beach } } = this;
    const wide = sheet.width, x0 = Math.round(Math.max(Math.min(0, (wide - w) / 2), Math.min(Math.max(wide - w, 0), player.x / UNIT - w / 2)));
    const y0 = Math.round(h >= sheet.height ? (sheet.height - h) / 2 : Math.max(0, Math.min(sheet.height - h, player.y / UNIT - h / 2)));
    for (let i = 0; i < this.seen.length; i++) { // só o que já viu
      const from = Math.max(i * SIGHT, x0, 0), to = Math.min((i + 1) * SIGHT, x0 + w, wide);
      if (!this.seen[i] || to <= from) continue;
      const row = Math.max(0, y0), count = Math.min(sheet.height - row, h - (row - y0));
      context.drawImage(sheet, from, row, to - from, count, left + from - x0, top + row - y0, to - from, count);
    }
    const dot = (x, y, color, size, ring) => {
      const [px, py] = [Math.round(x / UNIT - x0), Math.round(y / UNIT - y0)];
      if (px < 0 || py < 0 || px >= w || py >= h || !this.seen[Math.floor(x / UNIT / SIGHT)]) return;
      const half = size >> 1;
      if (ring) { context.fillStyle = ring; context.fillRect(left + px - half - 1, top + py - half - 1, size + 2, size + 2); }
      context.fillStyle = color; context.fillRect(left + px - half, top + py - half, size, size);
    };
    for (const { x, y } of beach?.art.fires ?? []) dot(x, y, Math.floor(t * 6 + x) % 2 ? '#ffc62a' : '#ff7a2c', 1);
    const alive = enemySystem.group.getChildren().find((enemy) => enemy.type.boss?.main);
    if (alive) dot(alive.x, alive.y, '#ff3a4a', 3, '#3a0810'); // o chefe
    dot(world.gate.x, world.gate.y, beach?.won ? (Math.floor(t * 3) % 2 ? '#ffffff' : '#ffe14a') : '#a88a54', 3, '#050507'); // o portão
    if (this.game.fighter?.active) dot(this.game.fighter.body.x, this.game.fighter.body.y, '#6fa8e8', 2, '#050507');
    dot(player.x, player.y, Math.floor(t * 4) % 2 ? '#ffffff' : '#ffb41e', 3, '#050507');
  }

  draw(t) {
    if (!this.world) return;
    this.discover();
    const { hud, tall } = this;
    const c = this.canvas.getContext('2d');
    c.clearRect(0, 0, SMALL.w, tall);
    c.fillStyle = 'rgba(7, 8, 24, .55)'; c.fillRect(1, 1, SMALL.w - 2, tall - 2);
    this.view(c, 1, 1, SMALL.w - 2, tall - 2, t);
    hud.context = c;
    const line = this.open ? '#ffe14a' : '#21e6ff';
    for (const [x, y, w, h] of [[1, 0, SMALL.w - 2, 1], [1, tall - 1, SMALL.w - 2, 1], [0, 1, 1, tall - 2], [SMALL.w - 1, 1, 1, tall - 2]]) hud.rect(x, y, w, h, line);
    if (hud.padMode) { const { text, lines, color = '#ffe14a' } = PAD_SIGNS[settings.padMap.map]; hud.rect(1, 1, 14, 9, '#2a2c48'); if (text) hud.text(text, 2, 2, color); else hud.bitmap(lines, { x: 1, y: 1, w: 13, h: 9 }, color); }
    hud.context = hud.main;
    if (this.open) this.drawOpen(t);
  }

  // O grande: no meio da tela, transparente, e a régua do caminho inteiro embaixo
  drawOpen(t) {
    const { hud, sheet } = this;
    const { width, height } = hud.layout;
    const w = Math.min(width - 24, sheet.width), h = Math.min(TALL, height - 66);
    const x = Math.round((width - w) / 2), y = Math.round((height - h) / 2) - 2;
    const c = hud.main;
    c.globalAlpha = 0.82;
    this.view(c, x, y, w, h, t);
    c.globalAlpha = 1;
    const rule = { x, y: y + h + 4, w };
    hud.rect(rule.x, rule.y, rule.w, 3, 'rgba(7, 8, 24, .7)');
    const size = w / this.seen.length;
    this.seen.forEach((on, i) => { if (on) hud.rect(rule.x + i * size, rule.y + 1, Math.ceil(size), 1, '#9a8a60'); });
    hud.rect(rule.x + this.game.player.x / this.world.width * w - 1, rule.y - 1, 3, 5, '#ffb41e');
  }
}
