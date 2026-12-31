import { onSettings, volumeOf } from '../systems/Settings.js';

// Sons de fliperama feitos na hora, sem arquivo. O navegador só libera som depois do primeiro toque.
export class ArcadeSound {
  start() {
    try {
      this.context ??= new (window.AudioContext || window.webkitAudioContext)();
      this.context.resume?.();
      if (!this.output) { // tudo passa por aqui, para o volume das opções
        this.output = this.context.createGain();
        this.output.gain.value = volumeOf('effects');
        this.output.connect(this.context.destination);
        const { context, output } = this;
        const stop = onSettings(() => { if (context.state === 'closed') stop(); else output.gain.value = volumeOf('effects'); });
      }
    } catch { this.context = null; }
  }

  tone(frequency, at, length, { type = 'square', volume = 0.07, to } = {}) {
    const { context } = this;
    if (!context) return;
    const begin = context.currentTime + at;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, begin);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, begin + length);
    gain.gain.setValueAtTime(volume, begin);
    gain.gain.exponentialRampToValueAtTime(0.0005, begin + length);
    oscillator.connect(gain).connect(this.output);
    oscillator.start(begin);
    oscillator.stop(begin + length);
  }

  noise(at, length, volume = 0.12) {
    const { context } = this;
    if (!context) return;
    const buffer = context.createBuffer(1, context.sampleRate * length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(this.output);
    source.start(context.currentTime + at);
  }

  swap() { this.noise(0, 0.12, 0.1); this.tone(300, 0, 0.16, { type: 'sawtooth', to: 900, volume: 0.05 }); }
  refuse() { this.tone(140, 0, 0.12); this.tone(110, 0.13, 0.18); }
  pop() { this.tone(520, 0, 0.09, { to: 160, volume: 0.05 }); }
  skill(id) {
    if (id === 'slash') { this.noise(0.12, 0.18, 0.2); this.tone(700, 0.12, 0.16, { type: 'sawtooth', to: 160, volume: 0.05 }); }
    if (id === 'stray') [0, 0.13, 0.28].forEach((at, i) => this.tone(1300 + i * 260, at, 0.12, { to: 420, volume: 0.05 }));
    if (id === 'boomerang') for (let i = 0; i < 6; i++) this.tone(420 + Math.sin(i * 0.6) * 200, i * 0.13, 0.08, { type: 'triangle', volume: 0.12 });
    if (id === 'meteor') { this.tone(1100, 0, 0.45, { type: 'sawtooth', to: 120, volume: 0.05 }); this.noise(0.48, 0.5, 0.3); this.tone(120, 0.48, 0.5, { type: 'sine', to: 35, volume: 0.4 }); }
    if (id === 'rift') { this.tone(60, 0, 1, { type: 'sawtooth', to: 260, volume: 0.07 }); this.noise(1, 0.5, 0.28); this.tone(160, 1, 0.5, { type: 'sine', to: 32, volume: 0.4 }); }
  }
  thud(critical) { this.tone(critical ? 190 : 140, 0, 0.12, { type: 'sine', to: 55, volume: critical ? 0.4 : 0.22 }); this.noise(0, 0.05, critical ? 0.14 : 0.07); }
  tap() { this.tone(660, 0, 0.06, { volume: 0.05 }); this.tone(990, 0.05, 0.09, { volume: 0.05 }); }
  // Tum-tum
  heart() { for (const [at, volume] of [[0, 0.6], [0.2, 0.42]]) this.tone(95, at, 0.32, { type: 'sine', to: 42, volume }); }
  coin() { [[784, 0], [1175, 0.07], [1568, 0.14]].forEach(([note, at]) => this.tone(note, at, 0.28)); }
  crack() { this.noise(0, 0.25, 0.2); this.tone(180, 0, 0.3, { type: 'sawtooth', to: 50 }); }
  warp() { this.tone(140, 0, 0.7, { type: 'sawtooth', to: 1400, volume: 0.05 }); this.noise(0.45, 0.4); }
}
