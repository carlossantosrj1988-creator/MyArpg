// Sons de fliperama feitos na hora, sem arquivo. O navegador só libera som depois do primeiro toque.
export class ArcadeSound {
  start() {
    try {
      this.context ??= new (window.AudioContext || window.webkitAudioContext)();
      this.context.resume?.();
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
    oscillator.connect(gain).connect(context.destination);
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
    source.connect(gain).connect(context.destination);
    source.start(context.currentTime + at);
  }

  // Tum-tum
  heart() { for (const [at, volume] of [[0, 0.6], [0.2, 0.42]]) this.tone(95, at, 0.32, { type: 'sine', to: 42, volume }); }
  coin() { [[784, 0], [1175, 0.07], [1568, 0.14]].forEach(([note, at]) => this.tone(note, at, 0.28)); }
  crack() { this.noise(0, 0.25, 0.2); this.tone(180, 0, 0.3, { type: 'sawtooth', to: 50 }); }
  warp() { this.tone(140, 0, 0.7, { type: 'sawtooth', to: 1400, volume: 0.05 }); this.noise(0.45, 0.4); }
}
