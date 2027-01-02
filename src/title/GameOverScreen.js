import { PixelScreen } from './PixelScreen.js';
import { PlaneRenderer } from './PlaneRenderer.js';
import { ENDING_NAMES } from './endings.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';

const DARK = 1.6; // segundos de escuro antes de a cena abrir
const TITLE = 'GAME OVER';
const LETTER = 0.11; // entre uma letra e outra
const LEAVE = 2.2; // depois do letreiro, quando dá para sair

// O fim de verdade: uma das cenas, e só depois dela o letreiro. Tocar adianta; com o letreiro na tela, sai.
export class GameOverScreen extends PixelScreen {
  constructor({ onDone, name = ENDING_NAMES[Math.floor(Math.random() * ENDING_NAMES.length)] }) {
    super('death-screen');
    Object.assign(this, { onDone, clock: -DARK, before: this.time });
    this.sound = new ArcadeSound();
    this.sound.start();
    this.root.setAttribute('aria-label', 'Game over');
    this.open();
    PlaneRenderer.ending(name).then((art) => {
      if (this.closed) { art.dispose(); return; }
      this.art = art;
      this.end = art.views[0].end;
      this.fit();
    }).catch((error) => { console.warn('Game over sem a cena:', error); this.end = 0; });
  }

  fit() { const { width, height } = this.layout; this.art?.resize(width + 2, height + 2, 0); }
  arrange(width, height) { this.layout = { width, height }; this.fit(); }
  getPadSpots() { return []; }
  padCancel() { this.skip(); }
  touch() { this.skip(); }
  key() { this.skip(); }

  get titled() { return this.end !== undefined && this.clock >= this.end; }

  skip() {
    if (this.clock < 0.8 || this.end === undefined) return;
    if (!this.titled) { this.clock = this.end; return; }
    if (this.clock < this.end + LEAVE) return;
    this.close();
    this.onDone();
  }

  close() {
    if (this.closed) return;
    super.close();
    this.art?.dispose();
    this.art = null;
  }

  draw(t) {
    if (this.closed) return;
    const { context: c, layout: { width, height } } = this;
    const step = Math.min(0.1, t - this.before);
    this.before = t;
    if (this.end !== undefined) this.clock += step; // espera a cena ficar pronta
    c.globalAlpha = 1;
    c.fillStyle = '#000000';
    c.fillRect(0, 0, width, height);
    if (this.clock < 0) return;
    if (!this.sung) { this.sung = true; this.sound.morning(); }
    if (this.art) { this.art.render(this.clock); this.art.copy(c, 0, -1, -1); }
    // Abre devagar, como um olho
    const lid = Math.round(height / 2 * Math.max(0, 1 - this.clock / 1.5) ** 1.6);
    c.fillStyle = '#000000';
    if (lid) { c.fillRect(0, 0, width, lid); c.fillRect(0, height - lid, width, lid); }
    if (!this.titled) return;
    const since = this.clock - this.end;
    const size = 4, wide = textWidth(TITLE) * size, left = Math.round((width - wide) / 2), y = Math.round(height * 0.7);
    let x = left;
    [...TITLE].forEach((letter, i) => {
      const fall = Math.min(1, Math.max(0, (since - i * LETTER) / 0.28));
      if (fall > 0) {
        if (fall === 1 && (this.landed ?? -1) < i) { this.landed = i; if (letter !== ' ') this.sound.thud(false); }
        const high = Math.round((1 - fall * fall) * -90);
        for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [3, 3]]) this.plain(letter, x + dx, y + high + dy, '#2a1420', size);
        this.plain(letter, x, y + high, '#fff4d8', size);
      }
      x += textWidth(letter) * size + size;
    });
    if (since > LEAVE && Math.floor(t * 2) % 2) this.center('TOQUE PARA CONTINUAR', { x: 0, y: height - 13, w: width, h: 9 }, '#ffffff');
  }
}
