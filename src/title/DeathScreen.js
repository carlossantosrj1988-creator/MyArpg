import { PixelScreen, OFF, inside, wrap } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';

const WAIT = 0.7; // evita gastar moeda com o dedo que já estava na tela
const COINS = [
  { id: 'backup', name: 'BACKUP', color: '#6fd8ff', text: 'LEVANTA DE ONDE CAIU, 3 SEGUNDOS INVENCÍVEL. FICA COM TUDO.' },
  { id: 'reboot', name: 'REBOOT', color: '#ffd23f', text: 'RECOMEÇA A FASE DO INÍCIO. PERDE O QUE PEGOU NELA.' },
  { id: 'continue', name: 'CONTINUE', color: '#ff8a3c', text: 'VOLTA PARA A FOGUEIRA. PERDE O QUE PEGOU NA FASE.' }
];

// A hora da morte: gastar uma das três moedas, ou acabar aqui.
export class DeathScreen extends PixelScreen {
  // amounts: { backup, reboot, continue }. onUse(id). onGiveUp(): fim de jogo
  constructor({ amounts, onUse, onGiveUp }) {
    super('death-screen');
    Object.assign(this, { amounts, onUse, onGiveUp });
    this.sound = new ArcadeSound();
    this.bornAt = this.time;
    this.root.setAttribute('aria-label', `Você caiu. ${COINS.map(({ id, name }) => `${name}: ${amounts[id]}`).join('. ')}`);
    this.open();
  }

  arrange(width, height, wide) {
    const w = Math.min(width - 12, wide ? 390 : 230);
    const x = Math.round((width - w) / 2);
    const top = wide ? 34 : 60;
    const h = wide ? Math.min(92, height - top - 36) : 62;
    const step = (w + 4) / 3;
    this.layout = {
      width, height, title: { x: 0, y: wide ? 8 : 26, w: width, h: 16 },
      cards: COINS.map((_, i) => wide ? { x: Math.round(x + i * step), y: top, w: Math.round(step - 4), h } : { x, y: top + i * (h + 5), w, h }),
      end: { x: Math.round(width / 2 - 75), y: wide ? top + h + 7 : top + 3 * (h + 5) + 6, w: 150, h: 20 }
    };
  }

  get ready() { return this.time - this.bornAt > WAIT; }

  getPadSpots() { return [...this.layout.cards, this.layout.end]; }
  padCancel() {} // voltar sem querer acabaria com a partida

  touch(x, y) {
    if (!this.ready || this.chosen) return;
    this.sound.start();
    const index = this.layout.cards.findIndex((card) => inside(x, y, card));
    if (index >= 0) return this.pick(COINS[index].id);
    if (inside(x, y, this.layout.end, 3)) this.finish(() => this.onGiveUp());
  }

  key(key) {
    if (!this.ready || this.chosen) return;
    if (key >= '1' && key <= '3') this.pick(COINS[Number(key) - 1].id);
    else if (key === 'Escape') this.finish(() => this.onGiveUp());
  }

  pick(id) {
    if (!this.amounts[id]) { this.sound.refuse(); return; }
    this.sound.coin();
    this.finish(() => this.onUse(id));
  }

  finish(action) {
    this.chosen = true;
    this.close();
    action();
  }

  draw(t) {
    const { context: c, layout: { width, height, title, cards, end } } = this;
    const open = Math.min(1, (t - this.bornAt) / 0.5);
    c.clearRect(0, 0, width, height);
    c.globalAlpha = open * 0.82;
    c.fillStyle = '#12030a';
    c.fillRect(0, 0, width, height);
    c.globalAlpha = open;
    this.center('VOCÊ CAIU', title, Math.floor(t * 2) % 2 ? '#ff4a5a' : '#ff8a94', 2);
    c.globalAlpha = this.ready ? 1 : open * 0.5;
    COINS.forEach(({ id, name, color, text }, i) => {
      const box = cards[i];
      const amount = this.amounts[id];
      this.panel(box, amount ? { line: color, side: '#4a3040', a: '#241020', b: '#1e0c1a' } : { ...OFF, a: '#15101a', b: '#120d16' }, 5);
      const ink = amount ? color : '#6c6478';
      this.text(name, box.x + 8, box.y + 7, ink);
      this.text(`X${amount}`, box.x + box.w - 9 - textWidth(`X${amount}`), box.y + 7, amount ? '#ffffff' : ink);
      wrap(text, Math.floor((box.w - 16) / 6)).slice(0, Math.floor((box.h - 22) / 10)).forEach((line, row) => this.text(line, box.x + 8, box.y + 22 + row * 10, amount ? '#e8dce4' : '#5c5468'));
    });
    this.panel(end, OFF, 4);
    this.center('FIM: VOLTAR À BASE', end, '#ffffff');
    c.globalAlpha = 1;
  }
}
