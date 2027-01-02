import { BeachArt } from '../ui/BeachArt.js';
import { pixelText } from '../ui/pixelText.js';

const DOOR = 46; // px do portão: encostou, saiu
const LEAVE = 700; // ms da tela apagando

// A fase da praia do começo ao fim: o cenário, o portão que levanta quando o chefe cai, e a saída por ele.
export class BeachStage {
  constructor(scene, map, onEnd) {
    Object.assign(this, { scene, map, onEnd, won: false, left: false });
    this.art = new BeachArt(scene, map);
  }

  update(delta) {
    this.art.update(delta);
    if (!this.won || this.left) return;
    const { player } = this.scene;
    const { x, y } = this.map.gate;
    this.sign?.setAlpha(0.7 + 0.3 * Math.sin(this.scene.time.now / 180));
    if (this.ready && Math.abs(player.x - x) < 44 && player.y < y + DOOR) this.leave();
  }

  // O chefe caiu: o portão levanta. Dá tempo de pegar o que ficou no chão
  win() {
    if (this.won) return;
    this.won = true;
    const { scene, map: { gate } } = this;
    scene.time.delayedCall(900, () => { this.art.openGate(); scene.combatEffects.text(scene.player.x, scene.player.y - 60, 'O PORTÃO ABRIU', '#ffe14a', 1.5); });
    scene.time.delayedCall(2800, () => {
      this.ready = true;
      this.sign = pixelText(scene, gate.x, gate.y + 30, 'SAIR', '#ffe14a').setDepth(13);
    });
  }

  leave() {
    this.left = true;
    this.scene.player.body.setVelocity(0, 0);
    this.scene.cameras.main.fadeOut(LEAVE, 0, 0, 0);
    this.scene.cameras.main.once('camerafadeoutcomplete', () => this.onEnd());
  }
}
