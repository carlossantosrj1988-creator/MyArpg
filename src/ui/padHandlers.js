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

// A árvore: a setinha anda pelos nós. X abre o cartão do nó, e de novo acende. Triângulo vai para os botões de cima.
export class TreePad {
  constructor(panel) { this.panel = panel; this.noStick = true; this.zone = 'nodes'; this.inside = false; }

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
    const linked = new Set(panel.tree.neighbors.get(node.id) ?? []);
    let best = null, score = Infinity;
    for (const other of this.nodes) {
      if (other === node) continue;
      const [x, y] = [other.x - node.x, other.y - node.y];
      const ahead = x * dx + y * dy, far = Math.hypot(x, y);
      if (ahead <= 0 || ahead < far * (this.inside ? 0.2 : 0.5)) continue; // até 60 graus para o lado; lá dentro são poucos, e vale quase todo lado
      const value = Math.max(8, far - (other.whole ? other.radius : 0)) * (2 - ahead / far) * (linked.has(other.id) ? 0.55 : 1); // quem está ligado vem antes
      if (value < score) { score = value; best = other; }
    }
    if (best) this.goTo(best);
  }
  goTo(node) {
    this.last = node;
    this.panel.open(node.whole ? null : node);
    this.follow = node;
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
  get label() { return this.zone !== 'nodes' ? '' : this.inside ? 'BOLINHA: SAIR' : this.node.whole ? 'X: ENTRAR NA ASCENDÊNCIA' : ''; }
  get round() { return this.zone === 'nodes' && Boolean(this.node.whole); }
  scroll(x, y, delta) { this.follow = null; this.panel.pan(-x * delta * 0.7, -y * delta * 0.7); }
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
    const size = Math.max(18, panel.getNodeSize(node) * panel.view.zoom * 2);
    return { left: left + node.x * panel.view.zoom + panel.view.x - size / 2, top: top + node.y * panel.view.zoom + panel.view.y - size / 2, width: size, height: size };
  }
  // O céu anda até o nó ficar à vista, sem ficar atrás do cartão
  chase({ x, y }) {
    const { panel } = this;
    const { top, height } = panel.area();
    const right = panel.getCardLeft();
    const [nowX, nowY] = [x * panel.view.zoom + panel.view.x, y * panel.view.zoom + panel.view.y];
    const keep = (value, low, high) => Math.min(Math.max(value, low), high);
    const [goalX, goalY] = [keep(nowX, right * 0.3, right * 0.7), keep(nowY, top + height * 0.3, top + height * 0.7)];
    if (Math.hypot(goalX - nowX, goalY - nowY) < 1) { this.follow = null; return; }
    const { x: viewX, y: viewY } = panel.view;
    panel.pan((goalX - nowX) * 0.22, (goalY - nowY) * 0.22);
    if (viewX === panel.view.x && viewY === panel.view.y) this.follow = null; // bateu na borda
  }
}
