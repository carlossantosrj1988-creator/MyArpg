import { eachPixel, textWidth } from './pixelFont.js';

export const SHADE = '#050507';

// Desenho em pixel comum às telas e ao HUD. Quem herda tem this.context, um canvas de baixa resolução.
export class PixelPen {
  rect(x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    this.context.fillStyle = color;
    this.context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Janela inclinada, como as dos planos na abertura
  panel({ x, y, w, h }, look, slant = 5) {
    for (let row = 0; row < h; row++) {
      const left = x + Math.round(slant * (1 - row / (h - 1)));
      const edge = row === 0 || row === h - 1;
      this.rect(left, y + row, w - slant, 1, edge ? look.line : row % 2 ? look.a : look.b);
      if (edge) continue;
      this.rect(left, y + row, 1, 1, look.line);
      this.rect(left + w - slant - 1, y + row, 1, 1, look.side);
    }
  }

  // Desenho de '#' e '.', no meio da caixa
  bitmap(lines, { x, y, w, h }, color, size = 1) {
    const left = x + Math.round((w - lines[0].length * size) / 2);
    const top = y + Math.round((h - lines.length * size) / 2);
    lines.forEach((line, row) => [...line].forEach((key, column) => { if (key === '#') this.rect(left + column * size, top + row * size, size, size, color); }));
  }

  center(value, { x, y, w, h }, color, size = 1) {
    this.text(value, x + Math.round((w - textWidth(value) * size) / 2), y + Math.round((h - 7 * size) / 2), color, size);
  }

  // Sem a sombra
  plain(value, x, y, color, size = 1) {
    this.context.fillStyle = color;
    eachPixel(value, (column, row) => this.context.fillRect(x + column * size, y + row * size, size, size));
  }

  text(value, x, y, color, size = 1) {
    const c = this.context;
    for (const [offset, paint] of [[1, SHADE], [0, color]]) {
      c.fillStyle = paint;
      eachPixel(value, (column, row) => c.fillRect(x + (column + offset) * size, y + (row + offset) * size, size, size));
    }
  }
}
