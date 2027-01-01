import { PixelScreen, OFF, ON, inside, wrap } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { PAD_BUTTONS, STANDARD_PAD, describeLink, findInput, getPad, getRest, isDown, sameLink } from '../systems/Gamepad.js';
import { changeSetting, settings } from '../systems/Settings.js';
import { VERSION } from '../config/version.js';

const LOOK = { line: '#21e6ff', side: '#1a6a8a', a: '#12153a', b: '#0e102e' };
const LOG = 90; // linhas do registro
const CALM = 350; // ms solto antes de pedir o próximo
const COLORS = { cross: '#7ab8ff', circle: '#ff6a7a', square: '#ff8ad8', triangle: '#5affb0' };
const SIGNS = {
  cross: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], circle: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  square: ['#####', '#...#', '#...#', '#...#', '#####'], triangle: ['..#..', '.#.#.', '.#.#.', '#...#', '#####'],
  up: ['..#..', '.###.', '#####'], down: ['#####', '.###.', '..#..'], left: ['..#', '.##', '###', '.##', '..#'], right: ['#..', '##.', '###', '##.', '#..']
};
// Onde fica cada um no desenho de 180 x 92
const SPOTS = {
  l2: [22, 0, 34, 9], r2: [124, 0, 34, 9], l1: [22, 11, 34, 8], r1: [124, 11, 34, 8],
  up: [32, 26, 11, 9], down: [32, 46, 11, 9], left: [20, 36, 11, 9], right: [44, 36, 11, 9],
  triangle: [137, 23, 11, 11], square: [124, 35, 11, 11], circle: [150, 35, 11, 11], cross: [137, 47, 11, 11],
  share: [62, 24, 6, 10], options: [112, 24, 6, 10], touch: [71, 23, 38, 19]
};
const STICKS = { left: [64, 60], right: [116, 60] };

// Teste do controle: a tela pede um botão por vez e anota qual número chega. O resultado fica salvo para o jogo usar.
export class GamepadScreen extends PixelScreen {
  constructor({ onClose }) {
    super('options-screen');
    this.onClose = onClose;
    this.sound = new ArcadeSound();
    this.root.setAttribute('aria-label', 'Teste do controle: aperte no controle o botão que a tela pedir.');
    this.openedAt = performance.now();
    this.links = { ...settings.pad };
    this.step = settings.pad ? PAD_BUTTONS.length : 0;
    this.left = []; // botões em que o app foi para o fundo
    // O Android pode mandar o controle como teclado: ajuda a descobrir por que ele não aparece
    this.log = [];
    this.onRaw = (event) => { this.rawKey = `${event.key || '?'} ${event.keyCode}`; if (!event.repeat) this.note(`tecla ${this.rawKey}`); };
    this.onMouse = ({ pointerType, type }) => { if (pointerType !== 'mouse' || (type === 'pointermove' && this.mouse)) return; this.mouse = true; this.note(`touchpad como mouse: ${type}`); };
    this.onHide = () => { this.note(document.hidden ? 'O APP SAIU DA TELA' : 'o app voltou'); if (document.hidden && this.step < PAD_BUTTONS.length && this.pad) this.left.push(PAD_BUTTONS[this.step].id); };
    window.addEventListener('keydown', this.onRaw, true);
    document.addEventListener('visibilitychange', this.onHide);
    for (const type of ['pointermove', 'pointerdown']) window.addEventListener(type, this.onMouse, true);
    this.poll = setInterval(() => this.read(), 16);
    this.padHandler = { raw: true }; // aqui os botões só são testados
    this.open();
  }

  // Registro do que chegou, para copiar e mandar
  note(text) {
    const wanted = !this.done && PAD_BUTTONS[this.step].id;
    this.log.push(`${((performance.now() - this.openedAt) / 1000).toFixed(1)}s ${text}${wanted ? ` (pedia ${wanted})` : ''}`);
    if (this.log.length > LOG) this.log.shift();
  }

  watch(pad) {
    const down = pad.buttons.flatMap(({ pressed, value }, i) => (pressed || value > 0.5 ? [`B${i}`] : []));
    const moved = this.rest ? pad.axes.flatMap((value, i) => (Math.abs(value - this.rest[i]) > 0.55 ? [`E${i}=${value.toFixed(2)}`] : [])) : [];
    const sign = [...down, ...moved.map((text) => text.split('=')[0])].join(' ');
    if (sign === this.sign) return;
    this.sign = sign;
    if (sign) this.note([...down, ...moved].join(' '));
  }

  getText() {
    const { pad } = this;
    const { changed, twins, missing } = this.getReport();
    return [
      `CONTROLE - Dimensões & Planos ${VERSION}`,
      `Aparelho: ${navigator.userAgent}`,
      `Aceita controle: ${typeof navigator.getGamepads === 'function' ? 'sim' : 'NÃO'}`,
      pad ? `Controle: ${pad.id}\nMapa: ${pad.mapping || 'nenhum'} | ${pad.buttons.length} botões | eixos parados: ${(this.rest ?? pad.axes).map((value) => value.toFixed(2)).join(' ')}` : 'Controle: NÃO APARECEU',
      `Treme: ${pad?.vibrationActuator ? 'sim' : 'não'}`,
      '', 'BOTÕES', ...PAD_BUTTONS.map(({ id, name }) => `${name}: ${describeLink(this.links[id])}${changed.includes(id) ? ` (normal seria ${describeLink(STANDARD_PAD[id])})` : ''}${twins.includes(id) ? ' REPETIDO' : ''}`),
      '', `Faltaram: ${missing.join(', ') || 'nenhum'}`, `Saiu do app em: ${[...new Set(this.left)].join(', ') || 'nenhum'}`,
      '', 'REGISTRO', ...(this.log.length ? this.log : ['nada chegou'])
    ].join('\n');
  }

  // Mostra o texto e já copia. Se o aparelho não deixar, dá para segurar o dedo e copiar à mão
  async showText() {
    const text = this.getText();
    const sheet = document.createElement('div');
    sheet.className = 'pad-text';
    sheet.innerHTML = '<p></p><textarea readonly></textarea><div><button type="button">COPIAR</button><button type="button">FECHAR</button></div>';
    const [label, area] = [sheet.querySelector('p'), sheet.querySelector('textarea')];
    const [again, shut] = sheet.querySelectorAll('button');
    area.value = text;
    for (const type of ['pointerdown', 'pointerup']) sheet.addEventListener(type, (event) => event.stopPropagation());
    const copy = async () => {
      let done = false;
      try { await navigator.clipboard.writeText(text); done = true; } catch {
        area.focus(); area.select();
        try { done = document.execCommand('copy'); } catch { /* fica o texto selecionado */ }
      }
      label.textContent = done ? 'COPIADO! É só colar na conversa.' : 'Segure o dedo no texto, selecione tudo e copie.';
    };
    again.addEventListener('click', copy);
    shut.addEventListener('click', () => sheet.remove());
    this.root.appendChild(sheet);
    await copy();
  }

  get done() { return this.step >= PAD_BUTTONS.length; }

  read() {
    const pad = getPad();
    if (!pad) { this.pad = null; return; }
    if (!this.pad || this.pad.id !== pad.id) { this.rest = null; this.seenAt = performance.now(); }
    this.pad = pad;
    this.watch(pad);
    // O navegador só mostra o controle depois do primeiro botão: espera soltar para saber como ele é parado
    if (!this.rest) {
      if (pad.buttons.some(({ pressed }) => pressed)) this.seenAt = performance.now();
      if (performance.now() - this.seenAt > 500) this.rest = getRest(pad);
      return;
    }
    if (this.done) {
      const ask = isDown(pad, this.links.cross);
      if (ask && !this.asked && !this.held && !this.root.querySelector('.pad-text')) this.showText();
      this.asked = ask;
      // Bolinha fecha o texto, e depois a tela
      const back = isDown(pad, this.links.circle);
      if (back && !this.backed && !this.held) { const sheet = this.root.querySelector('.pad-text'); if (sheet) sheet.remove(); else { this.leave(); return; } }
      this.backed = back;
      if (!findInput(pad, this.rest)) this.held = false;
      return;
    }
    const input = findInput(pad, this.rest);
    if (!input) { this.calmSince ??= performance.now(); this.held = false; return; }
    if (this.held || performance.now() - (this.calmSince ?? performance.now()) < CALM) { this.held = true; this.calmSince = null; return; }
    this.held = true;
    this.calmSince = null;
    this.links[PAD_BUTTONS[this.step].id] = input;
    this.next();
  }

  next() {
    this.sound.start();
    this.sound.tap();
    this.step++;
    if (this.done) changeSetting('pad', { ...this.links });
  }

  restart() { this.log = []; this.links = {}; this.left = []; this.step = 0; this.rest = null; this.seenAt = performance.now(); this.sound.tap(); }

  // Os que vieram diferentes do padrão, e os que mandam o mesmo sinal
  getReport() {
    const ids = PAD_BUTTONS.map(({ id }) => id);
    const changed = ids.filter((id) => this.links[id] && !sameLink(this.links[id], STANDARD_PAD[id]));
    const twins = ids.filter((id, i) => this.links[id] && ids.slice(0, i).some((other) => sameLink(this.links[id], this.links[other])));
    return { changed, twins, missing: ids.filter((id) => !this.links[id]) };
  }

  arrange(width, height) {
    const w = Math.min(width - 10, 346), h = Math.min(height - 6, 134);
    const x = Math.round((width - w) / 2), y = Math.round((height - h) / 2);
    const side = { x: x + 196, y: y + 26, w: w - 206 };
    this.layout = {
      width, height, box: { x, y, w, h }, close: { x: x + w - 34, y: y + 4, w: 24, h: 16 }, art: { x: x + 10, y: y + 30 }, side,
      action: { x: side.x + 2, y: y + h - 26, w: 64, h: 20 }, copy: { x: side.x + 70, y: y + h - 26, w: side.w - 72, h: 20 }
    };
  }

  touch(x, y) {
    this.sound.start();
    const { box, close, action, copy } = this.layout;
    if (inside(x, y, close, 5) || !inside(x, y, box)) return this.leave();
    if (inside(x, y, copy, 2)) { this.sound.tap(); this.showText(); return; }
    if (!inside(x, y, action, 2)) return;
    if (this.done) this.restart(); else if (this.pad) { delete this.links[PAD_BUTTONS[this.step].id]; this.next(); }
  }

  key(key) { if (key === 'Escape' && !this.pad) this.leave(); }

  leave() {
    if (this.closed) return;
    this.sound.tap();
    this.close();
    this.onClose();
  }

  close() {
    clearInterval(this.poll);
    window.removeEventListener('keydown', this.onRaw, true);
    document.removeEventListener('visibilitychange', this.onHide);
    for (const type of ['pointermove', 'pointerdown']) window.removeEventListener(type, this.onMouse, true);
    super.close();
  }

  draw(t) {
    const { context: c, layout: { width, height, box, close, side, action, copy } } = this;
    c.clearRect(0, 0, width, height);
    c.fillStyle = 'rgba(5, 3, 16, .8)';
    c.fillRect(0, 0, width, height);
    this.panel(box, LOOK, 6);
    this.text('CONTROLE', box.x + 14, box.y + 9, '#21e6ff');
    if (this.pad) this.text(this.pad.id.split('(')[0].trim().toUpperCase().replace(/[^A-Z0-9 .-]/g, '').slice(0, 34), box.x + 74, box.y + 9, '#8e92c0');
    this.panel(close, OFF, 3);
    this.center('X', close, '#ffffff');
    this.drawPad(t);
    const say = (lines, color, from = 0) => lines.forEach((line, i) => this.text(line, side.x, side.y + from + i * 10, color));
    const columns = Math.floor(side.w / 6);
    this.panel(copy, { ...ON, line: '#1fff3c' }, 4);
    this.center('COPIAR', copy, '#ffffff');
    if (!this.pad) {
      say(wrap('APERTE QUALQUER BOTÃO DO CONTROLE', columns), '#ffffff');
      if (performance.now() - this.openedAt > 7000) say(wrap('O JOGO AINDA NÃO ENXERGOU ELE', columns), '#ff9a5a', 34);
      if (this.rawKey) say([`TECLA ${this.rawKey}`.toUpperCase().slice(0, columns)], '#8e92c0', 66);
      return;
    }
    if (!this.done) {
      say([`${this.step + 1} DE ${PAD_BUTTONS.length}`], '#8e92c0');
      say([this.rest ? 'APERTE' : 'SOLTE TUDO'], '#ffffff', 14);
      if (this.rest) say(wrap(PAD_BUTTONS[this.step].name, columns), Math.floor(t * 4) % 2 ? '#ffe14a' : '#ffffff', 26);
      this.panel(action, OFF, 4);
      this.center('PULAR', action, '#ffffff');
      return;
    }
    // O resultado inteiro cabe num print
    const { changed, twins, missing } = this.getReport();
    const good = !changed.length && !twins.length && !this.left.length;
    say([good ? 'TUDO CERTO!' : 'RESULTADO'], good ? '#1fff3c' : '#ffe14a');
    PAD_BUTTONS.forEach(({ id }, i) => {
      const color = missing.includes(id) ? '#5a5f8a' : twins.includes(id) ? '#ff5a6a' : changed.includes(id) ? '#ffc62a' : '#9affb0';
      this.text(`${SHORT[id]} ${describeLink(this.links[id])}`, side.x + (i % 3) * Math.floor(side.w / 3), side.y + 12 + Math.floor(i / 3) * 8, color);
    });
    if (this.left.length) this.text(`SAIU DO APP: ${[...new Set(this.left)].map((id) => SHORT[id]).join(' ')}`, box.x + 12, box.y + box.h - 11, '#ff5a6a');
    this.panel(action, { ...ON, line: '#ffe14a' }, 4);
    this.center('DE NOVO', action, '#ffffff');
  }

  drawPad(t) {
    const { x, y } = this.layout.art;
    const wanted = this.pad && this.rest && !this.done ? PAD_BUTTONS[this.step].id : null;
    const blink = Math.floor(t * 6) % 2;
    const at = (left, top, w, h, color) => this.rect(x + left, y + top, w, h, color);
    // Corpo e cabos
    for (const [left, top, w, h] of [[14, 20, 152, 40], [10, 26, 160, 34], [8, 40, 40, 34], [132, 40, 40, 34], [6, 54, 34, 32], [140, 54, 34, 32], [44, 56, 92, 16]]) at(left - 1, top - 1, w + 2, h + 2, '#4a508a');
    for (const [left, top, w, h] of [[14, 20, 152, 40], [10, 26, 160, 34], [8, 40, 40, 34], [132, 40, 40, 34], [6, 54, 34, 32], [140, 54, 34, 32], [44, 56, 92, 16]]) at(left, top, w, h, '#1c2048');
    for (const [id, [left, top, w, h]] of Object.entries(SPOTS)) {
      const down = isDown(this.pad, this.links[id]);
      const known = Boolean(this.links[id]);
      const color = COLORS[id] ?? '#c8d0ff';
      if (id === 'touch') { at(left, top, w, h, '#0c0e24'); at(left, top, w, 1, '#5a62a8'); continue; }
      const lit = down || (wanted === id && blink);
      at(left, top, w, h, lit ? color : known ? '#3a4288' : '#0c0e24');
      at(left, top, w, 1, lit ? '#ffffff' : '#5a62a8');
      const ink = lit ? '#050507' : known ? color : '#6a70a8';
      if (SIGNS[id]) this.bitmap(SIGNS[id], { x: x + left, y: y + top, w, h }, ink);
      else if (/^[lr][12]$/.test(id)) this.center(id.toUpperCase(), { x: x + left, y: y + top, w, h }, lit ? '#050507' : '#ffffff');
    }
    for (const [side, [left, top]] of Object.entries(STICKS)) {
      const axes = [this.links[`${side}X`], this.links[`${side}Y`]];
      const asked = wanted?.startsWith(side) && wanted !== side ? wanted.at(-1) : null;
      const lean = axes.map((link) => (this.pad && link?.a !== undefined ? Math.max(-1, Math.min(1, ((this.pad.axes[link.a] ?? 0) - link.from) / (link.to - link.from))) : 0));
      const [dx, dy] = [asked === 'X' && blink ? 4 : Math.round(lean[0] * 4), asked === 'Y' && blink ? 4 : Math.round(lean[1] * 4)];
      at(left - 11, top - 11, 22, 22, '#4a508a'); at(left - 10, top - 10, 20, 20, '#0c0e24');
      at(left - 7 + dx, top - 7 + dy, 14, 14, asked ? '#ffe14a' : Math.hypot(dx, dy) > 1 ? '#c8d0ff' : '#3a4288');
    }
  }
}
const SHORT = {
  cross: 'X', circle: 'BOL', square: 'QUA', triangle: 'TRI', up: 'CIM', down: 'BAI', left: 'ESQ', right: 'DIR', l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2',
  share: 'SHA', options: 'OPT', leftX: 'AE', leftY: 'AB', rightX: 'DE', rightY: 'DB'
};
