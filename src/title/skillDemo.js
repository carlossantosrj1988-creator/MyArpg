// O palco das habilidades: o personagem usa cada uma no vento, com os efeitos de quem acertou alguém. Só desenho.
import { drawRunes } from '../ui/fireRunes.js';

const RUNE = { halo: '#e8581a', ink: '#ffe890', glow: '#ffffff', tip: '#ffffff', ash: '#ffb02a' };
const LENGTH = { double: 0.8, elemental: 0.85, multi: 0.8, pira: 1.25, lingua: 2.6, manto: 1.9 };
const FIRE = ['#fff4c0', '#ffe14a', '#ff8a2a', '#e8401a', '#8a1e10'];
const ELEMENTS = [
  { name: 'FOGO', colors: ['#fff2b0', '#ffe14a', '#ff8a3c', '#ff2e1a'] },
  { name: 'GELO', colors: ['#ffffff', '#d8f8ff', '#6fd8e8', '#3a7ae0'] },
  { name: 'RAIO', colors: ['#ffffff', '#fff0b0', '#ffe14a', '#9a7bff'] }
];
const STEEL = ['#ffffff', '#e8f0ff', '#9aa8c8', '#ff5a6e'];
const SHOT = ['#ffffff', '#b8f8ff', '#21e6ff', '#1a7ab8'];
const LENGTH_FIRE = new Set(['pira', 'lingua', 'manto']);
const clamp = (value) => Math.min(1, Math.max(0, value));

export class SkillDemo {
  constructor(sound) {
    this.sound = sound;
    this.sparks = [];
    this.rings = [];
    this.element = 0;
    this.uses = 0;
  }

  // box: { x, y, w, h } da cena; ground: linha do chão
  place(box, ground) {
    this.box = box;
    this.ground = ground;
    this.home = Math.round(box.x + box.w * 0.27);
  }

  use(skill, time) {
    if (skill !== this.last) { this.uses = 0; this.rings = []; this.sparks = []; }
    this.last = this.skill = skill;
    this.began = time;
    this.step = 0;
    this.uses++;
    this.gun = skill in { multi: 1, pira: 1, lingua: 1 } || (skill === 'elemental' && this.uses % 4 > 1); // a elemental mostra os dois lados
    if (skill === 'elemental') this.element = (this.element + 1 + Math.floor(Math.random() * 2)) % 3;
    const { home, box, ground } = this;
    const far = box.x + box.w;
    this.aim = { x: this.gun ? Math.round(home + (far - home) * 0.66) : home + 31, y: ground - 17 };
    this.ends = [0.5, 0.78, 0.62, 0.9, 0.7].map((at, i) => ({ x: Math.round(home + (far - home) * at), y: ground - 4 - [30, 20, 12, 27, 5][i] }));
  }

  stop() { this.skill = null; this.sparks = []; this.rings = []; }
  get busy() { return Boolean(this.skill); }

  // Onde o personagem está e que quadro mostrar
  pose(time) {
    const x = this.home;
    if (!this.skill) return { x, right: true, name: 'stand', frame: (time * 0.16) % 1 };
    const t = (time - this.began) / LENGTH[this.skill];
    if (this.skill === 'manto') return { x, right: true, name: 'stand', frame: (time * 0.5) % 1 };
    if (this.skill === 'lingua') return { x, right: true, name: 'cast', frame: 0.4 + Math.sin(time * 3) * 0.05 };
    if (this.gun) return { x: x - (t > 0.25 && t < 0.4 ? 1 : 0), right: true, name: 'cast', frame: 0.25 + clamp(t) * 0.5 };
    // Dois golpes: o movimento do corpo roda duas vezes
    const swing = this.skill === 'double' ? (t < 0.5 ? t * 2 : (t - 0.5) * 2) : t * 1.2;
    return { x: x + Math.round(Math.sin(clamp(t) * Math.PI) * 5), right: true, name: 'strike', frame: clamp(swing) * 0.99 };
  }

  burst(x, y, colors, amount, power = 1) {
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (12 + Math.random() * 42) * power;
      this.sparks.push({ x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed - 16, life: 0.2 + Math.random() * 0.35, color: colors[i % colors.length], size: Math.random() < 0.3 ? 2 : 1 });
    }
  }

  // Momentos em que algo acontece, em segundos
  get beats() {
    if (this.skill === 'double') return [0.2, 0.56];
    if (this.skill === 'pira') return [0.22];
    if (this.skill === 'lingua') return [0.12, 0.9, 1.7];
    if (this.skill === 'manto') return [0.1];
    if (this.skill === 'elemental') return this.gun ? [0.2, 0.36] : [0.3];
    return [0.2, 0.3, 0.32, 0.34, 0.37, 0.4];
  }

  beat(index, time) {
    const { aim, ends } = this;
    if (this.skill === 'double') {
      this.burst(aim.x, aim.y, STEEL, 16);
      this.sound.skill('double');
      this.shakeUntil = time + 0.06;
    } else if (this.skill in { pira: 1, lingua: 1, manto: 1 }) {
      if (this.skill === 'pira') this.burst(aim.x, this.ground - 4, FIRE, 24, 1.1);
      if (!index) this.sound.skill('fire');
    } else if (this.skill === 'elemental' && this.gun && !index) this.sound.skill('shot');
    else if (this.skill === 'elemental') {
      const { colors } = ELEMENTS[this.element];
      this.burst(aim.x, aim.y, colors, 26, 1.3);
      this.rings.push({ x: aim.x, y: this.ground - 2, at: time, colors, element: this.element });
      this.sound.skill(['fire', 'ice', 'bolt'][this.element]);
      this.shakeUntil = time + 0.09;
    } else if (!index) this.sound.skill('volley');
    else this.burst(ends[index - 1].x, ends[index - 1].y, SHOT, 9, 0.8);
  }

  update(time, delta) {
    this.sparks = this.sparks.filter((spark) => {
      spark.x += spark.dx * delta;
      spark.y += spark.dy * delta;
      spark.dy += 110 * delta;
      return (spark.life -= delta) > 0;
    });
    this.rings = this.rings.filter(({ at }) => time - at < 0.5);
    if (!this.skill) return;
    const t = time - this.began;
    while (this.step < this.beats.length && t >= this.beats[this.step]) this.beat(this.step++, time);
    if (t >= LENGTH[this.skill]) this.skill = null;
  }

  shaking(time) { return time < (this.shakeUntil ?? 0); }

  drawEffects(c, time) {
    const dot = (x, y, size, color) => { c.fillStyle = color; c.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size); };
    const { skill, home, ground } = this;
    const t = time - this.began;
    for (const ring of this.rings) this.drawRing(dot, ring, (time - ring.at) / 0.5);
    if (skill === 'double') {
      this.slash(dot, home + 16, ground - 18, (t - 0.1) / 0.2, 1, STEEL);
      this.slash(dot, home + 16, ground - 18, (t - 0.46) / 0.2, -1, STEEL);
    }
    if (skill === 'elemental') {
      const { colors } = ELEMENTS[this.element];
      if (this.gun) this.bolt(dot, this.aim, (t - 0.18) / 0.18, colors);
      else this.slash(dot, home + 16, ground - 18, (t - 0.16) / 0.24, 1, colors);
    }
    if (skill === 'multi') this.ends.forEach((end, i) => this.bolt(dot, end, (t - 0.18) / (this.beats[i + 1] - 0.18), SHOT));
    if (skill === 'pira') this.pyre(dot, t);
    if (skill === 'lingua') this.tongue(dot, t);
    if (skill === 'manto') this.mantle(dot, t);
    if (this.gun && skill && !LENGTH_FIRE.has(skill) && t > 0.16 && t < 0.24) {
      const colors = skill === 'multi' ? SHOT : ELEMENTS[this.element].colors;
      for (let i = 0; i < 9; i++) dot(home + 19 + Math.random() * 9, ground - 27 + Math.random() * 7 - 3, 1 + (i % 2), colors[i % 3]);
    }
    for (const { x, y, color, size } of this.sparks) dot(x, y, size, color);
  }

  flame(dot, x, y, tall, t, seed, wide = 3) {
    for (let h = 0; h < tall; h += 1.5) { const k = h / tall; dot(x + Math.sin(h * 0.35 - t * 13 + seed) * 1.8 * k, y - h, Math.max(1, Math.round(wide * (1 - k))), FIRE[Math.min(4, Math.floor(k * 5))]); }
  }
  // PIRA: as chamas nascem embaixo do alvo e ele fica queimando
  pyre(dot, t) {
    const grow = clamp((t - 0.2) / 0.14) * clamp((1.25 - t) / 0.25);
    if (grow <= 0) return;
    for (let i = 0; i < 13; i++) { const way = i / 13 * Math.PI * 2; this.flame(dot, this.aim.x + Math.cos(way) * 13 * grow, this.ground + 1 + Math.sin(way) * 3, (17 + Math.sin(t * 15 + i * 2) * 8) * grow * (1.5 - Math.abs(Math.cos(way)) * 0.6), t, i, 5); }
  }
  // FEIXE SOLAR: começa fino, com foguinho na borda, e vai ficando largo e maluco
  tongue(dot, t) {
    const from = this.home + 19, y = this.ground - 27, reach = (this.box.x + this.box.w - from - 8) * clamp((t - 0.1) / 0.14), c = clamp((t - 0.35) / 1.9);
    if (reach <= 0 || t > 2.5) return;
    const half = 1.5 + c * 5.5, bend = (d) => (Math.sin(d * 0.1 - t * 13) * 3 + Math.sin(d * 0.24 - t * 23) * 1.5) * c * c * clamp(d / 40);
    for (let d = 0; d < reach; d += 1.5) for (const side of [-1, 1]) {
      const tall = Math.max(0, Math.sin(d * 0.42 - t * 15 + side) * 0.6 + Math.sin(d * 0.17 - t * 9 - side * 2) * 0.4 + Math.sin(d * 0.74 - t * 27) * 0.5 * c + 0.15 + c * 0.35) * (2.5 + c * 7.5);
      for (let h = 0; h < tall; h += 1.2) dot(from + d + h * 0.8, y + bend(d) + side * (half + h), 1, FIRE[h < tall * 0.3 ? 2 : h < tall * 0.7 ? 3 : 4]);
    }
    const room = clamp((c - 0.12) / 0.2);
    for (const [layer, wide] of [[0, 1], [1, 0.84], [2, 0.35 + room * 0.39], ...(room ? [[3, room * 0.6]] : [])]) for (let d = 0; d < reach; d += 1.5) {
      const flow = ((Math.floor(d / 5 - t * 22) % 4) + 4) % 4;
      dot(from + d, y + bend(d), Math.max(1, Math.round(half * 2 * wide)), layer === 0 ? FIRE[3] : layer === 1 ? FIRE[[2, 1, 2, 3][flow]] : layer === 3 ? flow % 2 ? '#86180c' : '#6e120c' : FIRE[0]);
    }
    drawRunes((d, side, tone, size) => dot(from + d, y + bend(d) + side, size, RUNE[tone]), { t, from: 7, to: reach - 5, power: c, tall: half * 0.56, grain: 1, speed: 12 });
    const sun = 3 + c * 3;
    for (const [grow, color] of [[1.3, 3], [1, 1], [0.5, 0]]) for (let i = 0; i < 12; i++) dot(from - 1 + Math.cos(i / 12 * Math.PI * 2) * sun * grow * 0.5, y + Math.sin(i / 12 * Math.PI * 2) * sun * grow * 0.5, Math.max(1, Math.round(sun * grow * 1.1)), FIRE[color]); // redondo
  }
  // MANTO ARDENTE: o fogo em volta dela
  mantle(dot, t) {
    const grow = clamp(t / 0.25) * clamp((1.9 - t) / 0.25), x = this.home;
    for (let i = 0; i < 26; i++) { const way = i / 26 * Math.PI * 2 + t * 0.8; this.flame(dot, x + Math.cos(way) * 31 * grow, this.ground + Math.sin(way) * 7 * grow, (11 + Math.sin(t * 13 + i * 2) * 5) * grow, t, i, 4); }
    for (let i = 0; i < 5; i++) this.flame(dot, x - 8 + i * 4, this.ground - 2, (24 + Math.sin(t * 14 + i * 3) * 9) * grow, t, i, 3);
  }

  // Corte em meia-lua na frente dele. way: 1 desce, -1 sobe
  slash(dot, x, y, p, way, colors) {
    if (p <= 0 || p >= 1.5) return;
    for (let i = 0; i < 64; i++) {
      const at = i / 63;
      if (at > p * 1.6 || at < p * 1.6 - 0.75) continue;
      const angle = (-1.35 + at * 2.7) * way;
      const thick = Math.sin(at * Math.PI) * 5;
      for (let band = 0; band <= thick; band++) dot(x + Math.cos(angle) * (19 - band), y + Math.sin(angle) * (21 - band), 2, colors[Math.min(3, Math.floor(band * 0.8))]);
    }
  }

  bolt(dot, end, p, colors) {
    if (p <= 0 || p >= 1) return;
    const from = { x: this.home + 20, y: this.ground - 27 };
    for (let i = 7; i >= 0; i--) {
      const at = p - i * 0.045;
      if (at > 0) dot(from.x + (end.x - from.x) * at, from.y + (end.y - from.y) * at, i < 2 ? 3 : i < 5 ? 2 : 1, colors[Math.min(3, i >> 1)]);
    }
  }

  // A área é 360 graus em volta do alvo; no chão, vista de lado, vira uma elipse
  drawRing(dot, { x, y, colors, element }, p) {
    const reach = 30 * Math.min(1, p * 2.2);
    const count = 54;
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2;
      const px = x + Math.cos(angle) * reach;
      const py = y + Math.sin(angle) * reach * 0.3;
      if (p < 0.75 || i % 2) dot(px, py, p < 0.5 ? 2 : 1, colors[p < 0.25 ? 0 : p < 0.5 ? 1 : 2]);
      if (i % 3 || p > 0.8) continue;
      const tall = (1 - p) * (8 + (i * 7) % 11);
      if (element === 0) for (let h = 0; h < tall; h += 2) dot(px + Math.sin(h + p * 20) * 1.2, py - h, h < tall / 2 ? 2 : 1, colors[Math.min(3, 1 + Math.floor(h / tall * 3))]); // línguas de fogo
      else if (element === 1) for (let h = 0; h < tall; h++) dot(px, py - h, h < tall / 2 ? 2 : 1, colors[h < tall / 2 ? 2 : 0]); // cacos de gelo
      else if (i % 6 === 0) for (let h = 0; h < tall * 1.6; h += 2) dot(px + ((h + i + Math.floor(p * 12)) % 3 - 1) * 2, py - h, 1, colors[h % 4 ? 0 : 2]); // faíscas
    }
  }
}
