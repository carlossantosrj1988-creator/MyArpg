// O palco das habilidades: o personagem usa cada uma no vento, com os efeitos de quem acertou alguém. Só desenho.
const LENGTH = { double: 0.8, elemental: 0.85, multi: 0.8 };
const ELEMENTS = [
  { name: 'FOGO', colors: ['#fff2b0', '#ffe14a', '#ff8a3c', '#ff2e1a'] },
  { name: 'GELO', colors: ['#ffffff', '#d8f8ff', '#6fd8e8', '#3a7ae0'] },
  { name: 'RAIO', colors: ['#ffffff', '#fff0b0', '#ffe14a', '#9a7bff'] }
];
const STEEL = ['#ffffff', '#e8f0ff', '#9aa8c8', '#ff5a6e'];
const SHOT = ['#ffffff', '#b8f8ff', '#21e6ff', '#1a7ab8'];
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
    this.gun = skill === 'multi' || (skill === 'elemental' && this.uses % 4 > 1); // a elemental mostra os dois lados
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
    if (this.skill === 'elemental') return this.gun ? [0.2, 0.36] : [0.3];
    return [0.2, 0.3, 0.32, 0.34, 0.37, 0.4];
  }

  beat(index, time) {
    const { aim, ends } = this;
    if (this.skill === 'double') {
      this.burst(aim.x, aim.y, STEEL, 16);
      this.sound.skill('double');
      this.shakeUntil = time + 0.06;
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
    if (this.gun && skill && t > 0.16 && t < 0.24) {
      const colors = skill === 'multi' ? SHOT : ELEMENTS[this.element].colors;
      for (let i = 0; i < 9; i++) dot(home + 19 + Math.random() * 9, ground - 27 + Math.random() * 7 - 3, 1 + (i % 2), colors[i % 3]);
    }
    for (const { x, y, color, size } of this.sparks) dot(x, y, size, color);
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
