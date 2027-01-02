// Como o controle anda em cada tipo de tela: as de pixel, os painéis de HTML e a árvore.
const center = ({ x, y, w, h }) => ({ x: x + w / 2, y: y + h / 2 });

// O próximo naquele sentido: o mais perto, pesando mais quem está fora da linha. boxes: [{ x, y, w, h }]
export function pickNext(from, boxes, dx, dy) {
  const at = center(from);
  let best = null, score = Infinity;
  for (const box of boxes) {
    if (box === from) continue;
    const to = center(box);
    const ahead = (to.x - at.x) * dx + (to.y - at.y) * dy;
    if (ahead <= 1) continue;
    // Quanto falta para as duas caixas ficarem na mesma linha
    const gap = dx ? Math.max(0, Math.abs(to.y - at.y) - (box.h + from.h) / 2) : Math.max(0, Math.abs(to.x - at.x) - (box.w + from.w) / 2);
    const off = Math.abs(dx ? to.y - at.y : to.x - at.x);
    if (gap > 0 && off > ahead * 3) continue; // isso já é para o outro lado
    const near = ahead + gap * 4 + off * 0.6;
    if (near < score) { score = near; best = box; }
  }
  return best;
}
const nearest = (boxes, { x, y }) => boxes.reduce((best, box) => {
  const at = center(box), far = Math.hypot(at.x - x, at.y - y);
  return !best || far < best.far ? { box, far } : best;
}, null)?.box ?? null;

// O próximo nó naquele sentido, com diagonais. Vale a direção: quem está bem na frente ganha de quem está perto mas de lado,
// e só se não houver ninguém na frente é que se abre o leque. linked: ids ligados a ele, que levam uma vantagem pequena.
// reach: de quanto a quanto se abre (lado dividido por frente). nodes: [{ id, x, y, radius?, whole? }]
export function pickNode(from, nodes, dx, dy, linked = new Set(), reach = [0.45, 0.9, 1.9]) {
  const long = Math.hypot(dx, dy), [ux, uy] = [dx / long, dy / long];
  for (const wide of reach) {
    let best = null, score = Infinity;
    for (const node of nodes) {
      if (node === from) continue;
      const [x, y] = [node.x - from.x, node.y - from.y];
      const ahead = x * ux + y * uy, off = Math.abs(x * uy - y * ux);
      if (ahead <= 4 || off > ahead * wide) continue;
      const near = Math.max(8, Math.hypot(x, y) - (node.whole ? node.radius : 0) - (from.whole ? from.radius : 0));
      const value = (near + off * 1.6) * (linked.has(node.id) ? 0.7 : 1);
      if (value < score) { score = value; best = node; }
    }
    if (best) return best;
  }
  return null;
}

// Telas em pixel. A tela diz onde estão os botões em getPadSpots(): [{ key?, x, y, w, h, home?, run?, focus? }]
// run: no lugar do toque. focus: ao chegar nele. home: onde começa.
export class PixelPad {
  constructor(screen) { this.screen = screen; }
  spots() { return (this.screen.layout && this.screen.getPadSpots?.()) || []; }

  get spot() {
    const spots = this.spots();
    if (!spots.length) return null;
    const same = this.key !== undefined && spots.find(({ key }) => key === this.key);
    return same || (this.at ? nearest(spots, this.at) : spots.find(({ home }) => home) ?? spots[0]);
  }
  go(spot) { this.key = spot.key; this.at = center(spot); spot.focus?.(); }

  move(dx, dy) {
    const { spot } = this;
    if (!spot) return;
    const next = pickNext(spot, this.spots(), dx, dy);
    this.go(next ?? spot);
  }
  press() {
    const { spot } = this;
    if (!spot) { this.screen.touch?.(-99, -99); return; }
    this.go(spot);
    if (spot.run) { this.screen.sound?.start(); spot.run(); } else { const at = center(spot); this.screen.touch(at.x, at.y); }
  }
  cancel() { if (this.screen.padCancel) this.screen.padCancel(); else this.screen.key?.('Escape'); }
  side(step) { this.screen.padSide?.(step); }
  scroll(x, y, delta) { this.screen.padScroll?.(y, delta); }
  get label() { return this.spot?.label ?? ''; }
  rect() {
    const { spot } = this;
    if (!spot || spot.own) return null; // own: a própria tela mostra que ele está marcado
    const { left, top } = this.screen.canvas.getBoundingClientRect();
    const p = this.screen.pixel;
    return { left: left + spot.x * p, top: top + spot.y * p, width: spot.w * p, height: spot.h * p };
  }
}

// Painéis de HTML: anda entre os botões que aparecem
export class DomPad {
  constructor(root, { cancel, side, turn } = {}) { Object.assign(this, { root, onCancel: cancel, onSide: side, onTurn: turn }); }

  boxes() {
    return [...this.root.querySelectorAll('button:not([disabled]), select, textarea')].map((element) => {
      const { left: x, top: y, width: w, height: h } = element.getBoundingClientRect();
      return { element, x, y, w, h };
    }).filter(({ w, h }) => w > 2 && h > 2);
  }
  signOf(element) { return element.className.replace(/\b(on|target|selected)\b/g, '').trim() + JSON.stringify(element.dataset); }

  // O painel se redesenha: se o botão sumiu, vale o igual a ele, ou o mais perto
  current(boxes = this.boxes()) {
    return boxes.find(({ element }) => element === this.element) ?? boxes.find(({ element }) => this.sign && this.signOf(element) === this.sign)
      ?? (this.at ? nearest(boxes, this.at) : boxes.find(({ element }) => !element.classList.contains('st-close')) ?? boxes[0]) ?? null;
  }
  go(box) { this.element = box.element; this.sign = this.signOf(box.element); this.at = center(box); }

  move(dx, dy) {
    const boxes = this.boxes();
    const now = this.current(boxes);
    if (!now) { this.scroll(0, dy, 120); return; }
    const next = pickNext(now, boxes, dx, dy);
    if (!next) { if (dy) this.scroll(0, dy, 160); return; }
    this.go(next);
    next.element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.at = center(this.current());
  }
  press() {
    const now = this.current();
    if (!now) return;
    this.go(now);
    const { element } = now;
    if (element.tagName === 'SELECT') { element.selectedIndex = (element.selectedIndex + 1) % element.options.length; element.dispatchEvent(new Event('change', { bubbles: true })); } else element.click();
  }
  cancel() { this.onCancel?.(); }
  side(step) { this.onSide?.(step); }
  // Analógico direito: de lado gira o personagem, na tela que tem; para cima e para baixo rola
  scroll(x, y, delta) {
    if (this.onTurn && Math.abs(x) > Math.abs(y)) { this.onTurn(x, delta); return; }
    const rolls = (element) => element.scrollHeight > element.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(element).overflowY);
    let element = this.current()?.element ?? null;
    while (element && element !== this.root && !rolls(element)) element = element.parentElement;
    if (!element || element === this.root) element = [...this.root.querySelectorAll('*')].find(rolls);
    element?.scrollBy(0, y * delta * 0.7);
  }
  rect() {
    const now = this.current();
    if (!now) return null;
    this.at = center(now);
    return { left: now.x, top: now.y, width: now.w, height: now.h };
  }
}

// A árvore: a setinha anda pelos nós, em 8 sentidos, e o analógico esquerdo leva uma mira solta que gruda no mais perto. X abre o cartão do nó, e de novo acende. Triângulo vai para os botões de cima.
const GLIDE = 0.5; // pontos da tela por ms, com o analógico no fundo
export class TreePad {
  constructor(panel) { this.panel = panel; this.noStick = true; this.diagonal = true; this.zone = 'nodes'; this.inside = false; }

  // Fora: os nós da árvore e a ascendência como um só. Dentro dela: só os dela
  get nodes() { const { panel } = this; return this.inside ? panel.ascended : [panel.padCenter, ...panel.tree.data.nos.filter(({ id }) => id !== panel.centerId)]; }
  get node() {
    const { panel } = this;
    if (panel.focus && panel.focus !== this.last) { this.last = panel.focus; this.inside = panel.isAscended(panel.focus); } // aberto com o dedo
    return this.last ?? panel.getPadHome();
  }
  // Os botões do último quadro: do cartão, ou os de cima
  buttons(zone = this.zone) {
    const { panel } = this;
    const inCard = (box) => Boolean(panel.focus && panel.card && box.x >= panel.card.x && box.y >= panel.card.y);
    return panel.boxes.filter(({ box, disabled }) => !disabled && inCard(box) === (zone === 'card')).map(({ box, ...button }) => ({ ...box, button: { box, ...button } }));
  }
  get button() {
    const list = this.buttons();
    return list.find(({ button }) => button.id === this.pick?.id && button.choice === this.pick?.choice) ?? (this.at && nearest(list, this.at)) ?? list[0] ?? null;
  }

  move(dx, dy) {
    if (this.zone !== 'nodes') {
      const { button } = this;
      const next = button && pickNext(button, this.buttons(), dx, dy);
      if (next) { this.pick = next.button; this.at = center(next); }
      return;
    }
    const { node, panel } = this;
    this.aim = null;
    // Voltou para o lado de onde veio: é o mesmo nó de antes
    const { came } = this;
    if (came && came.to === node && came.dx === -dx && came.dy === -dy) { this.came = { to: came.from, from: node, dx, dy }; this.goTo(came.from); return; }
    const linked = new Set(panel.tree.neighbors.get(node.id) ?? []);
    const best = pickNode(node, this.nodes, dx, dy, linked, this.inside ? [0.45, 0.9, 5] : undefined); // lá dentro são poucos, e vale quase todo lado
    if (!best) return;
    this.came = { to: best, from: node, dx, dy };
    this.goTo(best);
  }

  // Analógico esquerdo: uma mira solta pelo céu. Ela gruda no nó mais perto, e ao soltar fica nele
  glide(x, y, delta) {
    const { panel } = this;
    if (this.zone !== 'nodes') return;
    if (!x && !y) { if (this.aim) { this.aim = null; this.follow = this.node; } return; }
    const { zoom } = panel.view;
    this.follow = null; this.came = null;
    this.aim ??= { x: this.node.x, y: this.node.y };
    const power = Math.hypot(x, y); // de leve, devagar; no fundo, rápido
    const { left, right, top, bottom } = panel.tree.data.bounds;
    this.aim.x = Math.min(right, Math.max(left, this.aim.x + x * power * GLIDE * delta / zoom));
    this.aim.y = Math.min(bottom, Math.max(top, this.aim.y + y * power * GLIDE * delta / zoom));
    const far = (node) => Math.hypot(node.x - this.aim.x, node.y - this.aim.y) - (node.whole ? node.radius * 0.8 : 0);
    const near = this.nodes.reduce((best, node) => (far(node) < far(best) ? node : best));
    if (near !== this.node && far(near) < far(this.node) - 6 / zoom) this.goTo(near, false); // folga: não fica trocando na metade do caminho
    this.chase(this.aim, 0.3);
  }
  goTo(node, follow = true) {
    this.last = node;
    const { x, y } = this.panel.view;
    this.panel.open(node.whole ? null : node);
    Object.assign(this.panel.view, { x, y }); // quem move o céu aqui é chase
    this.follow = follow ? node : null;
  }
  press() {
    const { panel } = this;
    if (this.zone !== 'nodes') {
      const { button } = this;
      if (!button) { this.zone = 'nodes'; return; }
      const { focus } = panel;
      panel.press(button.button);
      if (!panel.visible) this.zone = 'nodes';
      else if (this.zone === 'card' && !panel.focus) { this.zone = 'nodes'; panel.open(focus); } // acendeu: continua no mesmo nó
      return;
    }
    if (this.node.whole) { // entra na ascendência
      this.inside = true;
      this.goTo(panel.ascended[0]);
      return;
    }
    if (!panel.focus) { this.goTo(this.node); return; }
    this.zone = 'card';
    this.pick = null;
    this.at = null;
    const list = this.buttons();
    this.pick = (list.find(({ button }) => button.id === 'activate') ?? list.find(({ button }) => button.id !== 'cancel'))?.button ?? null;
    if (!this.pick) this.zone = 'nodes';
  }
  alt() { this.zone = this.zone === 'bar' ? 'nodes' : 'bar'; this.pick = null; this.at = null; }
  cancel() {
    if (this.zone !== 'nodes') { this.zone = 'nodes'; return; }
    if (this.inside) { this.inside = false; this.goTo(this.panel.padCenter); return; } // sai dela, e não da árvore
    this.follow = null;
    this.panel.hide();
  }
  get label() { return this.zone !== 'nodes' || this.aim ? '' : this.inside ? 'BOLINHA: SAIR' : this.node.whole ? 'X: ENTRAR NA ASCENDÊNCIA' : ''; }
  get round() { return this.zone === 'nodes' && Boolean(this.aim || this.node.whole); }
  scroll(x, y, delta) { this.follow = null; this.aim = null; this.panel.pan(-x * delta * 0.7, -y * delta * 0.7); }
  zoom(way, delta) { this.panel.zoomBy(Math.exp(way * delta * 0.0016)); }

  rect() {
    const { panel } = this;
    if (this.zone !== 'nodes') {
      const { button } = this;
      if (!button) { this.zone = 'nodes'; return null; }
      const { left, top } = panel.canvas.getBoundingClientRect();
      const p = panel.pixel;
      return { left: left + button.x * p, top: top + button.y * p, width: button.w * p, height: button.h * p };
    }
    const { node } = this;
    if (this.follow) this.chase(this.follow);
    const { left, top } = panel.canvas.getBoundingClientRect();
    if (this.aim) return { left: left + this.aim.x * panel.view.zoom + panel.view.x - 11, top: top + this.aim.y * panel.view.zoom + panel.view.y - 11, width: 22, height: 22 }; // a mira; o nó escolhido a própria árvore marca
    const size = Math.max(18, panel.getNodeSize(node) * panel.view.zoom * 2);
    return { left: left + node.x * panel.view.zoom + panel.view.x - size / 2, top: top + node.y * panel.view.zoom + panel.view.y - size / 2, width: size, height: size };
  }
  // O céu anda até o nó ficar à vista, sem ficar atrás do cartão
  chase({ x, y }, pace = 0.22) {
    const { panel } = this;
    const { top, height } = panel.area();
    const right = panel.getCardLeft();
    const [nowX, nowY] = [x * panel.view.zoom + panel.view.x, y * panel.view.zoom + panel.view.y];
    const keep = (value, low, high) => Math.min(Math.max(value, low), high);
    const [goalX, goalY] = [keep(nowX, right * 0.3, right * 0.7), keep(nowY, top + height * 0.3, top + height * 0.7)];
    if (Math.hypot(goalX - nowX, goalY - nowY) < 1) { this.follow = null; return; }
    const { x: viewX, y: viewY } = panel.view;
    panel.pan((goalX - nowX) * pace, (goalY - nowY) * pace);
    if (viewX === panel.view.x && viewY === panel.view.y) this.follow = null; // bateu na borda
  }
}
