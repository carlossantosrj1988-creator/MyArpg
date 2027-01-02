import { SHEETS, SHEET_SIZE, paintSheets } from './fxSheets.js';
import { getMainDamage } from './CriticalArt.js';

const KEY = 'skill-fx';
const SCALE = 2; // como os personagens
const MOST = 120; // desenhos ao mesmo tempo. Passou disso, o mais velho dá o lugar
const SPLIT = ['gold', 'cyan', 'violet', 'lime']; // cada tiro do Tiros Múltiplos de uma cor
const ELEMENTS = ['fire', 'cold', 'lightning'];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Cada golpe que acerta mostra alguma coisa. É só desenho: não muda área, dano nem tempo, e fica embaixo das marcas de perigo.
// Uma folha só e peças reaproveitadas: dá para encher a tela sem pesar.
export class SkillFx {
  constructor(scene) {
    Object.assign(this, { scene, free: [], live: [], shots: [], turn: 0 });
    this.paint();
    scene.events.on('update', this.update, this);
    scene.events.once('shutdown', () => { scene.events.off('update', this.update, this); });
  }

  // Uma vez só, e a folha vale para as próximas fases
  paint() {
    const { textures } = this.scene;
    if (textures.exists(KEY)) return;
    const texture = textures.createCanvas(KEY, SHEET_SIZE.width, SHEET_SIZE.height);
    for (const name of paintSheets(texture.context, (frame, x, y, w, h) => texture.add(frame, 0, x, y, w, h))) void name;
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  // kind: a versão. time: ms do começo ao fim. follow: anda junto com alguém
  play(name, kind, x, y, { time = 320, scale = 1, angle = 0, flip = false, depth = 12, follow = null, alpha = 1 } = {}) {
    const sheet = SHEETS[name];
    if (this.live.length >= MOST) this.drop(this.live.shift());
    const view = this.free.pop() ?? this.scene.add.image(0, 0, KEY);
    view.setTexture(KEY, `${name}-${kind}-0`).setOrigin(sheet.x / sheet.w, sheet.y / sheet.h).setPosition(x, y).setScale(SCALE * scale, SCALE * scale * (flip ? -1 : 1)).setRotation(angle).setDepth(depth).setAlpha(alpha).setVisible(true);
    this.live.push({ view, prefix: `${name}-${kind}-`, frames: sheet.frames, frame: 0, age: 0, time, follow, dx: follow ? x - follow.x : 0, dy: follow ? y - follow.y : 0 });
  }
  drop({ view }) { view.setVisible(false); this.free.push(view); }

  update(time, delta) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const one = this.live[i];
      one.age += delta;
      if (one.age >= one.time) { this.drop(one); this.live.splice(i, 1); continue; }
      const frame = Math.floor(one.age / one.time * one.frames);
      if (frame !== one.frame) { one.frame = frame; one.view.setFrame(one.prefix + frame, false, false); }
      if (one.follow?.active) one.view.setPosition(one.follow.x + one.dx, one.follow.y + one.dy);
    }
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const { view, projectile, kind, seed } = this.shots[i];
      if (!projectile.active) { this.drop({ view }); this.shots.splice(i, 1); continue; }
      view.setPosition(projectile.x, projectile.y).setRotation(projectile.angleNow).setFrame(`shot-${kind}-${(Math.floor(time / 55) + seed) % SHEETS.shot.frames}`, false, false);
    }
  }

  // No corpo de quem levou: físico abre uma estrela, fogo explode, gelo rasga de dentro e vira caco, raio cai do céu
  hit(enemy, attack, critical) {
    const kind = attack.element ?? getMainDamage(attack);
    const scale = enemy.type.scale ?? 1;
    const area = attack.delivery === 'area';
    const big = (area ? 0.72 : 1) * (critical ? 1.3 : 1) * Math.min(1.5, scale);
    const [x, y] = [enemy.x + (Math.random() - 0.5) * 8, enemy.y - 14 * scale];
    if (ELEMENTS.includes(kind)) {
      this.play(kind, pick(['a', 'b']), x, kind === 'lightning' ? enemy.y + 8 : y, { time: { fire: 460, cold: 520, lightning: 400 }[kind], scale: big, flip: false });
      if (!area) this.play('mark', kind, enemy.x, enemy.y + 14, { time: 1400, depth: 5.4 });
      return;
    }
    const tone = attack.tone ?? (kind === 'chaos' ? 'chaos' : 'physical');
    this.play('hit', tone, x, y, { time: 300, scale: big * (attack.mode === 'melee' ? 1.1 : 1), angle: Math.floor(Math.random() * 4) * Math.PI / 2 });
  }

  shot(projectile, from) {
    const { attack } = projectile;
    const main = attack.element ?? getMainDamage(attack);
    let kind = ELEMENTS.includes(main) ? main : main === 'chaos' || attack.minion ? 'chaos' : 'gold';
    if (attack.split && kind === 'gold') { kind = SPLIT[this.turn++ % SPLIT.length]; projectile.attack = { ...attack, tone: kind }; }
    projectile.setAlpha?.(0); // a bolinha fica só como corpo
    const sheet = SHEETS.shot;
    const view = (this.free.pop() ?? this.scene.add.image(0, 0, KEY)).setTexture(KEY, `shot-${kind}-0`).setOrigin(sheet.x / sheet.w, sheet.y / sheet.h)
      .setPosition(projectile.x, projectile.y).setRotation(projectile.angleNow).setScale(SCALE * (attack.minion ? 0.7 : 1)).setDepth(11).setAlpha(1).setVisible(true);
    this.shots.push({ view, projectile, kind, seed: this.turn });
    if (from === this.scene.player) this.play('muzzle', kind, from.x + Math.cos(projectile.angleNow) * 24, from.y - 4 + Math.sin(projectile.angleNow) * 24, { time: 130, angle: projectile.angleNow, depth: 11.5, follow: from });
  }

  slash(from, angle, attack, back) {
    const kind = attack.element ?? getMainDamage(attack);
    this.play('slash', SHEETS.slash.kinds.includes(kind) ? kind : 'physical', from.x, from.y, { time: 230, angle, flip: back, scale: (attack.range + 14) / (38 * SCALE), follow: from });
  }

  field(x, y, radius, element) { this.play('field', element, x, y, { time: 420, depth: 8, scale: radius / (40 * SCALE) }); }

  // lit: pegou fogo. Se não pegou, só um sopro de brasa no chão
  pyre(enemy, lit, critical) {
    const scale = Math.min(1.9, enemy.type.scale ?? 1);
    this.play('pyre', 'a', enemy.x, enemy.y + enemy.type.radius - 2, { time: lit ? 620 : 240, scale: scale * (lit ? critical ? 1.45 : 1 : 0.4), follow: enemy, depth: 11.5, alpha: lit ? 1 : 0.7 });
    if (lit) this.play('mark', 'fire', enemy.x, enemy.y + 14, { time: 1600, depth: 5.4, scale: critical ? 1.5 : 1 });
  }

  // Backup: volta com uma explosão de luz
  rebirth({ x, y }) {
    this.play('field', 'lightning', x, y, { time: 700, depth: 8, scale: 1.5 });
    for (const [i, tone] of ['cyan', 'violet', 'gold'].entries()) this.play('hit', tone, x, y - 10, { time: 420 + i * 160, scale: 1.3 + i * 0.35, angle: i * Math.PI / 2 });
  }

  slam(x, y, radius) { this.play('slam', 'a', x, y, { time: 620, depth: 8.5, scale: radius / (40 * SCALE) }); }
}
