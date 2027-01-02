import { PAD_BUTTONS, STANDARD_PAD, getPad, isDown } from './Gamepad.js';
import { settings } from './Settings.js';

const DEAD = 0.28;
const REPEAT = { first: 340, next: 110 }; // ms com a setinha segurada
const TOGETHER = 45; // ms de espera pelo segundo dedo da diagonal
const GONE = 350; // ms sem o controle até valer como desligado
const SIDES = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const NAMES = PAD_BUTTONS.map(({ id }) => id).filter((id) => !/[XY]$/.test(id));

// O controle de videogame no jogo inteiro. Cada tela se registra com o jeito dela de ser usada, e quem está por cima recebe os botões.
// Um jeito (handler) pode ter: move(dx, dy), press(), cancel(), scroll(x, y, delta), zoom(valor, delta), side(±1), alt(), rect(), noStick, raw.
class PadControl {
  constructor() {
    this.mode = 'touch'; // 'pad' enquanto é ele que está sendo usado
    this.layers = [];
    this.battle = null;  // { isActive(), actions: { ação: função }, onLost() }
    this.stick = { x: 0, y: 0 };
    this.down = {};
    this.capture = null; // recebe o próximo botão (tela de trocar)
  }

  // root: o elemento da tela. Sai sozinha quando ele sai da página
  add(root, handler) { this.layers.push({ root, handler }); }

  // Quem está por cima agora
  get top() {
    this.layers = this.layers.filter(({ root }) => root.isConnected);
    let best = null, height = -1;
    for (const layer of this.layers) {
      const { root } = layer;
      if (root.hidden || root.classList.contains('fading') || root.parentElement?.closest('[hidden]')) continue;
      const z = (Number(getComputedStyle(root).zIndex) || 0) + (root.dataset.padAbove ? 1000 : 0);
      if (z >= height) { best = layer.handler; height = z; }
    }
    return best;
  }

  start() {
    this.mark = document.createElement('div');
    this.mark.className = 'pad-focus';
    this.mark.hidden = true;
    document.getElementById('game').appendChild(this.mark);
    // Tocou na tela: volta tudo ao dedo
    window.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch') this.setMode('touch'); }, true);
    this.blockTouchpad();
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const delta = Math.min(100, now - last);
      last = now;
      this.update(delta, now);
    };
    requestAnimationFrame(loop);
  }

  // No Android o touchpad do controle vira mouse, e um esbarrão clicaria na tela
  blockTouchpad() {
    if (!/Android/.test(navigator.userAgent)) return;
    const stop = (event) => {
      if (!event.isTrusted || !this.pad) return;
      const mouse = event.pointerType ? event.pointerType === 'mouse' : event.sourceCapabilities ? !event.sourceCapabilities.firesTouchEvents : false;
      if (mouse) { event.stopImmediatePropagation(); if (event.cancelable) event.preventDefault(); }
    };
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click']) window.addEventListener(type, stop, { capture: true, passive: false });
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    document.body.classList.toggle('pad-mode', mode === 'pad');
  }

  get links() { return this.pad?.mapping === 'standard' ? STANDARD_PAD : settings.pad ?? STANDARD_PAD; }

  readStick(side) {
    const value = (link) => (link?.a === undefined ? 0 : Math.max(-1, Math.min(1, ((this.pad.axes[link.a] ?? 0) - link.from) / (link.to - link.from))));
    const [x, y] = [value(this.links[`${side}X`]), value(this.links[`${side}Y`])];
    return Math.hypot(x, y) < DEAD ? { x: 0, y: 0 } : { x, y };
  }

  update(delta, now = performance.now()) {
    const pad = getPad();
    if (!pad) { this.lose(delta); return; }
    this.pad = pad;
    this.missing = 0;
    const before = this.down;
    this.down = Object.fromEntries(NAMES.map((id) => [id, isDown(pad, this.links[id])]));
    const pressed = NAMES.filter((id) => this.down[id] && !before[id]);
    const left = this.readStick('left');
    const right = this.readStick('right');
    const top = this.top;
    this.stick = { x: 0, y: 0 };
    if (top?.raw) { this.show(null); return; } // o teste lê o controle sozinho
    if (pressed.length || left.x || left.y || right.x || right.y) this.setMode('pad');
    if (this.capture) { const take = this.capture; if (pressed.length) take(pressed[0]); this.show(top); return; }
    if (top) this.steer(top, { pressed, left, right, delta, now });
    else if (this.battle?.isActive()) {
      const size = Math.hypot(left.x, left.y) || 1;
      if (left.x || left.y) this.stick = { x: left.x / size, y: left.y / size }; // só a direção conta, como no dedo
      for (const [action, button] of Object.entries(settings.padMap)) if (pressed.includes(button)) { this.battle.actions[action]?.(); break; }
    }
    this.show(this.top);
  }

  steer(top, { pressed, left, right, delta, now }) {
    if (top.diagonal) this.steerFree(top, { left, delta, now });
    let side = top.diagonal ? null : Object.keys(SIDES).find((id) => this.down[id]) ?? null;
    if (!side && !top.noStick && (left.x || left.y)) side = Math.abs(left.x) > Math.abs(left.y) ? (left.x > 0 ? 'right' : 'left') : left.y > 0 ? 'down' : 'up';
    if (top.diagonal) this.side = null; // quem cuida é steerFree
    else if (side !== this.side) { this.side = side; this.again = now + REPEAT.first; if (side) top.move?.(...SIDES[side]); }
    else if (side && now >= this.again) { this.again = now + REPEAT.next; top.move?.(...SIDES[side]); }
    if (right.x || right.y) top.scroll?.(right.x, right.y, delta);
    if (this.down.l2 !== this.down.r2) top.zoom?.(this.down.r2 ? 1 : -1, delta);
    if (pressed.includes('l1')) top.side?.(-1);
    if (pressed.includes('r1')) top.side?.(1);
    if (pressed.includes('triangle')) top.alt?.();
    if (pressed.includes('cross')) top.press?.();
    else if (pressed.includes('circle')) top.cancel?.();
  }

  // Setinha em 8 sentidos, e o analógico esquerdo solto. Os dois dedos da diagonal nunca chegam juntos: espera um instante
  steerFree(top, { left, delta, now }) {
    const [dx, dy] = [Number(this.down.right ?? 0) - Number(this.down.left ?? 0), Number(this.down.down ?? 0) - Number(this.down.up ?? 0)];
    const way = `${dx},${dy}`;
    if (way !== this.way) {
      if (this.waiting && !dx && !dy) top.move?.(...this.waiting); // toque bem rápido: vale também
      const loosened = this.moved && (!dx || !dy) && (this.moved[0] === dx || this.moved[1] === dy) && this.moved[0] && this.moved[1]; // soltou um dedo da diagonal antes do outro
      this.way = way;
      this.waiting = (dx || dy) && !loosened ? [dx, dy] : null;
      this.again = now + (loosened ? REPEAT.first : TOGETHER);
      if (!dx && !dy) this.moved = null;
    } else if ((dx || dy) && now >= this.again) {
      this.again = now + (this.waiting ? REPEAT.first : REPEAT.next);
      this.waiting = null;
      this.moved = [dx, dy];
      top.move?.(dx, dy);
    }
    top.glide?.(left.x, left.y, delta);
  }

  // Desligou ou acabou a bateria no meio da luta: pausa
  lose(delta) {
    this.down = {};
    this.stick = { x: 0, y: 0 };
    if (!this.pad) return;
    this.missing = (this.missing ?? 0) + delta;
    if (this.missing < GONE) return;
    this.pad = null;
    const used = this.mode === 'pad';
    this.setMode('touch');
    this.mark.hidden = true;
    if (used && !this.top && this.battle?.isActive()) this.battle.onLost?.();
  }

  // O contorno piscando no que está marcado
  show(top) {
    const rect = this.mode === 'pad' && !this.capture ? top?.rect?.() : null;
    this.mark.hidden = !rect;
    if (!rect) return;
    this.mark.dataset.label = top.label ?? '';
    this.mark.classList.toggle('round', Boolean(top.round));
    const home = this.mark.parentElement.getBoundingClientRect();
    Object.assign(this.mark.style, { left: `${rect.left - home.left - 4}px`, top: `${rect.top - home.top - 4}px`, width: `${rect.width + 8}px`, height: `${rect.height + 8}px` });
  }
}

export const padControl = new PadControl();
