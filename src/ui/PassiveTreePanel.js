import { getPassivePoints } from '../config/experience.js';
import { buildConstellations } from '../config/constellations.js';
import { KEYSTONES } from '../config/keystones.js';
import { SMALLS } from '../config/smallPassives.js';
import { MEDIUMS } from '../config/mediumPassives.js';
import { ELEMENTS } from '../config/titan.js';
import { CENTER_RADIUS } from '../config/passiveTreeLayout.js';
import { PassiveTree, TREE_CENTER } from '../systems/PassiveTree.js';
import { PixelPen } from '../title/PixelPen.js';
import { getPixelSize, inside, wrap, OFF } from '../title/PixelScreen.js';
import { textWidth } from '../title/pixelFont.js';
import { Raster, toRgb } from './tree/Raster.js';
import { drawElement } from './tree/elements.js';
import { drawMedallion, drawAura, drawConquest } from './tree/medallions.js';
import { drawPlanet } from './tree/planets.js';
import { buildSearch } from './tree/search.js';
import { Sky } from './tree/sky.js';

// Tela da árvore: um mapa do céu em pixel. Cada galho de passivas é uma constelação, com a figura dela atrás.
// Um dedo arrasta, dois dedos dão zoom, e um toque abre o cartão da estrela.
const COLORS = { for: '#ff1433', des: '#1fff3c', int: '#1466ff' };
const NAMES = { for: 'FOR', des: 'DES', int: 'INT' };
const NEUTRAL = '#8e9ac8';
const MIXED = { 'des,int': '#28d6bf', 'for,des': '#d8c533', 'for,int': '#d05bd0', 'for,des,int': '#ffffff' };
const TYPES = {
  centro: { radius: CENTER_RADIUS, color: '#21e6ff' },
  keystone: { color: '#ff8a4a' }, // tamanho e cor de cada uma em keystones.js
  ascendencia: { radius: 54, color: '#ffe0a0' },
  atributo: { radius: 12 },
  pequena: { radius: 12, name: 'PASSIVA PEQUENA' },
  maior: { radius: 16, color: '#ffd23f', name: 'PASSIVA MÉDIA' }
};
const REGIONS = [['INT', '#6ea2ff'], ['DES + INT', '#28d6bf'], ['DES', '#5cff70'], ['FOR + DES', '#e8d650'], ['FOR', '#ff6a7c'], ['FOR + INT', '#e07ee0']];
const UNDO = { kind: 'currency', id: 'undo' }; // moeda Desfazer: 1 por ponto removido
const TAP_DISTANCE = 10; // px: acima disso é arrasto
const MAX_ZOOM = 2.4;
const MAX_GLIDE = 2.5; // px por ms depois de soltar o dedo
const REST = 1000 / 24; // sem dedo na tela, 24 quadros por segundo bastam
const HEADER = 19; // altura do cabeçalho, em pontos
const KEYSTONE = new Map(KEYSTONES.map((keystone) => [keystone.id, keystone]));
const BIRTH = 0.7; // s da explosão de cada estrela acesa
const CONQUEST = 1.9; // s da conquista de uma ascendência
const WINDOW = { line: '#4a5cae', side: '#2c3878', a: '#0c1030', b: '#0a0d28' };
const WHITE = [255, 255, 255];
const DARK = [9, 11, 30];
const rgb = new Map();
const sizeOf = (node) => node.radius ?? TYPES[node.tipo].radius;
const getRgb = (color) => rgb.get(color) ?? rgb.set(color, toRgb(color)).get(color);

const describe = (attributes) => attributes.for && attributes.des && attributes.int
  ? `+${attributes.for} EM TODOS`
  : Object.entries(attributes).map(([key, value]) => `+${value} ${NAMES[key]}`).join(' E ');
const plural = (amount) => `${amount} PONTO${amount === 1 ? '' : 'S'}`;

export class PassiveTreePanel extends PixelPen {
  constructor(scene, onClose, player) {
    super();
    this.tree = new PassiveTree();
    this.tree.ascendancy.points = 0; // ganhos no jogo; por enquanto, no botão de teste do cartão
    this.player = player;
    this.onClose = onClose;
    this.visible = false;
    this.focus = null;       // nó aberto no cartão
    this.path = [];          // caminho até ele
    this.pointers = new Map();
    this.velocity = { x: 0, y: 0 };
    this.view = { x: 0, y: 0, zoom: 0 }; // zoom 0 = ainda não abriu
    this.size = { width: 0, height: 0 };
    this.lastTime = 0;

    this.root = document.createElement('div');
    this.root.className = 'tree-panel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'application');
    this.root.setAttribute('aria-label', 'Passivas');
    this.canvas = document.createElement('canvas');
    this.ascendancy = this.tree.ascendancy; // do Errante, até haver outros
    const middle = this.tree.data.lado / 2;
    this.ascended = this.ascendancy.data.nodes.map((node, index) => ({ ...node, number: index + 1, tipo: 'ascendencia', x: middle + node.x * CENTER_RADIUS, y: middle + node.y * CENTER_RADIUS }));
    // O retrato fica atrás do canvas, que abre uma janela redonda para ele
    this.portraits = this.ascendancy.data.images.map(({ path, size, smooth }) => {
      const element = document.createElement('img');
      element.className = `tree-portrait${smooth ? ' smooth' : ''}`;
      element.alt = '';
      element.src = path;
      element.hidden = true;
      this.root.appendChild(element);
      return { element, size };
    });
    this.root.appendChild(this.canvas);
    this.context = this.canvas.getContext('2d');
    this.raster = new Raster();
    this.boxes = [];         // botões do último quadro
    this.keystones = this.tree.data.nos.filter(({ tipo }) => tipo === 'keystone');
    this.births = [];        // estrelas acabando de acender
    this.constellations = buildConstellations(this.tree.data);
    this.homes = new Map(this.constellations.flatMap((figure) => figure.ids.map((id) => [id, figure])));
    this.search = buildSearch([...this.tree.data.nos, ...this.ascended], this.homes, this.ascendancy);
    this.found = null; // ids achados na busca; null = busca fechada ou vazia
    this.bindSearch();

    // Nada do que acontece aqui pode chegar ao jogo
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup']) {
      this.root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    this.bindGestures();
    document.getElementById('game').appendChild(this.root);

    // O teclado aberto encolhe a tela em alguns celulares: enquanto ele escreve, o céu fica como estava
    const resize = () => { if (this.visible && !(document.activeElement === this.input && this.root.clientWidth === this.size.width)) this.measure(); };
    window.addEventListener('resize', resize);
    scene.events.once('shutdown', () => {
      window.removeEventListener('resize', resize);
      this.root.remove();
    });
    this.buildStatic();
  }

  // Árvore vinda do save
  // points: pontos de ascendência ganhos. Save antigo não tem: valem os que já estavam gastos
  load(entries, ascended, points = ascended?.length ?? 0) {
    this.tree.load(entries);
    this.ascendancy.points = Math.min(this.ascendancy.max, points);
    this.ascendancy.load(ascended);
    this.changed();
    this.births = [];
  }

  freePoints() { return getPassivePoints(this.player.stats.level) - this.tree.used; }

  // ---- Busca ----
  // Um campo invisível chama o teclado, e o cabeçalho desenha a letra
  bindSearch() {
    this.input = document.createElement('input');
    Object.assign(this.input, { type: 'text', maxLength: 32, autocomplete: 'off', spellcheck: false, enterKeyHint: 'search', className: 'name-input', hidden: true });
    this.input.setAttribute('aria-label', 'Buscar na árvore');
    this.root.appendChild(this.input);
    for (const type of ['keydown', 'keyup', 'keypress']) this.input.addEventListener(type, (event) => event.stopPropagation()); // letra não é comando do jogo
    this.input.addEventListener('keydown', ({ key }) => { if (key === 'Enter') this.input.blur(); if (key === 'Escape') this.closeSearch(); });
    this.input.addEventListener('input', () => this.runSearch());
    this.input.addEventListener('blur', () => setTimeout(() => { if (this.visible) this.measure(); }, 300));
    // Tocar no mapa fecha o teclado, mas o resultado fica
    this.canvas.addEventListener('pointerdown', () => this.input.blur());
    this.canvas.addEventListener('mousedown', (event) => event.preventDefault()); // senão o navegador tira o foco logo depois de abrir
  }

  openSearch() {
    this.open(null);
    this.input.hidden = false;
    this.input.focus();
  }

  closeSearch() {
    clearTimeout(this.searchTimer);
    this.input.blur();
    this.input.value = '';
    this.input.hidden = true;
    this.found = null;
  }

  runSearch() {
    clearTimeout(this.searchTimer);
    this.open(null);
    const ready = this.input.value.trim().length > 1;
    this.found = ready ? this.search(this.input.value) : null;
    if (this.found?.size) this.searchTimer = setTimeout(() => this.showFound(), 450);
  }

  // Leva o céu até caber tudo que foi achado
  showFound() {
    const nodes = [...this.tree.data.nos, ...this.ascended].filter(({ id }) => this.found?.has(id));
    if (!nodes.length) return;
    const [xs, ys] = [nodes.map(({ x }) => x), nodes.map(({ y }) => y)];
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const zoom = Math.min(0.8, this.size.width / (right - left + 220), this.area().height / (bottom - top + 220));
    this.velocity = { x: 0, y: 0 };
    this.centerOn((left + right) / 2, (top + bottom) / 2, Math.max(this.minZoom, zoom));
  }

  // ---- Toque ----
  bindGestures() {
    const { canvas, pointers } = this;
    const local = (event) => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    canvas.addEventListener('pointerdown', (event) => {
      const spot = local(event);
      // Botão, ou o cartão: não chega ao mapa
      const button = this.findButton(spot);
      if (!pointers.size && (button || this.covers(spot))) { this.held = button ?? { box: null }; return; }
      canvas.setPointerCapture?.(event.pointerId);
      if (!pointers.size) this.gesture = { travel: 0, pinched: false };
      else this.gesture.pinched = true;
      this.velocity = { x: 0, y: 0 };
      pointers.set(event.pointerId, { ...spot, time: event.timeStamp });
    });
    canvas.addEventListener('pointermove', (event) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      const now = { ...local(event), time: event.timeStamp };
      const dx = now.x - before.x;
      const dy = now.y - before.y;
      pointers.set(event.pointerId, now);
      this.gesture.travel += Math.hypot(dx, dy);
      if (pointers.size === 1) {
        if (this.gesture.travel <= TAP_DISTANCE) return; // dedo tremendo não é arrasto
        this.pan(dx, dy);
        const elapsed = Math.max(1, now.time - before.time);
        const limit = (value) => Math.min(MAX_GLIDE, Math.max(-MAX_GLIDE, value / elapsed));
        this.velocity = { x: limit(dx), y: limit(dy) };
        this.movedAt = now.time;
        return;
      }
      // Dois dedos: o ponto entre eles fica parado embaixo dos dedos enquanto o zoom muda
      const other = [...pointers].find(([id]) => id !== event.pointerId)[1];
      const oldDistance = Math.hypot(before.x - other.x, before.y - other.y) || 1;
      const distance = Math.hypot(now.x - other.x, now.y - other.y);
      this.pan(dx / 2, dy / 2);
      this.zoomBy(distance / oldDistance, (now.x + other.x) / 2, (now.y + other.y) / 2);
    });
    const release = (event, cancelled) => {
      if (this.held && !pointers.has(event.pointerId)) {
        const { held } = this;
        this.held = null;
        if (!cancelled && held.box && !held.disabled && this.findButton(local(event))?.id === held.id) this.press(held);
        return;
      }
      const last = pointers.get(event.pointerId);
      if (!pointers.delete(event.pointerId) || pointers.size) return;
      const { travel, pinched } = this.gesture;
      if (pinched || event.timeStamp - (this.movedAt ?? 0) > 60) this.velocity = { x: 0, y: 0 };
      if (!cancelled && !pinched && travel <= TAP_DISTANCE) this.tap(last);
    };
    canvas.addEventListener('pointerup', (event) => release(event, false));
    canvas.addEventListener('pointercancel', (event) => release(event, true));
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      const point = local(event);
      this.zoomBy(Math.exp(-event.deltaY * 0.0015), point.x, point.y);
    }, { passive: false });
  }

  toPixel({ x, y }) { return [x / this.pixel, y / this.pixel]; }
  findButton(spot) {
    const [x, y] = this.toPixel(spot);
    return this.boxes.find(({ box }) => inside(x, y, box, 0)) ?? this.boxes.find(({ box }) => inside(x, y, box, 3));
  }
  covers(spot) {
    const [x, y] = this.toPixel(spot);
    return y < HEADER || Boolean(this.focus && this.card && inside(x, y, this.card));
  }

  tap({ x, y }) {
    const { view } = this;
    const world = { x: (x - view.x) / view.zoom, y: (y - view.y) / view.zoom };
    let best = null;
    let distance = Infinity;
    for (const node of [...this.tree.data.nos, ...this.ascended]) {
      if (node.id === TREE_CENTER) continue;
      const gap = Math.hypot(node.x - world.x, node.y - world.y);
      if (gap < Math.max(26 / view.zoom, 26, sizeOf(node)) && gap < distance) { distance = gap; best = node; }
    }
    this.open(best !== this.focus ? best : null);
  }

  // ---- Câmera ----
  get minZoom() { return this.fitZoom() * 0.85; }

  // Área livre abaixo do cabeçalho
  area() {
    const top = HEADER * this.pixel;
    return { top, height: Math.max(120, this.size.height - top - 25 * this.pixel) };
  }

  fitZoom() {
    const { left, right, top, bottom } = this.tree.data.bounds;
    return Math.min(this.size.width / (right - left), this.area().height / (bottom - top)) / 1.06;
  }

  pan(dx, dy) {
    this.view.x += dx;
    this.view.y += dy;
    this.clamp();
  }

  zoomBy(factor, x = this.size.width / 2, y = this.size.height / 2) {
    const { view } = this;
    const zoom = Math.min(MAX_ZOOM, Math.max(this.minZoom, view.zoom * factor));
    view.x = x - (x - view.x) * zoom / view.zoom;
    view.y = y - (y - view.y) * zoom / view.zoom;
    view.zoom = zoom;
    this.clamp();
  }

  // O meio da tela nunca sai de cima da árvore, para ninguém se perder no escuro
  clamp() {
    const { view, size } = this;
    const { left, right, top, bottom } = this.tree.data.bounds;
    view.x = Math.min(size.width / 2 - left * view.zoom, Math.max(size.width / 2 - right * view.zoom, view.x));
    view.y = Math.min(size.height / 2 - top * view.zoom, Math.max(size.height / 2 - bottom * view.zoom, view.y));
  }

  centerOn(x, y, zoom) {
    const { top, height } = this.area();
    this.view = { x: this.size.width / 2 - x * zoom, y: top + height / 2 - y * zoom, zoom };
    this.clamp();
  }

  // Se o cartão cobrir a estrela, o céu anda até ela aparecer
  reveal(node) {
    const edge = this.layoutCard().x * this.pixel - Math.max(40, sizeOf(node) * this.view.zoom + 14);
    const x = node.x * this.view.zoom + this.view.x;
    if (x > edge) this.pan(edge - x, 0);
  }

  measure() {
    const { clientWidth: width, clientHeight: height } = this.root;
    if (!width) return;
    this.view.x += (width - this.size.width) / 2;
    this.view.y += (height - this.size.height) / 2;
    this.size = { width, height };
    this.pixel = getPixelSize(width, height);
    this.canvas.width = Math.ceil(width / this.pixel);
    this.canvas.height = Math.ceil(height / this.pixel);
    Object.assign(this.canvas.style, { width: `${this.canvas.width * this.pixel}px`, height: `${this.canvas.height * this.pixel}px` });
    this.raster.resize(this.context, this.canvas.width, this.canvas.height);
    this.sky ??= new Sky();
    const side = this.tree.data.lado / 2;
    if (!this.view.zoom) this.centerOn(side, side, Math.min(1, Math.max(this.fitZoom(), Math.min(width, height) / 880)));
    else this.zoomBy(1);
  }

  // ---- Botões e cartão ----
  press({ id: action, choice }) {
    this.velocity = { x: 0, y: 0 };
    if (action !== 'reset') this.setResetting(false);
    if (action === 'close') return this.hide();
    if (action === 'search') return this.openSearch();
    if (action === 'clear') return this.closeSearch();
    if (action === 'in') this.zoomBy(1.4);
    if (action === 'out') this.zoomBy(1 / 1.4);
    if (action === 'fit') { this.open(null); const { left, right, top, bottom } = this.tree.data.bounds; this.centerOn((left + right) / 2, (top + bottom) / 2, this.fitZoom()); }
    if (action === 'cancel') this.open(null);
    if (action === 'grant') { // só para teste, até existir o jeito de ganhar
      const { focus } = this;
      if (this.ascendancy.grant()) { this.onChange?.(); this.open(focus); }
      return;
    }
    if (this.focus && this.isAscended(this.focus) && (action === 'activate' || action === 'remove')) {
      const { focus } = this;
      if (action === 'activate' ? !this.ascendancy.take(focus.id) : !(this.ascendancy.canRemove(focus.id) && this.currency.spend(UNDO) && this.ascendancy.remove(focus.id))) return;
      this.changed();
      if (action === 'activate') this.births = [{ node: focus, at: performance.now() / 1000 }];
      return;
    }
    // O caminho passa por atributo à escolha: pergunta qual só agora, depois do ACENDER
    if (action === 'activate' && this.getPathChoice(this.focus)) {
      this.picking = true;
      this.info = this.describeCard(this.focus);
      return;
    }
    if (action === 'activate' || action === 'choose') {
      if (this.tree.isActive(this.focus.id)) {
        if (Number(choice) === this.tree.active.get(this.focus.id)) return;
        if (!this.tree.isWaiting(this.focus.id) && !this.currency.spend(UNDO)) return; // a primeira escolha da Keystone é de graça
        this.tree.setChoice(this.focus.id, Number(choice));
      } else {
        const path = [...this.path];
        if (!this.tree.activatePath(this.focus.id, Number(choice ?? -1), this.freePoints())) return;
        const now = performance.now() / 1000;
        this.births = path.map((id, index) => ({ node: this.tree.nodes.get(id), at: now + index * 0.09 }));
      }
      const { focus } = this;
      this.changed();
      if (this.tree.isWaiting(focus.id)) this.open(focus); // volta pedindo a escolha
    }
    if (action === 'remove' && this.tree.canRemove(this.focus.id) && this.currency.spend(UNDO)) {
      this.tree.remove(this.focus.id);
      this.changed();
    }
    if (action === 'reset') {
      if (this.resetting) { this.tree.reset(); this.ascendancy.reset(); this.changed(); }
      this.setResetting(!this.resetting);
    }
  }

  setResetting(on) {
    clearTimeout(this.resetTimer);
    this.resetting = on;
    if (on) this.resetTimer = setTimeout(() => this.setResetting(false), 2500);
  }

  changed() {
    this.player.stats.setModifiers('passive-tree', this.tree.getModifiers());
    this.onChange?.(); // requisito de item depende destes atributos
    this.buildStatic();
    this.open(null);
  }

  // As opções de atributo do caminho até um nó que não é de atributo. null se não há o que escolher
  getPathChoice(node) {
    if (node.escolha || this.tree.isActive(node.id)) return null;
    return this.path.map((id) => this.tree.nodes.get(id)).find(({ escolha }) => escolha)?.escolha ?? null;
  }

  open(node) {
    this.picking = false;
    this.focus = node;
    this.path = node && !this.isAscended(node) ? this.tree.getPath(node.id) : [];
    this.info = node && this.describeCard(node);
    if (node) this.reveal(node);
  }

  isAscended(node) { return this.ascended.includes(node); }

  describeCard(node) {
    if (this.isAscended(node)) {
      const { ascendancy } = this;
      const active = ascendancy.isActive(node.id);
      const locked = !active && !ascendancy.isReachable(node.id);
      const undo = this.currency.get(UNDO);
      const notes = [[node.text, node.ready ? '#8dffa0' : '#8e9ac8'], ...(node.ready ? [] : [['AINDA SEM EFEITO.', '#8e9ac8']])];
      if (active) notes.push([`REMOVER CUSTA 1 DESFAZER. VOCÊ TEM ${undo}`, '#cbd3f4']);
      else if (locked) notes.push([`EXIGE A ASCENDÊNCIA ${this.ascended.find(({ id }) => id === node.requires).number}`, '#ff7a8b']);
      else notes.push(ascendancy.free ? ['CUSTA 1 PONTO', '#cbd3f4'] : [ascendancy.points < ascendancy.max ? 'VOCÊ AINDA NÃO TEM PONTO' : `VOCÊ JÁ USOU OS ${ascendancy.max} PONTOS`, '#ff7a8b']);
      return {
        title: node.name, notes, options: null, active, color: node.color, wide: true,
        subtitle: { name: ascendancy.data.name, count: `${ascendancy.free} DE ${ascendancy.max}`, full: false },
        grant: !active && !ascendancy.free && ascendancy.points < ascendancy.max,
        blocked: active ? !undo : locked || !ascendancy.free, removable: ascendancy.canRemove(node.id)
      };
    }
    if (this.picking) {
      const count = this.path.filter((id) => this.tree.nodes.get(id).escolha).length;
      return {
        title: 'QUAL ATRIBUTO?', options: this.getPathChoice(node), active: false, current: null, wide: true, color: '#ffffff', removable: false, blocked: false,
        notes: [[count === 1 ? 'PARA O PONTO DE ATRIBUTO DO CAMINHO.' : `PARA OS ${count} PONTOS DE ATRIBUTO DO CAMINHO.`, '#cbd3f4']]
      };
    }
    const active = this.tree.isActive(node.id);
    const cost = this.path.length;
    const missing = cost - this.freePoints();
    const options = node.escolha ?? null; // só o nó de atributo mostra a escolha
    const undo = this.currency.get(UNDO);
    const figure = this.homes.get(node.id);
    const keystone = KEYSTONE.get(node.id);
    if (keystone) {
      const waiting = this.tree.isWaiting(node.id);
      // As opções dela aparecem quando só falta ela
      const own = keystone.options && (active || cost === 1);
      return {
        title: keystone.name, options: own ? keystone.options : null, active, color: keystone.color, wide: true, free: waiting,
        current: own && active ? this.tree.active.get(node.id) : null,
        subtitle: { name: 'KEYSTONE', count: active ? 'ACESA' : `CUSTA ${plural(cost)}`, full: active },
        notes: [
          ...keystone.effects.map(({ text, good }) => [text, good === undefined ? '#cbd3f4' : good ? '#8dffa0' : '#ff8a8a']),
          ...(keystone.options && !own ? [[keystone.options.map(({ label }) => label).join(', ').replace(/, ([^,]*)$/, ' OU $1') + '.', '#cbd3f4']] : []),
          ...(!active && missing > 0 ? [[`FALTA${missing === 1 ? '' : 'M'} ${plural(missing)}`, '#ffd23f']] : []),
          ...(waiting ? [['A PRIMEIRA ESCOLHA É DE GRAÇA.', '#ffd23f']] : active ? [[`${own ? 'TROCAR OU REMOVER' : 'REMOVER'} CUSTA 1 DESFAZER. VOCÊ TEM ${undo}`, '#cbd3f4']] : [])
        ],
        blocked: active ? !undo : missing > 0, removable: active && this.tree.canRemove(node.id)
      };
    }
    const element = ELEMENTS[node.elemento];
    const zone = figure?.zones?.[node.elemento] ?? figure;
    const medium = MEDIUMS.get(node.id);
    const title = medium?.name ?? TYPES[node.tipo].name ?? (node.escolha ? (active ? describe(this.tree.getAttributes(node.id)) : 'ATRIBUTO À ESCOLHA') : describe(node.atributos));
    const notes = [];
    if (medium) {
      // Verde: já funciona. Apagado: a regra ainda não existe no jogo
      for (const [line, modifiers] of medium.lines) notes.push([line, modifiers ? '#8dffa0' : '#8e9ac8']);
      if (medium.lines.some(([, modifiers]) => !modifiers)) notes.push(['EM CINZA: AINDA NÃO FUNCIONA', '#ffb05a']);
    } else if (SMALLS.has(node.id)) {
      const [line, modifiers] = SMALLS.get(node.id).line;
      notes.push([line, modifiers ? '#8dffa0' : '#8e9ac8']);
      if (!modifiers) notes.push(['AINDA NÃO FUNCIONA', '#ffb05a']);
    }
    if (!active) notes.push([`CUSTA ${plural(cost)}${cost > 1 && !medium ? ', ACENDE O CAMINHO TODO' : ''}`, '#cbd3f4']);
    if (!active && missing > 0) notes.push([`FALTA${missing === 1 ? '' : 'M'} ${plural(missing)}`, '#ff7a8b']);
    if (active) notes.push([`${options ? 'TROCAR OU REMOVER' : 'REMOVER'} CUSTA 1 DESFAZER. VOCÊ TEM ${undo}`, '#cbd3f4']);
    return {
      title, notes, options, active, wide: Boolean(medium), color: element?.color ?? (node.tipo === 'maior' ? '#ffd23f' : figure?.color ?? '#ffffff'),
      subtitle: figure && { name: figure.name + (element ? `, ${element.name}` : ''), count: `${zone.lit}/${zone.ids.length}`, full: zone.lit === zone.ids.length },
      current: active ? this.tree.active.get(node.id) : null,
      blocked: active ? !undo : missing > 0,
      removable: active && this.tree.canRemove(node.id)
    };
  }

  // Cartão no canto de baixo, à direita, do tamanho do que tem dentro
  layoutCard() {
    const { width, height } = this.canvas;
    const { notes, subtitle, options, active, wide } = this.info;
    const named = Boolean(options?.[0].label); // opções de Keystone: três lado a lado
    const w = Math.min(named ? 274 : wide ? 238 : 168, width - 16);
    const optionRows = wide ? 1 : 2; // no cartão largo as quatro escolhas ficam lado a lado
    const lines = notes.flatMap(([value, color]) => wrap(value, Math.floor((w - 14) / 6)).map((line) => [line, color]));
    const h = 20 + (subtitle ? 11 : 0) + lines.length * 10 + (options ? optionRows * 19 + 2 : active ? 0 : 22) + (active ? 22 : 0) + 3;
    return { x: width - w - 8, y: height - h - 5, w, h, lines, optionRows, columns: named ? options.length : 4 / optionRows };
  }

  // ---- Desenho ----
  nodeColors(node) {
    const attributes = this.tree.getAttributes(node.id);
    return attributes ? Object.keys(COLORS).filter((key) => attributes[key]).map((key) => COLORS[key]) : [];
  }

  nodeColor(node) {
    const colors = this.nodeColors(node);
    const mixed = Object.keys(COLORS).filter((key) => colors.includes(COLORS[key])).join();
    return TYPES[node.tipo].color ?? MIXED[mixed] ?? colors[0] ?? NEUTRAL;
  }

  // Quem está aceso, quem dá para acender e quanto falta em cada constelação: só muda quando a árvore muda
  buildStatic() {
    const { tree } = this;
    this.openNodes = tree.data.nos.filter((node) => tree.isReachable(node.id));
    this.links = tree.data.ligacoes.map(([idA, idB]) => {
      const [a, b] = [tree.nodes.get(idA), tree.nodes.get(idB)];
      const special = [a, b].find((node) => this.homes.has(node.id));
      const live = tree.isActive(idA) && tree.isActive(idB);
      const zoned = [b, a].find((node) => node.elemento);
      const color = zoned ? ELEMENTS[zoned.elemento].color : special ? this.homes.get(special.id).color : live ? this.nodeColor(a.id === TREE_CENTER ? b : a) : NEUTRAL;
      return { a, b, live, color: getRgb(color) };
    });
    for (const figure of [...this.constellations, ...this.constellations.flatMap(({ zones }) => Object.values(zones ?? {}))]) figure.lit = figure.ids.filter((id) => tree.isActive(id)).length;
  }

  // As passivas do Titã têm a cor do elemento; a elemental acesa passa pelas três
  elementColor({ id, elemento }) {
    const turning = elemento === 'elemental' && this.tree.isActive(id);
    return ELEMENTS[turning ? ['fogo', 'gelo', 'raio'][Math.floor(performance.now() / 420) % 3] : elemento].color;
  }

  starColor(node) { return node.elemento ? this.elementColor(node) : KEYSTONE.get(node.id)?.color ?? (node.tipo === 'ascendencia' ? node.color : node.tipo === 'pequena' ? this.homes.get(node.id).color : this.nodeColor(node)); }

  draw(t) {
    const { raster, view, pixel } = this;
    const scale = view.zoom / pixel;
    const [left, top] = [view.x / pixel, view.y / pixel];
    const place = (x, y) => [Math.round(x * scale + left), Math.round(y * scale + top)];
    const seen = ([x, y], margin) => x > -margin && y > -margin && x < raster.width + margin && y < raster.height + margin;
    const middle = this.tree.data.lado / 2;
    this.sky.drawSpace(raster, (this.size.width / 2 - view.x) / view.zoom, (this.size.height / 2 - view.y) / view.zoom, t);
    this.sky.drawGalaxy(raster, middle, place, scale, t);
    this.drawPortrait(place, scale, t);
    const near = this.constellations.filter((figure) => seen(place(figure.x, figure.y), figure.size * scale * 0.6));
    near.forEach((figure) => this.drawFigure(figure, place, scale, t));
    this.drawLinks(place, t);
    if (this.focus) this.drawPath(place, t);
    for (const node of this.keystones) drawPlanet(raster, KEYSTONE.get(node.id), place(node.x, node.y), scale, this.sky.near, t, this.tree.isActive(node.id) && !this.births.some((birth) => birth.node === node && t < birth.at), this.tree.active.get(node.id));
    for (const node of this.tree.data.nos) {
      const spot = place(node.x, node.y);
      if (!seen(spot, 40)) continue;
      if (node.elemento && node.tipo === 'maior' && this.tree.isActive(node.id) && scale > 0.12) drawElement(raster, node.elemento, spot, TYPES.maior.radius * scale, t, node.x);
      if (seen(spot, 14)) this.drawStar(node, spot, scale, t);
    }
    this.drawAscendancy(place, scale, t);
    if (this.found) this.drawFound(place, scale, t);
    this.drawSigns(place, scale, t);
    raster.closeWindow();
    raster.show();
    this.drawNames(near, place, scale);
    this.drawInterface(t);
  }

  // Busca: o céu inteiro se apaga, e só o que foi achado volta, aceso
  drawFound(place, scale, t) {
    const { raster, found } = this;
    raster.dim(0.2);
    for (const figure of this.constellations) if (figure.ids.every((id) => found.has(id))) this.drawFigure(figure, place, scale, t, 0.9); // achada pelo nome
    if (this.focus) this.drawPath(place, t);
    const beat = 0.5 + 0.5 * Math.sin(t * 4);
    for (const node of this.tree.data.nos) {
      if (!found.has(node.id)) continue;
      const spot = place(node.x, node.y);
      if (node.tipo === 'keystone') {
        drawPlanet(raster, KEYSTONE.get(node.id), spot, scale, this.sky.near, t, true, this.tree.active.get(node.id));
        raster.ring(...spot, Math.round(node.radius * scale) + 4 + Math.round(beat * 2), WHITE, 0.9);
        continue;
      }
      const [x, y] = spot;
      const size = Math.max(node.tipo === 'maior' ? 2 : 1, Math.round(TYPES[node.tipo].radius * scale));
      const color = getRgb(this.starColor(node));
      raster.glow(x, y, Math.round(size * 2.2) + 2, color, 0.8 + beat * 0.3);
      raster.star(x, y, Math.round(size * 1.7) + 1, color, 1);
      raster.disc(x, y, Math.max(node.tipo === 'maior' ? 1 : 0, Math.round(size * 0.45)), WHITE);
      if (node.tipo === 'maior') raster.ring(x, y, size + 3 + Math.round(beat * 2), WHITE, 0.8);
    }
    if (scale >= 0.1) for (const node of this.ascended) {
      if (!found.has(node.id)) continue;
      const spot = place(node.x, node.y);
      const radius = Math.max(4, Math.round(TYPES.ascendencia.radius * scale));
      drawMedallion(raster, spot, radius, node, { live: true, open: false, t });
      raster.ring(...spot, radius + 3 + Math.round(beat * 2), WHITE, 0.9);
    }
  }

  // Apagada é quase um fantasma; cada estrela acesa clareia, e completa ela brilha inteira
  drawFigure(figure, place, scale, t, forced = 0) {
    const { raster } = this;
    const chosen = this.focus && this.homes.get(this.focus.id) === figure;
    const breath = 0.85 + 0.15 * Math.sin(t * 1.3 + figure.x);
    let step = 0;
    for (const { filled, points, element, color: own } of figure.parts) {
      const zone = figure.zones?.[element] ?? figure; // no Titã, cada elemento acende por conta própria
      const part = zone.lit / zone.ids.length;
      const color = getRgb(own ?? figure.color);
      const light = Math.min(0.95, 0.34 + part * 0.4 + (part === 1 ? 0.2 : 0) + (chosen ? 0.15 : 0) + forced * 0.5) * breath;
      const path = points.map(([x, y]) => [x * scale + place(0, 0)[0], y * scale + place(0, 0)[1]]);
      if (filled && scale > 0.08) raster.fill(path, color, light * 0.28);
      // Um brilho corre pelo contorno
      const shine = (at) => light + (((at - t * 22 - figure.x) % 90 + 90) % 90 < 7 ? 0.15 + part * 0.5 : 0);
      for (let i = 0; i + 1 < path.length; i++) step = raster.line(...path[i], ...path[i + 1], color, shine, step);
      if (filled) step = raster.line(...path.at(-1), ...path[0], color, shine, step);
    }
  }

  // O centro é um círculo: as ligações saem da borda dele
  spot(node, other, place) {
    if (node.id !== TREE_CENTER) return place(node.x, node.y);
    const far = Math.hypot(other.x - node.x, other.y - node.y);
    return place(node.x + (other.x - node.x) / far * CENTER_RADIUS, node.y + (other.y - node.y) / far * CENTER_RADIUS);
  }

  // Imagem parada, com moldura viva em volta
  drawPortrait(place, scale, t) {
    const { raster, pixel } = this;
    const middle = this.tree.data.lado / 2;
    const [x, y] = place(middle, middle);
    const radius = Math.max(4, Math.round(CENTER_RADIUS * scale));
    const seen = x + radius > 0 && y + radius > 0 && x - radius < raster.width && y - radius < raster.height;
    // A versão desenhada no tamanho mais parecido com o da tela
    const best = this.portraits.reduce((a, b) => Math.abs(Math.log((b.size ?? 1) / (radius * 2))) < Math.abs(Math.log((a.size ?? 1) / (radius * 2))) ? b : a);
    for (const { element } of this.portraits) {
      const hidden = element !== best.element || !seen;
      if (element.hidden !== hidden) element.hidden = hidden;
    }
    if (!seen) return;
    const side = (radius * 2 + 1) * pixel;
    best.element.style.filter = this.found ? 'brightness(.22)' : '';
    Object.assign(best.element.style, { width: `${side}px`, height: `${side}px`, transform: `translate(${(x - radius) * pixel}px, ${(y - radius) * pixel}px)` });
    if (best.element.complete && best.element.naturalWidth) raster.open(x, y, radius);
    else raster.band(x, y, 0, radius, DARK);
    const thick = Math.max(1, Math.round(5 * scale));
    raster.band(x, y, radius - 1, radius + thick * 3 + 1, [14, 9, 20]);
    raster.band(x, y, radius, radius + thick, [122, 84, 34]);
    raster.band(x, y, radius + thick * 2, radius + thick * 3, [215, 154, 43]);
    const turns = 48;
    for (let i = 0; i < turns; i++) { // marcas que giram, e uma luz que dá a volta
      const angle = i / turns * Math.PI * 2 + t * 0.06;
      const far = radius + thick * 3 + 3 + (i % 4 ? 0 : 1);
      const lap = ((angle - t * 0.9) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      raster.add(Math.round(x + Math.cos(angle) * far), Math.round(y + Math.sin(angle) * far), [255, 210, 120], (i % 4 ? 0.35 : 0.9) + (lap < 0.6 ? 0.8 : 0));
    }
    for (let i = 0; i < 6; i++) { // as seis saídas
      const angle = (-90 + i * 60) * Math.PI / 180;
      const gate = [Math.round(x + Math.cos(angle) * (radius + thick * 1.5)), Math.round(y + Math.sin(angle) * (radius + thick * 1.5))];
      raster.glow(...gate, thick * 3 + 3, getRgb(REGIONS[i][1]), 0.8 + 0.2 * Math.sin(t * 2 + i));
      raster.disc(...gate, thick + 1, getRgb(REGIONS[i][1]));
      raster.disc(...gate, thick >> 1, WHITE);
    }
  }

  // Os medalhões: em cinza até serem conquistados. Depois, cada um com a cor e a animação dele
  drawAscendancy(place, scale, t) {
    if (scale < 0.1) return; // de longe, só o retrato
    const { raster, ascendancy } = this;
    const middle = this.tree.data.lado / 2;
    const gold = getRgb('#ffd890');
    // Os pontos: uma pedra por ponto, acesa enquanto não foi gasta
    const { points } = ascendancy.data;
    const gap = Math.max(5, Math.round(34 * scale));
    const [rx, ry] = place(middle + points.x * CENTER_RADIUS, middle + points.y * CENTER_RADIUS);
    for (let i = 0; i < ascendancy.max; i++) {
      const x = rx + Math.round((i - (ascendancy.max - 1) / 2) * gap);
      const size = Math.max(2, Math.round(12 * scale));
      const full = i < ascendancy.free;
      if (full) raster.glow(x, ry, size + 4, gold, 0.6 + 0.25 * Math.sin(t * 3 + i));
      for (let dy = -size; dy <= size; dy++) for (let dx = -size; dx <= size; dx++) {
        const far = Math.abs(dx) + Math.abs(dy);
        if (far <= size) raster.set(x + dx, ry + dy, far === size ? [40, 26, 12] : full ? (dx + dy < 0 ? [255, 244, 200] : [255, 200, 90]) : [58, 46, 48]);
      }
    }
    for (const node of this.ascended) {
      const spot = place(node.x, node.y);
      const radius = Math.max(4, Math.round(TYPES.ascendencia.radius * scale));
      if (spot[0] < -radius * 3 || spot[1] < -radius * 3 || spot[0] > raster.width + radius * 3 || spot[1] > raster.height + radius * 3) continue;
      const live = ascendancy.isActive(node.id);
      const open = ascendancy.free > 0 && ascendancy.isReachable(node.id);
      const born = this.births.find((birth) => birth.node === node);
      const p = born ? (t - born.at) / CONQUEST : 1;
      const part = Math.max(0, Math.min(1, (p - 0.22) / 0.4));
      if (live && part === 1) drawAura(raster, spot, radius, node, t);
      drawMedallion(raster, spot, radius, node, { live, open, part, t });
      if (open) raster.ring(...spot, radius + 3 + Math.round(t * 3 % 3), WHITE, 0.8 - Math.round(t * 3 % 3) * 0.25);
      if (born) drawConquest(raster, spot, radius, node.color, Math.min(1, p));
    }
  }

  drawLinks(place, t) {
    const { raster } = this;
    for (const { a, b, live, color } of this.links) {
      const [from, to] = [this.spot(a, b, place), this.spot(b, a, place)];
      if (!live) { raster.line(...from, ...to, color, (at) => at % 3 ? 0.42 : 0.12); continue; }
      raster.line(...from, ...to, color, 1);
      const steep = Math.abs(to[1] - from[1]) > Math.abs(to[0] - from[0]);
      for (const side of [-1, 1]) raster.line(from[0] + (steep ? side : 0), from[1] + (steep ? 0 : side), to[0] + (steep ? side : 0), to[1] + (steep ? 0 : side), color, 0.35);
      raster.line(...from, ...to, WHITE, (at) => ((at - t * 16) % 11 + 11) % 11 < 2 ? 0.9 : 0.12);
    }
  }

  // Caminho que será comprado até a estrela aberta
  drawPath(place, t) {
    if (!this.path.length) return;
    const start = this.tree.neighbors.get(this.path[0]).find((id) => this.tree.isActive(id));
    const spots = [start, ...this.path].map((id, index, all) => this.spot(this.tree.nodes.get(id), this.tree.nodes.get(all[1]), place));
    const color = getRgb(this.path.length > this.freePoints() ? '#ff5a70' : '#ffd23f');
    let step = 0;
    for (let i = 0; i + 1 < spots.length; i++) step = this.raster.line(...spots[i], ...spots[i + 1], color, (at) => ((at - t * 14) % 6 + 6) % 6 < 4 ? 1 : 0.2, step);
  }

  drawStar(node, [x, y], scale, t) {
    if (node.id === TREE_CENTER || node.tipo === 'keystone') return; // já têm desenho próprio
    const { raster } = this;
    const size = TYPES[node.tipo].radius * scale;
    const radius = Math.max(node.tipo === 'maior' ? 1 : 0, Math.round(size));
    const beat = 0.5 + 0.5 * Math.sin(t * 2.4 + node.x * 0.7 + node.y);
    const color = getRgb(this.starColor(node));
    if (!this.tree.isActive(node.id)) {
      if (radius < 2) { raster.add(x, y, color, 0.9); if (radius) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) raster.add(x + dx, y + dy, color, node.tipo === 'maior' ? 0.7 : 0.35); return; }
      raster.disc(x, y, radius, DARK);
      raster.ring(x, y, radius, color, 0.7);
      if (node.tipo === 'maior') { raster.star(x, y, radius - 1, color, 0.55 + beat * 0.2); return; }
      raster.add(x, y, color, 0.7 + beat * 0.3);
      if (radius > 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) raster.add(x + dx, y + dy, color, 0.45);
      return;
    }
    // Acesa. Dois ou três atributos: as cores se revezam
    const colors = this.homes.has(node.id) ? [color] : this.nodeColors(node).map(getRgb);
    const paint = colors[Math.floor(t * 1.5 + node.x) % colors.length] ?? color;
    const wide = Math.max(1, radius);
    raster.glow(x, y, Math.round(wide * 2.1) + 2, paint, 0.75 + beat * 0.25);
    raster.star(x, y, Math.round(wide * 1.6) + (beat > 0.6 ? 2 : 1), paint, 0.9);
    raster.disc(x, y, Math.max(node.tipo === 'maior' ? 1 : 0, Math.round(wide * 0.45)), WHITE);
  }

  // Por cima das estrelas: quem pode acender, quem está aberta e quem acabou de nascer
  drawSigns(place, scale, t) {
    const { raster } = this;
    if (this.freePoints() > 0 && !this.found) {
      const wave = Math.round((t * 3) % 3);
      for (const node of this.openNodes) if (scale < 0.1) { if (t % 1 < 0.5) raster.add(...place(node.x, node.y), WHITE, 0.8); } else raster.ring(...place(node.x, node.y), Math.max(1, Math.round(sizeOf(node) * scale)) + 1 + wave, WHITE, 0.95 - wave * 0.27);
    }
    if (this.focus) {
      const [x, y] = place(this.focus.x, this.focus.y);
      const far = Math.round(sizeOf(this.focus) * scale) + 5 + Math.round(Math.sin(t * 5));
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 4; i++) { raster.set(x + sx * (far - i), y + sy * far, WHITE); raster.set(x + sx * far, y + sy * (far - i), WHITE); }
    }
    this.births = this.births.filter(({ node, at }) => t < at + (this.isAscended(node) ? CONQUEST : BIRTH));
    for (const { node, at } of this.births) {
      if (this.isAscended(node)) continue; // tem a própria festa
      if (t < at) { raster.darken(...place(node.x, node.y), Math.max(2, Math.round(26 * scale)), 0.25); continue; } // ainda não chegou a vez dela
      const part = (t - at) / BIRTH;
      const spot = place(node.x, node.y);
      const color = getRgb(this.starColor(node));
      const big = node.tipo === 'keystone' ? 4 : 1; // planeta nasce com estrondo
      raster.glow(...spot, Math.round(18 * big * (1 - part)) + 2, WHITE, 1 - part);
      for (let i = 0; i < big; i++) raster.ring(...spot, Math.round(3 + (20 * big - i * 9) * part), color, 1 - part);
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4 + node.x;
        raster.add(Math.round(spot[0] + Math.cos(angle) * 26 * part), Math.round(spot[1] + Math.sin(angle) * 26 * part), color, 1.4 * (1 - part));
      }
    }
  }

  drawNames(near, place, scale) {
    const middle = this.tree.data.lado / 2;
    const won = this.births.find(({ node }) => this.isAscended(node))?.node;
    if (won) {
      const [x, y] = place(won.x, won.y);
      this.text(won.name, x - (textWidth(won.name) >> 1), y + Math.round(TYPES.ascendencia.radius * scale) + 6, '#ffffff');
    }
    // Os letreiros das regiões são só para o mapa de longe. De perto, o céu fica limpo
    if (scale < 0.12) REGIONS.forEach(([label, color], index) => {
      const angle = (-90 + 60 * index) * Math.PI / 180;
      const [x, y] = place(middle + (middle - 175) * Math.cos(angle), middle + (middle - 175) * Math.sin(angle));
      // O nome dá lugar ao que estiver depois da ponta: o Titã no INT, os planetas no FOR e no FOR + DES, o Arco no DES
      const taken = index >= 2 && index <= 4;
      const push = index === 0 ? 760 * scale : taken ? Math.max(index === 3 ? 9 : 26, 330 * scale) : Math.max(9, 34 * scale);
      this.text(label, Math.round(x + Math.cos(angle) * (push + textWidth(label) / 2) - textWidth(label) / 2), Math.round(y + Math.sin(angle) * push - 3), color);
    });
    // O nome da constelação só aparece ao tocar numa estrela dela
    for (const figure of near) {
      if (!this.focus || this.homes.get(this.focus.id) !== figure) continue;
      const [x, y] = figure.title ? place(...figure.title) : place(figure.x, figure.y + figure.size / 2);
      this.text(figure.name, x - (textWidth(figure.name) >> 1), figure.title ? y - 9 : y + 5, '#ffffff');
    }
  }

  // ---- Cabeçalho, botões e cartão ----
  button(id, box, label, look, color, extra = {}) {
    this.panel(box, look, 4);
    this.center(label, box, color);
    this.boxes.push({ id, box, ...extra });
  }

  drawInterface(t) {
    const { width, height } = this.canvas;
    const c = this.context;
    this.boxes = [];
    c.fillStyle = 'rgba(6, 5, 20, 0.82)';
    c.fillRect(0, 0, width, HEADER - 1);
    this.rect(0, HEADER - 1, width, 1, '#21e6ff');
    if (!this.input.hidden) this.drawSearch(t); else this.drawHeader(t);
    this.button('close', { x: width - 26, y: 1, w: 20, h: 16 }, 'X', WINDOW, '#ffffff');

    const y = height - 24;
    this.button('in', { x: 8, y, w: 22, h: 19 }, '+', WINDOW, '#ffffff');
    this.button('out', { x: 32, y, w: 22, h: 19 }, '-', WINDOW, '#ffffff');
    this.button('fit', { x: 56, y, w: 60, h: 19 }, 'VER TUDO', WINDOW, '#ffffff');
    this.button('reset', { x: 118, y, w: 64, h: 19 }, this.resetting ? 'CONFIRMA?' : 'ZERAR', this.resetting ? { ...WINDOW, line: '#ff5a70' } : WINDOW, this.resetting ? '#ff7a8b' : '#8e9ac8');
    this.button('search', { x: width - 60, y, w: 52, h: 19 }, 'BUSCAR', { ...WINDOW, line: '#21e6ff' }, '#a8f4ff');
    if (this.focus) this.drawCard();
  }

  drawHeader(t) {
    const { width } = this.canvas;
    this.text('PASSIVAS', 10, 6, '#21e6ff');
    const free = this.freePoints();
    const points = `${free} ${free === 1 ? 'PONTO' : 'PONTOS'}`;
    this.text(points, 72, 6, free > 0 ? (t % 1.2 < 0.8 ? '#ffd23f' : '#fff2b0') : '#8e9ac8');
    let right = width - 30;
    for (const [stat, label, color] of [['intelligence', 'INT', '#6ea2ff'], ['dexterity', 'DES', '#5cff70'], ['strength', 'FOR', '#ff6a7c']]) {
      const value = `${label} ${Math.floor(this.player.stats.values[stat] ?? 0)}`;
      right -= textWidth(value);
      this.text(value, right, 6, color);
      right -= 11;
    }
    const used = `${this.tree.used} USADO${this.tree.used === 1 ? '' : 'S'}`;
    const after = 72 + textWidth(points) + 11;
    if (after + textWidth(used) < right) this.text(used, after, 6, '#8e86c8');
  }

  // No lugar do cabeçalho, em cima: o teclado cobre a parte de baixo
  drawSearch(t) {
    const { width } = this.canvas;
    const { found } = this;
    const count = !found ? '' : found.size ? `${found.size} ${found.size === 1 ? 'ACHADO' : 'ACHADOS'}` : 'NADA';
    const clear = { x: width - 76, y: 1, w: 48, h: 16 };
    const field = { x: 6, y: 1, w: clear.x - 76, h: 16 };
    this.panel(field, { line: '#21e6ff', side: '#2c3878', a: '#07041a', b: '#07041a' }, 3);
    const room = Math.floor((field.w - 20) / 6);
    const typed = this.input.value.toUpperCase();
    const text = typed.slice(-room);
    this.text(text || 'CORUJA, VIDA, CRÍTICO...'.slice(0, room), field.x + 9, 6, typed ? '#ffffff' : '#5a6290');
    if (document.activeElement === this.input && t % 1 < 0.55) this.rect(field.x + 9 + text.length * 6, 5, 4, 8, '#21e6ff');
    this.text(count, field.x + field.w + 5, 6, found?.size ? '#ffd23f' : '#ff7a8b');
    this.button('clear', clear, 'LIMPAR', WINDOW, '#ffffff');
    const { style } = this.input;
    [style.left, style.top, style.width, style.height] = [field.x, field.y, field.w, field.h].map((value) => `${value * this.pixel}px`);
  }


  drawCard() {
    const { title, subtitle, color, options, active, current, blocked, removable, free, grant } = this.info;
    const card = this.card = this.layoutCard();
    const { x, w, lines, optionRows, columns } = card;
    this.boxes = this.boxes.filter(({ box }) => box.x + box.w < x || box.y + box.h < card.y);
    this.context.fillStyle = 'rgba(8, 9, 30, 0.93)';
    this.context.fillRect(x, card.y, w, card.h);
    for (const [bx, by, bw, bh] of [[x, card.y, w, 1], [x, card.y + card.h - 1, w, 1], [x, card.y, 1, card.h], [x + w - 1, card.y, 1, card.h]]) this.rect(bx, by, bw, bh, color);
    this.text(title, x + 7, card.y + 7, color);
    this.button('cancel', { x: x + w - 19, y: card.y + 2, w: 17, h: 15 }, 'X', OFF, '#ffffff');
    let y = card.y + 20;
    if (subtitle) {
      this.text(subtitle.name, x + 7, y, '#ffffff');
      this.text(subtitle.count, x + w - 7 - textWidth(subtitle.count), y, subtitle.full ? '#7dff9a' : '#8e9ac8');
      y += 11;
    }
    for (const [line, tone] of lines) { this.text(line, x + 7, y, tone); y += 10; }
    const half = Math.floor((w - 8 - columns * 2) / columns);
    if (options) {
      options.forEach((attributes, index) => {
        const keys = Object.keys(attributes);
        const tone = attributes.label ? attributes.color : keys.length > 1 ? '#ffffff' : { for: '#ff6a7c', des: '#5cff70', int: '#6ea2ff' }[keys[0]];
        const on = index === current;
        const box = { x: x + 5 + (index % columns) * (half + 2), y: y + 1 + Math.floor(index / columns) * 19, w: half, h: 18 };
        const shut = blocked && !free;
        this.button('choose', box, attributes.label ?? (columns === 4 ? describe(attributes).replace(' EM TODOS', ' TODOS') : describe(attributes)), { ...WINDOW, line: shut && !on ? '#3a3f5e' : tone, ...(on ? { a: '#26307a', b: '#222b6e' } : {}) }, shut && !on ? '#6a7090' : tone, { choice: index, disabled: shut });
      });
      y += optionRows * 19 + 2;
    } else if (grant) {
      this.button('grant', { x: x + 5, y: y + 1, w: w - 10, h: 19 }, 'GANHAR PONTO (TESTE)', { ...WINDOW, line: '#7dff9a' }, '#7dff9a');
      y += 22;
    } else if (!active) {
      this.button('activate', { x: x + 5, y: y + 1, w: w - 10, h: 19 }, 'ACENDER', blocked ? OFF : { line: '#ffd23f', side: '#b88a1a', a: '#3a2c0c', b: '#33270a' }, blocked ? OFF.text : '#ffe9a0', { disabled: blocked });
      y += 22;
    }
    if (active) this.button('remove', { x: x + 5, y: y + 1, w: w - 10, h: 19 }, removable ? 'REMOVER' : 'REMOVA AS SEGUINTES', { ...WINDOW, line: removable && !blocked ? '#ff5a90' : '#3a3f5e' }, removable && !blocked ? '#ff9ac0' : '#6a7090', { disabled: !removable || blocked });
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.root.hidden = false;
    this.open(null);
    this.measure();
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.root.hidden = true;
    this.pointers.clear();
    this.held = null;
    this.velocity = { x: 0, y: 0 };
    this.setResetting(false);
    this.closeSearch();
    this.onClose?.();
  }

  update() {
    if (!this.visible) return;
    const now = performance.now();
    const delta = Math.min(50, now - this.lastTime);
    this.lastTime = now;
    // Soltou o dedo no meio do arrasto: a árvore desliza e para
    const moving = !this.pointers.size && Math.hypot(this.velocity.x, this.velocity.y) > 0.02;
    if (moving) {
      this.pan(this.velocity.x * delta, this.velocity.y * delta);
      const friction = Math.exp(-delta / 180);
      this.velocity.x *= friction;
      this.velocity.y *= friction;
    }
    if (now - (this.drawnAt ?? 0) < REST && !this.pointers.size && !moving) return;
    this.drawnAt = now;
    this.draw(now / 1000);
  }
}
