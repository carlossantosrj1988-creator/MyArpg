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
    if (id === 'double') { this.noise(0, 0.1, 0.16); this.tone(820, 0, 0.1, { type: 'sawtooth', to: 220, volume: 0.05 }); }
    if (id === 'shot') this.tone(1400, 0, 0.12, { to: 380, volume: 0.05 });
    if (id === 'volley') [0, 0.02, 0.05, 0.08, 0.1].forEach((at, i) => this.tone(1250 + i * 130, at, 0.1, { to: 400, volume: 0.035 }));
    if (id === 'fire') { this.noise(0, 0.35, 0.24); this.tone(150, 0, 0.35, { type: 'sine', to: 50, volume: 0.3 }); }
    if (id === 'ice') { [1900, 2500, 3100].forEach((note, i) => this.tone(note, i * 0.03, 0.16, { type: 'triangle', volume: 0.05 })); this.noise(0, 0.08, 0.1); }
    if (id === 'bolt') { this.noise(0, 0.14, 0.22); this.tone(90, 0, 0.2, { type: 'sawtooth', to: 600, volume: 0.06 }); }
  }
  thud(critical) { this.tone(critical ? 190 : 140, 0, 0.12, { type: 'sine', to: 55, volume: critical ? 0.4 : 0.22 }); this.noise(0, 0.05, critical ? 0.14 : 0.07); }
  tap() { this.tone(660, 0, 0.06, { volume: 0.05 }); this.tone(990, 0.05, 0.09, { volume: 0.05 }); }
  // Tum-tum
  heart() { for (const [at, volume] of [[0, 0.6], [0.2, 0.42]]) this.tone(95, at, 0.32, { type: 'sine', to: 42, volume }); }
  // CONTINUE?: o coração e um bipe que desce a cada número
  countdown(left) { this.heart(); this.tone(180 + left * 34, 0, 0.16, { volume: 0.06 }); }
  // De manhã: passarinho e uma caixinha de música
  morning() {
    for (const at of [0.5, 0.72, 1.9, 2.1, 2.3, 4.6, 4.8, 7]) this.tone(2300 + (at * 977) % 700, at, 0.11, { type: 'sine', to: 3100, volume: 0.05 });
    [[784, 2.4], [988, 2.8], [1175, 3.2], [1568, 3.6], [1319, 4.4], [1175, 4.8], [988, 5.2], [1175, 6], [880, 6.4], [784, 7.2], [1175, 7.2], [1568, 7.2]].forEach(([note, at]) => { this.tone(note, at, 1.3, { type: 'sine', volume: 0.11 }); this.tone(note * 2, at, 0.5, { type: 'triangle', volume: 0.025 }); });
  }
  coin() { [[784, 0], [1175, 0.07], [1568, 0.14]].forEach(([note, at]) => this.tone(note, at, 0.28)); }
  crack() { this.noise(0, 0.25, 0.2); this.tone(180, 0, 0.3, { type: 'sawtooth', to: 50 }); }
  warp() { this.tone(140, 0, 0.7, { type: 'sawtooth', to: 1400, volume: 0.05 }); this.noise(0.45, 0.4); }
}
