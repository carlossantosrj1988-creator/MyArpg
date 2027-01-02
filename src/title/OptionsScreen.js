import { PlaceArt } from '../ui/PlaceArt.js';
import { PixelScreen, OFF, ON, inside } from './PixelScreen.js';
import { ButtonsScreen } from './ButtonsScreen.js';
import { FilterScreen } from './FilterScreen.js';
import { PadMapScreen } from './PadMapScreen.js';
import { textWidth } from './pixelFont.js';
import { ArcadeSound } from './arcadeSound.js';
import { settings, changeSetting } from '../systems/Settings.js';
import { isFullscreen, isTouchDevice, toggleFullscreen } from '../ui/landscape.js';

const LOOK = { line: '#21e6ff', side: '#1a6a8a', a: '#12153a', b: '#0e102e' };
const BOX = { line: '#d9a548', side: '#21a0c0', a: 'rgba(12, 12, 24, .8)', b: 'rgba(8, 9, 20, .8)' }; // de um lado dourado, do outro neon: dá para ver as engrenagens

// Opções, por cima da partida ou da base.
export class OptionsScreen extends PixelScreen {
  // exits: [{ name, action }], os botões do pé. onClose(): fechou sem sair
  // notice: aviso no alto (ex.: controle desligado)
  constructor({ exits = [], onClose, notice = '' }) {
    super('options-screen');
    // Os três primeiros do pé abrem outra tela e voltam para cá
    this.exits = [{ name: 'BOTÕES', stay: true, action: () => this.openOther(ButtonsScreen) }, { name: 'FILTRO', stay: true, action: () => this.openOther(FilterScreen) },
      { name: 'CONTROLE', stay: true, action: () => this.openOther(PadMapScreen) }, ...exits];
    this.onClose = onClose;
    this.notice = notice;
    this.sound = new ArcadeSound();
    this.place = new PlaceArt();
    this.root.setAttribute('aria-label', 'Opções: música, efeitos, avisos de combate, tamanho dos botões, filtro de itens e controle.');
    this.open();
  }

  arrange(width, height) {
    this.place.stop();
    this.place.start('gears', { width, height });
    const w = Math.min(width - 16, 300);
    const x = Math.round((width - w) / 2);
    const h = Math.min(height - 8, 178);
    const y = Math.round((height - h) / 2);
    const step = Math.min(25, Math.floor((h - 58) / (isTouchDevice() ? 4 : 5))); // tela baixa: linhas mais juntas
    const tall = Math.min(20, step - 2);
    const line = (i) => y + 24 + i * step;
    const volume = (i) => ({
      y: line(i), less: { x: x + 72, y: line(i), w: 24, h: tall }, bar: { x: x + 100, y: line(i) + (tall - 14) / 2, w: w - 138, h: 14 }, more: { x: x + w - 34, y: line(i), w: 24, h: tall }
    });
    // Cada um do tamanho do nome, e a sobra dividida
    const names = this.exits.map(({ name }) => textWidth(name));
    const spare = (w - 20 - names.reduce((a, b) => a + b, 0)) / names.length;
    const startOf = (i) => Math.round(x + 10 + names.slice(0, i).reduce((a, b) => a + b, 0) + spare * i);
    this.layout = {
      width, height, box: { x, y, w, h }, close: { x: x + w - 34, y: y + 4, w: 24, h: 16 },
      music: volume(0), effects: volume(1),
      numbers: { x: x + w - 74, y: line(2), w: 64, h: tall }, criticals: { x: x + w - 74, y: line(3), w: 64, h: tall }, screen: { x: x + w - 74, y: line(4), w: 64, h: tall },
      exits: this.exits.map((_, i) => ({ x: startOf(i), y: y + h - 30, w: startOf(i + 1) - startOf(i) - 2, h: 24 }))
    };
  }

  getPadSpots() {
    const { music, effects, numbers, criticals, screen, exits, close } = this.layout;
    return [{ ...numbers, home: true }, criticals, ...(isTouchDevice() ? [] : [screen]), ...[music, effects].flatMap(({ less, more }) => [less, more]), ...exits, close];
  }

  touch(x, y) {
    this.sound.start();
    const { box, close, numbers, criticals, screen, exits } = this.layout;
    if (inside(x, y, close, 5) || !inside(x, y, box)) return this.leave();
    for (const name of ['music', 'effects']) {
      const { less, bar, more } = this.layout[name];
      if (inside(x, y, less, 2)) return this.volume(name, settings[name] - 1);
      if (inside(x, y, more, 2)) return this.volume(name, settings[name] + 1);
      if (inside(x, y, bar, 4)) return this.volume(name, Math.round((x - bar.x) / bar.w * 10));
    }
    if (inside(x, y, numbers, 2)) { changeSetting('numbers', !settings.numbers); this.sound.tap(); return; }
    if (inside(x, y, criticals, 2)) { changeSetting('criticals', !settings.criticals); this.sound.tap(); return; }
    if (!isTouchDevice() && inside(x, y, screen, 2)) { this.sound.tap(); toggleFullscreen(); return; }
    const exit = exits.findIndex((button) => inside(x, y, button));
    if (exit >= 0) { this.sound.tap(); if (!this.exits[exit].stay) this.close(); this.exits[exit].action(); }
  }

  openOther(Screen) {
    this.root.hidden = true;
    this.other = new Screen({ backdrop: (...to) => this.drawPlace(...to), onClose: () => { this.other = null; this.root.hidden = false; this.resize(); } });
  }

  close() {
    this.place.stop();
    this.other?.close();
    super.close();
  }

  key(key) { if (!this.other && key === 'Escape') this.leave(); }

  volume(name, value) {
    changeSetting(name, Math.min(10, Math.max(0, value)));
    this.sound.tap(); // já no volume novo
  }

  // As engrenagens, atrás desta tela e das que ela abre
  drawPlace(c, width, height) {
    if (this.place.ready) { c.drawImage(this.place.canvas, 0, 0, width, height); return; }
    c.fillStyle = '#0a0c12';
    c.fillRect(0, 0, width, height);
  }

  leave() {
    if (this.closed) return;
    this.sound.tap();
    this.close();
    this.onClose();
  }

  draw() {
    if (this.other) return;
    const { context: c, layout: { width, height, box, close, numbers, criticals, screen, exits } } = this;
    c.clearRect(0, 0, width, height);
    this.drawPlace(c, width, height);
    this.panel(box, BOX, 6);
    this.text('OPÇÕES', box.x + 14, box.y + 9, '#ffd76a');
    if (this.notice) this.text(this.notice, box.x + 70, box.y + 9, '#ff9a5a');
    this.panel(close, OFF, 3);
    this.center('X', close, '#ffffff');
    for (const [name, label, color] of [['music', 'MÚSICA', '#ff3fd0'], ['effects', 'EFEITOS', '#ffd23f']]) {
      const { y, less, bar, more } = this.layout[name];
      this.text(label, box.x + 12, y + ((less.h - 7) >> 1), '#ffffff');
      for (const [button, sign] of [[less, '-'], [more, '+']]) { this.panel(button, LOOK, 3); this.center(sign, button, '#ffffff'); }
      const step = bar.w / 10;
      for (let i = 0; i < 10; i++) this.rect(bar.x + i * step, bar.y + (9 - i) * 0.8, step - 2, bar.h - (9 - i) * 0.8, i < settings[name] ? color : '#2a2850');
    }
    for (const [button, label, on] of [[numbers, 'AVISOS DE COMBATE', settings.numbers], [criticals, 'CRÍTICO ANIMADO', settings.criticals], ...(isTouchDevice() ? [] : [[screen, 'TELA CHEIA', isFullscreen()]])]) { // no celular é sempre cheia
      this.text(label, box.x + 12, button.y + ((button.h - 7) >> 1), '#ffffff');
      this.panel(button, on ? { ...ON, line: '#1fff3c' } : OFF, 4);
      this.center(on ? 'LIGADO' : 'DESLIGADO', button, on ? '#ffffff' : OFF.text);
    }
    exits.forEach((button, i) => {
      this.panel(button, { ...ON, line: '#ffe14a', a: '#5a3a08', b: '#4c3006' }, 4);
      this.center(this.exits[i].name, button, '#ffffff');
    });
  }
}
