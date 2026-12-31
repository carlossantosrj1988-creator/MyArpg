import { PixelPen } from '../title/PixelPen.js';
import { getPixelSize, inside, OFF, ON } from '../title/PixelScreen.js';
import { VERSION } from '../config/version.js';
import { Updater } from './Updater.js';

// Aviso de versão nova. Roda à parte do jogo: se uma versão sair quebrada, ainda dá para baixar o conserto.
const EVERY = 3 * 60 * 1000;
const BROKEN = 20000; // jogo que não abriu nesse tempo: avisa assim mesmo
const FLAG = 'dimensoes-atualizado';
const LOOK = { line: '#21e6ff', side: '#ff3fd0', a: '#160f3a', b: '#120c30' };

export const formatSize = (bytes) => bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;

class UpdateNotice extends PixelPen {
  constructor() {
    super();
    this.updater = new Updater();
    this.root = document.createElement('div');
    this.root.className = 'update-notice';
    this.root.hidden = true;
    this.root.setAttribute('role', 'alertdialog');
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.root.appendChild(this.canvas);
    for (const event of ['pointerdown', 'touchstart', 'touchend', 'mousedown']) this.root.addEventListener(event, (e) => e.stopPropagation(), { passive: true });
    this.root.addEventListener('pointerup', (event) => {
      event.stopPropagation();
      const box = this.canvas.getBoundingClientRect();
      this.touch((event.clientX - box.left) / this.pixel, (event.clientY - box.top) / this.pixel);
    });
    document.getElementById('game').appendChild(this.root);
    this.startedAt = performance.now();
    this.start();
  }

  async start() {
    try {
      if (sessionStorage.getItem(FLAG)) { sessionStorage.removeItem(FLAG); this.say(`ATUALIZADO: VERSÃO ${VERSION}`); }
    } catch { /* sem o recado */ }
    await this.updater.clean().catch(() => {});
    this.look();
    setInterval(() => this.look(), EVERY);
    setInterval(() => this.offer(), 500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.look(); });
  }

  async look() {
    if (this.looking || document.hidden || ['down', 'ask', 'fail'].includes(this.state)) return;
    this.looking = true;
    try {
      const next = await this.updater.check();
      if (next?.first) { // primeira vez: o jogo aberto já é o novo, só guarda
        await this.updater.download(next);
        this.say('JOGO GUARDADO!');
        console.info(`versão guardada: ${next.versao}, ${next.changes.length} arquivos, ${formatSize(next.bytes)}`);
      }
      else this.next = next;
    } catch { /* sem internet, ou ainda publicando: tenta depois */ }
    this.looking = false;
    this.offer();
  }

  // Nunca no meio da luta
  offer() {
    if (this.state || !this.next || this.next.versao === this.later) return;
    const scenes = window.jogo?.scene;
    const busy = scenes ? scenes.isActive('Game') || scenes.isPaused('Game') : performance.now() - this.startedAt < BROKEN;
    if (!busy) this.show('ask');
  }

  // Recado que passa sozinho
  say(message) {
    this.message = message;
    this.show('done');
    setTimeout(() => { if (this.state === 'done') this.hide(); }, 3500);
  }

  show(state) {
    this.state = state;
    this.root.classList.toggle('passing', state === 'done'); // só recado: o toque passa
    this.root.setAttribute('aria-label', { ask: 'Nova versão. Baixar e reiniciar, ou depois.', down: 'Baixando', fail: 'Não baixou. Tentar de novo, ou depois.', done: this.message }[state]);
    if (!this.root.hidden) return;
    this.root.hidden = false;
    this.draw();
  }
  hide() { this.state = null; this.root.hidden = true; }

  touch(x, y) {
    if (this.state !== 'ask' && this.state !== 'fail') return;
    if (inside(x, y, this.boxes.yes, 3)) this.update();
    else if (inside(x, y, this.boxes.no, 3)) { this.later = this.next.versao; this.hide(); }
  }

  async update() {
    this.progress = 0;
    this.show('down');
    try {
      await this.updater.download(this.next, (part) => { this.progress = part; });
      try { sessionStorage.setItem(FLAG, '1'); } catch { /* sem o recado */ }
      location.reload();
    } catch {
      // Saiu outra no meio do caminho? Já tenta com ela
      try { this.next = await this.updater.check() ?? this.next; } catch { /* fica a mesma */ }
      this.show('fail');
    }
  }

  draw() {
    if (this.root.hidden) return;
    requestAnimationFrame(() => this.draw());
    const { clientWidth, clientHeight } = this.root;
    const p = this.pixel = getPixelSize(clientWidth, clientHeight);
    const [width, height] = [Math.ceil(clientWidth / p), Math.ceil(clientHeight / p)];
    if (this.canvas.width !== width || this.canvas.height !== height) {
      Object.assign(this.canvas, { width, height });
      Object.assign(this.canvas.style, { width: `${width * p}px`, height: `${height * p}px` });
    }
    this.context.clearRect(0, 0, width, height);
    const t = performance.now() / 1000;
    if (this.state === 'done') {
      const box = { x: Math.round(width / 2 - 78), y: 8, w: 156, h: 20 };
      this.panel(box, LOOK);
      this.center(this.message, box, '#7dff9a');
      return;
    }
    this.context.fillStyle = 'rgba(5, 5, 12, 0.72)';
    this.context.fillRect(0, 0, width, height);
    const w = Math.min(236, width - 8);
    const x = Math.round((width - w) / 2);
    const y = Math.round(height / 2 - 44);
    this.panel({ x, y, w, h: 88 }, LOOK, 8);
    const line = (value, top, color, size) => this.center(value, { x, y: y + top, w, h: 8 * (size ?? 1) }, color, size);
    line(this.state === 'fail' ? 'NÃO BAIXOU' : `NOVA VERSÃO ${this.next.number}`.trim(), 10, this.state === 'fail' ? '#ff6a5a' : '#ffe14a', 2);
    if (this.state === 'down') {
      line(`BAIXANDO ${Math.floor(this.progress * 100)}%`, 36, '#ffffff');
      const bar = { x: x + 20, y: y + 52, w: w - 40, h: 12 };
      this.rect(bar.x, bar.y, bar.w, bar.h, '#21e6ff');
      this.rect(bar.x + 1, bar.y + 1, bar.w - 2, bar.h - 2, '#07041a');
      const full = Math.round((bar.w - 4) * this.progress);
      for (let i = 0; i < full; i++) this.rect(bar.x + 2 + i, bar.y + 2, 1, bar.h - 4, (i + Math.floor(t * 20)) % 8 < 4 ? '#ff3fd0' : '#b02a9a');
      line('SEU SAVE FICA GUARDADO', 72, '#8e86c8');
      return;
    }
    line(this.state === 'fail' ? 'CONFIRA A INTERNET' : this.next.bytes ? `TEM DADOS NOVOS: ${formatSize(this.next.bytes)}` : 'TEM DADOS NOVOS PRA BAIXAR', 36, '#ffffff');
    const no = { x: x + 8, y: y + 56, w: 58, h: 22 };
    const yes = { x: x + 70, y: y + 56, w: w - 80, h: 22 };
    this.boxes = { no, yes };
    this.panel(no, OFF);
    this.center('DEPOIS', no, OFF.text);
    this.panel(yes, t % 1 < 0.6 ? { ...ON, line: '#ffe14a' } : ON);
    this.center(this.state === 'fail' ? 'TENTAR DE NOVO' : 'BAIXAR E REINICIAR', yes, '#ffffff');
  }
}

if (typeof window !== 'undefined' && window.caches && navigator.serviceWorker && window.crypto?.subtle) new UpdateNotice();
