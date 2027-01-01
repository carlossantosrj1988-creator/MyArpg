import { STONE_SOCKETS, STONE_TYPES } from '../config/phaseStones.js';
import { stoneCanvas } from '../ui/icons/index.js';
import { OFF, inside, wrap } from './PixelScreen.js';

const SIZE = 41;
const CELL = 36;
const HALF = SIZE >> 1;
// Está dentro do encaixe? x e y a partir do centro, r é o tamanho
const SHAPES = {
  hexagon: (x, y, r) => Math.abs(y) <= r * 0.9 && Math.abs(x) + Math.abs(y) * 0.5 <= r,
  circle: (x, y, r) => x * x + y * y <= r * r,
  shield: (x, y, r) => y >= -r * 0.95 && y <= r && Math.abs(x) <= r * 0.95 * (y < r * 0.15 ? 1 : ((r - y) / (r * 0.85)) ** 0.5),
  octagon: (x, y, r) => Math.max(Math.abs(x), Math.abs(y)) <= r * 0.94 && Math.abs(x) + Math.abs(y) <= r * 1.36
};
const SIGNS = {
  phase: ['##.......', '#######..', '#########', '#########', '#######..', '##.......', '##.......', '##.......', '##.......'],
  survival: ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  boss: ['..#####..', '.#######.', '#########', '#..###..#', '#..###..#', '####.####', '.#######.', '..#.#.#..', '..#.#.#..'],
  infinite: ['..##...##..', '.#..#.#..#.', '#....#....#', '#....#....#', '.#..#.#..#.', '..##...##..']
};
const nameOf = (id) => STONE_TYPES.find((type) => type.id === id).name.toUpperCase();

// O encaixe de pedra da tela de fases, e a lista que ele abre. Um por modo; cada um lembra a pedra dele.
// pen: a tela (PixelScreen). stones: as que o personagem carrega
export class StoneSocket {
  constructor(pen, stones) {
    this.pen = pen;
    this.stones = stones;
    this.placed = {};
    this.picking = false;
  }

  get rule() { return STONE_SOCKETS[this.pen.id]; }
  get stone() { return this.placed[this.pen.id] ?? null; }
  get fitting() { return this.stones.items.filter(({ id }) => id === this.rule.stone); }

  arrange(view, area) {
    this.box = { x: view.x + ((view.w - SIZE) >> 1), y: view.y + view.h - SIZE - 5, w: SIZE, h: SIZE };
    this.area = area;
    this.columns = Math.floor((area.w - 24) / CELL);
    this.close = { x: area.x + area.w - 62, y: area.y + 4, w: 54, h: 17 };
    this.remove = { x: area.x + area.w - 120, y: area.y + 4, w: 54, h: 17 };
  }

  cell(index) {
    const { x, y, w } = this.area;
    return { x: x + Math.round((w - this.columns * CELL) / 2) + index % this.columns * CELL, y: y + 25 + Math.floor(index / this.columns) * CELL, w: CELL - 2, h: CELL - 2 };
  }

  // Devolve true se o toque era dele
  touch(x, y) {
    const { sound } = this.pen;
    if (!this.picking) {
      if (!inside(x, y, this.box, 3)) return false;
      this.picking = true;
      sound.tap();
      return true;
    }
    const chosen = this.fitting.find((_, index) => inside(x, y, this.cell(index)));
    if (chosen) this.placed[this.pen.id] = chosen;
    else if (this.stone && inside(x, y, this.remove, 2)) this.placed[this.pen.id] = null;
    else if (!inside(x, y, this.close, 3) && inside(x, y, this.area)) return true;
    this.picking = false;
    if (chosen) sound.swap(); else sound.tap();
    return true;
  }

  draw(t) {
    const { pen, rule, box, stone } = this;
    const [cx, cy] = [box.x + HALF, box.y + HALF];
    const shape = SHAPES[rule.shape];
    const pulse = stone || Math.sin(t * 4) > -0.2;
    for (let y = -HALF; y <= HALF; y++) for (let x = -HALF; x <= HALF; x++) {
      if (!shape(x, y, HALF)) continue;
      const color = !shape(x, y, HALF - 1) ? '#07041a' : !shape(x, y, HALF - 3) ? (pulse ? rule.color : '#6a6490') : !shape(x, y, HALF - 4) ? '#07041a' : (x + y) % 2 ? '#120c2e' : '#0c0822';
      pen.rect(cx + x, cy + y, 1, 1, color);
    }
    if (stone) {
      pen.context.drawImage(stoneCanvas(stone), cx - 16, cy - 16);
      const label = `T${stone.tier}`;
      pen.rect(box.x + SIZE + 1, cy - 6, label.length * 6 + 4, 13, '#07041a');
      pen.text(label, box.x + SIZE + 3, cy - 3, rule.color);
    } else {
      pen.bitmap(SIGNS[rule.stone], box, pulse ? rule.color : '#6a6490');
      pen.text('+', box.x + SIZE + 3, cy - 3, '#ffffff');
    }
  }

  drawPicker(t) {
    if (!this.picking) return;
    const { pen, rule, area, fitting } = this;
    pen.rect(area.x - 2, area.y - 1, area.w + 4, area.h + 6, '#07041a'); // esconde o que está embaixo
    pen.panel(area, { line: rule.color, side: rule.color, a: '#0c0822', b: '#0a071c' }, 4);
    pen.text(nameOf(rule.stone), area.x + 10, area.y + 9, rule.color);
    pen.panel(this.close, OFF, 3);
    pen.center('VOLTAR', this.close, '#ffffff');
    if (this.stone) {
      pen.panel(this.remove, OFF, 3);
      pen.center('TIRAR', this.remove, '#ffffff');
    }
    if (!fitting.length) {
      const lines = wrap('VOCÊ NÃO ESTÁ CARREGANDO NENHUMA. PEGUE NO BAÚ AS QUE QUER USAR.', Math.floor((area.w - 30) / 6));
      lines.forEach((line, i) => pen.text(line, area.x + 12, area.y + 34 + i * 11, '#c9c4f0'));
    }
    fitting.forEach((stone, index) => {
      const cell = this.cell(index);
      if (cell.y + cell.h > area.y + area.h) return;
      const on = stone === this.stone;
      pen.rect(cell.x, cell.y, cell.w, cell.h, on ? (t % 0.8 < 0.5 ? '#ffffff' : rule.color) : { magic: '#5c9bff', rare: '#ffd23f' }[stone.rarity] ?? '#3a3470');
      pen.rect(cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 2, on ? '#2b2a66' : '#120c2e');
      pen.context.drawImage(stoneCanvas(stone), cell.x + 1, cell.y + 1);
      pen.text(`T${stone.tier}`, cell.x + 2, cell.y + 2, '#ffffff');
    });
  }
}
