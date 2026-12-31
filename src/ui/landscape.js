import { PixelPen } from '../title/PixelPen.js';
import { getPixelSize } from '../title/PixelScreen.js';

// O jogo é só deitado e, no celular, sempre em tela cheia.
// O navegador só libera tela cheia num toque, e só trava a posição em tela cheia: por isso todo toque confere.
// Instalado na tela inicial (manifest.webmanifest), já abre assim, sem toque.
const HOLD = 700; // ms em pé até avisar, para não pausar num balanço da mão
const BACK = 250; // ms deitado até voltar

export const isTouchDevice = () => matchMedia('(pointer: coarse)').matches;
// No app (tools/app-android) a tela já nasce cheia e deitada
const isInstalled = () => navigator.userAgent.includes('DimensoesApp') || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
export const isFullscreen = () => Boolean(document.fullscreenElement) || isInstalled();

const lock = async () => { try { await screen.orientation?.lock?.('landscape'); } catch { /* o aparelho não deixa: fica o aviso */ } };

let entering = false; // o mesmo toque pode chegar por dois caminhos
export async function goLandscape() {
  if (!isTouchDevice() || entering) return;
  entering = true;
  try { if (!isFullscreen()) await document.getElementById('game').requestFullscreen?.({ navigationUI: 'hide' }); } catch { /* idem */ }
  await lock();
  entering = false;
}
export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.getElementById('game').requestFullscreen?.().catch(() => {});
}

// Como a mão está segurando, pela gravidade. x e y: eixos do aparelho em pé. Deitado na mesa = null (não dá para saber).
export function getPose(x, y) {
  if (Math.abs(x) > 4.5 && Math.abs(x) > Math.abs(y)) return 'landscape';
  if (y > 7 && Math.abs(x) < 4) return 'portrait';
  return null;
}

export class RotateNotice extends PixelPen {
  // game: Phaser.Game. Com o celular em pé, a luta para.
  constructor(game) {
    super();
    this.game = game;
    this.root = document.createElement('div');
    this.root.className = 'rotate-notice';
    this.root.hidden = true;
    this.root.setAttribute('role', 'alert');
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.root.appendChild(this.canvas);
    for (const event of ['pointerdown', 'touchstart', 'touchend', 'mousedown']) this.root.addEventListener(event, (e) => e.stopPropagation(), { passive: true });
    this.root.addEventListener('pointerup', (event) => { event.stopPropagation(); this.touch(); });
    document.getElementById('game').appendChild(this.root);

    // Saiu da tela cheia (botão voltar, notificação)? O próximo toque volta
    window.addEventListener('pointerup', () => { if (!isFullscreen()) goLandscape(); }, { capture: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && isFullscreen()) lock(); });
    window.addEventListener('resize', () => this.check());
    window.addEventListener('devicemotion', ({ accelerationIncludingGravity: g }) => { if (g?.x !== null && g) this.feel(getPose(g.x, g.y)); });
    if (isInstalled()) lock();
    this.check();
  }

  // Com a tela travada deitada, girar o celular não gira a imagem: quem percebe é o sensor
  feel(pose, now = performance.now()) {
    if (pose !== this.pose) { this.pose = pose; this.poseAt = now; }
    const held = now - this.poseAt;
    if (pose === 'landscape' && held >= BACK) { this.wasLandscape = true; this.upright = false; }
    // Só vale depois de já ter jogado deitado, e não insiste com quem mandou continuar (jogando de lado na cama)
    if (pose === 'portrait' && held >= HOLD && this.wasLandscape) { this.upright = true; this.wasLandscape = false; }
    this.check();
  }

  touch() {
    if (innerHeight <= innerWidth) { this.upright = false; this.check(); return; } // continuar assim mesmo
    const title = this.game.scene.getScene('Menu')?.title;
    if (title && !title.on) title.touch(); // o mesmo toque deita, enche a tela e liga o jogo
    else goLandscape();
  }

  check() {
    const portrait = innerHeight > innerWidth;
    const show = isTouchDevice() && (portrait || Boolean(this.upright));
    this.root.setAttribute('aria-label', portrait ? 'Toque para jogar. O jogo é deitado.' : 'Pausado. Vire o celular, ou toque para continuar.');
    if (show === !this.root.hidden) return;
    this.root.hidden = !show;
    const { scene } = this.game;
    if (show) {
      this.paused = scene.isActive('Game'); // com painel aberto a luta já estava parada
      if (this.paused) scene.pause('Game');
      this.draw();
    } else if (this.paused) {
      this.paused = false;
      if (scene.isPaused('Game')) scene.resume('Game');
    }
  }

  draw() {
    if (this.root.hidden) return;
    requestAnimationFrame(() => this.draw());
    // Tela travada deitada na mão em pé: desenha de lado, para ficar certo para quem lê
    const sideways = innerHeight <= innerWidth;
    const { clientWidth, clientHeight } = this.root;
    const p = getPixelSize(clientWidth, clientHeight);
    const width = Math.ceil((sideways ? clientHeight : clientWidth) / p);
    const height = Math.ceil((sideways ? clientWidth : clientHeight) / p);
    if (this.canvas.width !== width || this.canvas.height !== height || this.sideways !== sideways) {
      this.sideways = sideways;
      Object.assign(this.canvas, { width, height });
      const turn = screen.orientation?.angle === 270 ? 90 : -90;
      Object.assign(this.canvas.style, {
        position: 'absolute', left: '50%', top: '50%', width: `${width * p}px`, height: `${height * p}px`,
        transform: `translate(-50%, -50%) rotate(${sideways ? turn : 0}deg)`
      });
    }
    const t = performance.now() / 1000;
    this.rect(0, 0, width, height, '#07041a');
    // Um celular que deita sozinho
    const turn = Math.min(1, Math.max(0, (t % 2.4 - 0.5) / 0.5)) * Math.PI / 2;
    const middle = { x: width / 2, y: height * 0.42 };
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    for (let v = -26; v <= 26; v++) for (let u = -14; u <= 14; u++) {
      const edge = Math.abs(u) > 12 || Math.abs(v) > 24;
      const screen = Math.abs(u) < 11 && Math.abs(v) < 21;
      this.rect(middle.x + u * cos - v * sin, middle.y + u * sin + v * cos, 1.6, 1.6, edge ? '#21e6ff' : screen ? ((u + v + Math.floor(t * 8)) % 9 ? '#24195c' : '#ff3fd0') : '#0c0a1a');
    }
    const line = (value, y, color) => this.center(value, { x: 0, y: height * 0.42 + y, w: width, h: 10 }, color);
    if (sideways) {
      if (this.paused) line('PAUSADO', -56, '#ff3fd0');
      line('VIRE O CELULAR', 42, '#ffffff');
      line('OU TOQUE E CONTINUE', 58, '#8e86c8');
    } else {
      if (t % 1.2 < 0.85) line('TOQUE PARA JOGAR', 42, '#ffe14a');
      line('A TELA VIRA SOZINHA', 58, '#8e86c8');
    }
  }
}
