import { PixelScreen, OFF, ON, inside } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { Hud } from '../ui/Hud.js';
import { HUD_BUTTONS, buttonsFit, packButtons } from '../ui/hudLayout.js';
import { settings, changeSetting, sizeOf, limitSize, SIZE_LIMITS } from '../systems/Settings.js';

const LOOK = { line: '#21e6ff', side: '#1a6a8a', a: '#12153a', b: '#0e102e' };
const nothing = () => {};
const quiet = { on: nothing, once: nothing, off: nothing };

// Uma partida de mentira, só para o HUD de verdade ter o que mostrar
const sample = () => ({
  events: quiet,
  player: { stats: { life: { hp: 38, maxHp: 50 }, mana: { hp: 16, maxHp: 20 }, energyShield: { hp: 12, maxHp: 30 } } },
  experience: { level: 12, snapshot: () => ({ experience: 40, experienceToNextLevel: 60 }) },
  lives: { amounts: { backup: 1, reboot: 1 } },
  inventory: { items: Array(9), capacity: 20 }, ground: { nearest: { name: 'Anel de Ferro', color: '#5c9bff' } },
  potions: { getState: () => ({ charges: 1, cooldown: 0, remaining: 0, active: false }), use: nothing },
  mobility: { getState: () => ({ unlocked: true, selected: 'roll', option: { cooldown: 1000, short: 'Rolar' }, cooldownRemaining: 0, sprinting: false, stunned: false }) },
  skillSystem: { enabled: true }, enemySystem: { getFocus: () => null, getMainBoss: () => null }
});

// Tamanho de cada botão: os botões aparecem no lugar deles; toca em um e regula.
export class ButtonsScreen extends PixelScreen {
  constructor({ onClose }) {
    super('buttons-screen');
    this.onClose = onClose;
    this.sound = new ArcadeSound();
    this.root.setAttribute('aria-label', 'Tamanho dos botões. Toque em um botão e use menos e mais.');
    // O painel fica por cima dos botões; fora dele, o toque passa para eles
    this.area = document.createElement('div');
    this.root.appendChild(this.area);
    const pick = (id) => () => this.select(id);
    this.open();
    this.hud = new Hud({ events: quiet }, sample(), { freePoints: () => 3 }, {
      status: pick('status'), items: pick('items'), passives: pick('passives'), options: pick('options'),
      skills: pick('skills'), pickUp: pick('pick'), useMobility: pick('move'), chooseMobility: pick('move')
    });
    // Enquanto regula, ninguém sai do lugar à toa; ao sair, tudo se junta
    this.hud.places = packButtons(sizeOf);
    this.hud.root.classList.add('editing');
    for (const id of ['life', 'mana']) this.hud.buttons[id].addEventListener('pointerdown', pick(id));
    this.select('skills', true);
  }

  arrange(width, height) {
    const w = 150;
    const h = Math.min(height - 40, 116);
    const x = Math.max(8, Math.round(width * 0.3 - w / 2));
    const y = Math.round((height - h) / 2) + 6;
    const p = this.pixel;
    Object.assign(this.area.style, { left: `${x * p}px`, top: `${y * p}px`, width: `${w * p}px`, height: `${h * p}px` });
    const half = (w - 22) / 2;
    const step = Math.floor((h - 26) / 3);
    const button = (column, row) => ({ x: Math.round(x + 9 + column * (half + 3)), y: y + 22 + row * step, w: Math.round(half), h: step - 4 });
    this.layout = {
      width, height, box: { x, y, w, h },
      less: { ...button(0, 0), w: 34 }, more: { ...button(0, 0), x: x + w - 46, w: 34 }, value: { ...button(0, 0), x: x + 44, w: w - 92 },
      allLess: button(0, 1), allMore: button(1, 1), reset: button(0, 2), done: button(1, 2)
    };
  }

  select(id, silent) {
    this.selected = this.hud.selected = id;
    if (!silent) { this.sound.start(); this.sound.tap(); }
  }

  resizeBy(ids, step) {
    const sizes = Object.fromEntries(Object.keys(HUD_BUTTONS).map((id) => [id, sizeOf(id)]));
    let changed = false;
    for (const id of ids) {
      const size = limitSize(sizes[id] + step);
      const next = (one) => (one === id ? size : sizes[one]);
      // Os outros só abrem espaço se este encostar neles
      const places = packButtons(next, this.hud.places);
      if (size === sizes[id] || (step > 0 && !buttonsFit(next, places))) continue;
      sizes[id] = size;
      this.hud.places = places;
      changed = true;
    }
    if (ids.length > 1) this.hud.places = packButtons((id) => sizes[id]);
    if (!changed) { this.fullAt = this.time; this.sound.refuse(); return; }
    changeSetting('sizes', sizes);
    this.sound.tap();
  }

  getPadSpots() {
    const { less, more, allLess, allMore, reset, done } = this.layout;
    const home = this.canvas.getBoundingClientRect();
    const buttons = Object.entries(this.hud?.buttons ?? {}).map(([id, button]) => {
      const box = button.getBoundingClientRect(), p = this.pixel;
      return { x: (box.left - home.left) / p, y: (box.top - home.top) / p, w: box.width / p, h: box.height / p, key: id, run: () => this.select(id) };
    }).filter(({ w }) => w > 0);
    return [{ ...more, key: 'more', home: true }, { ...less, key: 'less' }, { ...allLess, key: 'allLess' }, { ...allMore, key: 'allMore' }, { ...reset, key: 'reset' }, { ...done, key: 'done' }, ...buttons];
  }

  touch(x, y) {
    this.sound.start();
    const { less, more, allLess, allMore, reset, done } = this.layout;
    const every = Object.keys(HUD_BUTTONS);
    if (inside(x, y, less, 3)) this.resizeBy([this.selected], -SIZE_LIMITS.step);
    else if (inside(x, y, more, 3)) this.resizeBy([this.selected], SIZE_LIMITS.step);
    else if (inside(x, y, allLess, 1)) this.resizeBy(every, -SIZE_LIMITS.step);
    else if (inside(x, y, allMore, 1)) this.resizeBy(every, SIZE_LIMITS.step);
    else if (inside(x, y, reset, 1)) { this.hud.places = undefined; changeSetting('sizes', {}); this.hud.places = packButtons(sizeOf); this.sound.tap(); }
    else if (inside(x, y, done, 1)) this.leave();
  }

  key(key) {
    if (key === 'Escape') this.leave();
    if (key === '+' || key === '-') this.resizeBy([this.selected], key === '+' ? SIZE_LIMITS.step : -SIZE_LIMITS.step);
  }

  leave() {
    if (this.closed) return;
    this.sound.tap();
    this.close();
    this.onClose();
  }

  close() {
    super.close();
    this.hud?.destroy();
  }

  draw() {
    const { width, height, box, less, more, value, allLess, allMore, reset, done } = this.layout;
    this.context.clearRect(0, 0, width, height);
    this.panel(box, LOOK, 5);
    this.center(this.selected ? HUD_BUTTONS[this.selected].name : '', { ...box, y: box.y + 2, h: 18 }, '#21e6ff');
    for (const [button, label] of [[less, '-'], [more, '+']]) { this.panel(button, { ...ON, line: '#ffe14a' }, 4); this.center(label, button, '#ffffff', 2); }
    if (this.selected) this.center(this.time - (this.fullAt ?? -9) < 0.9 ? 'LIMITE' : `${sizeOf(this.selected)}%`, value, '#ffffff');
    for (const [button, label] of [[allLess, 'TODOS -'], [allMore, 'TODOS +']]) { this.panel(button, LOOK, 4); this.center(label, button, '#ffffff'); }
    this.panel(reset, OFF, 4);
    this.center('NORMAL', reset, '#ffffff');
    this.panel(done, { ...ON, line: '#1fff3c' }, 4);
    this.center('PRONTO', done, '#ffffff');
    this.hud?.update();
  }
}
