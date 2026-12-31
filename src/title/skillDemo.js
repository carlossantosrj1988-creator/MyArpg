// O palco da seleção: o personagem anda, e os inimigos levam a pior. Só desenho; as regras de dano virão depois.
const LENGTH = { slash: 1, stray: 1.1, boomerang: 1.3, meteor: 1.2, rift: 1.7 };
const HITS = { slash: [0.42, 0.46, 0.5], stray: [0.3, 0.45, 0.6], boomerang: [0.32, 0.42, 0.52], meteor: [0.6, 0.62, 0.64], rift: [1.2, 1.2, 1.2] };
const RETURN = 1.1; // segundos até o inimigo voltar
// Espectro de armadura velha, 14 x 22
const FOE = [
  '.....oooo.....', '....ohhhho....', '...ohhhhhho...', '...ohkkkkho...', '...okekkeko...', '...okkkkkko...', '....okkkko....',
  '..ooommmmooo..', '.ohhommmmohho.', '.ohmodmmdomho.', '.oddommmmoddo.', '..oododdodoo..', '..okoddddoko..', '..okommmmoko..',
  '.obo.oddo.obo.', '.obo.oddo.obo.', '..o.oddddo.o..', '....odoodo....', '....odoodo....', '...ooo..ooo...', '..............', '..............'
].slice(0, 20);
const PAINT = { o: '#0c0a16', h: '#8a94a8', m: '#5c6478', d: '#383e52', k: '#14101e', e: '#ff4a3c', b: '#c8c0a8' };
const clamp = (value) => Math.min(1, Math.max(0, value));

export class SkillDemo {
  constructor(sound) {
    this.sound = sound;
    this.sparks = [];
    this.fallen = [-9, -9, -9]; // quando cada inimigo caiu
  }

  // box: { x, y, w, h } da cena; ground: linha do chão
  place(box, ground) {
    this.box = box;
    this.ground = ground;
    this.home = box.x + box.w * 0.24;
    this.targets = [0.56, 0.72, 0.88].map((at) => Math.round(box.x + box.w * at));
  }

  use(skill, time) {
    this.skill = skill;
    this.began = time;
    this.hit = 0;
    this.sounded = false;
    this.fallen = this.fallen.map(() => -9);
  }

  get busy() { return Boolean(this.skill); }

  // Onde o personagem está e que quadro mostrar
  pose(time) {
    const { skill, home } = this;
    if (!skill) {
      const pace = this.box.w * 0.13;
      const cycle = (time * 0.16) % 1;
      const right = cycle < 0.5;
      return { x: home + (right ? cycle * 4 - 1 : 3 - cycle * 4) * pace, right, name: 'walk', frame: time * 1.1 % 1 };
    }
    const t = (time - this.began) / LENGTH[skill];
    if (skill === 'slash') {
      const middle = this.targets[1] - 8;
      const go = t < 0.25 ? t / 0.25 : t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
      return { x: home + (middle - home) * clamp(go), right: true, name: t < 0.2 ? 'walk' : 'strike', frame: clamp((t - 0.2) / 0.6) * 0.99, lift: Math.sin(clamp(go) * Math.PI) * 14 };
    }
    return { x: home, right: true, name: skill === 'boomerang' ? 'throw' : 'cast', frame: clamp(t) * 0.99 };
  }

  burst(x, y, colors, amount, power = 1) {
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (12 + Math.random() * 42) * power;
      this.sparks.push({ x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed - 22, life: 0.3 + Math.random() * 0.4, color: colors[i % colors.length], size: Math.random() < 0.3 ? 2 : 1 });
    }
  }

  update(time, delta) {
    this.sparks = this.sparks.filter((spark) => {
      spark.x += spark.dx * delta;
      spark.y += spark.dy * delta;
      spark.dy += 130 * delta;
      return (spark.life -= delta) > 0;
    });
    const { skill } = this;
    if (!skill) return;
    const t = time - this.began;
    if (!this.sounded && t > (skill === 'meteor' ? 0.1 : 0.2)) { this.sounded = true; this.sound.skill(skill); }
    while (this.hit < 3 && t >= HITS[skill][this.hit]) {
      const x = skill === 'rift' ? this.targets[1] : this.targets[this.hit];
      if (this.hit === 0 && (skill === 'meteor' || skill === 'rift')) {
        this.burst(this.targets[1], this.ground - 8, skill === 'meteor' ? ['#ffffff', '#ffe14a', '#ff8a3c', '#ff2e6a'] : ['#ffffff', '#c98aff', '#9a4bff', '#ff3fd0'], 46, 1.7);
        this.shakeUntil = time + 0.2;
      }
      this.fallen[this.hit] = time;
      this.burst(x, this.ground - 8, ['#8a94a8', '#383e52', '#c8c0a8', '#ff4a3c'], 14);
      this.sound.pop();
      this.hit++;
    }
    if (t >= LENGTH[skill]) this.skill = null;
  }

  shaking(time) { return time < (this.shakeUntil ?? 0); }

  drawTargets(c, time) {
    this.targets.forEach((place, i) => {
      const since = time - this.fallen[i];
      if (since < RETURN) return;
      let x = place;
      let rise = 0;
      const shown = clamp((since - RETURN) / 0.4); // volta surgindo do chão
      let y = this.ground - 19 - Math.round(Math.sin(time * 1.8 + i * 1.3) + 1) / 2;
      if (this.skill === 'rift') {
        const pull = clamp((time - this.began - 0.45) / 0.7) ** 2;
        x += (this.targets[1] - x) * pull;
        rise = pull * 14;
      }
      y -= rise;
      c.fillStyle = 'rgba(4, 2, 16, .35)';
      c.fillRect(Math.round(x - 6), this.ground, 12, 2);
      const buried = Math.round((1 - shown) * FOE.length);
      FOE.slice(0, FOE.length - buried).forEach((line, row) => [...line].forEach((key, column) => {
        if (!PAINT[key]) return;
        c.fillStyle = PAINT[key];
        c.fillRect(Math.round(x - 7 + column), Math.round(y + buried + row), 1, 1);
      }));
    });
  }

  drawEffects(c, time, hero) {
    const { skill, targets, ground } = this;
    const dot = (x, y, size, color) => { c.fillStyle = color; c.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size); };
    const t = time - this.began;
    if (skill === 'slash' && t > 0.36 && t < 0.72) {
      const p = (t - 0.36) / 0.36;
      for (let i = 0; i < 90; i++) {
        const at = i / 90;
        if (at > p * 1.8 || at < p * 1.8 - 0.9) continue;
        const angle = -2.6 + at * 5.6;
        for (let band = 0; band < 5; band++) dot(hero.x + Math.cos(angle) * (34 - band * 1.6), ground - 14 + Math.sin(angle) * (19 - band * 1.4), 2, ['#ff2e6a', '#ff5a6e', '#ffb0b8', '#ffffff', '#ffffff'][band]);
      }
    }
    if (skill === 'stray' && t > 0.18 && t < 0.78) {
      const path = [[this.home + 12, ground - 20], ...targets.map((x, i) => [x, ground - (i % 2 ? 14 : 6)]), [targets[2] + 6, ground - 70]];
      const travel = (t - 0.18) / 0.15;
      for (let back = 0; back < 12; back++) {
        const at = travel - back * 0.07;
        const step = Math.floor(at);
        if (at < 0 || step >= path.length - 1) continue;
        const [a, b] = [path[step], path[step + 1]];
        dot(a[0] + (b[0] - a[0]) * (at - step), a[1] + (b[1] - a[1]) * (at - step), back < 2 ? 4 : back < 7 ? 2 : 1, back < 2 ? '#ffffff' : '#21e6ff');
      }
    }
    if (skill === 'boomerang' && t > 0.22 && t < 1.12) {
      const p = (t - 0.22) / 0.9;
      const x = this.home + 10 + Math.sin(p * Math.PI) * (this.box.x + this.box.w - this.home - 14);
      const y = ground - 13 - Math.sin(p * Math.PI * 2) * 7;
      for (let i = -9; i <= 9; i++) {
        const spin = t * 26;
        dot(x + Math.cos(spin) * i, y + Math.sin(spin) * i * 0.8, 2, i < -5 ? '#d79a2b' : '#ffffff');
        if (i % 3 === 0) dot(x + Math.cos(spin - 0.8) * i, y + Math.sin(spin - 0.8) * i * 0.8, 1, '#8ad8ff');
      }
    }
    if (skill === 'meteor' && t > 0.12 && t < 0.6) {
      const p = (t - 0.12) / 0.48;
      const top = this.box.y;
      for (let i = 10; i >= 0; i--) {
        const at = p - i * 0.035;
        if (at < 0) continue;
        dot(targets[1] - 60 * (1 - at), top + (ground - 8 - top) * at, Math.max(2, 13 - i), ['#fff2b0', '#ffe14a', '#ffb43c', '#ff8a3c', '#ff5a3c', '#ff2e6a'][Math.min(5, i >> 1)]);
      }
    }
    if (skill === 'rift' && t > 0.2 && t < 1.22) {
      const size = clamp((t - 0.2) / 0.3) * (1 - clamp((t - 1.08) / 0.14));
      const y = ground - 26;
      for (let row = -18; row <= 18; row++) {
        const half = Math.sqrt(Math.max(0, 1 - (row / 18) ** 2)) * 8 * size + Math.sin(row * 1.7 + t * 22);
        if (half < 1) continue;
        for (const [extra, color] of [[3, '#9a4bff'], [1, '#ff3fd0'], [-1, '#0a0418']]) {
          const w = Math.max(0, half + extra);
          c.fillStyle = color;
          c.fillRect(Math.round(targets[1] - w), y + row, Math.round(w * 2), 1);
        }
      }
      for (let i = 0; i < 16; i++) { // tudo escorre para dentro
        const near = (t * 1.6 + i / 16) % 1;
        const angle = i * 2.4 + near * 3;
        dot(targets[1] + Math.cos(angle) * 40 * (1 - near), y + Math.sin(angle) * 24 * (1 - near), 1, i % 2 ? '#ffffff' : '#c98aff');
      }
    }
    for (const { x, y, color, size } of this.sparks) dot(x, y, size, color);
  }
}
