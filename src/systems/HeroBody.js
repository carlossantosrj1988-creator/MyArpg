import { PlaneRenderer } from '../title/PlaneRenderer.js';
import { getPixels } from '../ui/icons/index.js';
import { getItemBase } from '../items/generateItem.js';

let serial = 0;

// O corpo de verdade do personagem na partida, no lugar do círculo. Desenha a folha com o que ele tem na mão, uma vez só.
// Sem o 3D, o círculo continua valendo.
export class HeroBody {
  constructor(scene, player, equipment, { twin = false } = {}) {
    Object.assign(this, { scene, player, equipment, twin });
    scene.events.once('shutdown', () => this.destroy());
    this.refresh();
  }

  get hands() {
    const { hand1, hand2 } = this.equipment.slots;
    return [hand1, hand2, Boolean(hand1) && this.equipment.getHands(hand1) === 2];
  }

  // Trocou de arma: desenha de novo
  async refresh() {
    const [hand1, hand2, two] = this.hands;
    const key = [hand1?.baseId, hand2?.baseId, two].join();
    if (key === this.key || this.gone) return;
    this.key = key;
    const held = (item) => { const base = item && getItemBase(item); return base ? { base, pixels: getPixels(base) } : null; };
    try {
      const made = await PlaneRenderer.battleSheet(held(hand1), held(hand2), two, this.twin);
      if (this.gone || key !== this.key || !this.player.active) return;
      const before = this.texture;
      this.texture = `hero-${++serial}`;
      const texture = this.scene.textures.addCanvas(this.texture, made.sheet);
      texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      const across = made.sheet.width / made.cell;
      for (let i = 0; i < across * 8; i++) texture.add(i, 0, i % across * made.cell, Math.floor(i / across) * made.cell, made.cell, made.cell);
      this.player.dress({ texture: this.texture, across, columns: made.columns });
      if (before) this.scene.textures.remove(before);
    } catch (error) { console.warn('Personagem sem o 3D:', error); }
  }

  destroy() { this.gone = true; if (this.texture) this.scene.textures.remove(this.texture); }
}
