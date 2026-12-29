// Camada universal de orientação e reprodução de animações direcionais.
export const DIRECTIONS_8 = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];

export class CharacterAnimationSystem {
  constructor(scene) { this.scene = scene; }

  registerDirectional(prefix, states, frameCount, frameRate = 12) {
    for (const state of states) {
      for (const direction of DIRECTIONS_8) {
        const textureKey = `${prefix}-${state}-${direction}`;
        if (!this.scene.textures.exists(textureKey)) continue;
        const key = textureKey;
        if (this.scene.anims.exists(key)) continue;
        this.scene.anims.create({
          key,
          frames: this.scene.anims.generateFrameNumbers(textureKey, { start: 0, end: frameCount - 1 }),
          frameRate,
          repeat: state === 'walk' ? -1 : 0
        });
      }
    }
  }

  directionIndex(angle) {
    const step = Math.PI / 4;
    return ((Math.round(angle / step) % 8) + 8) % 8;
  }

  play(sprite, prefix, state, angle, timeScale = 1) {
    if (!sprite?.active) return false;
    const direction = DIRECTIONS_8[this.directionIndex(angle)];
    const key = `${prefix}-${state}-${direction}`;
    if (!this.scene.anims.exists(key)) return false;
    if (sprite.anims.currentAnim?.key !== key) sprite.play(key);
    sprite.anims.timeScale = Math.max(0.65, Math.min(timeScale, 1.6));
    return true;
  }

  idle(sprite, textureKey) {
    if (!sprite?.active || !this.scene.textures.exists(textureKey)) return;
    if (sprite.anims.isPlaying) sprite.anims.stop();
    sprite.setTexture(textureKey);
    sprite.setRotation(0);
  }
}

// A arquitetura de animação é compartilhada por jogadores e criaturas.
