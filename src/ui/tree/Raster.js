// Tela pequena pintada ponto a ponto. Tudo aqui SOMA luz ao que já está embaixo, como no céu, menos set e darken.
export const toRgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

export class Raster {
  resize(context, width, height) {
    this.context = context;
    this.width = width;
    this.height = height;
    this.image = context.createImageData(width, height);
    this.bytes = this.image.data;
    this.words = new Uint32Array(this.bytes.buffer);
  }

  show() { this.context.putImageData(this.image, 0, 0); }

  set(x, y, [r, g, b]) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.words[y * this.width + x] = 0xff000000 | b << 16 | g << 8 | r;
  }

  // Uint8Clamped não deixa passar de 255
  add(x, y, color, light) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const at = (y * this.width + x) * 4;
    if (this.bytes[at + 3] < 255) this.bytes[at + 3] += 255 * light; // dentro da janela
    this.bytes[at] += color[0] * light;
    this.bytes[at + 1] += color[1] * light;
    this.bytes[at + 2] += color[2] * light;
  }

  // Janela redonda e transparente: deixa ver a imagem que fica atrás do canvas
  open(cx, cy, radius) {
    this.window = this.scan(cx, cy, radius, (at, far) => { if (far < radius * radius) this.words[at] = 0; });
  }

  // Luz sobre transparente: a cor volta a ser inteira e quem enfraquece é a transparência
  closeWindow() {
    const { bytes, width } = this;
    if (!this.window) return;
    const { left, right, top, bottom } = this.window;
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      const at = (y * width + x) * 4;
      const alpha = bytes[at + 3];
      if (!alpha || alpha === 255) continue;
      for (let i = 0; i < 3; i++) bytes[at + i] = bytes[at + i] * 255 / alpha;
    }
    this.window = null;
  }

  // Chama visit(posição, distância ao quadrado) só no que aparece
  scan(cx, cy, radius, visit) {
    const box = { left: Math.max(0, cx - radius), right: Math.min(this.width - 1, cx + radius), top: Math.max(0, cy - radius), bottom: Math.min(this.height - 1, cy + radius) };
    for (let y = box.top; y <= box.bottom; y++) for (let x = box.left; x <= box.right; x++) visit(y * this.width + x, (x - cx) * (x - cx) + (y - cy) * (y - cy));
    return box;
  }

  band(cx, cy, inner, outer, [r, g, b]) {
    const paint = (0xff000000 | b << 16 | g << 8 | r) >>> 0;
    this.scan(cx, cy, Math.ceil(outer), (at, far) => { if (far >= inner * inner && far < outer * outer) this.words[at] = paint; });
  }

  // Escurece tudo, menos o que é transparente
  dim(keep) {
    const { bytes } = this;
    for (let at = 0; at < bytes.length; at += 4) { bytes[at] *= keep; bytes[at + 1] *= keep; bytes[at + 2] *= keep; }
  }

  darken(cx, cy, radius, keep) {
    for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
      const [px, py] = [cx + x, cy + y];
      if (x * x + y * y > radius * radius + 1 || px < 0 || py < 0 || px >= this.width || py >= this.height) continue;
      const at = (py * this.width + px) * 4;
      this.bytes[at] *= keep; this.bytes[at + 1] *= keep; this.bytes[at + 2] *= keep;
    }
  }

  // light: número, ou função do passo ao longo da linha. Devolve o passo seguinte, para emendar.
  line(x0, y0, x1, y1, color, light, step = 0) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const total = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    if (Math.max(x0, x1) < 0 || Math.max(y0, y1) < 0 || Math.min(x0, x1) >= this.width || Math.min(y0, y1) >= this.height) return step + total;
    const [dx, dy] = total ? [(x1 - x0) / total, (y1 - y0) / total] : [0, 0];
    for (let i = 0; i < total; i++) this.add(Math.round(x0 + dx * i), Math.round(y0 + dy * i), color, typeof light === 'number' ? light : light(step + i));
    return step + total;
  }

  // Miolo em xadrez, para o céu aparecer por trás
  fill(points, color, light) {
    let top = Infinity;
    let bottom = -Infinity;
    for (const [, y] of points) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
    for (let y = Math.max(0, Math.ceil(top)); y <= Math.min(this.height - 1, bottom); y++) {
      const cuts = [];
      points.forEach(([ax, ay], index) => {
        const [bx, by] = points[(index + 1) % points.length];
        if ((ay <= y) !== (by <= y)) cuts.push(ax + (y - ay) / (by - ay) * (bx - ax));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(cuts[i])); x < Math.min(this.width, cuts[i + 1]); x++) if ((x + y) & 1) this.add(x, y, color, light);
      }
    }
  }

  // Luz redonda que some para fora
  glow(cx, cy, radius, color, light) {
    for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
      const far = Math.sqrt(x * x + y * y) / (radius + 0.5);
      if (far < 1) this.add(cx + x, cy + y, color, light * (1 - far) * (1 - far));
    }
  }

  ring(cx, cy, radius, color, light) {
    let [x, y, error] = [radius, 0, 1 - radius];
    const seen = new Set();
    const plot = (px, py) => { const key = px * 4096 + py; if (!seen.has(key)) { seen.add(key); this.add(cx + px, cy + py, color, light); } };
    while (x >= y) {
      for (const [a, b] of [[x, y], [y, x]]) { plot(a, b); plot(-a, b); plot(a, -b); plot(-a, -b); }
      y++;
      if (error < 0) error += 2 * y + 1; else { x--; error += 2 * (y - x) + 1; }
    }
  }

  // Estrela de quatro pontas
  star(cx, cy, radius, color, light = 1) {
    const edge = Math.sqrt(radius) + 0.15;
    for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
      if (Math.sqrt(Math.abs(x)) + Math.sqrt(Math.abs(y)) <= edge) this.add(cx + x, cy + y, color, light);
    }
  }

  disc(cx, cy, radius, color) {
    for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) if (x * x + y * y <= radius * radius + radius * 0.6) this.set(cx + x, cy + y, color);
  }
}
