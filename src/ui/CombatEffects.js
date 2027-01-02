import { settings } from '../systems/Settings.js';
import { pixelText } from './pixelText.js';
import { CriticalArt } from './CriticalArt.js';
import { SkillFx } from './SkillFx.js';

// Avisos curtos do combate: só o que importa ver (evasão e bloqueio), o corte da arma e o que salta do monstro.
export class CombatEffects {
  constructor(scene) { this.scene = scene; this.art = new CriticalArt(scene); this.fx = new SkillFx(scene); }

  text(x, y, value, color, size = 1) {
    if (!settings.numbers) return;
    const text = pixelText(this.scene, x, y, value, color, size).setDepth(31);
    this.scene.tweens.add({ targets: text, y: y - 34, alpha: { from: 1, to: 0 }, duration: 700, ease: 'Quad.easeIn', onComplete: () => text.destroy() });
  }

  // Nenhum número de dano aparece na luta
  hit(enemy, attack, from, critical) {
    this.fx.hit(enemy, attack, critical);
    if (critical) this.art.hit(enemy, attack, from);
  }

  pyre(enemy, lit, critical) {
    this.fx.pyre(enemy, lit, critical);
    if (critical && lit) this.text(enemy.x, enemy.y - 62, 'PIRA!', '#ffb040', 1.5);
  }

  // Saiu um tiro: o desenho dele, e o clarão no cano
  shot(projectile, from) { this.fx.shot(projectile, from); }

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
  swing(player, angle, attack, back = false) { this.fx.slash(player, angle, attack, back); }
}
