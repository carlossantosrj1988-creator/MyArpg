import { ASCENDANCIES, ASCENDANCY_POINTS } from '../config/ascendancies.js';

// Regras da ascendência, sem desenho: 2 pontos para qualquer uma das passivas. requires continua valendo se algum personagem um dia precisar.
export class Ascendancy {
  constructor(data = ASCENDANCIES.errante, points = ASCENDANCY_POINTS) {
    this.data = data;
    this.max = points;
    this.points = points; // os ganhos até agora
    this.nodes = new Map(data.nodes.map((node) => [node.id, node]));
    this.reset();
  }

  reset() { this.active = new Set(); }
  grant() { return this.points < this.max && Boolean(++this.points); }
  get free() { return this.points - this.active.size; }
  getModifiers() { return this.data.nodes.filter(({ id }) => this.active.has(id)).flatMap(({ modifiers = [] }) => modifiers.map((modifier) => ({ ...modifier, ascendancy: true }))); }
  isActive(id) { return this.active.has(id); }

  isReachable(id) {
    const node = this.nodes.get(id);
    return Boolean(node) && !this.active.has(id) && (!node.requires || this.active.has(node.requires));
  }

  take(id) {
    if (this.free <= 0 || !this.isReachable(id)) return false;
    this.active.add(id);
    return true;
  }

  // Só sai quem não é exigido por outra acesa
  canRemove(id) { return this.active.has(id) && !this.data.nodes.some((node) => node.requires === id && this.active.has(node.id)); }
  remove(id) { return this.canRemove(id) && this.active.delete(id); }

  // Do save: o que não existe mais, ficou solto ou passou dos pontos devolve o ponto
  load(ids = []) {
    this.reset();
    const waiting = new Set(ids);
    for (let moved = true; moved;) {
      moved = false;
      for (const id of waiting) if (this.take(id)) { waiting.delete(id); moved = true; }
    }
  }
}
