// Runas de fogo, inventadas para o jogo: não são de nenhum alfabeto de verdade.
// Cada uma é uma lista de riscos, na ordem em que a faísca escreve. Pontos de -1 a 1: [ao longo do feixe, de través]
const RUNES = [
  [[[-0.7, 1], [-0.7, -1], [0.5, -0.3], [-0.7, 0.3]], [[0.7, -1], [0.7, 1]]],
  [[[-0.8, -1], [0, 1], [0.8, -1]], [[-0.5, 0.1], [0.5, 0.1]], [[0, -1], [0, -0.4]]],
  [[[0, 1], [0, -1]], [[-0.8, -0.2], [0, -1], [0.8, -0.2]], [[-0.8, 0.9], [0, 0.3], [0.8, 0.9]]],
  [[[-0.8, 0], [0, -1], [0.8, 0], [0, 1], [-0.8, 0]], [[0, -0.3], [0, 0.3]]],
  [[[-0.8, -1], [-0.8, 0], [0.8, 0], [0.8, -1]], [[0, -1], [0, 1]], [[-0.5, 1], [0.5, 1]]],
  [[[-0.8, 1], [0, 0.2], [0.8, 1]], [[0, 0.2], [0, -0.4]], [[-0.7, -0.4], [0, -1], [0.7, -0.4], [-0.7, -0.4]]],
  [[[-0.8, -1], [0.8, -1], [0, 0], [0, 1]], [[-0.6, 0.6], [0.6, 0.6]]],
  [[[0.8, -0.8], [-0.2, -1], [-0.8, 0], [-0.2, 1], [0.8, 0.8]], [[-0.1, 0], [0.8, 0]]],
  [[[-0.8, -1], [-0.8, 1]], [[0, -0.6], [0, 1]], [[0.8, -1], [0.8, 1]], [[-0.8, -1], [0.8, -0.2]]]
];
const LIFE = { write: 0.5, hold: 0.82 }; // partes da vida: escreve, fica acesa, e daí se desfaz

// Os pontos de uma runa já escritos. part: 0 a 1. Devolve também onde está a faísca
function trace(rune, part, step) {
  const lines = rune.flatMap((stroke) => stroke.slice(1).map((to, i) => [stroke[i], to]));
  const long = lines.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  let left = long.reduce((sum, one) => sum + one, 0) * part;
  const points = [];
  let tip = null;
  for (const [i, [a, b]] of lines.entries()) {
    if (left <= 0) break;
    const reach = Math.min(left, long[i]);
    for (let d = 0; d <= reach; d += step) points.push([a[0] + (b[0] - a[0]) * d / long[i], a[1] + (b[1] - a[1]) * d / long[i]]);
    tip = [a[0] + (b[0] - a[0]) * reach / long[i], a[1] + (b[1] - a[1]) * reach / long[i]];
    left -= reach;
  }
  return { points, tip };
}

// As runas que estão dentro do feixe agora. power: 0 a 1, o quanto ele cresceu. tall: metade da altura de cada uma.
// dot(ao longo, de través, tom, tamanho): tom 'halo' (o clarão em volta), 'ink' (o risco), 'glow' (acesa), 'tip' (a faísca), 'ash' (se desfazendo)
export function drawRunes(dot, { t, from, to, power, tall, grain, speed = 26 }) {
  if (power < 0.2) return;
  const gap = tall * 2.25, seats = Math.floor((to - from) / gap);
  for (let i = 0; i < seats; i++) {
    const clock = t * (0.55 + power * 0.35) + i * 0.381;
    const turn = Math.floor(clock), age = clock - turn, seed = (i * 7 + turn * 5) % 97;
    if ((seed * 0.618) % 1 > 0.5 + power * 0.6) continue; // com pouca carga, poucas
    const rune = RUNES[seed % RUNES.length];
    const middle = from + gap * (i + 0.5) + age * speed - speed / 2;
    const { points, tip } = trace(rune, Math.min(1, age / LIFE.write), grain / tall * 0.9);
    const gone = Math.max(0, (age - LIFE.hold) / (1 - LIFE.hold));
    const lit = age > LIFE.write && age < LIFE.write + 0.1; // pronta: dá um clarão
    if (!gone) for (const [k, [u, v]] of points.entries()) if (k % 2 === 0) dot(middle + u * tall * 0.72, v * tall, 'halo', lit ? 4 : 3);
    for (const [k, [u, v]] of points.entries()) {
      if (gone && (k * 0.618 + seed) % 1 < gone) continue;
      const loose = gone * tall * 1.4;
      dot(middle + u * tall * 0.72 + Math.sin(k * 2.1) * loose, v * tall + Math.cos(k * 1.7) * loose, lit ? 'tip' : gone ? 'ash' : k % 7 === Math.floor(t * 20) % 7 ? 'glow' : 'ink', 1);
    }
    if (tip && age < LIFE.write) { // a faísca que escreve, com estilhaços
      const [u, v] = [middle + tip[0] * tall * 0.72, tip[1] * tall];
      dot(u, v, 'tip', 3);
      for (let s = 0; s < 5; s++) { const way = s * 1.257 + t * 31, far = grain * (1.5 + (Math.sin(t * 40 + s * 2.3) + 1) * 1.6); dot(u + Math.cos(way) * far, v + Math.sin(way) * far, s % 2 ? 'glow' : 'tip', 1); }
    }
  }
}
