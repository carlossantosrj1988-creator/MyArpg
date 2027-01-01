import { padControl } from '../systems/PadControl.js';
import { VERSION } from '../config/version.js';
import { PlaneRenderer } from './PlaneRenderer.js';
import { ArcadeSound } from './arcadeSound.js';
import { TitleMusic } from './TitleMusic.js';
import { eachPixel, textWidth } from './pixelFont.js';

// Tela inicial: um canvas de baixa resolução esticado sem suavizar. Tudo anda a 20 quadros
// por segundo, como fliperama, o que também deixa leve no celular.
const FRAME = 1000 / 20;
const NEON = ['#21e6ff', '#3d7bff', '#9a4bff', '#ff3fd0', '#ff2e6a', '#ff8a3c', '#ffe14a', '#5affb0'];
const INK = '#07041a';
const HERO = 6;
const clamp = (value) => Math.min(1, Math.max(0, value));
const out = (p) => 1 - (1 - clamp(p)) ** 3;
const hex = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const mix = (a, b, p) => { const [x, y] = [hex(a), hex(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * p)).join()})`; };
// Cores já misturadas: 8 passos entre uma e outra, em três luzes
const RAMP = NEON.flatMap((color, i) => Array.from({ length: 8 }, (_, step) => {
  const base = mix(color, NEON[(i + 1) % NEON.length], step / 8);
  const solid = `#${base.match(/\d+/g).map((v) => Number(v).toString(16).padStart(2, '0')).join('')}`;
  return { base, light: mix(solid, '#ffffff', 0.7), dark: mix(solid, INK, 0.68) };
}));

// Segundos da abertura
const TIMES = { windows: 0.5, each: 0.22, logo: [1.5, 1.9, 2.2], hero: 2.7, ready: 3.3 };
const COIN = { insert: 0.75, crack: 1.05, jump: 1.35, zoom: 1.75, end: 2.35 };

export class TitleScreen {
  // onStart: chamado quando a tela já está toda branca
  constructor({ onTouch, onStart }) {
    this.onTouch = onTouch;
    this.onStart = onStart;
    this.sound = new ArcadeSound();
    this.music = new TitleMusic();
    this.on = false; // desligada até o primeiro toque, que libera o som
    this.credit = 0;
    this.lastFrame = 0;
    this.stars = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), speed: 0.004 + Math.random() * 0.012, tone: Math.floor(Math.random() * 3) }));

    this.root = document.createElement('div');
    this.root.className = 'title-screen';
    this.root.setAttribute('role', 'button');
    this.root.setAttribute('aria-label', 'Dimensões e Planos. Toque para ligar e toque de novo para jogar.');
    this.canvas = document.createElement('canvas');
    this.root.appendChild(this.canvas);
    this.context = this.canvas.getContext('2d');
    this.root.addEventListener('pointerup', () => this.touch());
    this.onKey = (event) => { if (event.key === 'Enter' || event.key === ' ') this.touch(); };
    window.addEventListener('keydown', this.onKey);
    padControl.add(this.root, { press: () => this.touch() });
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    document.getElementById('game').appendChild(this.root);
    this.resize();
    this.loop = this.loop.bind(this);
    this.request = requestAnimationFrame(this.loop);

    // Sem internet ou sem WebGL, o título funciona do mesmo jeito, só sem os planos
    PlaneRenderer.create().then((planes) => {
      if (this.closed) return planes.dispose();
      this.planes = planes;
      this.resize();
      this.began = undefined; // a abertura espera os planos ficarem prontos
    }).catch((error) => { console.warn('Abertura sem os planos 3D:', error); this.failed = true; });
  }

  resize() {
    const { clientWidth, clientHeight } = this.root;
    if (!clientWidth) return;
    const wide = clientWidth > clientHeight;
    this.pixel = Math.max(1, Math.round(wide ? clientHeight / 190 : clientWidth / 190));
    const width = this.canvas.width = Math.ceil(clientWidth / this.pixel);
    const height = this.canvas.height = Math.ceil(clientHeight / this.pixel);
    this.canvas.style.width = `${width * this.pixel}px`;
    this.canvas.style.height = `${height * this.pixel}px`;
    const columns = wide ? 6 : 3;
    const rows = 6 / columns;
    const logo = wide ? 76 : 104;
    const footer = wide ? 34 : 76;
    const gap = 3;
    const slant = wide ? 14 : 10;
    const window = {
      width: Math.min(wide ? 74 : 60, Math.floor((width - 16 - slant - gap * (columns - 1)) / columns)),
      height: Math.min(wide ? 200 : 118, Math.floor((height - logo - footer - gap * (rows - 1)) / rows))
    };
    const left = Math.round((width - (window.width + gap) * columns + gap - slant) / 2);
    const top = wide ? logo : Math.round(logo + (height - logo - footer - (window.height + gap) * rows + gap) / 2);
    this.layout = {
      width, height, wide, logo, window, slant,
      cells: Array.from({ length: 6 }, (_, i) => ({ x: left + (i % columns) * (window.width + gap), y: top + Math.floor(i / columns) * (window.height + gap) })),
      bottom: top + (window.height + gap) * rows - gap
    };
    this.planes?.resize(window.width + slant, window.height, slant);
  }

  touch() {
    this.onTouch?.();
    this.sound.start();
    if (!this.on) {
      this.on = true;
      this.began = undefined;
      this.music.start(this.sound.context);
      return;
    }
    if (this.coinAt !== undefined) return;
    this.sound.coin();
    this.coinAt = this.time;
    this.began = Math.min(this.began ?? 0, this.time - TIMES.ready); // pula o resto da abertura
    this.chosen = Math.floor(Math.random() * 6);
  }

  loop(now) {
    this.request = requestAnimationFrame(this.loop);
    if (now - this.lastFrame < FRAME - 4) return;
    this.lastFrame = now;
    this.time = now / 1000;
    if (!this.on) return this.drawOff();
    if (!this.planes && !this.failed && this.coinAt === undefined) return this.drawLoading();
    this.began ??= this.time;
    this.draw(this.time - this.began, this.coinAt === undefined ? -1 : this.time - this.coinAt);
  }

  drawOff() {
    const { context: c, layout: { width, height } } = this;
    c.fillStyle = '#000000';
    c.fillRect(0, 0, width, height);
    this.drawVersion();
    const label = 'TOQUE PARA LIGAR';
    if (this.time % 1.1 < 0.7) this.text(label, Math.round((width - textWidth(label)) / 2), (height >> 1) - 4, '#21e6ff');
  }

  drawLoading() {
    const { context: c, layout: { width, height } } = this;
    c.fillStyle = INK;
    c.fillRect(0, 0, width, height);
    // TV antiga ligando: uma linha que respira
    const size = Math.round(width * (0.1 + 0.08 * Math.sin(this.time * 6)));
    c.fillStyle = '#e8f0ff';
    c.fillRect((width - size) >> 1, height >> 1, size, 1);
  }

  draw(t, coin) {
    const { context: c, layout, planes } = this;
    const { width, height, cells } = layout;
    const landed = t - TIMES.hero;
    const hits = [...TIMES.logo.map((at) => t - at - 0.18), landed];
    const shake = hits.some((since) => since > 0 && since < 0.14) || (coin > COIN.crack && coin < COIN.crack + 0.2)
      ? Math.round(Math.random() * 2 - 1) * 2 : 0;

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = INK;
    c.fillRect(0, 0, width, height);
    if (coin >= COIN.end) return this.finish();
    if (coin > COIN.zoom) this.zoomInto(cells[this.chosen], (coin - COIN.zoom) / (COIN.end - COIN.zoom));
    else c.translate(0, shake);
    this.drawStars(t);

    if (planes) {
      planes.open = cells.map((_, i) => out((t - TIMES.windows - i * TIMES.each) / 0.25));
      planes.flash = cells.map((_, i) => {
        const opening = t - TIMES.windows - i * TIMES.each;
        if (coin > COIN.insert && i === this.chosen) return coin < COIN.crack ? (Math.floor(coin * 16) % 2) * 0.5 : clamp((coin - COIN.zoom) * 2.4);
        return opening > 0 && opening < 0.3 ? 1 - opening / 0.3 : 0;
      });
      planes.render(this.time, coin > COIN.crack ? 'air' : landed < 0 ? 'air' : 'stand');
      cells.forEach(({ x, y }, i) => {
        if (!planes.open[i]) return;
        c.globalAlpha = coin > COIN.crack && i !== this.chosen ? 0.35 : 1;
        planes.copy(c, i, x, y);
        c.globalAlpha = 1;
      });
      if (coin > COIN.crack) this.drawCracks(cells[this.chosen], clamp((coin - COIN.crack) / 0.25));
      this.drawHero(landed, coin);
    }
    this.drawLogo(t);
    if (coin < COIN.jump) this.drawVersion();
    if (t > TIMES.ready && coin < COIN.jump) this.drawFooter(t, coin);
    if (coin > COIN.zoom) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = clamp((coin - COIN.zoom - 0.25) / 0.3);
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, width, height);
      c.globalAlpha = 1;
    }
    this.playCues(coin);
  }

  playCues(coin) {
    for (const [cue, at] of [['crack', COIN.crack], ['warp', COIN.jump]]) {
      if (coin >= at && !this[`${cue}Played`]) { this[`${cue}Played`] = true; this.sound[cue](); }
    }
  }

  zoomInto({ x, y }, progress) {
    const { width, height, window, slant } = this.layout;
    const p = clamp(progress) ** 2;
    const scale = 1 + p * 7;
    const cx = x + (window.width + slant) / 2;
    const cy = y + window.height / 2;
    this.context.imageSmoothingEnabled = false;
    this.context.setTransform(scale, 0, 0, scale, cx + (width / 2 - cx) * p - cx * scale, cy + (height / 2 - cy) * p - cy * scale);
  }

  drawStars(t) {
    const { context: c, layout: { width, height } } = this;
    for (const { x, y, speed, tone } of this.stars) {
      c.fillStyle = ['#3a3470', '#6a62a8', '#e8f0ff'][tone];
      c.fillRect(Math.floor(((x - t * speed) % 1 + 1) % 1 * width), Math.floor(y * height), 1, 1);
    }
  }

  // ---- Título ----
  drawLogo(t) {
    const { width, wide } = this.layout;
    const size = Math.max(2, Math.min(3, Math.floor((width - 12) / (wide ? 90 : 64))));
    const top = textWidth('DIMENSÕES') * size;
    const bottom = textWidth('PLANOS') * size;
    // Escada: DIMENSÕES, o & no degrau do meio e PLANOS embaixo à direita
    const amp = size;
    const span = wide ? top + 5 * amp + bottom - 12 * size : Math.min(width - 14, Math.max(top, bottom) + 34);
    const left = Math.round((width - span) / 2);
    const y = wide ? 12 : 24;
    const rows = wide ? [0, 15, 39] : [0, 11 * size, 23 * size];
    const middle = wide ? left + top + 7 : Math.round(width / 2 - 2.5 * amp);
    const [a, b, c] = TIMES.logo.map((at) => out((t - at) / 0.18));
    if (a) this.drawWord('DIMENSÕES', left - (1 - a) * width, y + rows[0], size, t, 0);
    if (c) this.drawWord('PLANOS', left + span - bottom + (1 - c) * width, y + rows[2], size, t, 20, this.flicker(t));
    if (b) {
      // O & gira como um portal de vez em quando
      const turn = t % 6;
      const squash = turn > 4.6 ? Math.cos((turn - 4.6) / 1.4 * Math.PI * 2) : 1;
      this.drawWord('&', middle, y + rows[1] - (1 - b) * 80, amp, t, 34, 1, squash);
    }
  }

  // Letreiro com mau contato
  flicker(t) {
    const beat = t % 5.3;
    return (beat > 3.1 && beat < 3.18) || (beat > 3.26 && beat < 3.3) || (beat > 3.42 && beat < 3.5) ? 0.25 : 1;
  }

  drawWord(text, x, y, size, t, shift, power = 1, squash = 1) {
    const c = this.context;
    const pixels = [];
    const center = textWidth(text) * size / 2;
    const glitch = t % 3.7 > 3.45;
    eachPixel(text, (column, row) => {
      let px = column * size;
      let w = size;
      if (squash !== 1) { px = center + (px - center) * squash; w = Math.max(1, Math.round(size * Math.abs(squash))); }
      // Falha: faixas do letreiro escorregam para o lado
      const slip = glitch && (row + Math.floor(t * 20)) % 4 === 0 ? (row % 2 ? 3 : -3) : 0;
      pixels.push([Math.round(x + px) + slip, Math.round(y + row * size), w, column, row, slip]);
    });
    c.fillStyle = INK;
    for (const [px, py, w] of pixels) c.fillRect(px - 2, py - 2, w + 6, size + 6);
    const depth = size - 1 + (size > 2);
    const filled = new Set(pixels.map(([, , , column, row]) => column * 100 + row));
    const color = (column, row) => RAMP[(((Math.floor((column * 0.9 + row * 1.4 + shift) - t * 14)) % RAMP.length) + RAMP.length) % RAMP.length];
    // Volume: a letra se repete para baixo e para a direita, escura
    for (let d = depth; d > 0; d--) for (const [px, py, w, column, row] of pixels) { c.fillStyle = color(column, row).dark; c.fillRect(px + (d > 1 ? 1 : 0), py + d, w, size); }
    if (glitch) for (const [px, py, w, , , slip] of pixels) if (slip) { c.fillStyle = slip > 0 ? '#ff2e6a' : '#21e6ff'; c.fillRect(px - slip, py, w, size); }
    // Um brilho atravessa o letreiro
    const shine = (t * 60) % 190 - 20;
    for (const [px, py, w, column, row] of pixels) {
      const { base, light, dark } = color(column, row);
      c.fillStyle = power < 1 ? dark : Math.abs(column + row - shine) < 3 ? '#ffffff' : base;
      c.fillRect(px, py, w, size);
      if (power === 1 && !filled.has(column * 100 + row - 1)) { c.fillStyle = light; c.fillRect(px, py, w, 1); }
    }
  }

  // ---- Herói e ficha ----
  drawHero(landed, coin) {
    const { context: c, planes, layout: { width, bottom, wide, height, cells, window, slant } } = this;
    const { width: w, height: h } = planes.cells[HERO];
    const floor = wide ? Math.min(height - 4, bottom + 26) : Math.min(bottom + 44, height - 36);
    let x = Math.round(width / 2 - w / 2);
    let y = floor - h + 4;
    let scale = 1;
    if (landed < -0.35) return;
    if (landed < 0) y -= Math.round((-landed / 0.35) ** 1 * 150);
    if (coin > COIN.jump) {
      const p = clamp((coin - COIN.jump) / (COIN.zoom - COIN.jump + 0.1));
      const target = cells[this.chosen];
      x += (target.x + (window.width + slant) / 2 - width / 2) * p;
      y += (target.y + window.height / 2 - h / 2 - y) * p - Math.sin(p * Math.PI) * 26;
      scale = 1 - p * 0.75;
    } else {
      const grow = landed < 0 ? 0.5 : 1;
      c.fillStyle = 'rgba(4, 2, 16, .7)';
      c.fillRect(Math.round(width / 2 - 13 * grow), floor, Math.round(26 * grow), 2);
      c.fillRect(Math.round(width / 2 - 9 * grow), floor - 1, Math.round(18 * grow), 4);
    }
    // Poeira da queda
    if (landed > 0 && landed < 0.5) {
      c.fillStyle = '#8e86c8';
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) c.fillRect(Math.round(width / 2 + side * (12 + landed * 60 + i * 5)), Math.round(floor - 2 - Math.sin(landed * 6) * (6 - i)), 2, 2);
    }
    c.imageSmoothingEnabled = false;
    const dw = Math.max(1, Math.round(w * scale));
    const dh = Math.max(1, Math.round(h * scale));
    planes.copy(c, HERO, Math.round(x + (w - dw) / 2), Math.round(y + (h - dh) / 2), dw, dh);
  }

  drawCracks({ x, y }, progress) {
    const { context: c, layout: { window, slant } } = this;
    const cx = x + (window.width + slant) / 2;
    const cy = y + window.height / 2;
    c.fillStyle = '#ffffff';
    for (let ray = 0; ray < 9; ray++) {
      let angle = ray * 0.7 + 0.3;
      let px = cx;
      let py = cy;
      for (let step = 0; step < window.height * 0.62 * progress; step++) {
        if (step % 7 === 0) angle += Math.sin(ray * 12.9 + step * 3.1) * 0.55;
        px += Math.cos(angle) * 0.8;
        py += Math.sin(angle);
        if (py > y && py < y + window.height) c.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
    }
  }

  text(value, x, y, color, size = 1) {
    const c = this.context;
    c.fillStyle = INK;
    eachPixel(value, (column, row) => c.fillRect(x + column * size - 1, y + row * size - 1, size + 2, size + 2));
    c.fillStyle = color;
    eachPixel(value, (column, row) => c.fillRect(x + column * size, y + row * size, size, size));
  }

  // No cantinho de cima, à direita
  drawVersion() {
    const label = `V${VERSION}`;
    this.text(label, this.canvas.width - textWidth(label) - 12, 8, '#8e86c8');
  }

  drawFooter(t, coin) {
    const { width, height, wide } = this.layout;
    const label = 'INSIRA A FICHA';
    const y = height - 13;
    const x = wide ? width - textWidth(label) - 12 : Math.round((width - textWidth(label)) / 2);
    const accepted = coin > COIN.insert * 0.8;
    if (accepted ? Math.floor(coin * 14) % 2 : coin >= 0 || t % 1.1 < 0.7) this.text(label, x, y, accepted ? '#ffffff' : '#ffe14a');
    this.text(`CRÉDITO ${accepted ? 1 : 0}`, wide ? 12 : Math.round((width - textWidth('CRÉDITO 0')) / 2), wide ? y : y - 16, accepted ? '#5affb0' : '#8e86c8');
    if (coin >= 0 && !accepted) this.drawCoin(x + textWidth(label) / 2, y - 4, coin / (COIN.insert * 0.8));
  }

  // A ficha cai girando e some na fenda
  drawCoin(x, y, progress) {
    const c = this.context;
    const top = Math.round(y - 11 - (1 - progress) * 70);
    const turn = Math.cos(progress * 16);
    const half = Math.max(1, Math.round(Math.abs(turn) * 9));
    const row = (dy, w, color) => { c.fillStyle = color; c.fillRect(Math.round(x - w), top + dy, w * 2, 1); };
    for (let dy = -10; dy <= 10; dy++) {
      const round = Math.sqrt(100 - dy * dy) / 10;
      if (!round) continue;
      row(dy, Math.max(1, Math.round((half + 1) * round)), INK);
      row(dy, Math.max(1, Math.round(half * round)), Math.abs(dy) > 7 ? '#c47a12' : turn > 0 ? '#ffd23f' : '#f0a820');
      if (Math.abs(dy) < 5) row(dy, Math.max(1, Math.round(half * 0.45)), Math.abs(dy) < 4 ? '#c47a12' : '#fff2b0');
    }
  }

  finish() {
    if (this.closed) return;
    this.onStart?.();
    this.music.leave(1.2);
    this.close();
  }

  close() {
    this.closed = true;
    cancelAnimationFrame(this.request);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
    this.planes?.dispose();
    this.root.classList.add('leaving'); // o branco some e revela o jogo
    setTimeout(() => this.root.remove(), 450);
  }
}
