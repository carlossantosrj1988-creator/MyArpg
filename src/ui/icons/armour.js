import { Icon, disc, oval, seg, poly, box, ringOf, join, cut, both, arc, star } from './paint.js';

// Roupas: 30 temas. Cada tema diz o tecido, o acabamento, a estampa, o brasão e, quando tem, a cabeça própria.
// As peças (peito, cabeça, mãos e pernas) são moldes por família, e o tema as veste.
const P = Math.PI;
const flip = (shape) => (x, y) => shape(32 - x, y);
const pair = (shape) => join(shape, flip(shape));
const many = (list, make) => join(...list.map((one) => make(...one)));
const spots = (k) => (x, y) => 0.25 - Math.sin(x * 0.62 + k * 2.1 + Math.sin(y * 0.45 + k) * 1.3) * Math.cos(y * 0.55 - k + x * 0.16);
const waves = (every, thick) => (x, y) => Math.abs(((y % every) + every) % every - every / 2) - thick;
const SCAN = (x, y) => (Math.floor(y) % 3 ? 0.3 : -1.5);
const tattered = (from, deep = 3) => (x, y) => y - from - Math.abs(Math.sin(x * 1.05)) * deep; // barra rasgada

// Brasões: desenhados em volta de (x, y), com tamanho s
const cross = (x, y, s) => join(box(x, y, s * 0.7, s * 2.4), box(x, y - s * 0.25, s * 1.9, s * 0.7));
const skull = (i, x, y, s, mat = 'white') => i.add(join(disc(x, y - s * 0.2, s), box(x, y + s * 0.8, s * 1.1, s * 0.8, 0.3)), mat, { base: 3.8, flat: true }).add(pair2(x, y - s * 0.1, s * 0.45, s * 0.32), 'dark', { base: 0, flat: true });
const pair2 = (x, y, gap, r) => join(disc(x - gap, y, r), disc(x + gap, y, r));
const leaf = (x, y, s) => both(disc(x - s * 0.7, y, s * 1.3), disc(x + s * 0.7, y, s * 1.3));
const moon = (x, y, s) => cut(disc(x, y, s), disc(x + s * 0.5, y - s * 0.3, s * 0.85));

const THEMES = {
  // ---- Peitoral, Elmo, Manoplas, Grevas ----
  Remendado: {
    mat: 'steel', trim: 'rust', base: 2.3, print: [[many([[11, 20, 5, 5, 0, 0.2], [21, 11, 5, 4, 0, -0.2], [20, 25, 4, 4]], box), 'leather']],
    mark: (i, x, y, s) => i.add(join(seg(x - s, y - s, x + s, y + s, 0.45), seg(x - s * 0.9, y + s * 0.1, x - s * 0.1, y - s * 0.9, 0.35), seg(x + s * 0.1, y + s * 0.9, x + s * 0.9, y - s * 0.1, 0.35)), 'sand', { base: 3.6, flat: true }),
    head: (i) => i.add(poly([7, 10], [9, 5], [23, 5], [25, 10], [25, 26], [7, 26]), 'steel', { base: 2.4, bevel: 2, dither: 1.1 }).add(box(16, 5.4, 20, 2.4, 0.8), 'rust', { base: 2.6 }).add(box(16, 14, 13, 2.4), 'dark', { base: 0, flat: true }).add(box(20.5, 20.5, 6, 5, 0.3, 0.15), 'leather', { base: 2.8, bevel: 1.2 }).add(many([[18, 18.4, 0.5], [23, 18.8, 0.5], [18, 23, 0.5], [22.6, 23.2, 0.5]], disc), 'sand', { base: 4, flat: true }).add(many([[11, 19, 0.7], [11, 22, 0.7], [13.4, 20.5, 0.7]], disc), 'dark', { base: 0, flat: true })
  },
  Cavaleiro: {
    mat: 'silver', trim: 'gold', mark: (i, x, y, s) => i.add(star(x, y, s * 1.5, s * 0.6, 4), 'gold', { base: 3.6, bevel: 1 }),
    head: (i) => i.add(poly([15, 6], [20, 1], [27, 2], [30, 8], [26, 7], [27, 11], [21, 8]), 'red', { base: 2.9, bevel: 1.6 }).add(join(disc(16, 14, 9.4), box(16, 20, 17, 12, 3)), 'silver', { base: 2.9, bevel: 2.6 }).add(poly([6.6, 13], [25.4, 13], [24, 20], [16, 24], [8, 20]), 'silver', { base: 3.5, bevel: 1.6 }).add(join(box(11.6, 15.6, 6, 1.3), box(20.4, 15.6, 6, 1.3)), 'dark', { base: 0, flat: true }).add(many([[13, 19, 0.6], [16, 19.6, 0.6], [19, 19, 0.6], [14.5, 21, 0.6], [17.5, 21, 0.6]], disc), 'dark', { base: 0, flat: true }).add(box(16, 9, 1.6, 9, 0.5), 'gold', { base: 3.2 })
  },
  Tanque: {
    mat: 'olive', trim: 'black', mark: (i, x, y, s) => i.add(star(x, y, s * 1.6, s * 0.7, 5), 'white', { base: 4, flat: true }), studs: 'khaki',
    head: (i) => i.add(box(16, 15, 21, 19, 5), 'olive', { base: 2.7, bevel: 2.6 }).add(box(16, 25, 23, 4, 1), 'black', { base: 2.8 }).add(box(16, 15.6, 15, 4, 0.8), 'black', { base: 2.4 }).add(box(16, 15.6, 12, 1.5), 'cyan', { base: 3.4, flat: true }).add(box(10, 4.6, 5, 4, 0.8), 'olive', { base: 3 }).add(box(10, 4.4, 2.6, 1.2), 'cyan', { base: 3.4, flat: true }).add(star(19.6, 9.4, 3, 1.3, 5), 'white', { base: 4, flat: true }).add(many([[8, 20.5, 0.7], [24, 20.5, 0.7], [8, 11, 0.7], [24, 11, 0.7]], disc), 'khaki', { base: 4, flat: true })
  },
  Exoesqueleto: {
    mat: 'black', trim: 'yellow', base: 2.9, mark: (i, x, y, s) => i.add(ringOf(disc(x, y, s), 0.7), 'yellow', { base: 3.6, flat: true }).add(disc(x, y, s * 0.35), 'white', { base: 4.6, flat: true }), pistons: 'silver',
    head: (i) => i.add(join(disc(16, 14, 9.6), box(16, 20, 16, 11, 3)), 'black', { base: 2.8, bevel: 2.6 }).add(box(16, 15, 17, 5, 2), 'yellow', { base: 3, bevel: 1.2 }).add(box(16, 15, 13, 2.4, 1), 'dark', { base: 1, flat: true }).add(join(seg(6, 11, 6, 22, 1.2), seg(26, 11, 26, 22, 1.2)), 'silver', { base: 3.2 }).add(join(box(16, 22, 1, 5), box(13, 22, 1, 4), box(19, 22, 1, 4)), 'yellow', { base: 3.4, flat: true }).add(box(16, 6, 3, 5, 1), 'yellow', { base: 3 })
  },
  Plasma: {
    mat: 'dark', trim: 'steel', base: 2.5, glow: '#ff8020', mark: (i, x, y, s) => i.add(disc(x, y, s * 1.1), 'fire', { base: 4, curve: s * 1.2, lift: 1 }).add(disc(x, y, s * 0.45), 'white', { base: 5, flat: true }), veins: 'fire',
    head: (i) => i.add(poly([8, 8], [16, 3], [24, 8], [26, 17], [22, 27], [10, 27], [6, 17]), 'dark', { base: 2.7, bevel: 2.6 }).add(poly([8, 13], [16, 16], [24, 13], [22.6, 18], [16, 20.4], [9.4, 18]), 'fire', { base: 3.9, flat: true }).add(join(seg(16, 4, 16, 12, 0.7), seg(12, 27, 13.4, 22, 0.6), seg(20, 27, 18.6, 22, 0.6)), 'fire', { base: 3.6, flat: true }).add(pair(poly([5.4, 9], [8.4, 11], [7.4, 19], [4.4, 16])), 'steel', { base: 3 })
  },
  // ---- Jaqueta, Capuz, Luvas, Calça ----
  Trapo: { mat: 'brown', trim: 'sand', base: 2.7, ragged: true, print: [[many([[11, 19, 4.4, 4.4, 0, 0.3], [21, 24, 4, 3.6], [9, 11, 3.4, 3.4]], box), 'khaki'], [many([[20.6, 12.6, 3.6, 4]], box), 'rust']], mark: (i, x, y, s) => i.add(join(seg(x - s, y - s, x + s, y + s, 0.4), seg(x + s, y - s, x - s, y + s, 0.4)), 'sand', { base: 3.8, flat: true }) },
  Ladino: { mat: 'moss', trim: 'brown', eyes: 'white', straps: 'brown', mark: (i, x, y, s) => i.add(poly([x, y + s * 1.9], [x - s * 0.5, y - s * 0.3], [x + s * 0.5, y - s * 0.3]), 'silver', { base: 4, flat: true }).add(join(box(x, y - s * 0.5, s * 1.9, 0.9), box(x, y - s * 1.2, 1, s)), 'gold', { base: 3.4, flat: true }) },
  Motoqueiro: { mat: 'black', trim: 'silver', base: 2.8, zip: true, print: [[pair(seg(3, 9, 9, 7.6, 1.1)), 'red']], mark: (i, x, y, s) => skull(i, x, y, s), face: (i) => i.add(poly([10.4, 17.4], [21.6, 17.4], [20, 24], [16, 26.4], [12, 24]), 'black', { base: 3.2, flat: true }).add(join(box(13.4, 20, 1.4, 1.8), box(16, 20.2, 1.4, 1.8), box(18.6, 20, 1.4, 1.8)), 'white', { base: 4, flat: true }).add(box(16, 14.4, 11, 3, 1.4), 'red', { base: 3.2, flat: true }) },
  Camuflagem: { mat: 'olive', trim: 'black', base: 2.9, zip: true, print: [[spots(1), 'moss'], [spots(2.4), 'khaki'], [spots(4.1), 'brown']], eyes: 'white', mark: (i, x, y, s) => i.add(join(box(x, y - 0.8, s * 2, 0.9), box(x, y + 0.9, s * 2, 0.9)), 'black', { base: 1, flat: true }) },
  Holograma: { mat: 'cyan', trim: 'white', base: 2, shade: SCAN, glow: '#30f0ff', eyes: 'white', mark: (i, x, y, s) => i.add(poly([x, y - s * 1.3], [x + s * 1.1, y + s * 0.8], [x - s * 1.1, y + s * 0.8]), 'white', { base: 4.4, flat: true }) },
  // ---- Manto, Chapéu, Luvas, Calça ----
  Aprendiz: { mat: 'blue', trim: 'sand', mark: (i, x, y, s) => i.add(star(x, y, s * 1.5, s * 0.65, 5), 'yellow', { base: 4, flat: true }), head: (i) => wizard(i, 'blue', 'sand').add(star(15, 15, 3.1, 1.3, 5), 'yellow', { base: 4, flat: true }).add(many([[19, 9, 0.8], [20.6, 19, 0.8], [11.6, 20.6, 0.7]], disc), 'yellow', { base: 4, flat: true }) },
  Druida: { mat: 'moss', trim: 'wood', base: 2.8, mark: (i, x, y, s) => i.add(leaf(x, y, s * 1.3), 'green', { base: 3.6, bevel: 1 }).add(seg(x, y - s, x, y + s * 1.5, 0.35), 'green', { base: 1.4, flat: true }), head: (i) => wizard(i.add(pair(join(seg(8, 20, 4, 11, 1.1, 0.8), seg(5.4, 14, 1.6, 12, 0.8, 0.5), seg(4, 11, 5.4, 6, 0.8, 0.5))), 'wood', { base: 3 }), 'moss', 'wood').add(leaf(16, 19.6, 2.6), 'green', { base: 3.8, bevel: 1 }).add(join(leaf(12.4, 21.4, 1.7), leaf(19.8, 21.4, 1.7)), 'lime', { base: 2.9, bevel: 1 }) },
  Cientista: { mat: 'white', trim: 'teal', base: 3.3, lapel: true, mark: (i, x, y, s) => i.add(join(box(x, y - s * 0.7, s * 0.7, s * 1.2), poly([x - s * 0.3, y - s * 0.2], [x + s * 0.3, y - s * 0.2], [x + s * 1.1, y + s * 1.2], [x - s * 1.1, y + s * 1.2])), 'silver', { base: 3.6, flat: true }).add(poly([x - s * 0.5, y + s * 0.4], [x + s * 0.5, y + s * 0.4], [x + s * 0.9, y + s * 1.1], [x - s * 0.9, y + s * 1.1]), 'lime', { base: 3.2, flat: true }), head: (i) => i.add(join(oval(16, 13.6, 10.4, 7.6), box(16, 17, 20, 6, 1.4)), 'white', { base: 3.5, bevel: 2.4 }).add(box(16, 20.6, 23, 3, 1.2), 'teal', { base: 2.8 }).add(join(disc(10.8, 15, 4.6), disc(21.2, 15, 4.6)), 'bronze', { base: 3 }).add(join(disc(10.8, 15, 3), disc(21.2, 15, 3)), 'lime', { base: 3.2, curve: 3 }).add(box(16, 15, 2, 1.6), 'bronze', { base: 3 }).dots('#ffffff', [9, 13], [20, 13]).add(join(arc(16, 5, 2.4, 0.5, -P, 0), box(16, 6, 1, 3)), 'silver', { base: 3, flat: true }) },
  'Fibra Óptica': { mat: 'navy', trim: 'black', base: 2.3, glow: '#40c0ff', fibers: true, mark: (i, x, y, s) => i.add(disc(x, y, s * 0.9), 'white', { base: 5, flat: true }), head: (i) => { ['pink', 'yellow', 'lime', 'cyan', 'purple'].forEach((m, k) => { const a = -P * 0.5 + (k - 2) * 0.36, x = 16 + Math.cos(a) * 11, y = 12 + Math.sin(a) * 10.6; i.add(seg(16, 12, x, y, 0.5), m, { base: 3.4, flat: true }).add(disc(x, y, 1.2), m, { base: 4.6, flat: true }); }); return i.add(poly([9.6, 23], [13, 9.6], [19, 9.6], [22.4, 23]), 'navy', { base: 2.6, bevel: 2 }).add(oval(16, 23.6, 13, 3.8), 'navy', { base: 2.9, bevel: 1.6 }).add(box(16, 20.4, 12.4, 1.2), 'cyan', { base: 4, flat: true }); } },
  'Quântico': { mat: 'plum', trim: 'cyan', base: 2.8, glow: '#a050ff', mark: (i, x, y, s) => atom(i, x, y, s * 1.5), head: (i) => i.add(poly([13.4, 11], [17, 2], [19.4, 10.4]), 'plum', { base: 3.2 }).add(poly([11.4, 18], [13, 13], [19.8, 12.4], [21.4, 17.4]), 'plum', { base: 3 }).add(poly([9.6, 23], [11, 20], [21.6, 19.4], [22.6, 23]), 'plum', { base: 2.8 }).add(oval(16, 24.4, 13, 3.4), 'plum', { base: 2.9, bevel: 1.6 }).add(join(seg(13.4, 12, 19.4, 11.4, 0.4), seg(11.4, 19, 21.4, 18.4, 0.4)), 'cyan', { base: 4.4, flat: true }).add(many([[6, 12, 1], [26, 8, 1], [25, 16, 0.8], [8, 5, 0.8]], disc), 'cyan', { base: 4, flat: true }) },
  // ---- Colete, Capacete, Luvas, Calça ----
  Recruta: { mat: 'khaki', trim: 'brown', pockets: true, mark: (i, x, y, s) => i.add(join(...[0, 1].map((k) => join(seg(x - s, y + s * 0.4 + k * 1.7 - 1, x, y - s * 0.4 + k * 1.7 - 1, 0.45), seg(x, y - s * 0.4 + k * 1.7 - 1, x + s, y + s * 0.4 + k * 1.7 - 1, 0.45)))), 'yellow', { base: 3.6, flat: true }), head: (i) => i.add(pair(seg(7.6, 18, 13, 28, 0.9)), 'brown', { base: 3 }).add(box(16, 28, 7, 2, 0.8), 'brown', { base: 3 }).add(both(oval(16, 17.4, 12, 12.4), (x, y) => y - 19), 'khaki', { base: 2.7, bevel: 3 }).add(oval(16, 19, 13.4, 2.6), 'khaki', { base: 2.4, bevel: 1.4 }).add(box(16, 15.6, 22, 1.8), 'brown', { base: 2.8, flat: true }) },
  Gladiador: { mat: 'bronze', trim: 'red', muscles: true, mark: (i, x, y, s) => i.add(star(x, y, s * 1.5, s * 0.9, 8), 'gold', { base: 3.6, bevel: 1 }), head: (i) => i.add(both(oval(16, 11.6, 13, 11), cut((x, y) => y - 15, disc(16, 14.6, 8.6))), 'red', { base: 2.9, shade: (x, y) => (Math.floor(Math.atan2(y - 14, x - 16) * 9) % 2 ? -0.9 : 0.4) }).add(join(disc(16, 15, 8.6), box(16, 21.6, 16, 11, 2)), 'bronze', { base: 2.9, bevel: 2.4 }).add(join(poly([9.4, 15], [15, 16.4], [15, 19], [10.4, 18.6]), poly([22.6, 15], [17, 16.4], [17, 19], [21.6, 18.6]), box(16, 24, 2.4, 9)), 'dark', { base: 0, flat: true }).add(box(16, 11.4, 16, 1.5), 'gold', { base: 3.4, flat: true }) },
  Piloto: { mat: 'brown', trim: 'sand', base: 2.9, zip: true, fur: true, mark: (i, x, y, s) => i.add(join(disc(x, y, s * 0.6), poly([x, y - s * 0.3], [x - s * 2, y - s * 0.7], [x - s * 1.4, y + s * 0.5], [x, y + s * 0.5]), poly([x, y - s * 0.3], [x + s * 2, y - s * 0.7], [x + s * 1.4, y + s * 0.5], [x, y + s * 0.5])), 'gold', { base: 3.6, flat: true }), head: (i) => i.add(pair(poly([6, 15], [11, 15], [11.4, 27], [8.4, 29], [5.4, 25])), 'brown', { base: 2.8 }).add(both(disc(16, 15.6, 11), (x, y) => y - 20), 'brown', { base: 2.8, bevel: 3 }).add(seg(16, 4.8, 16, 11, 0.4), 'brown', { base: 1.2, flat: true }).add(box(16, 13.4, 23, 2, 0.6), 'black', { base: 2.6 }).add(join(oval(10.8, 13.6, 4.6, 3.8), oval(21.2, 13.6, 4.6, 3.8)), 'gold', { base: 3 }).add(join(oval(10.8, 13.6, 3.2, 2.4), oval(21.2, 13.6, 3.2, 2.4)), 'cyan', { base: 3.2, flat: true, shade: (x, y) => ((x + y) % 6 < 1.6 ? 1.6 : 0) }).add(pair(oval(8.4, 23.4, 1.8, 2.8)), 'sand', { base: 3.4 }) },
  'Mercenário': { mat: 'black', trim: 'red', base: 2.8, pockets: true, straps: 'steel', mark: (i, x, y, s) => skull(i, x, y, s, 'red'), head: (i) => i.add(join(disc(16, 14, 9.6), box(16, 20.4, 16, 13, 4)), 'black', { base: 2.8, bevel: 2.6 }).add(box(16, 15, 20, 2, 0.5), 'steel', { base: 2.4, flat: true }).add(join(box(11.4, 15.6, 6, 6, 1.6), box(20.6, 15.6, 6, 6, 1.6)), 'steel', { base: 2.8 }).add(join(disc(11.4, 15.8, 2), disc(20.6, 15.8, 2)), 'lime', { base: 3.6, flat: true }).add(box(16, 23.4, 7, 4.4, 1.4), 'black', { base: 3.4 }).add(many([[14, 23.4, 0.5], [16, 23.4, 0.5], [18, 23.4, 0.5]], disc), 'dark', { base: 0, flat: true }).add(box(16, 7, 2.2, 6, 0.6), 'red', { base: 2.8 }) },
  Ciborgue: { mat: 'steel', trim: 'dark', base: 2.7, glow: '#ff2030', veins: 'red', mark: (i, x, y, s) => i.add(disc(x, y, s * 1.3), 'silver', { base: 2.8 }).add(disc(x, y, s * 0.8), 'red', { base: 3.6, flat: true }), head: (i) => i.add(join(disc(16, 13.4, 10), box(16, 21, 13, 12, 2.6)), 'silver', { base: 2.9, bevel: 2.6 }).add(both(join(disc(16, 13.4, 9.2), box(16, 21, 11.6, 10.6, 2)), (x) => 16.6 - x), 'dark', { base: 2.6, bevel: 1.6 }).add(disc(11.6, 14.6, 2.7), 'dark', { base: 0, flat: true }).add(disc(20.8, 14.6, 3.2), 'steel', { base: 3 }).add(disc(20.8, 14.6, 2), 'red', { base: 3.8, flat: true }).dots('#ffffff', [20, 13]).add(join(...[11.6, 13.8, 16, 18.2, 20.4].map((x) => box(x, 23.6, 1, 4))), 'dark', { base: 0.6, flat: true }).add(seg(20.6, 7, 24, 11, 0.5), 'red', { base: 3.4, flat: true }) },
  // ---- Couraça, Capacete, Luvas, Calça ----
  Coroinha: { mat: 'white', trim: 'red', base: 3.3, mark: (i, x, y, s) => i.add(cross(x, y, s), 'gold', { base: 3.2, flat: true }), head: (i) => i.add(join(box(16, 4.6, 1.8, 7), box(16, 4, 5.4, 1.8)), 'gold', { base: 3.4 }).add(both(disc(16, 18, 10.8), (x, y) => y - 21), 'white', { base: 3.3, bevel: 3 }).add(box(16, 21.6, 23.4, 4, 1.4), 'red', { base: 2.8 }).add(box(16, 21.6, 23, 1), 'gold', { base: 3.6, flat: true }).add(seg(16, 8, 16, 19, 0.5), 'red', { base: 2.6, flat: true }).add(pair(seg(6.8, 23, 9, 29, 0.8)), 'red', { base: 2.8 }) },
  'Templário': { mat: 'steel', trim: 'white', base: 2.9, tabard: 'white', mark: (i, x, y, s) => i.add(cross(x, y, s * 1.2), 'red', { base: 2.9, flat: true }), head: (i) => i.add(poly([7.4, 8], [10, 4], [22, 4], [24.6, 8], [25, 22], [20, 28], [12, 28], [7, 22]), 'steel', { base: 3, bevel: 2.4 }).add(join(box(16, 16, 2.4, 24), box(16, 13.4, 17.4, 3.4)), 'gold', { base: 3 }).add(join(box(11.4, 13.4, 6, 1.2), box(20.6, 13.4, 6, 1.2)), 'dark', { base: 0, flat: true }).add(many([[11, 20, 0.6], [13, 20, 0.6], [11, 22.4, 0.6], [13, 22.4, 0.6], [19, 20, 0.6], [21, 20, 0.6], [19, 22.4, 0.6], [21, 22.4, 0.6]], disc), 'dark', { base: 0, flat: true }) },
  Bombeiro: { mat: 'orange', trim: 'silver', base: 2.6, bands: true, mark: (i, x, y, s) => i.add(poly([x - s * 1.1, y - s], [x + s * 1.1, y - s], [x + s, y + s * 0.5], [x, y + s * 1.5], [x - s, y + s * 0.5]), 'gold', { base: 3.4, bevel: 1 }).add(disc(x, y, s * 0.45), 'red', { base: 2.8, flat: true }), head: (i) => i.add(oval(16, 21.6, 14, 4.6), 'red', { base: 2.3, bevel: 1.6 }).add(both(oval(16, 19, 10.4, 14), (x, y) => y - 20.4), 'red', { base: 2.8, bevel: 3 }).add(join(arc(16, 20, 9.8, 0.5, -P * 0.86, -P * 0.14), seg(16, 5, 16, 11, 0.9)), 'red', { base: 4, flat: true }).add(poly([12, 10.6], [20, 10.6], [20.4, 17], [16, 20.8], [11.6, 17]), 'gold', { base: 3, bevel: 1.5 }).add(poly([16, 12.4], [18, 15.4], [16, 18.2], [14, 15.4]), 'fire', { base: 2.6, flat: true }).add(box(16, 20.6, 20, 1.1), 'yellow', { base: 3.8, flat: true }) },
  Astronauta: { mat: 'white', trim: 'orange', base: 3.3, bands: true, mark: (i, x, y, s) => i.add(disc(x, y, s), 'blue', { base: 2.9, curve: s }).add(ringOf((u, v) => oval(x, y, s * 2, s * 0.6)(x + (u - x) * 0.94 + (v - y) * 0.34, y - (u - x) * 0.34 + (v - y) * 0.94), 0.4), 'orange', { base: 3.4, flat: true }), head: (i) => i.add(disc(16, 15, 12.6), 'white', { base: 3.4, bevel: 3 }).add(box(16, 27, 17, 4, 1.4), 'orange', { base: 2.9 }).add(oval(16, 15, 9.8, 8), 'steel', { base: 2.6 }).add(oval(16, 15, 8.6, 6.8), 'navy', { base: 2.4, curve: 7, lift: 1.6 }).add(star(19.6, 12, 2.6, 0.8, 4), 'white', { base: 5, flat: true }).dots('#ffffff', [11, 12], [13, 17], [20, 18]).dots('#ffb060', [12, 19], [13, 19], [14, 20]).add(pair(box(3.6, 15, 3, 6, 1.2)), 'orange', { base: 2.9 }) },
  Androide: { mat: 'white', trim: 'navy', base: 3.3, glow: '#40e0ff', veins: 'cyan', mark: (i, x, y, s) => i.add(disc(x, y, s * 1.2), 'navy', { base: 2.4 }).add(disc(x, y, s * 0.75), 'cyan', { base: 4.2, flat: true }), head: (i) => i.add(pair(box(5.4, 15.4, 3, 7, 1.2)), 'navy', { base: 2.8 }).add(poly([8, 6], [13, 3], [19, 3], [24, 6], [25.6, 14], [23, 23], [18.6, 28.6], [13.4, 28.6], [9, 23], [6.4, 14]), 'white', { base: 3.4, bevel: 2.6 }).add(box(16, 14.6, 16, 5.4, 2.4), 'dark', { base: 1.6 }).add(join(box(12, 14.6, 4, 1.7, 0.8), box(20, 14.6, 4, 1.7, 0.8)), 'cyan', { base: 4.4, flat: true }).add(join(seg(16, 4, 16, 10, 0.4), seg(10.4, 22, 13.4, 24.6, 0.4), seg(21.6, 22, 18.6, 24.6, 0.4)), 'steel', { base: 2, flat: true }).add(disc(16, 24.4, 0.9), 'cyan', { base: 4, flat: true }) },
  // ---- Casaco, Capuz, Luvas, Calça ----
  Andarilho: { mat: 'sand', trim: 'brown', base: 2.6, scarf: 'rust', eyes: 'yellow', mark: (i, x, y, s) => i.add(star(x, y, s * 1.6, s * 0.45, 4), 'brown', { base: 1.4, flat: true }) },
  Bruxo: { mat: 'plum', trim: 'gold', base: 2.8, pointed: true, eyes: 'purple', mark: (i, x, y, s) => i.add(moon(x, y, s * 1.3), 'gold', { base: 3.8, flat: true }) },
  Detetive: { mat: 'khaki', trim: 'brown', base: 2.7, lapel: true, belt: true, mark: (i, x, y, s) => i.add(seg(x + s * 0.5, y + s * 0.5, x + s * 1.5, y + s * 1.5, 0.7), 'brown', { base: 2.6, flat: true }).add(disc(x - s * 0.2, y - s * 0.2, s * 1.05), 'gold', { base: 3.2, flat: true }).add(disc(x - s * 0.2, y - s * 0.2, s * 0.6), 'cyan', { base: 4, flat: true }), face: (i) => i.add(join(ringOf(disc(13, 16.6, 2.4), 0.55), seg(15, 16, 17, 16, 0.4)), 'gold', { base: 3.6, flat: true }).add(disc(13, 16.6, 1.8), 'cyan', { base: 3.8, flat: true }).add(disc(19.2, 16.6, 1), 'white', { base: 4.4, flat: true }).add(poly([11, 21], [16, 19.8], [21, 21], [16, 22.6]), 'brown', { base: 1.8, flat: true }) },
  Hacker: { mat: 'black', trim: 'lime', base: 2.6, glow: '#40ff50', zip: true, code: true, mark: (i, x, y, s) => i.add(join(seg(x - s, y - s * 0.8, x, y, 0.5), seg(x, y, x - s, y + s * 0.8, 0.5), seg(x + s * 0.4, y + s, x + s * 1.3, y + s, 0.45)), 'lime', { base: 3.8, flat: true }), face: (i) => { for (const [x, y, h] of [[11.5, 14, 4], [13.5, 18, 3], [15.5, 13.6, 5], [17.5, 19, 3.4], [19.5, 14.6, 4], [20.5, 19.4, 2]]) i.add(seg(x, y, x, y + h, 0.42), 'lime', { base: 3.1, flat: true, shade: (u, v) => (Math.floor(v) % 2 ? 0.9 : -1.2), dither: 0 }); return i.add(join(box(12.8, 16, 4, 1.5), box(19.2, 16, 4, 1.5)), 'white', { base: 4.6, flat: true }); } },
  Espectro: { mat: 'ghost', trim: 'white', base: 2.2, ragged: true, glow: '#50ffa0', eyes: 'white', shade: (x, y) => Math.sin(y * 0.5 + x * 0.3) * 0.6, mark: (i, x, y, s) => i.add(join(oval(x - s * 0.7, y - s * 0.3, s * 0.45, s * 0.65), oval(x + s * 0.7, y - s * 0.3, s * 0.45, s * 0.65), oval(x, y + s * 0.9, s * 0.4, s * 0.55)), 'dark', { base: 0, flat: true }) }
};

const wizard = (i, mat, trim) => i.add(poly([9.4, 23], [13, 11], [19, 3], [24.6, 2], [21, 7], [20, 12], [22.6, 23]), mat, { base: 2.7, bevel: 2.4 }).add(oval(16, 24, 14, 4), mat, { base: 2.8, bevel: 1.6 }).add(poly([9.8, 20], [22, 20], [22.8, 23], [9.2, 23]), trim, { base: 2.9, bevel: 1.2 });
const atom = (i, x, y, s) => i.add(join(...[0, P / 3, -P / 3].map((a) => ringOf((u, v) => oval(0, 0, s * 1.35, s * 0.5)((u - x) * Math.cos(a) + (v - y) * Math.sin(a), -(u - x) * Math.sin(a) + (v - y) * Math.cos(a)), 0.33))), 'cyan', { base: 4, flat: true }).add(disc(x, y, s * 0.36), 'white', { base: 5, flat: true });

// Veste uma parte: tecido, estampa por cima e o que o tema pinta nela
function dress(i, theme, shape, { base = 0, bevel = 2.2 } = {}) {
  const look = { base: (theme.base ?? 2.7) + base, bevel, shade: theme.shade, dither: theme.shade === SCAN ? 0 : 0.6 };
  i.add(shape, theme.mat, look);
  for (const [print, mat] of theme.print ?? []) i.add(both(shape, print), mat, look);
  if (theme.fibers) ['pink', 'yellow', 'lime', 'cyan', 'purple'].forEach((m, k) => i.add(both(shape, (x, y) => Math.abs(x - 7 - k * 4.5 - Math.sin(y * 0.4 + k) * 1.2) - 0.42), m, { base: 3.8, flat: true }));
  if (theme.code) i.add(both(shape, (x, y) => (Math.floor(x) % 4 === 1 && Math.sin(Math.floor(x) * 7.3 + Math.floor(y / 2) * 3.1) > 0.35 ? -1 : 1)), 'lime', { base: 2, flat: true });
  return i;
}
const veins = (i, theme, shape, lines) => theme.veins ? i.add(both(shape, join(...lines.map((one) => seg(...one, 0.5)))), theme.veins, { base: 3.6, flat: true }) : i;

const NECK = oval(16, 3.6, 4.4, 3.4);
const PLATE = cut(poly([8, 5], [24, 5], [26.4, 10], [24, 18], [23, 27.5], [16, 29.4], [9, 27.5], [8, 18], [5.6, 10]), NECK);
const COAT = cut(poly([9, 4], [23, 4], [25, 9], [24, 17], [27, 30], [5, 30], [8, 17], [7, 9]), NECK);
const SLEEVE = poly([9.4, 4.4], [5, 7], [1.6, 21], [6.4, 22.6], [10, 12]);

const CHESTS = {
  str(i, t) { // couraça de placas
    dress(i, t, PLATE, { bevel: 2.6 }).add(both(PLATE, join(seg(16, 8, 16, 29, 0.4), arc(11.6, 12, 4.6, 0.4, 0.2, 2.4), arc(20.4, 12, 4.6, 0.4, 0.8, 3))), t.mat, { base: 1.2, flat: true });
    dress(i, t, pair(oval(6.6, 8.6, 5, 4.4)), { base: 0.3 }).add(pair(arc(6.6, 8.6, 4.4, 0.6, 0.3, 2.6)), t.trim, { base: 3, flat: true });
    i.add(both(PLATE, join(box(16, 26.4, 40, 1.6), box(16, 21.6, 40, 1))), t.trim, { base: 2.9, flat: true });
  },
  dex(i, t) { // jaqueta
    dress(i, t, pair(SLEEVE), { base: -0.3 });
    const body = both(cut(poly([9, 4], [23, 4], [25, 9], [24, 27.6], [8, 27.6], [7, 9]), NECK), t.ragged ? tattered(23.6, 4) : () => -1);
    dress(i, t, body).add(pair(poly([11.6, 3.6], [8.6, 4.6], [12, 11], [15.4, 8.6])), t.trim === 'silver' || t.trim === 'black' ? t.mat : t.trim, { base: 3.2, bevel: 1.2 });
    if (!t.ragged) i.add(both(body, box(16, 26.6, 40, 2.4)), t.trim === 'silver' ? t.mat : t.trim, { base: 2.2, flat: true });
    i.add(both(body, seg(16, 9, 16, 27, t.zip ? 0.6 : 0.4)), t.zip ? 'silver' : t.trim, { base: t.zip ? 3.8 : 1.5, flat: true });
  },
  int(i, t) { // manto comprido
    dress(i, t, pair(poly([9.6, 4.6], [5, 8], [0.8, 20.6], [7.4, 24], [10.4, 13])), { base: -0.3 });
    dress(i, t, COAT, { bevel: 2.4 }).add(both(COAT, join(seg(12, 19, 10, 30, 0.4), seg(20, 19, 22, 30, 0.4))), t.mat, { base: 1.1, flat: true });
    i.add(both(COAT, join(poly([13.4, 5], [18.6, 5], [17.4, 30], [14.6, 30]), box(16, 29, 40, 2))), t.trim, { base: 2.9, bevel: 1.2 }).add(both(COAT, box(16, 17.6, 40, 2.2)), t.trim, { base: 2.4, flat: true }).add(pair(seg(1.8, 20.8, 7, 23.4, 1)), t.trim, { base: 3, flat: true });
  },
  strDex(i, t) { // colete sem manga
    const body = cut(poly([10, 4], [22, 4], [23.4, 9], [25.4, 13], [24.6, 28], [7.4, 28], [6.6, 13], [8.6, 9]), NECK);
    dress(i, t, body, { bevel: 2.4 }).add(pair(ringOf(poly([8.4, 3.4], [6.8, 12], [4, 12], [4, 3]), 0.01)), t.trim, { base: 3, flat: true }).add(both(body, join(seg(16, 7, 16, 28, 0.5), box(16, 26.8, 40, 2))), t.zip ? 'silver' : t.trim, { base: 2.9, flat: true }).add(pair(seg(10.4, 4.4, 7.4, 13, 0.9)), t.trim, { base: 2.9 });
    if (t.muscles) i.add(both(body, join(arc(12, 11.4, 4, 0.45, 0.1, 2.6), arc(20, 11.4, 4, 0.45, 0.5, 3), box(16, 20, 11, 0.8), box(16, 23.4, 9, 0.8))), 'bronze', { base: 1.1, flat: true });
  },
  strInt(i, t) { // couraça com ombreiras grandes e saiote
    i.add(many([[9, 27, 4.6, 7, 1, 0.14], [14, 28, 4.6, 7, 1, 0.04], [18, 28, 4.6, 7, 1, -0.04], [23, 27, 4.6, 7, 1, -0.14]], box), t.trim, { base: 2.5, bevel: 1.5 });
    const body = cut(poly([9, 5], [23, 5], [25, 11], [23.4, 25], [8.6, 25], [7, 11]), NECK);
    dress(i, t, body, { bevel: 2.6 });
    if (t.tabard) i.add(both(body, box(16, 16, 9.4, 40)), t.tabard, { base: 3.7, bevel: 1.2 });
    dress(i, t, pair(oval(5.8, 9.4, 5.2, 5.2)), { base: 0.3 }).add(pair(arc(5.8, 9.4, 4.6, 0.65, 0.2, 2.9)), t.trim, { base: 3, flat: true });
    i.add(both(body, box(16, 23.6, 40, 2.2)), t.trim, { base: 3, bevel: 1 });
  },
  dexInt(i, t) { // casaco aberto
    dress(i, t, pair(poly([9.4, 4.4], [5, 7], [1.8, 20], [6.6, 22], [10, 12])), { base: -0.3 });
    const body = both(COAT, t.ragged ? tattered(25, 4) : () => -1);
    dress(i, t, body).add(both(body, poly([14.4, 7], [17.6, 7], [19, 30], [13, 30])), t.trim, { base: 1.4, flat: true }).add(pair(poly([12, 3.4], [8, 4.6], [11, 14], [15, 10.4])), t.mat, { base: (t.base ?? 2.7) + 0.9, bevel: 1.3 });
    if (t.scarf) i.add(join(oval(16, 6, 7, 3), seg(20, 7, 21.4, 17, 1.7)), t.scarf, { base: 3 });
  }
};
const EMBLEM = { str: [16, 15.4, 2.2], dex: [11.6, 15.4, 1.9], int: [16, 12, 2.1], strDex: [16, 13, 2.2], strInt: [16, 14.6, 2.3], dexInt: [10.6, 20, 1.9] };

const pieces = {
  chest(i, t, family) {
    CHESTS[family](i, t);
    const all = (x, y) => (i.px.has(Math.floor(y) * 32 + Math.floor(x)) ? -1 : 1);
    veins(i, t, all, [[9, 20, 13, 17], [23, 20, 19, 17], [10, 25, 14, 22], [22, 25, 18, 22], [5, 9, 9, 12], [27, 9, 23, 12]]);
    if (t.pockets) i.add(pair(box(11, 21.4, 5, 4.6, 0.6)), t.mat, { base: 3.4, bevel: 1.2 }).add(pair(box(11, 19.8, 5, 1)), t.trim, { base: 2.6, flat: true });
    if (t.studs) i.add(pair(many([[9.4, 18, 0.7], [9.8, 24, 0.7], [6, 8, 0.8], [13, 7, 0.7]], disc)), t.studs, { base: 4, flat: true });
    if (t.pistons) i.add(pair(join(seg(9.6, 12, 11, 25, 1), seg(13, 21, 13, 27, 0.7))), t.pistons, { base: 3.3, bevel: 1 });
    if (t.straps) i.add(both(all, join(seg(9, 5, 23.6, 24, 0.9), box(16, 22, 17, 1.8))), t.straps, { base: 2.8, flat: true }).add(box(16, 22, 3, 2.8, 0.4), 'silver', { base: 3.4, flat: true });
    if (t.bands) i.add(both(all, join(box(16, 20, 40, 1.9), box(16, 9.4, 40, 1.2))), t.trim, { base: 3.6, flat: true });
    if (t.fur) i.add(join(oval(16, 5.4, 8, 3.4)), 'sand', { base: 3.2, shade: (x, y) => Math.sin(x * 2 + y * 3) * 0.8 }).add(oval(16, 4.2, 4.2, 1.9), 'dark', { base: 0.6, flat: true });
    if (t.belt) i.add(both(all, box(16, 18, 20, 2.2)), t.trim, { base: 2.6, flat: true }).add(ringOf(box(16, 18, 4, 3.2), 0.6), 'gold', { base: 3.6, flat: true });
    if (t.lapel && family === 'int') i.add(pair(poly([12, 4], [9.6, 5], [11.6, 14], [15.6, 9])), 'white', { base: 4.2, bevel: 1.2 }).add(pair(seg(11.8, 14, 15.6, 9.4, 0.35)), 'silver', { base: 2, flat: true });
    t.mark(i, ...EMBLEM[family]);
  },
  head(i, t) {
    if (t.head) return t.head(i);
    // capuz: a dobra, o escuro de dentro e o que houver lá
    const peak = t.pointed ? poly([6, 15], [10, 7], [21, 0.6], [23, 6], [26, 15], [27.4, 27], [22, 30], [10, 30], [4.6, 27]) : join(disc(16, 14, 11), poly([5.2, 13], [26.8, 13], [28, 26], [23, 30], [9, 30], [4, 26]));
    dress(i, t, both(peak, t.ragged ? tattered(25.6, 4) : () => -1), { bevel: 2.8 });
    i.add(oval(16, 16.6, 8.2, 9), t.trim, { base: 2.7, bevel: 1.3 }).add(oval(16, 17, 6.9, 7.7), 'dark', { base: 0.5, flat: true });
    if (t.face) t.face(i); else i.add(join(oval(13, 16.6, 1.5, 1), oval(19, 16.6, 1.5, 1)), t.eyes ?? 'sand', { base: 4.2, flat: true });
    if (t.scarf) i.add(oval(16, 25, 9, 3.4), t.scarf, { base: 3 });
    if (!t.face) t.mark(i, 16, 6.4, 1.35);
    return i;
  },
  gloves(i, t, family) {
    const plated = family === 'str';
    const hand = (dx, dy, k) => {
      const at = (shape) => (x, y) => shape(k * (x - 16 - dx) + 16, y - dy);
      const fingers = at(join(seg(11.6, 14, 10.4, 6.6, 1.5), seg(14.6, 13, 14.2, 4.6, 1.55), seg(17.6, 13, 18, 5, 1.55), seg(20.4, 14, 21.6, 7.4, 1.45), seg(21, 18.6, 25.4, 14, 1.7)));
      const palm = at(box(16, 16.4, 11.6, 9.4, 2.4)), cuff = at(poly([10.4, 20], [21.6, 20], [plated ? 24.4 : 22.6, 28], [plated ? 7.6 : 9.4, 28]));
      dress(i, t, both(cuff, t.ragged ? at(tattered(23.4, 4)) : () => -1), { base: -0.2 }); dress(i, t, fingers, { bevel: 1.4 }); dress(i, t, palm, { bevel: 2 });
      i.add(at(join(seg(13, 14.6, 13, 9, 0.3), seg(16, 14, 16.1, 8, 0.3), seg(19, 14.4, 19.4, 9, 0.3))), t.mat, { base: 0.8, flat: true });
      if (plated) i.add(at(join(box(16, 13, 11, 1), box(16, 17, 11, 1))), t.trim, { base: 2.8, flat: true });
      i.add(at(box(16, 20.8, 12, 2)), t.trim, { base: 3, bevel: 1 });
      if (!t.ragged) i.add(at(both(poly([10.4, 20], [21.6, 20], [plated ? 24.4 : 22.6, 28], [plated ? 7.6 : 9.4, 28]), box(16, 27.2, 40, 1.6))), t.trim, { base: 2.8, flat: true });
      if (t.fur) i.add(at(box(16, 26.6, 15, 3.6, 1.6)), 'sand', { base: 3.2, shade: (x, y) => Math.sin(x * 2 + y * 3) * 0.8 });
      if (t.veins) i.add(at(join(seg(12, 24, 20, 24, 0.45), seg(16, 17, 16, 20, 0.45))), t.veins, { base: 3.8, flat: true });
      if (t.bands) i.add(at(box(16, 24.2, 13, 1.5)), t.trim, { base: 3.8, flat: true });
      if (t.pistons) i.add(at(join(seg(12, 21, 12, 27, 0.8), seg(20, 21, 20, 27, 0.8))), t.pistons, { base: 3.4, flat: true });
    };
    hand(-5.4, -1.4, -1); // a de trás
    hand(5.2, 2, 1);
    t.mark(i, 21.2, 18.6, 1.4);
  },
  legs(i, t, family) {
    if (family === 'str') { // grevas: duas botas de placa
      for (const dx of [-7.2, 7.2]) {
        const at = (shape) => (x, y) => shape(x - dx, y);
        dress(i, t, at(poly([12, 10], [20, 10], [19.4, 24], [12.6, 24])), { bevel: 2.4 }); dress(i, t, at(poly([11.4, 23], [20.4, 23], [21.6, 30], [10.4, 30])), { base: -0.2 });
        i.add(at(join(box(16, 23.4, 9.4, 1.6), box(16, 17.6, 7.6, 1))), t.trim, { base: 2.9, flat: true }); dress(i, t, at(poly([10.8, 7], [16, 2], [21.2, 7], [19.6, 13], [12.4, 13])), { base: 0.4 });
        t.mark(i, 16 + dx, 8, 1.35);
        if (t.veins) i.add(at(seg(16, 14, 16, 22.4, 0.5)), t.veins, { base: 3.8, flat: true });
        if (t.pistons) i.add(at(join(seg(13.4, 14, 13.4, 22.4, 0.8), seg(18.6, 14, 18.6, 22.4, 0.8))), t.pistons, { base: 3.4, flat: true });
        if (t.studs) i.add(at(join(disc(13.6, 20.6, 0.6), disc(18.4, 20.6, 0.6))), t.studs, { base: 4, flat: true });
      }
      return;
    }
    const shape = both(poly([7.4, 2.6], [24.6, 2.6], [27.4, 29.6], [18.2, 29.6], [16, 12.6], [13.8, 29.6], [4.6, 29.6]), t.ragged ? tattered(25, 4) : () => -1);
    dress(i, t, shape, { bevel: 2.4 }).add(both(shape, join(seg(16, 5, 16, 12, 0.35), pair(seg(8.6, 7, 12, 8.4, 0.4)))), t.mat, { base: 0.9, flat: true });
    i.add(both(shape, box(16, 3.8, 40, 2.6)), t.trim, { base: 2.7, bevel: 1 }).add(box(16, 3.9, 3.4, 2.8, 0.4), family === 'dexInt' || family === 'dex' ? 'silver' : 'gold', { base: 3.2, flat: true });
    if (!t.ragged) i.add(both(shape, box(16, 28.8, 40, 1.8)), t.trim, { base: 2.6, flat: true });
    if (family === 'strDex' || family === 'strInt') dress(i, t, pair(box(9.6, 17.4, 6.4, 6, 2)), { base: 0.6, bevel: 1.6 }).add(pair(ringOf(box(9.6, 17.4, 6.4, 6, 2), 0.4)), t.trim, { base: 2.7, flat: true });
    if (t.pockets) i.add(pair(box(8.4, 11.4, 4, 4, 0.5)), t.mat, { base: 3.4, bevel: 1 });
    if (t.bands) i.add(both(shape, box(16, 24.4, 40, 1.7)), t.trim, { base: 3.7, flat: true });
    if (t.straps) i.add(both(shape, seg(5, 11, 14, 13.6, 0.9)), t.straps, { base: 2.8, flat: true });
    if (t.zip) i.add(pair(seg(6.4, 19, 5.6, 27, 0.4)), 'silver', { base: 3.4, flat: true });
    veins(i, t, shape, [[7, 23, 11, 21], [25, 23, 21, 21], [9, 8, 9, 13], [23, 8, 23, 13]]);
    t.mark(i, 22.4, 17.4, 1.5);
  }
};

// theme: a linha da base (Cavaleiro, Hacker...). piece: chest, head, gloves ou legs
export function armour(theme, family, piece) {
  const look = THEMES[theme];
  const i = new Icon();
  pieces[piece](i, look, family);
  if (look.glow) { const { px } = i; i.glow((x, y) => { let best = 9; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const u = Math.floor(x) + dx; if (u >= 0 && u < 32 && px.has((Math.floor(y) + dy) * 32 + u)) best = Math.min(best, Math.hypot(dx, dy)); } return best; }, look.glow, 4, 0.7); }
  return i;
}
export const ARMOUR_THEMES = Object.keys(THEMES);
