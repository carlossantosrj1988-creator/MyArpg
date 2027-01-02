import { PixelScreen, OFF, ON, inside } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { GamepadScreen } from './GamepadScreen.js';
import { BATTLE_BUTTONS, PAD_ACTIONS, PAD_SIGNS, cleanPadMap, swapPad } from '../config/padActions.js';
import { padControl } from '../systems/PadControl.js';
import { changeSetting, settings } from '../systems/Settings.js';

const LOOK = { line: '#21e6ff', side: '#1a6a8a', a: '#12153a', b: '#0e102e' };
const WAIT = 6; // segundos esperando o botão novo

// Trocar os botões do controle: escolhe a ação e aperta o botão novo. Quem já usava ele fica com o antigo.
export class PadMapScreen extends PixelScreen {
  constructor({ onClose, backdrop = null }) {
    super('options-screen');
    Object.assign(this, { onClose, backdrop });
    this.sound = new ArcadeSound();
    this.root.setAttribute('aria-label', 'Botões do controle: escolha a ação e aperte o botão novo.');
    this.open();
  }

  arrange(width, height) {
    const w = Math.min(width - 10, 330), h = Math.min(height - 6, 142);
    const x = Math.round((width - w) / 2), y = Math.round((height - h) / 2);
    const half = Math.floor((w - 22) / 2), tall = Math.min(18, Math.floor((h - 52) / Math.ceil(PAD_ACTIONS.length / 2)) - 2);
    this.layout = {
      width, height, box: { x, y, w, h }, close: { x: x + w - 34, y: y + 4, w: 24, h: 16 },
      rows: PAD_ACTIONS.map((_, i) => ({ x: x + 8 + (i % 2) * (half + 4), y: y + 24 + Math.floor(i / 2) * (tall + 2), w: half, h: tall })),
      reset: { x: x + 10, y: y + h - 24, w: 90, h: 18 }, test: { x: x + w - 110, y: y + h - 24, w: 98, h: 18 }
    };
  }

  getPadSpots() {
    const { rows, reset, test, close } = this.layout;
    return [...rows.map((box, i) => ({ ...box, key: PAD_ACTIONS[i].id, home: !i })), { ...reset, key: 'reset' }, { ...test, key: 'test' }, { ...close, key: 'close' }];
  }

  touch(x, y) {
    this.sound.start();
    const { box, close, rows, reset, test } = this.layout;
    if (this.asking) { this.stopAsking(); return; }
    if (inside(x, y, close, 5) || !inside(x, y, box)) return this.leave();
    const row = rows.findIndex((one) => inside(x, y, one));
    if (row >= 0) return this.ask(PAD_ACTIONS[row].id);
    if (inside(x, y, reset)) { changeSetting('padMap', cleanPadMap(null)); this.sound.tap(); }
    if (inside(x, y, test)) this.openTest();
  }

  key(key) { if (key === 'Escape') this.leave(); }

  ask(action) {
    this.sound.tap();
    this.asking = action;
    this.askedAt = performance.now() / 1000;
    padControl.capture = (button) => {
      if (!BATTLE_BUTTONS.includes(button)) return;
      changeSetting('padMap', swapPad(settings.padMap, action, button));
      this.sound.tap();
      this.stopAsking();
    };
  }
  stopAsking() { this.asking = null; padControl.capture = null; }

  openTest() {
    this.sound.tap();
    this.root.hidden = true;
    this.test = new GamepadScreen({ onClose: () => { this.test = null; this.root.hidden = false; this.resize(); } });
  }

  leave() {
    if (this.closed) return;
    this.sound.tap();
    this.close();
    this.onClose();
  }
  close() { this.stopAsking(); this.test?.close(); super.close(); }

  draw(t) {
    if (this.test) return;
    if (this.asking && performance.now() / 1000 - this.askedAt > WAIT) this.stopAsking();
    const { context: c, layout: { width, height, box, close, rows, reset, test } } = this;
    c.clearRect(0, 0, width, height);
    if (this.backdrop) this.backdrop(c, width, height);
    c.fillStyle = `rgba(5, 3, 16, ${this.backdrop ? 0.35 : 0.8})`;
    c.fillRect(0, 0, width, height);
    this.panel(box, LOOK, 6);
    this.text('CONTROLE', box.x + 14, box.y + 9, '#21e6ff');
    const ready = Boolean(padControl.pad);
    const note = this.asking ? 'APERTE O BOTÃO NOVO' : ready ? 'ESCOLHA PARA TROCAR' : 'APERTE UM BOTÃO NELE';
    this.text(note, box.x + 84, box.y + 9, this.asking && Math.floor(t * 5) % 2 ? '#ffe14a' : ready ? '#8e92c0' : '#ff9a5a');
    this.panel(close, OFF, 3);
    this.center('X', close, '#ffffff');
    rows.forEach((row, i) => {
      const { id, name } = PAD_ACTIONS[i];
      const on = this.asking === id;
      this.panel(row, on ? { ...ON, line: '#ffe14a' } : LOOK, 4);
      this.text(name, row.x + 9, row.y + Math.round((row.h - 7) / 2), '#ffffff');
      if (on && Math.floor(t * 5) % 2) return;
      const sign = PAD_SIGNS[settings.padMap[id]];
      const spot = { x: row.x + row.w - 42, y: row.y, w: 36, h: row.h };
      if (sign.text) this.center(sign.text, spot, '#ffe14a'); else this.bitmap(sign.lines, spot, sign.color, row.h > 14 ? 2 : 1);
    });
    this.panel(reset, OFF, 4);
    this.center('PADRÃO', reset, '#ffffff');
    this.panel(test, { ...ON, line: '#ffe14a' }, 4);
    this.center('TESTAR', test, '#ffffff');
  }
}
