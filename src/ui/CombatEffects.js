import { settings } from '../systems/Settings.js';
import { pixelText } from './pixelText.js';
import { CriticalArt } from './CriticalArt.js';

// Avisos curtos do combate: só o que importa ver (evasão e bloqueio), o corte da arma e o que salta do monstro.
export class CombatEffects {
  constructor(scene) { this.scene = scene; this.art = new CriticalArt(scene); }

  text(x, y, value, color, size = 1) {
    if (!settings.numbers) return;
    const text = pixelText(this.scene, x, y, value, color, size).setDepth(31);
    this.scene.tweens.add({ targets: text, y: y - 34, alpha: { from: 1, to: 0 }, duration: 700, ease: 'Quad.easeIn', onComplete: () => text.destroy() });
  }

  // Nenhum número de dano aparece na luta
  hit(enemy, attack, from, critical) { this.art.hit(enemy, attack, from, critical); }

  missed(enemy) {
    const sly = enemy.has?.('evasive');
    this.text(enemy.x + (sly ? 26 : 0), enemy.y - 60, sly ? 'ESQUIVA!' : 'ERROU', sly ? '#7dffc8' : '#aeb8e2');
  }

  // O monstro bloqueou: faísca de metal
  blocked(enemy) {
    this.text(enemy.x, enemy.y - 60, 'BLOQUEOU', '#dfe6ff');
    this.scene.monsterMods?.art.clang(enemy);
  }

  immune(enemy) {
    if (this.scene.time.now < (this.nextImmune ?? 0)) return;
    this.nextImmune = this.scene.time.now + 350;
    this.text(enemy.x, enemy.y - 70, 'IMUNE', '#ffffff');
  }

  defended(player, result) {
    if (result === 'evaded') this.text(player.x, player.y - 34, 'EVADIU', '#4dff65');
    if (result === 'blocked') this.text(player.x, player.y - 34, 'BLOQUEOU', '#ffffff');
  }

  // back: o segundo golpe volta pelo outro lado
  swing(player, angle, { range, color }, back = false) {
    const arc = 1.1;
    const from = angle + (back ? 0.35 : -0.35);
    const slash = this.scene.add.graphics().setDepth(12).setPosition(player.x, player.y);
    slash.fillStyle(color, 0.55);
    slash.slice(0, 0, range + 14, from - arc / 2, from + arc / 2, false).fillPath();
    this.scene.tweens.add({ targets: slash, alpha: 0, duration: 150, onUpdate: () => slash.setPosition(player.x, player.y), onComplete: () => slash.destroy() });
  }
}
