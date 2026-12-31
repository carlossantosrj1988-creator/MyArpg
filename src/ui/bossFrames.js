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
  // O Coveiro: fogo-fátuo na borda e duas lanternas penduradas
  lantern(pen, box, t, p) {
    outline(pen, box, p, ['#9fe0c8', '#1f4440']);
    flames(pen, box, t, p, ['#e0ffe8', '#7dffc8', '#2f8a72'], 6);
    const drop = Math.max(0, Math.min(1, (p - 0.6) / 0.4));
    if (!drop) return;
    for (const side of [0, 1]) {
      const swing = Math.round(Math.sin(t * 2.2 + side * 2) * 1.6);
      const x = (side ? box.x + box.w - 5 : box.x) + swing;
      const y = box.y + box.h + 3 + Math.round((drop - 1) * 4);
      pen.rect(x + 2 - swing, y, 1, 3, '#64807c');
      pen.rect(x - 1, y + 3, 7, 1, '#9fe0c8');
      pen.rect(x, y + 4, 5, 6, Math.sin(t * 9 + side) > -0.6 ? '#7dffc8' : '#4fc79a');
      pen.rect(x + 1, y + 5, 2, 3, '#f0fff4');
      pen.rect(x - 1, y + 10, 7, 1, '#9fe0c8');
    }
  },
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
  // Para quem ainda não tem a sua: metal simples com um brilho que passa
  metal(pen, box, t, p) {
    outline(pen, box, p, ['#e4e6ea', '#6c7078']);
    const at = (t * 0.5 % 1.6) * box.w;
    if (p === 1 && at < box.w - 8) pen.rect(box.x + at, box.y - 2, 8, 1, '#ffffff');
  }
};
export const drawFrame = (pen, style, box, t, p) => (FRAMES[style] ?? FRAMES.metal)(pen, box, t, p);

// Escudo de Vida: enche por cima da vida. Azul para todos, menos para os chefes com barra grande.
const SHIELDS = {
  blue: { tones: ['#b8f0ff', '#3aa4ee', '#1a5cb0'], spark: '#ffffff' },
  mist: { tones: ['#d8fff0', '#4fb893', '#236a58'], spark: '#e0ffe8' },
  ember: { tones: ['#fff2b0', '#e8842c', '#8a3418'], spark: '#fff2b0' }
};
export function drawShield(pen, style, { x, y, w, h }, ratio, t) {
  const { tones, spark } = SHIELDS[style] ?? SHIELDS.blue;
  const wide = Math.round(w * ratio);
  for (let row = 0; row < h; row++) pen.rect(x, y + row, wide, 1, row === 0 ? tones[0] : row > h * 0.65 ? tones[2] : tones[1]);
  if (style !== 'blue') for (let i = 0; i < w / 5; i++) { // nele, alguma coisa sempre se mexe
    const place = style === 'mist' ? (i * 17 + t * 14) % w : i * 5.3 % w;
    const line = style === 'mist' ? 1 + Math.round((Math.sin(i + t * 2) + 1) / 2 * (h - 3)) : h - 1 - Math.floor((t * 9 + i * 3.7) % h);
    if (place + 3 < wide) pen.rect(x + place, y + line, style === 'mist' ? 4 : 1, 1, i % 2 ? spark : tones[0]);
  }
  if (wide > 1 && ratio < 1) pen.rect(x + wide - 1, y, 1, h, spark);
}
