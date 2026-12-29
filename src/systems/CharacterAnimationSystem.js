export const DIRECTIONS_8 = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];
export class CharacterAnimationSystem {
  constructor(scene) { this.scene = scene; }
  registerDirectional(prefix, states, frameCount, frameRates = 12) {
    for (const state of states) {
      const frameRate = typeof frameRates === 'number' ? frameRates : (frameRates[state] || 12);
      for (const direction of DIRECTIONS_8) {
        const key = `${prefix}-${state}-${direction}`;
        if (!this.scene.textures.exists(key) || this.scene.anims.exists(key)) continue;
        this.scene.anims.create({
          key, frames: this.scene.anims.generateFrameNumbers(key, { start: 0, end: frameCount - 1 }),
          frameRate, repeat: state === 'walk' ? -1 : 0
        });
      }
    }
  }
  directionIndex(angle) {
    const step = Math.PI / 4;
    return ((Math.round((angle + Math.PI) / step) % 8) + 8) % 8;
  }
  play(sprite, prefix, state, angle, timeScale = 1) {
    if (!sprite?.active) return false;
    const key = `${prefix}-${state}-${DIRECTIONS_8[this.directionIndex(angle)]}`;
    if (!this.scene.anims.exists(key)) return false;
    // Uma animação de ataque pode terminar mantendo sua chave atual.
    // Nesse caso, comparar somente a chave impede que o próximo golpe reinicie.
    if (sprite.anims.currentAnim?.key !== key || !sprite.anims.isPlaying) sprite.play(key);
    sprite.anims.timeScale = Math.max(0.01, timeScale);
    return true;
  }
  idle(sprite, prefix, angle = 0) {
    if (!sprite?.active) return;
    if (sprite.anims.isPlaying) sprite.anims.stop();
    const key = `${prefix}-walk-${DIRECTIONS_8[this.directionIndex(angle)]}`;
    if (this.scene.textures.exists(key)) sprite.setTexture(key, 0);
    else if (this.scene.textures.exists(prefix)) sprite.setTexture(prefix);
    sprite.setRotation(0);
  }
}
