import { MONSTER_SKINS, SKIN_FRAMES } from '../config/monsterSkins.js';

export const DIRECTIONS_8 = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];
const WALK_RATE = 10; // quadros por segundo, na velocidade base de andar

// Cada monstro tem uma folha só: linhas por pose e direção (src/config/monsterSkins.js)
export class CharacterAnimationSystem {
  constructor(scene) { this.scene = scene; }
  registerSkins(skins = Object.keys(MONSTER_SKINS)) {
    const { anims, textures } = this.scene;
    for (const skin of skins) {
      if (!textures.exists(skin)) continue;
      textures.get(skin).setFilter(Phaser.Textures.FilterMode.NEAREST);
      MONSTER_SKINS[skin].states.forEach((state, row) => DIRECTIONS_8.forEach((direction, column) => {
        const key = `${skin}-${state}-${direction}`;
        if (anims.exists(key)) return;
        const start = (row * 8 + column) * SKIN_FRAMES;
        // Um golpe dura 1 s aqui; quem toca acerta o tempo pela velocidade
        anims.create({ key, frames: anims.generateFrameNumbers(skin, { start, end: start + SKIN_FRAMES - 1 }), frameRate: state === 'walk' ? WALK_RATE : SKIN_FRAMES, repeat: state === 'walk' ? -1 : 0 });
      }));
    }
  }
  directionIndex(angle) { return ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8; }
  play(sprite, skin, state, angle, timeScale = 1) {
    if (!sprite?.active) return false;
    const key = `${skin}-${state}-${DIRECTIONS_8[this.directionIndex(angle)]}`;
    if (!this.scene.anims.exists(key)) return false;
    // Uma animação de ataque pode terminar mantendo sua chave atual.
    // Nesse caso, comparar somente a chave impede que o próximo golpe reinicie.
    if (sprite.anims.currentAnim?.key !== key || !sprite.anims.isPlaying) sprite.play(key);
    sprite.anims.timeScale = Math.max(0.01, timeScale);
    return true;
  }
  idle(sprite, skin, angle = 0) {
    if (!sprite?.active) return;
    if (sprite.anims.isPlaying) sprite.anims.stop();
    sprite.setFrame(this.directionIndex(angle) * SKIN_FRAMES);
  }
}
