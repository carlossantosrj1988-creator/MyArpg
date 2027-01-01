import { PlaneRenderer } from './PlaneRenderer.js';
import { PixelScreen, inside } from './PixelScreen.js';
import { ArcadeSound } from './arcadeSound.js';
import { DamageMeter } from '../systems/DamageMeter.js';
import { textWidth } from './pixelFont.js';

const TONES = { physical: '#e8f0ff', fire: '#ff8a3c', cold: '#6fd8e8', lightning: '#fff0b0', chaos: '#c98aff' };
const FLIGHT = 0.22; // segundos do tiro até o alvo
const look = { line: '#6a7c98', side: '#263350', a: '#0e1524', b: '#0b1120' };
const show = (value) => (value >= 100 ? Math.round(value) : Math.round(value * 10) / 10).toLocaleString('pt-BR');

// Treino: ele bate num tronco sem parar e a tela mostra o dano saindo.
export class TrainingScreen extends PixelScreen {
  // attacks: AttackSystem do personagem. onDetails(): abre as contas. onBack(): volta à base
  constructor({ attacks, onDetails, onBack }) {
    super('training-screen');
    Object.assign(this, { attacks, onDetails, onBack });
    this.meter = new DamageMeter(attacks);
    this.sound = new ArcadeSound();
    this.numbers = [];
    this.flying = [];
    this.root.setAttribute('aria-label', 'Treino. O personagem ataca um tronco e a tela mede o dano por segundo.');
    this.open();
    PlaneRenderer.heroSheet({ poses: { walk: 8, strike: 10, cast: 6 }, turn: Math.PI - 1.15 })
      .then((hero) => { this.hero = hero; }).catch((error) => console.warn('Treino sem o boneco:', error));
  }

  arrange(width, height, wide) {
    const w = wide ? 118 : Math.min(width - 12, 230);
    const h = wide ? Math.min(86, height - 58) : 92;
    const x = wide ? width - w - 6 : Math.round((width - w) / 2);
    const buttonH = wide ? Math.min(22, Math.floor((height - h - 22) / 2)) : 28;
    const y = wide ? Math.max(6, Math.round((height - h - buttonH * 2 - 8) / 2)) : height - h - buttonH - 16;
    const half = Math.round(w / 2) - 1;
    this.layout = {
      width, height, stats: { x, y, w, h },
      reset: wide ? { x, y: y + h + 4, w, h: buttonH } : { x, y: y + h + 4, w: half, h: buttonH },
      details: wide ? { x, y: y + h + buttonH + 7, w, h: buttonH } : { x: x + half + 2, y: y + h + 4, w: half, h: buttonH },
      back: { x: 6, y: 6, w: 56, h: 18 }
    };
    if (this.wide !== wide || !this.scene) this.build(wide);
    else this.place();
  }

  async build(wide) {
    this.wide = wide;
    try {
      const scene = await PlaneRenderer.training(wide);
      if (this.closed || this.wide !== wide) return scene.dispose();
      this.scene?.dispose();
      this.scene = scene;
    } catch (error) { console.warn('Treino sem o 3D:', error); }
    this.place();
  }

  place() {
    const { width, height } = this.layout;
    this.spot = { x: Math.round(width * 0.58), y: Math.round(height * 0.4), ground: Math.round(height * 0.5) };
    if (!this.scene) return;
    this.scene.resize(width + 2, height + 2, 0);
    const { x, y, z } = this.scene.views[0].target;
    const middle = this.scene.project(0, x, y, z);
    this.spot = { x: middle.x, y: middle.y, ground: this.scene.project(0, x, 0, z).y };
  }

  getPadSpots() { const { reset, details, back } = this.layout; return [{ ...details, home: true }, reset, back]; }

  touch(x, y) {
    if (this.busy) return;
    this.sound.start();
    const { back, reset, details } = this.layout;
    if (inside(x, y, back, 5)) this.leave();
    else if (inside(x, y, reset)) { this.sound.tap(); this.meter.reset(); this.numbers = []; }
    else if (inside(x, y, details)) { this.sound.tap(); this.busy = true; this.onDetails(); }
  }

  key(key) { if (key === 'Escape' && !this.busy) this.leave(); }

  leave() {
    this.sound.tap();
    this.close();
    this.scene?.dispose();
    this.onBack();
  }

  land({ amount, critical, attack }) {
    const [kind] = Object.entries(attack.damage).sort(([, a], [, b]) => b[0] + b[1] - a[0] - a[1])[0] ?? ['physical'];
    this.numbers.push({ text: show(amount) + (critical ? '!' : ''), color: critical ? '#ffd23f' : TONES[kind], size: critical ? 2 : 1, born: this.time, x: this.spot.x + (Math.random() - 0.5) * 26 });
    if (this.numbers.length > 24) this.numbers.shift();
    this.struckAt = this.time;
    if (this.time - (this.heardAt ?? 0) > 0.09) { this.heardAt = this.time; this.sound.thud(critical); }
  }

  draw(t) {
    const delta = Math.min(0.1, t - (this.drawnAt ?? t));
    this.drawnAt = t;
    if (this.busy) return;
    const { context: c, layout: { width, height } } = this;
    if (this.hero) for (const hit of this.meter.update(delta * 1000)) {
      this.attack = hit.attack;
      this.swungAt = t;
      if (hit.attack.mode === 'melee') this.flying.push({ hit, at: t + Math.min(0.14, hit.attack.interval / 3000) });
      else this.flying.push({ hit, at: t + FLIGHT, shot: true, from: t });
    }
    this.flying = this.flying.filter((entry) => {
      if (entry.at > t) return true;
      this.land(entry.hit);
      return false;
    });

    c.fillStyle = '#0b1120';
    c.fillRect(0, 0, width, height);
    if (this.scene) {
      this.scene.render(t, { shake: Math.max(0, 1 - (t - (this.struckAt ?? -9)) * 5) });
      this.scene.copy(c, 0, -1, -1);
    }
    this.drawHero(t);
    this.drawShots(t);
    this.numbers = this.numbers.filter(({ born }) => t - born < 0.9);
    for (const { text, color, size, born, x } of this.numbers) {
      const p = (t - born) / 0.9;
      c.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      this.text(text, Math.round(x - textWidth(text) * size / 2), Math.round(this.spot.y - 26 - p * 34), color, size);
    }
    c.globalAlpha = 1;
    this.drawStats();
  }

  get melee() { return (this.attack ?? this.attacks.current()).mode === 'melee'; }
  get heroX() { return Math.round(this.spot.x - (this.melee ? 27 : Math.min(82, this.spot.x - 24))); }

  drawHero(t) {
    if (!this.hero) return;
    const { sheet, poses, start, width, height } = this.hero;
    const swing = (t - (this.swungAt ?? -9)) / Math.min(0.45, (this.attack?.interval ?? 1000) / 1000);
    const pose = swing < 1 ? (this.melee ? 'strike' : 'cast') : 'walk';
    // Parado entre os golpes: o primeiro quadro do passo tem os pés juntos
    const frame = swing < 1 ? start[pose] + Math.floor(swing * poses[pose]) : start.walk;
    const c = this.context;
    const ground = Math.round(this.spot.ground) + 2;
    c.fillStyle = 'rgba(4, 6, 14, .5)';
    c.fillRect(this.heroX - 11, ground, 22, 2);
    c.save();
    c.translate(this.heroX, ground - height + 5);
    c.scale(-1, 1); // a folha olha para a esquerda
    c.drawImage(sheet, frame * width, 0, width, height, -width / 2, 0, width, height);
    c.restore();
  }

  drawShots(t) {
    const c = this.context;
    for (const { shot, from, hit } of this.flying) {
      if (!shot) continue;
      const p = (t - from) / FLIGHT;
      const begin = this.heroX + 16;
      const tone = hit.attack.spell ? '#ff8a3c' : '#6fd8e8';
      for (let i = 0; i < 9; i++) {
        const x = begin + (this.spot.x - begin) * Math.max(0, p - i * 0.03);
        const size = hit.attack.spell ? Math.max(1, 6 - i) : i < 2 ? 3 : 1;
        c.fillStyle = i < 2 ? '#ffffff' : tone;
        c.fillRect(Math.round(x - size / 2), Math.round(this.spot.y - 1 - size / 2), size, size);
      }
    }
  }

  drawStats() {
    const { layout: { stats, back, reset, details }, meter } = this;
    this.panel(back, look, 3);
    this.center('VOLTAR', back, '#ffffff');
    this.panel(stats, look, 4);
    this.text('DANO POR SEGUNDO', stats.x + 9, stats.y + 7, '#6fd8e8');
    const value = show(meter.dps);
    const size = textWidth(value) * 3 < stats.w - 20 ? 3 : 2;
    this.text(value, stats.x + 9, stats.y + 19, '#ffd23f', size);
    const rows = [['NA CONTA', show(this.attacks.getDps())], ['MAIOR', show(meter.best)], ['CRÍTICO', `${meter.hits ? Math.round(meter.criticals / meter.hits * 100) : 0}%`]];
    rows.forEach(([label, text], i) => {
      const y = stats.y + stats.h - 38 + i * 12;
      this.text(label, stats.x + 7, y, '#8e9cb4');
      this.text(text, stats.x + stats.w - 9 - textWidth(text), y, '#ffffff');
    });
    this.panel(reset, look);
    this.center('ZERAR', reset, '#ffffff');
    this.panel(details, look);
    this.center('CONTAS', details, '#ffffff');
  }
}
