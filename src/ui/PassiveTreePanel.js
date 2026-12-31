import { getPassivePoints } from '../config/experience.js';
import { PassiveTree, TREE_CENTER } from '../systems/PassiveTree.js';

// Tela da árvore: canvas próprio (nítido na resolução do celular) com botões em HTML por cima.
// Um dedo arrasta, dois dedos dão zoom, e um toque abre o cartão do nó.
const COLORS = { for: '#ff1433', des: '#1fff3c', int: '#1466ff' };
const NAMES = { for: 'FOR', des: 'DES', int: 'INT' };
const NEUTRAL = '#8e9ac8';
const MIXED = { 'des,int': '#28d6bf', 'for,des': '#d8c533', 'for,int': '#d05bd0', 'for,des,int': '#ffffff' };
const TYPES = {
  centro: { radius: 60, sides: 6, color: '#21e6ff' },
  atributo: { radius: 15, sides: 6 },
  pequena: { radius: 13, sides: 16, color: '#ff3fd0', name: 'Passiva pequena' },
  maior: { radius: 24, sides: 8, color: '#ffd23f', name: 'Passiva média' }
};
const REGIONS = [['INT', '#4d8dff'], ['DES + INT', '#28d6bf'], ['DES', '#1fff3c'], ['FOR + DES', '#d8c533'], ['FOR', '#ff4058'], ['FOR + INT', '#d05bd0']];
const UNDO = { kind: 'currency', id: 'undo' }; // moeda Desfazer: 1 por ponto removido
const TAP_DISTANCE = 10; // px: acima disso é arrasto
const MAX_ZOOM = 2.4;
const MAX_GLIDE = 2.5; // px por ms depois de soltar o dedo

const describe = (attributes) => attributes.for && attributes.des && attributes.int
  ? `+${attributes.for} em todos`
  : Object.entries(attributes).map(([key, value]) => `+${value} ${NAMES[key]}`).join(' e ');
const plural = (amount) => `${amount} ponto${amount === 1 ? '' : 's'}`;

function addShape(path, { x, y }, radius, sides) {
  for (let i = 0; i < sides; i++) {
    const angle = Math.PI / 6 + i * 2 * Math.PI / sides;
    path[i ? 'lineTo' : 'moveTo'](x + radius * Math.cos(angle), y + radius * Math.sin(angle));
  }
  path.closePath();
}

export class PassiveTreePanel {
  constructor(scene, onClose, player) {
    this.tree = new PassiveTree();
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
    this.root.innerHTML = `
      <canvas></canvas>
      <header>
        <h2>PASSIVAS</h2>
        <div class="tree-points"><b></b><small></small></div>
        <div class="st-badges"><div class="st-badge for"></div><div class="st-badge des"></div><div class="st-badge int"></div></div>
        <button type="button" class="st-close" data-do="close" aria-label="Fechar">✕</button>
      </header>
      <nav>
        <button type="button" data-do="in" aria-label="Aproximar">+</button>
        <button type="button" data-do="out" aria-label="Afastar">−</button>
        <button type="button" data-do="fit">VER TUDO</button>
        <button type="button" data-do="reset">ZERAR (TESTE)</button>
      </nav>
      <aside hidden></aside>`;
    const find = (selector) => this.root.querySelector(selector);
    this.canvas = find('canvas');
    this.context = this.canvas.getContext('2d');
    this.header = find('header');
    this.points = find('.tree-points');
    this.badges = [['strength', 'FOR'], ['dexterity', 'DES'], ['intelligence', 'INT']]
      .map(([stat, label], index) => ({ stat, label, element: this.root.querySelectorAll('.st-badge')[index] }));
    this.card = find('aside');
    this.resetButton = find('[data-do=reset]');

    // Nada do que acontece aqui pode chegar ao jogo
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup']) {
      this.root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    this.root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button && !button.disabled) this.press(button.dataset);
    });
    this.bindGestures();
    document.getElementById('game').appendChild(this.root);

    const resize = () => { if (this.visible) this.measure(); };
    window.addEventListener('resize', resize);
    scene.events.once('shutdown', () => {
      window.removeEventListener('resize', resize);
      this.root.remove();
    });
    this.buildStatic();
  }

  // Árvore vinda do save
  load(entries) {
    this.tree.load(entries);
    this.changed();
  }

  freePoints() { return getPassivePoints(this.player.stats.level) - this.tree.used; }

  // ---- Toque ----
  bindGestures() {
    const { canvas, pointers } = this;
    const local = (event) => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture?.(event.pointerId);
      if (!pointers.size) this.gesture = { travel: 0, pinched: false };
      else this.gesture.pinched = true;
      this.velocity = { x: 0, y: 0 };
      pointers.set(event.pointerId, { ...local(event), time: event.timeStamp });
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

  tap({ x, y }) {
    const { view } = this;
    const world = { x: (x - view.x) / view.zoom, y: (y - view.y) / view.zoom };
    let best = null;
    let distance = Math.max(26, 26 / view.zoom);
    for (const node of this.tree.data.nos) {
      const gap = Math.hypot(node.x - world.x, node.y - world.y);
      if (gap < distance) { distance = gap; best = node; }
    }
    this.open(best && best.id !== TREE_CENTER && best !== this.focus ? best : null);
  }

  // ---- Câmera ----
  get minZoom() { return this.fitZoom() * 0.85; }

  // Área livre entre o cabeçalho e os botões
  area() {
    const top = this.header.offsetHeight;
    return { top, height: Math.max(120, this.size.height - top - 60) };
  }

  fitZoom() { return Math.min(this.size.width, this.area().height) / (this.tree.data.lado * 1.1); }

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
    const side = this.tree.data.lado * view.zoom;
    view.x = Math.min(size.width / 2, Math.max(size.width / 2 - side, view.x));
    view.y = Math.min(size.height / 2, Math.max(size.height / 2 - side, view.y));
  }

  centerOn(x, y, zoom) {
    const { top, height } = this.area();
    this.view = { x: this.size.width / 2 - x * zoom, y: top + height / 2 - y * zoom, zoom };
    this.clamp();
  }

  // Se o cartão cobrir o nó, a árvore anda até ele aparecer
  reveal(node) {
    const box = this.canvas.getBoundingClientRect();
    const card = this.card.getBoundingClientRect();
    const x = node.x * this.view.zoom + this.view.x;
    const y = node.y * this.view.zoom + this.view.y;
    const sideways = card.width < box.width * 0.7;
    const margin = 50;
    if (sideways && x > card.left - box.left - margin) this.pan(card.left - box.left - margin - x, 0);
    if (!sideways && y > card.top - box.top - margin) this.pan(0, card.top - box.top - margin - y);
  }

  measure() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { clientWidth: width, clientHeight: height } = this.root;
    this.view.x += (width - this.size.width) / 2;
    this.view.y += (height - this.size.height) / 2;
    this.size = { width, height, ratio };
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    const side = this.tree.data.lado / 2;
    if (!this.view.zoom) this.centerOn(side, side, Math.min(1, Math.max(this.fitZoom(), Math.min(width, height) / 900)));
    else this.zoomBy(1);
  }

  // ---- Botões e cartão ----
  press({ do: action, choice }) {
    this.velocity = { x: 0, y: 0 };
    if (action !== 'reset') this.setResetting(false);
    if (action === 'close') return this.hide();
    if (action === 'in') this.zoomBy(1.4);
    if (action === 'out') this.zoomBy(1 / 1.4);
    if (action === 'fit') { this.open(null); this.centerOn(this.tree.data.lado / 2, this.tree.data.lado / 2, this.fitZoom()); }
    if (action === 'cancel') this.open(null);
    if (action === 'activate') {
      if (this.tree.isActive(this.focus.id)) {
        if (Number(choice) === this.tree.active.get(this.focus.id) || !this.currency.spend(UNDO)) return;
        this.tree.setChoice(this.focus.id, Number(choice));
      } else this.tree.activatePath(this.focus.id, Number(choice ?? -1), this.freePoints());
      this.changed();
    }
    if (action === 'remove' && this.tree.canRemove(this.focus.id) && this.currency.spend(UNDO)) {
      this.tree.remove(this.focus.id);
      this.changed();
    }
    if (action === 'reset') {
      if (this.resetting) { this.tree.reset(); this.changed(); }
      this.setResetting(!this.resetting);
    }
  }

  setResetting(on) {
    clearTimeout(this.resetTimer);
    this.resetting = on;
    this.resetButton.textContent = on ? 'CONFIRMA?' : 'ZERAR (TESTE)';
    if (on) this.resetTimer = setTimeout(() => this.setResetting(false), 2500);
  }

  changed() {
    this.player.stats.setModifiers('passive-tree', this.tree.getModifiers());
    this.onChange?.(); // requisito de item depende destes atributos
    this.buildStatic();
    this.open(null);
  }

  open(node) {
    this.focus = node;
    this.path = node ? this.tree.getPath(node.id) : [];
    this.card.hidden = !node;
    if (!node) return;
    this.card.innerHTML = this.buildCard(node);
    this.reveal(node);
  }

  buildCard(node) {
    const active = this.tree.isActive(node.id);
    const cost = this.path.length;
    const missing = cost - this.freePoints();
    const current = active ? this.tree.active.get(node.id) : null;
    const options = node.escolha ?? this.path.map((id) => this.tree.nodes.get(id)).find((step) => step.escolha)?.escolha;
    const undo = this.currency.get(UNDO);
    const blocked = (active ? !undo : missing > 0) ? 'disabled' : '';

    const title = TYPES[node.tipo].name ?? (node.escolha ? (active ? describe(this.tree.getAttributes(node.id)) : 'Atributo à escolha') : describe(node.atributos));
    const notes = [];
    if (node.tipo !== 'atributo') notes.push('Bônus ainda não definido.');
    if (!active) notes.push(cost === 1 ? 'Custa 1 ponto.' : `Fica a ${cost} nós daqui: custa ${plural(cost)} e ativa o caminho todo.`);
    if (blocked && !active) notes.push(`<b class="miss">Falta${missing === 1 ? '' : 'm'} ${plural(missing)}.</b>`);
    else if (!active && options && cost > 1) notes.push('Escolha o atributo dos nós do caminho:');
    if (active) notes.push(`${options ? 'Trocar ou remover' : 'Remover'} custa 1 Desfazer. Você tem ${undo}.`);

    let buttons = '';
    if (options) {
      buttons = options.map((attributes, index) => {
        const keys = Object.keys(attributes);
        return `<button type="button" class="${index === current ? 'on' : ''}" style="--tone:${keys.length > 1 ? '#fff' : COLORS[keys[0]]}" ` +
          `data-do="activate" data-choice="${index}" ${blocked}>${describe(attributes)}</button>`;
      }).join('');
    } else if (!active) {
      buttons = `<button type="button" class="wide main" data-do="activate" ${blocked}>ATIVAR</button>`;
    }
    if (active) {
      const removable = this.tree.canRemove(node.id);
      buttons += `<button type="button" class="wide danger" data-do="remove" ${removable && undo ? '' : 'disabled'}>` +
        `${removable ? 'REMOVER' : 'REMOVA ANTES OS SEGUINTES'}</button>`;
    }
    return `<button type="button" class="tree-cancel" data-do="cancel" aria-label="Fechar cartão">✕</button>
      <h3 class="${node.tipo}">${title}</h3><p>${notes.join(' ')}</p><div class="tree-options">${buttons}</div>`;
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

  // O que não se mexe vira poucos traços grandes, refeitos só quando a árvore muda:
  // é isso que mantém o arrasto leve com quase 500 nós na tela.
  buildStatic() {
    const { tree } = this;
    const pathFor = (map, color) => map.get(color) ?? map.set(color, new Path2D()).get(color);
    this.idleEdges = new Map();
    this.idleRings = new Map();
    this.idleBodies = new Path2D();
    this.liveEdges = [];
    this.liveNodes = [];
    this.openNodes = [];
    for (const [idA, idB] of tree.data.ligacoes) {
      const a = tree.nodes.get(idA);
      const b = tree.nodes.get(idB);
      if (tree.isActive(idA) && tree.isActive(idB)) { this.liveEdges.push([a, b]); continue; }
      const special = [a, b].find((node) => node.tipo === 'pequena' || node.tipo === 'maior');
      const path = pathFor(this.idleEdges, special ? this.nodeColor(special) : NEUTRAL);
      path.moveTo(a.x, a.y);
      path.lineTo(b.x, b.y);
    }
    for (const node of tree.data.nos) {
      const { radius, sides } = TYPES[node.tipo];
      if (tree.isActive(node.id)) { this.liveNodes.push(node); continue; }
      if (tree.isReachable(node.id)) this.openNodes.push(node);
      addShape(this.idleBodies, node, radius, sides);
      const ring = pathFor(this.idleRings, this.nodeColor(node));
      addShape(ring, node, radius, sides);
      addShape(ring, node, radius * 0.3, sides);
    }
  }

  // Dois ou três atributos: as cores giram dentro do nó
  paint(node, time) {
    const colors = TYPES[node.tipo].color ? [] : this.nodeColors(node);
    if (colors.length < 2 || !this.context.createConicGradient) return this.nodeColor(node);
    const gradient = this.context.createConicGradient(time * 2 + node.x * 0.01, node.x, node.y);
    const stops = [...colors, ...colors, colors[0]];
    stops.forEach((color, index) => gradient.addColorStop(index / (stops.length - 1), color));
    return gradient;
  }

  draw(time) {
    const { context: c, view, size } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(size.ratio * view.zoom, 0, 0, size.ratio * view.zoom, size.ratio * view.x, size.ratio * view.y);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // De longe as linhas engrossam para continuar visíveis
    const thin = Math.max(3, 1.1 / view.zoom);

    c.globalAlpha = 0.45;
    c.lineWidth = thin;
    for (const [color, path] of this.idleEdges) { c.strokeStyle = color; c.stroke(path); }
    c.globalAlpha = 1;

    for (const [a, b] of this.liveEdges) {
      const colorA = this.nodeColor(a.id === TREE_CENTER ? b : a);
      const colorB = this.nodeColor(b.id === TREE_CENTER ? a : b);
      let stroke = colorA;
      if (colorA !== colorB) {
        stroke = c.createLinearGradient(a.x, a.y, b.x, b.y);
        stroke.addColorStop(0, colorA);
        stroke.addColorStop(1, colorB);
      }
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.strokeStyle = stroke;
      c.globalAlpha = 0.28; c.lineWidth = 16; c.stroke();
      c.globalAlpha = 1; c.lineWidth = Math.max(6, thin * 1.6); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2.2;
      c.setLineDash([8, 20]); c.lineDashOffset = -time * 40; c.stroke(); c.setLineDash([]);
    }

    c.fillStyle = '#0b0f26';
    c.fill(this.idleBodies);
    c.globalAlpha = 0.8;
    c.lineWidth = thin;
    for (const [color, path] of this.idleRings) { c.strokeStyle = color; c.stroke(path); }
    c.globalAlpha = 1;

    // Quem já pode ser ativado respira, mas só se houver ponto para gastar
    if (this.freePoints() > 0) {
      c.beginPath();
      for (const node of this.openNodes) addShape(c, node, TYPES[node.tipo].radius + 7 + 3 * Math.sin(time * 4), TYPES[node.tipo].sides);
      c.strokeStyle = '#fff'; c.lineWidth = thin; c.stroke();
      c.globalAlpha = 0.16; c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1;
    }

    for (const node of this.liveNodes) {
      const { radius, sides } = TYPES[node.tipo];
      const paint = this.paint(node, time);
      const shape = (size) => { c.beginPath(); addShape(c, node, size, sides); };
      shape(radius + 9); c.globalAlpha = 0.35; c.fillStyle = paint; c.fill(); c.globalAlpha = 1;
      shape(radius); c.fill();
      if (node.id === TREE_CENTER) this.drawCenter(node);
      else { shape(radius * 0.36); c.fillStyle = '#fff'; c.fill(); }
    }
    if (this.focus) this.drawFocus(time);
    this.drawRegions();
  }

  drawCenter({ x, y }) {
    const c = this.context;
    c.beginPath(); addShape(c, { x, y }, 52, 6); c.fillStyle = '#0b0f26'; c.fill();
    c.fillStyle = '#21e6ff';
    c.beginPath(); c.arc(x, y - 12, 13, 0, 7); c.fill();
    c.beginPath(); c.arc(x, y + 28, 25, Math.PI, 0); c.fill();
  }

  // Caminho que será comprado até o nó aberto
  drawFocus(time) {
    const c = this.context;
    if (this.path.length) {
      const start = this.tree.neighbors.get(this.path[0]).find((id) => this.tree.isActive(id));
      c.beginPath();
      [start, ...this.path].forEach((id, index) => {
        const { x, y } = this.tree.nodes.get(id);
        c[index ? 'lineTo' : 'moveTo'](x, y);
      });
      c.strokeStyle = this.path.length > this.freePoints() ? '#ff5a70' : '#ffd23f';
      c.lineWidth = Math.max(6, 2.5 / this.view.zoom);
      c.setLineDash([14, 12]); c.lineDashOffset = -time * 50; c.stroke(); c.setLineDash([]);
    }
    c.beginPath();
    addShape(c, this.focus, TYPES[this.focus.tipo].radius + 13, 24);
    c.strokeStyle = '#fff';
    c.lineWidth = Math.max(4, 2 / this.view.zoom);
    c.stroke();
  }

  drawRegions() {
    const c = this.context;
    const center = this.tree.data.lado / 2;
    const size = Math.max(50, 13 / this.view.zoom);
    const distance = center - 80 + size * 0.7;
    c.font = `800 ${size}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    REGIONS.forEach(([label, color], index) => {
      const angle = (-90 + 60 * index) * Math.PI / 180;
      c.fillStyle = color;
      c.fillText(label, center + distance * Math.cos(angle), center + distance * Math.sin(angle));
    });
  }

  refreshHeader() {
    const free = this.freePoints();
    const text = [String(free), `${free === 1 ? 'ponto livre' : 'pontos livres'} · ${this.tree.used} usado${this.tree.used === 1 ? '' : 's'}`];
    [...this.points.children].forEach((element, index) => { if (element.textContent !== text[index]) element.textContent = text[index]; });
    this.points.classList.toggle('has', free > 0);
    for (const { stat, label, element } of this.badges) {
      const value = `${label} ${Math.floor(this.player.stats.values[stat] ?? 0)}`;
      if (element.textContent !== value) element.textContent = value;
    }
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.root.hidden = false;
    this.open(null);
    this.refreshHeader();
    this.measure();
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.root.hidden = true;
    this.pointers.clear();
    this.velocity = { x: 0, y: 0 };
    this.setResetting(false);
    this.onClose?.();
  }

  update() {
    if (!this.visible) return;
    const now = performance.now();
    const delta = Math.min(50, now - this.lastTime);
    this.lastTime = now;
    // Soltou o dedo no meio do arrasto: a árvore desliza e para
    if (!this.pointers.size && Math.hypot(this.velocity.x, this.velocity.y) > 0.02) {
      this.pan(this.velocity.x * delta, this.velocity.y * delta);
      const friction = Math.exp(-delta / 180);
      this.velocity.x *= friction;
      this.velocity.y *= friction;
    }
    this.refreshHeader();
    this.draw(now / 1000);
  }
}
