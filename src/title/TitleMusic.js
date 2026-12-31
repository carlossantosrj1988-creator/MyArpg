import { volumeOf } from '../systems/Settings.js';

// Tema da tela inicial, ouvido de longe. O arquivo já vem abafado e com eco (tools/musica/longe.py).
const FILE = new URL('../../assets/audio/titulo-longe.mp3', import.meta.url);
const EDGE = 0.25; // sobra antes do ciclo
const CYCLE = 36 * 4 * 60 / 172; // 36 compassos a 172 bpm
const VOLUME = 0.72;

export class TitleMusic {
  constructor() {
    this.file = fetch(FILE).then((answer) => {
      if (!answer.ok) throw new Error(`música: ${answer.status}`);
      return answer.arrayBuffer();
    });
    this.file.catch(() => {}); // sem a música, a tela segue igual
  }

  async start(context) {
    if (!context) return;
    this.context = context;
    // Saiu do navegador ou apagou a tela: silêncio
    this.onHide = () => { document.hidden ? context.suspend() : context.resume(); };
    document.addEventListener('visibilitychange', this.onHide);
    try {
      const buffer = await context.decodeAudioData(await this.file);
      if (this.left) return;
      const source = context.createBufferSource();
      this.gain = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = EDGE;
      source.loopEnd = EDGE + CYCLE;
      this.gain.gain.setValueAtTime(0, context.currentTime);
      this.gain.gain.linearRampToValueAtTime(VOLUME * volumeOf('music'), context.currentTime + 1.2);
      source.connect(this.gain).connect(context.destination);
      source.start(0, EDGE);
    } catch (error) { console.warn('Título sem música:', error); }
  }

  // Some aos poucos e desliga o som da tela inicial
  leave(seconds) {
    if (this.left) return;
    this.left = true;
    if (!this.context) return;
    this.gain?.gain.setTargetAtTime(0, this.context.currentTime, seconds / 4);
    setTimeout(() => {
      document.removeEventListener('visibilitychange', this.onHide);
      this.context.close();
    }, seconds * 1000);
  }
}
