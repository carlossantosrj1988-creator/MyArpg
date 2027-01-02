import { BEACH, PIECES, getPackCount, getRankCounts, getTogether } from '../config/beach.js';

const STEP = 20; // px entre um ponto e outro das beiradas
// O mesmo número (seed) dá sempre o mesmo mapa
export const makeRandom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Sorteia a praia inteira, sem desenhar nada: entrada na esquerda, pedaços prontos no meio, chefe na direita.
// Água sempre embaixo e areia em cima. Devolve as beiradas, o que é sólido, os enfeites e os bandos.
export function generateBeach({ level = 1, seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
  const random = makeRandom(seed);
  const between = ([low, high]) => low + random() * (high - low);
  const whole = (range) => Math.floor(between([range[0], range[1] + 1]));
  const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

  // 1. Quantos lugares de bando, e quantos bandos em cada um
  const together = getTogether(level);
  const places = [];
  for (let left = getPackCount(level); left > 0;) {
    const count = places.length < BEACH.calm ? 1 : Math.min(left, 1 + Math.floor(random() * together));
    places.push(count);
    left -= count;
  }

  // 2. Pedaços até caber todo mundo, sem repetir o mesmo em seguida
  const pieces = [{ kind: 'entry', start: 0, length: BEACH.entry, half: 200 }];
  const spots = [];
  let x = BEACH.entry;
  let queue = [...places];
  while (queue.length) {
    const last = pieces.at(-1).kind;
    const options = Object.entries(PIECES).filter(([kind]) => kind !== last && (spots.length >= BEACH.calm || kind !== 'camp'));
    let pick = random() * options.reduce((sum, [, { weight }]) => sum + weight, 0);
    const [kind, rule] = options.find(([, { weight }]) => (pick -= weight) < 0) ?? options[0];
    const piece = { kind, start: x, length: Math.round(between(rule.length)), half: between(rule.half) };
    const room = Math.max(1, Math.floor(piece.length / BEACH.gap));
    for (let i = 0; i < room && queue.length; i++) {
      // Trecho apertado: só um bando
      if (kind === 'narrow' && queue[0] > 1) queue.splice(0, 1, 1, queue[0] - 1);
      spots.push({ x: x + piece.length * (i + 0.5) / room, count: queue.shift(), piece });
    }
    pieces.push(piece);
    x += piece.length;
  }
  const arena = { kind: 'arena', start: x, length: BEACH.arena, half: 270 };
  pieces.push(arena);
  const width = Math.ceil((x + BEACH.arena) / STEP) * STEP;

  // 3. As beiradas: o meio sobe e desce, e a largura muda de pedaço em pedaço
  const total = width / STEP + 1;
  const pieceAt = (at) => pieces.find(({ start, length }) => at < start + length) ?? arena;
  const turns = pieces.map(({ start, length, kind }) => ({ x: start + length / 2, y: kind === 'arena' ? 750 : between(BEACH.middle) }));
  const [a, b, c] = [random() * 9, random() * 9, random() * 9];
  const bay = Float32Array.from({ length: total }, (_, i) => { // a curva entre um pedaço e outro
    const at = i * STEP;
    const next = turns.findIndex((turn) => turn.x > at);
    if (next === 0) return turns[0].y;
    if (next < 0) return turns.at(-1).y;
    const [from, to] = [turns[next - 1], turns[next]];
    const t = (at - from.x) / (to.x - from.x);
    return from.y + (to.y - from.y) * t * t * (3 - 2 * t);
  });
  const wide = Float32Array.from({ length: total }, (_, i) => pieceAt(i * STEP).half);
  const soft = (list, reach) => list.map((_, i) => { let sum = 0, count = 0; for (let k = Math.max(0, i - reach); k <= Math.min(total - 1, i + reach); k++) { sum += list[k]; count++; } return sum / count; });
  const halves = soft(wide, 9), middles = soft(bay, 6);
  const limit = (list) => { for (let i = 1; i < total; i++) { const most = STEP * BEACH.slope; list[i] = Math.max(list[i - 1] - most, Math.min(list[i - 1] + most, list[i])); } return list; };
  const calmEnd = arena.start + 120; // na arena a beirada é reta
  const wave = (at, k) => (at > calmEnd ? 0.25 : 1) * (Math.sin(at / 190 + a * k) * 15 + Math.sin(at / 77 + b * k) * 7 + Math.sin(at / 430 + c) * 12);
  const cliffs = limit(middles.map((middle, i) => middle - halves[i] + wave(i * STEP, 1)));
  const waters = limit(middles.map((middle, i) => middle + halves[i] + wave(i * STEP, 1.7)));
  const read = (list) => (at) => { const p = Math.max(0, Math.min(total - 1.001, at / STEP)), i = Math.floor(p); return list[i] + (list[i + 1] - list[i]) * (p - i); };
  const cliff = read(cliffs), water = read(waters);

  // 4. O que fica em pé. Sempre sobra passagem dos dois lados
  const solids = [], decor = [];
  const middleOf = (at) => (cliff(at) + water(at)) / 2;
  const clear = (at, y, reach) => !solids.some((one) => Math.hypot(one.x - at, one.y - y) < reach + one.w / 2);
  const place = (kind, at, share, w, h) => { // share: -1 no barranco, 1 na água
    const roomy = (water(at) - cliff(at)) / 2 - h / 2 - 62;
    const y = middleOf(at) + share * Math.max(0, roomy);
    if (!clear(at, y, w / 2 + 80) || spots.some((spot) => Math.hypot(spot.x - at, (spot.y ?? middleOf(spot.x)) - y) < 90 + w / 2)) return;
    solids.push({ kind: kind === 'rock' ? ['rockA', 'rockB', 'rockC'][Math.floor(random() * 3)] : kind, x: Math.round(at), y: Math.round(y), w, h });
  };
  for (const spot of spots) {
    const roomy = (water(spot.x) - cliff(spot.x)) / 2 - 115;
    spot.y = middleOf(spot.x) + (random() - 0.5) * 2 * Math.max(0, roomy);
  }
  for (const piece of pieces) {
    const inside = () => piece.start + 60 + random() * (piece.length - 120);
    const times = (count, run) => { for (let i = 0; i < count; i++) run(i); };
    if (piece.kind === 'rocks') times(whole([5, 7]), () => place('rock', inside(), random() * 2 - 1, 62 + Math.floor(random() * 40), 40));
    if (piece.kind === 'open' || piece.kind === 'shallow') times(whole([1, 2]), () => place('rock', inside(), random() < 0.5 ? -0.9 : 0.9, 58, 38));
    if (piece.kind === 'wreck') { place('hull', inside(), 0.5, 190, 54); place('hull', inside(), -0.7, 190, 54); times(2, () => place('mast', inside(), random() * 1.6 - 0.8, 120, 26)); }
    if (piece.kind === 'camp') {
      const heart = piece.start + piece.length / 2;
      place('pit', heart, 0, 40, 26);
      place('tent', heart - 190, -0.9, 110, 46); place('tent', heart + 150, -0.95, 110, 46);
      times(3, () => place('totem', inside(), random() * 1.8 - 0.9, 26, 20));
    }
    if (piece.kind === 'clearing') times(4, (i) => place('totem', piece.start + piece.length * (i % 2 ? 0.25 : 0.75), i < 2 ? -0.9 : 0.9, 26, 20));
  }
  // Enfeites: não batem em nada
  const DECOR = ['shell', 'bone', 'weed', 'weed', 'plank', 'pebble', 'pebble', 'skull', 'net'];
  for (let at = 80; at < width - 60; at += 46 + random() * 70) {
    const y = cliff(at) + 20 + random() * (water(at) - cliff(at) - 30);
    decor.push({ kind: DECOR[Math.floor(random() * DECOR.length)], x: Math.round(at), y: Math.round(y), flip: random() < 0.5 });
  }

  // A área destruída: muro quebrado, portão no fim, e o chefe na frente dele
  const gate = { x: arena.start + 800, y: Math.round(cliff(arena.start + 800) + 8) }; // no barranco, de frente para quem chega
  const boss = { ...BEACH.boss, x: gate.x - 20, y: Math.round(middleOf(gate.x)) };
  for (const [dx, share, w] of [[140, -0.6, 120], [190, 0.95, 120], [330, 0.55, 110], [370, -0.97, 120], [560, -0.72, 100], [610, 0.97, 120], [990, -0.75, 110], [1060, 0.1, 110], [1000, 0.8, 120], [1090, -0.45, 110], [1095, 0.55, 110]]) {
    const at = arena.start + dx, roomy = (water(at) - cliff(at)) / 2 - 50;
    solids.push({ kind: solids.length % 2 ? 'ruinA' : 'ruinB', x: at, y: Math.round(middleOf(at) + share * roomy), w, h: 44 });
  }
  for (const [dx, share] of [[250, -0.15], [470, 0.85]]) solids.push({ kind: 'pit', x: arena.start + dx, y: Math.round(middleOf(arena.start + dx) + share * 190), w: 40, h: 26 });
  for (let i = 0; i < 26; i++) { const at = arena.start + 60 + random() * (BEACH.arena - 120); decor.push({ kind: ['plank', 'plank', 'bone', 'skull', 'net'][i % 5], x: Math.round(at), y: Math.round(cliff(at) + 30 + random() * (water(at) - cliff(at) - 60)), flip: random() < 0.5 }); }

  // 5. Os bandos: o tipo é como um baralho, com a quantidade certa de cada, e só o lugar é sorteado
  const packTotal = places.reduce((sum, count) => sum + count, 0);
  const counts = getRankCounts(level);
  const ranks = shuffle([...Array(counts.magic).fill('magic'), ...Array(counts.rare).fill('rare'), ...Array(Math.max(0, packTotal - counts.magic - counts.rare)).fill('common')]);
  const packs = [];
  for (const [n, spot] of spots.entries()) {
    for (let i = 0; i < spot.count; i++) {
      const angle = i / spot.count * Math.PI * 2 + random();
      const away = spot.count > 1 ? 105 + (spot.count > 3 ? 45 : 0) : 0;
      let at, y, turn = 0;
      do { // se cair numa pedra, gira em volta do lugar
        const way = angle + turn * 0.7, far = away + turn * 9;
        at = Math.max(BEACH.entry, spot.x + Math.cos(way) * far);
        y = Math.max(cliff(at) + 70, Math.min(water(at) - 70, spot.y + Math.sin(way) * far));
      } while (++turn < 20 && solids.some((one) => Math.abs(one.x - at) < one.w / 2 + 34 && Math.abs(one.y - y) < one.h / 2 + 34));
      const rank = ranks.pop() ?? 'common';
      const size = rank === 'magic' ? whole([3, 5]) : rank === 'rare' ? whole([5, 8]) : whole(n < BEACH.calm ? BEACH.calmSize : BEACH.size);
      const types = shuffle(['clubber', 'clubber', 'thrower']); // dois armados para cada um de pedra. Teste
      packs.push({ x: Math.round(at), y: Math.round(y), rank, size, types, group: n });
    }
  }
  // No nível 1 a soma fecha certinho: 290 comuns e o chefe, 300 de XP
  const plain = packs.filter(({ rank, group }) => rank === 'common' && group >= BEACH.calm);
  if (level === 1) for (let i = 0, off = BEACH.xp - packs.reduce((sum, { size }) => sum + size, 0); off; i++) { const pack = plain[i % plain.length]; pack.size += Math.sign(off); off -= Math.sign(off); }

  return {
    seed, level, width, height: BEACH.height, pieces, spots, solids, decor, packs, boss, gate, arena: arena.start,
    start: { x: 150, y: Math.round(middleOf(150)) }, cliff, water, pieceAt,
    shallow: (at) => pieceAt(at).kind === 'shallow',
    terrain: {
      clamp(at, y, r) {
        const top = cliff(at) + r * 0.6, low = water(at) - r * 0.5;
        const x1 = Math.max(r, Math.min(width - r, at));
        return y < top || y > low || x1 !== at ? { x: x1, y: Math.max(top, Math.min(low, y)) } : null;
      },
      blocked: (at, y, r) => at < r || at > width - r || y < cliff(at) + r * 0.6 || y > water(at) - r * 0.5,
      blocksShot: (at, y) => y < cliff(at) || at < 0 || at > width
    }
  };
}
