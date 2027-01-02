import { PixelScreen, inside } from './PixelScreen.js';
import { PlaneRenderer } from './PlaneRenderer.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';

const SECONDS = 10; // do Carlos, como nos jogos antigos
const WAIT = 0.7; // evita gastar moeda com o dedo que já estava na tela
const COINS = [
  { id: 'continue', name: 'CONTINUE', color: '#ffb02a', text: 'VOLTA À FOGUEIRA' },
  { id: 'reboot', name: 'REBOOT', color: '#5affb0', text: 'RECOMEÇA A FASE' },
  { id: 'backup', name: 'BACKUP', color: '#6fd8ff', text: 'LEVANTA AQUI' }
];

// CONTINUE? Ele caído no chão e a contagem. Quem tem moeda escolhe; quem não tem aperta para passar mais rápido.
export class ContinueScreen extends PixelScreen {
  // amounts: { continue, reboot, backup }. onUse(id). onEnd(): zerou. loses: perde o personagem no zero
  constructor({ amounts, onUse, onEnd, loses }) {
    super('death-screen');
    Object.assign(this, { onUse, onEnd, loses, left: SECONDS });
    this.coins = COINS.filter(({ id }) => amounts[id] > 0).map((coin) => ({ ...coin, amount: amounts[coin.id] }));
    this.sound = new ArcadeSound();
    this.sound.start(); // o jogo já foi tocado antes: o som está liberado
    this.bornAt = this.before = this.time;
    this.root.setAttribute('aria-label', `Continue? ${SECONDS} segundos. ${this.coins.map(({ name, amount }) => `${name}: ${amount}`).join('. ') || 'Sem moedas: aperte para acelerar'}`);
    this.open();
    PlaneRenderer.fallen().then((art) => {
      if (this.closed) { art.dispose(); return; }
      this.art = art;
      this.fit();
    }).catch((error) => console.warn('Continue sem a cena:', error));
  }

  fit() { const { width, height } = this.layout; this.art?.resize(width + 2, height + 2, 0); }

  arrange(width, height) {
    const count = this.coins.length, w = Math.min(122, Math.floor((width - 16) / Math.max(1, count)) - 4), h = 28;
    const from = Math.round((width - count * (w + 5) + 5) / 2);
    this.layout = { width, height, coins: this.coins.map((_, i) => ({ x: from + i * (w + 5), y: height - h - 7, w, h })) };
    this.fit();
  }

  get ready() { return this.time - this.bornAt > WAIT; }

  getPadSpots() { return this.layout.coins.map((box, i) => ({ ...box, key: this.coins[i].id, home: !i })); } // sem moeda, o X cai no touch e acelera
  padCancel() { this.hurry(); }

  touch(x, y) {
    if (!this.ready || this.chosen) return;
    this.sound.start();
    const index = this.layout.coins.findIndex((box) => inside(x, y, box, 2));
    if (index >= 0) this.pick(this.coins[index].id); else this.hurry();
  }

  key(key) {
    if (!this.ready || this.chosen) return;
    const coin = this.coins[Number(key) - 1];
    if (coin) this.pick(coin.id); else this.hurry();
  }

  // Um número a menos
  hurry() { if (this.ready && !this.chosen) this.left = Math.ceil(this.left) - 1; }

  pick(id) {
    this.sound.coin();
    this.finish(() => this.onUse(id));
  }

  finish(action) {
    this.chosen = true;
    this.close();
    action();
  }

  close() {
    if (this.closed) return;
    super.close();
    this.art?.dispose();
    this.art = null;
  }

  draw(t) {
    if (this.closed) return;
    const { context: c, layout: { width, height, coins } } = this;
    const step = Math.min(0.25, t - this.before); // o jogo ficou em segundo plano: não conta
    this.before = t;
    if (this.ready) this.left -= step;
    const number = Math.max(0, Math.ceil(this.left));
    if (number !== this.shown) { if (this.shown !== undefined) this.sound.countdown(number); this.shown = number; this.beatAt = t; }
    if (this.left <= 0) { this.finish(() => this.onEnd()); return; }

    const open = Math.min(1, (t - this.bornAt) / 0.6);
    c.clearRect(0, 0, width, height);
    c.globalAlpha = open;
    c.fillStyle = '#07080e';
    c.fillRect(0, 0, width, height);
    if (this.art) { this.art.render(t, { left: this.left }); this.art.copy(c, 0, -1, -1); }
    this.center('CONTINUE?', { x: 0, y: 7, w: width, h: 16 }, '#ffffff', 2);
    const beat = Math.max(0, 1 - (t - this.beatAt) / 0.22), size = beat > 0.5 ? 6 : 5;
    this.center(String(number), { x: 0, y: 26, w: width, h: 44 }, number <= 3 ? '#ff3b4e' : number <= 6 ? '#ffb02a' : '#ffe14a', size);
    this.coins.forEach(({ name, color, text, amount }, i) => {
      const box = coins[i];
      this.panel(box, { line: color, side: color, a: '#15131f', b: '#100e18' }, 4);
      this.text(name, box.x + 8, box.y + 6, color);
      this.text(`X${amount}`, box.x + box.w - 9 - textWidth(`X${amount}`), box.y + 6, '#ffffff');
      this.text(text, box.x + 6, box.y + 17, '#d8d4e4');
    });
    const low = this.coins.length ? coins[0].y - 12 : height - 26;
    const strip = this.coins.length || !this.loses ? 13 : 26; // faixa escura: o chão é claro
    if (this.loses || !this.coins.length) { c.fillStyle = 'rgba(5, 5, 12, .78)'; c.fillRect(0, low - 3, width, strip); }
    if (!this.coins.length && Math.floor(t * 2.5) % 2) this.center('APERTE PARA PASSAR MAIS RÁPIDO', { x: 0, y: low, w: width, h: 9 }, '#ffffff');
    if (this.loses) this.center('NO ZERO VOCÊ PERDE ESTE PERSONAGEM. O BAÚ FICA.', { x: 0, y: this.coins.length ? low : low + 13, w: width, h: 9 }, '#ffb4bc');
    c.globalAlpha = 1;
  }
}
