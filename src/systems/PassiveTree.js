import { KEYSTONES } from '../config/keystones.js';
import { MEDIUMS } from '../config/mediumPassives.js';
import { SMALLS } from '../config/smallPassives.js';
import { Ascendancy } from './Ascendancy.js';
import { ASCENDANCIES } from '../config/ascendancies.js';
import { TREE_LAYOUT } from '../config/passiveTreeLayout.js';

export const TREE_CENTER = 'centro';
const KEYSTONE = new Map(KEYSTONES.map((keystone) => [keystone.id, keystone]));
const ATTRIBUTES = { for: 'strength', des: 'dexterity', int: 'intelligence' };

// Regras da árvore, sem desenho: quem está ativo, caminho mais curto e soma dos atributos.
export class PassiveTree {
  constructor(data = TREE_LAYOUT, character = 'errante') {
    this.data = data;
    this.ascendancy = new Ascendancy(ASCENDANCIES[character] ?? ASCENDANCIES.errante); // pontos à parte
    this.nodes = new Map(data.nos.map((node) => [node.id, node]));
    this.neighbors = new Map(data.nos.map((node) => [node.id, []]));
    for (const [a, b] of data.ligacoes) {
      this.neighbors.get(a).push(b);
      this.neighbors.get(b).push(a);
    }
    this.reset();
  }

  reset() { this.active = new Map([[TREE_CENTER, -1]]); } // id -> escolha (-1 = sem escolha)

  // Volta com os nós salvos. O que não existe mais ou ficou solto do centro devolve o ponto.
  load(entries) {
    this.reset();
    const saved = new Map(entries.filter(([id]) => this.nodes.has(id)));
    const queue = [TREE_CENTER];
    for (const current of queue) {
      for (const next of this.neighbors.get(current)) {
        if (!saved.has(next) || this.active.has(next)) continue;
        const { escolha } = this.nodes.get(next);
        const options = escolha ?? KEYSTONE.get(next)?.options;
        this.active.set(next, options ? Math.min(Math.max(saved.get(next), escolha ? 0 : -1), options.length - 1) : -1); // a Keystone pode estar esperando a escolha
        queue.push(next);
      }
    }
  }

  get used() { return this.active.size - 1; } // o centro não custa ponto

  isActive(id) { return this.active.has(id); }

  isReachable(id) { return !this.active.has(id) && this.neighbors.get(id).some((next) => this.active.has(next)); }

  // Nós que faltam para chegar até id, na ordem de ativar. Vazio se já estiver ativo.
  getPath(id) {
    if (this.active.has(id)) return [];
    const from = new Map([[id, null]]);
    const queue = [id];
    for (const current of queue) {
      for (const next of this.neighbors.get(current)) {
        if (this.active.has(next)) {
          const path = [];
          for (let step = current; step; step = from.get(step)) path.push(step);
          return path;
        }
        if (!from.has(next)) { from.set(next, current); queue.push(next); }
      }
    }
    return [];
  }

  // A mesma escolha vale para todos os nós de escolha do caminho. A de uma Keystone só vale quando falta apenas ela.
  activatePath(id, choice, points) {
    const path = this.getPath(id);
    if (!path.length || path.length > points) return false;
    const own = path.length === 1 && KEYSTONE.get(id)?.options;
    for (const step of path) this.active.set(step, own || this.nodes.get(step).escolha ? choice : -1);
    return true;
  }

  setChoice(id, choice) { if (this.active.has(id) && (this.nodes.get(id).escolha || KEYSTONE.get(id)?.options)) this.active.set(id, choice); }

  // Keystone acesa que ainda não teve a opção escolhida: não faz nada até lá
  isWaiting(id) { return Boolean(KEYSTONE.get(id)?.options) && this.active.get(id) === -1; }

  // Só sai quem não deixa outro nó solto do centro.
  canRemove(id) {
    if (id === TREE_CENTER || !this.active.has(id)) return false;
    const seen = new Set([TREE_CENTER]);
    for (const current of seen) {
      for (const next of this.neighbors.get(current)) if (next !== id && this.active.has(next)) seen.add(next);
    }
    return seen.size === this.active.size - 1;
  }

  remove(id) { return this.canRemove(id) && this.active.delete(id); }

  getAttributes(id) {
    const node = this.nodes.get(id);
    return (node.escolha ? node.escolha[this.active.get(id)] : node.atributos) ?? null;
  }

  getModifiers() {
    const totals = { for: 0, des: 0, int: 0 };
    for (const id of this.active.keys()) {
      for (const [key, value] of Object.entries(this.getAttributes(id) ?? {})) totals[key] += value;
    }
    return [
      ...Object.entries(ATTRIBUTES).map(([key, stat]) => ({ stat, kind: 'flat', value: totals[key] })),
      ...[...this.active.keys()].flatMap((id) => MEDIUMS.get(id)?.lines.flatMap(([, modifiers]) => modifiers ?? []) ?? []),
      ...[...this.active.keys()].flatMap((id) => SMALLS.get(id)?.line[1] ?? []),
      ...this.ascendancy.getModifiers(),
      ...KEYSTONES.filter(({ id }) => this.active.has(id) && !this.isWaiting(id))
        .flatMap(({ id, modifiers, options }) => [...modifiers, ...(options?.[this.active.get(id)].modifiers ?? [])])
    ];
  }
}
