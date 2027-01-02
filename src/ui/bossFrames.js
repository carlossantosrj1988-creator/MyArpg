// Bordas animadas das barras de chefe, uma identidade para cada. Para criar outra: uma função nova aqui.
// pen: PixelPen. box: a barra. t: segundos. p: 0 a 1 enquanto se forma, do meio para as pontas.
const noise = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

function outline(pen, { x, y, w, h }, p, [light, dark]) {
  const reach = w / 2 * p;
  const left = x + w / 2 - reach;
  for (const [row, color] of [[-3, dark], [-2, light], [h + 1, light], [h + 2, dark]]) pen.rect(left, y + row, reach * 2, 1, color);
  if (p < 1) return;
  for (const [column, color] of [[-3, dark], [-2, light], [w + 1, light], [w + 2, dark]]) pen.rect(x + column, y - 1, 1, h + 2, color);
}

// Chamas ao longo de uma borda
function flames(pen, { x, y, w }, t, p, colors, tall) {
  const reach = w / 2 * p;
  for (let i = 0; i < w; i += 2) {
    if (Math.abs(i - w / 2) > reach) continue;
    const height = Math.round(noise(i + Math.floor(t * 11)) * tall * (0.55 + 0.45 * Math.sin(i * 0.21 + t * 3)));
    for (let k = 0; k < height; k++) pen.rect(x + i, y - 4 - k, 2, 1, colors[Math.min(colors.length - 1, Math.floor(k / tall * colors.length))]);
  }
}

const FRAMES = {
  // Senhor do Ocaso: labaredas, chifres nas pontas e brasas subindo
  flame(pen, box, t, p) {
    outline(pen, box, p, ['#ffd98a', '#7a2a1c']);
    flames(pen, box, t, p, ['#fff2b0', '#ffb43c', '#ff6a2c', '#a8281c'], 9);
    for (let i = 0; i < 12; i++) {
      const rise = (t * 0.7 + i / 12) % 1;
      const x = noise(i + 3) * box.w;
      if (Math.abs(x - box.w / 2) < box.w / 2 * p) pen.rect(box.x + x + Math.sin(t * 3 + i) * 2, box.y - 6 - rise * 14, 1, 1, rise < 0.5 ? '#ffd23f' : '#ff6a2c');
    }
    const grow = Math.round(Math.max(0, (p - 0.6) / 0.4) * 9);
    for (let i = 0; i < grow; i++) {
      pen.rect(box.x - 4 - Math.sqrt(i) * 2, box.y + box.h - 1 - i * 2, 3, 2, i > 6 ? '#fff2b0' : '#c8863c');
      pen.rect(box.x + box.w + 1 + Math.sqrt(i) * 2, box.y + box.h - 1 - i * 2, 3, 2, i > 6 ? '#fff2b0' : '#c8863c');
    }
  },
  // O Inchado: corda molhada, a maré subindo e descendo na borda, e gotas caindo
  tide(pen, box, t, p) {
    outline(pen, box, p, ['#b89c68', '#4a3c28']);
    const reach = box.w / 2 * p;
    for (let i = 0; i < box.w; i += 2) {
      if (Math.abs(i - box.w / 2) > reach) continue;
      const tall = Math.round(2.5 + Math.sin(i * 0.16 + t * 2.2) * 1.6 + Math.sin(i * 0.37 - t * 3.1));
      for (let k = 0; k < tall; k++) pen.rect(box.x + i, box.y - 4 - k, 2, 1, k === tall - 1 ? '#e6f4f0' : '#5f9a9a');
      if (i % 8 === 0) pen.rect(box.x + i, box.y + box.h + 1, 3, 1, '#e0c890');
    }
    for (let i = 0; i < 6; i++) {
      const fall = (t * 0.8 + noise(i + 2)) % 1;
      const x = noise(i + 11) * box.w;
      if (Math.abs(x - box.w / 2) < reach) pen.rect(box.x + x, box.y + box.h + 3 + fall * 10, 1, 2, '#9fd0c8');
    }
  },
  // Para quem ainda não tem a sua: metal simples com um brilho que passa
  metal(pen, box, t, p) {
    outline(pen, box, p, ['#e4e6ea', '#6c7078']);
    const at = (t * 0.5 % 1.6) * box.w;
    if (p === 1 && at < box.w - 8) pen.rect(box.x + at, box.y - 2, 8, 1, '#ffffff');
  }
};
export const drawFrame = (pen, style, box, t, p) => (FRAMES[style] ?? FRAMES.metal)(pen, box, t, p);

// Escudo de Vida: enche por cima da vida. Sempre o mesmo azul do jogador, para se reconhecer na hora.
export function drawShield(pen, { x, y, w, h }, ratio) {
  const wide = Math.round(w * ratio);
  for (let row = 0; row < h; row++) pen.rect(x, y + row, wide, 1, row === 0 ? '#b8f0ff' : row > h * 0.6 ? '#1a5cb0' : '#3aa4ee');
  if (wide > 1 && ratio < 1) pen.rect(x + wide - 1, y, 1, h, '#ffffff');
}
