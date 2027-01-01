import { KEYSTONES } from './keystones.js';
import { PASSIVE_TREE } from './passiveTreeData.js';
import { TREE_EDITS } from './passiveTreeEdits.js';
import { TITAN } from './titan.js';

// Abre um círculo no meio da árvore para a ascendência, sem mexer nos dados originais.
export const CENTER_RADIUS = 300;
const PUSH = 215; // quanto cada anel anda para fora
const AXES = [0, 60, 120].map((degrees) => [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)]);

// Os anéis são hexágonos e continuam hexágonos. Cada galho anda inteiro, para não entortar.
function openCenter(data) {
  const middle = data.lado / 2;
  const shift = (x, y) => {
    const ring = Math.max(...AXES.map(([ax, ay]) => Math.abs(x * ax + y * ay))) / Math.cos(Math.PI / 6);
    return ring ? [x * PUSH / ring, y * PUSH / ring] : [0, 0];
  };
  const nodes = new Map(data.nos.map((node) => [node.id, node]));
  const isBranch = ({ tipo }) => tipo === 'pequena' || tipo === 'maior';
  const near = new Map(data.nos.map(({ id }) => [id, []]));
  for (const [a, b] of data.ligacoes) { near.get(a).push(b); near.get(b).push(a); }
  const moves = new Map();
  for (const start of data.nos) {
    if (moves.has(start.id)) continue;
    const ids = [start.id];
    if (isBranch(start)) {
      const seen = new Set(ids);
      for (const id of ids) for (const next of near.get(id)) if (isBranch(nodes.get(next)) && !seen.has(next)) { seen.add(next); ids.push(next); }
    }
    const mean = (axis) => ids.reduce((sum, id) => sum + nodes.get(id)[axis], 0) / ids.length - middle;
    const move = shift(mean('x'), mean('y'));
    for (const id of ids) moves.set(id, move);
  }
  return {
    ...data,
    lado: data.lado + PUSH * 2,
    nos: data.nos.map((node) => ({ ...node, x: node.x + PUSH + moves.get(node.id)[0], y: node.y + PUSH + moves.get(node.id)[1] }))
  };
}

// Todas as passivas do mesmo galho
function getBranch(data, start) {
  const nodes = new Map(data.nos.map((node) => [node.id, node]));
  const found = new Set([start]);
  for (const id of found) for (const [a, b] of data.ligacoes) {
    const next = a === id ? b : b === id ? a : null;
    if (next && ['pequena', 'maior'].includes(nodes.get(next).tipo)) found.add(next);
  }
  return [...found];
}

function applyEdits(data, { cut, remove, together, place, add, link }) {
  const gone = new Set(remove);
  const same = (one, other) => one.includes(other[0]) && one.includes(other[1]);
  return {
    ...data,
    together,
    nos: [...data.nos.filter(({ id }) => !gone.has(id)).map((node) => place[node.id] ? { ...node, x: place[node.id][0], y: place[node.id][1] } : node), ...add],
    ligacoes: [...data.ligacoes.filter((pair) => !pair.some((id) => gone.has(id)) && !cut.some((other) => same(pair, other))), ...link]
  };
}

// Os planetas entram depois, já na medida final
function addKeystones(data) {
  const middle = data.lado / 2;
  const moves = new Map(KEYSTONES.flatMap(({ opens = [] }) => opens).flatMap(({ star, by }) => getBranch(data, star).map((id) => [id, by])));
  return {
    ...data,
    nos: [...data.nos.map((node) => moves.has(node.id) ? { ...node, x: node.x + moves.get(node.id)[0], y: node.y + moves.get(node.id)[1] } : node),
      ...KEYSTONES.map(({ id, degrees, far, radius, x, y }) => ({
        id, tipo: 'keystone', radius,
        x: x ?? middle + Math.cos(degrees * Math.PI / 180) * far, y: y ?? middle + Math.sin(degrees * Math.PI / 180) * far
      }))],
    ligacoes: [...data.ligacoes, ...KEYSTONES.map(({ id, from }) => [from, id])]
  };
}

// O meio continua em lado / 2. bounds: até onde o céu vai, porque a árvore cresce para fora do quadrado original
function addBounds(data) {
  const reach = (axis, way) => Math.max(...data.nos.map((node) => node[axis] * way));
  const extra = 380; // sobra em cima e embaixo, onde ficam os letreiros das regiões
  return { ...data, bounds: {
    left: Math.min(0, -reach('x', -1)), right: Math.max(data.lado, reach('x', 1)),
    top: Math.min(0, -reach('y', -1) - extra), bottom: Math.max(data.lado, reach('y', 1) + extra)
  } };
}

export const TREE_LAYOUT = addBounds(addKeystones(applyEdits(openCenter(PASSIVE_TREE), {
  ...TREE_EDITS, add: [...TREE_EDITS.add, ...TITAN.nodes], link: [...TREE_EDITS.link, ...TITAN.links]
})));
