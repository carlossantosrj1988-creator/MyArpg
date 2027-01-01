import { getItemName } from '../items/itemStats.js';
import { getItemBase, getBaseTier } from '../items/generateItem.js';
import { ITEM_TYPE_NAMES } from '../config/items/slots.js';
import { pixelText } from '../ui/pixelText.js';
import { describeDrop } from './CurrencySystem.js';
import { isHidden } from '../items/itemFilter.js';
import { onSettings, settings } from './Settings.js';

const LIMIT = 60;       // itens no chão ao mesmo tempo
const PULL = 110;       // px: moeda, suporte e pedra vêm sozinhas
const PULL_SPEED = 520; // px por segundo
const REACH = 90;       // px: distância para pegar equipamento
const COLORS = { normal: 0xc9d2f2, magic: 0x5c9bff, rare: 0xffd23f, currency: 0xffb14a, stone: 0x3fe0c0, support: 0xff7ad9 };
const RANK = { normal: 0, currency: 1, magic: 1, stone: 2, support: 2, rare: 3 };
const css = (color) => `#${color.toString(16).padStart(6, '0')}`;

// O que está no chão. Equipamento espera o jogador pegar; moeda, suporte e pedra são puxados.
export class GroundItemSystem {
  // onCollect(drop): devolve false se não couber
  constructor(scene, player, walls, onCollect) {
    this.scene = scene; this.player = player; this.walls = walls; this.onCollect = onCollect;
    this.drops = new Set();
    this.nearest = null;
    this.filter = settings.hidden;
    const stop = onSettings(() => this.applyFilter());
    scene.events?.once('shutdown', stop);
  }

  // O filtro mudou: o que já está no chão some ou volta
  applyFilter() {
    if (this.filter === settings.hidden) return;
    this.filter = settings.hidden;
    for (const entry of this.drops) entry.view.setVisible(!(entry.hidden = isHidden(entry.drop, this.filter)));
  }

  spawn(x, y, drops) {
    drops.forEach((drop, index) => {
      const angle = index * 2.4 + Math.random();
      const distance = drops.length > 1 ? 24 + index * 9 : 0;
      this.add(drop, this.freePoint(x, y, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance));
    });
    // Sem espaço no chão, some primeiro o escondido, depois o que vale menos, e o mais antigo
    const worth = (entry) => (entry.hidden ? -1 : RANK[entry.tone]);
    while (this.drops.size > LIMIT) {
      this.remove([...this.drops].reduce((worst, entry) => worth(entry) < worth(worst) ? entry : worst));
    }
  }

  // Nada pode cair dentro de uma parede
  freePoint(fromX, fromY, x, y) {
    const inside = this.walls.getChildren().some((wall) => Phaser.Geom.Rectangle.Contains(wall.getBounds(), x, y));
    return inside ? { x: fromX, y: fromY } : { x, y };
  }

  add(drop, { x, y }) {
    const equipment = drop.kind === 'equipment';
    const tone = equipment ? drop.item.rarity : drop.kind;
    const color = drop.kind === 'stone' && drop.rarity !== 'normal' ? COLORS[drop.rarity] : COLORS[tone];
    const name = equipment ? getItemName(drop.item) : describeDrop(drop).name;
    const parts = [];
    if (tone === 'rare') parts.push(this.scene.add.rectangle(0, 0, 5, 130, color, 0.35).setOrigin(0.5, 1));
    parts.push(equipment
      ? this.scene.add.rectangle(0, 0, 13, 13, color).setAngle(45).setStrokeStyle(2, 0x070818)
      : this.scene.add.circle(0, 0, 7, color).setStrokeStyle(2, 0x070818));
    const label = pixelText(this.scene, 0, -22, name, css(color));
    parts.push(this.scene.add.rectangle(0, -20, label.width + 8, label.height, 0x070818, 0.8), label);
    if (equipment) { // categoria e tier em cima do nome; é o que o filtro de itens vai ler
      const base = getItemBase(drop.item);
      const kind = pixelText(this.scene, 0, -22 - label.height, `${ITEM_TYPE_NAMES[base.item]} T${getBaseTier(base)}`, '#aeb8e2');
      parts.push(this.scene.add.rectangle(0, -20 - label.height, kind.width + 8, label.height, 0x070818, 0.8), kind);
    }
    const view = this.scene.add.container(x, y, parts).setDepth(tone === 'rare' ? 7 : 6).setScale(0.2);
    this.scene.tweens.add({ targets: view, scale: 1, duration: 220, ease: 'Back.easeOut' });
    const hidden = isHidden(drop, this.filter);
    view.setVisible(!hidden);
    this.drops.add({ drop, view, tone, color: css(color), name, hidden });
  }

  remove(entry) {
    this.drops.delete(entry);
    this.scene.tweens.killTweensOf(entry.view);
    entry.view.destroy();
  }

  collect(entry) {
    if (!entry || !this.drops.has(entry) || this.onCollect(entry.drop) === false) return false;
    this.remove(entry);
    if (this.nearest === entry) this.nearest = null;
    return true;
  }

  // Botão PEGAR: leva o equipamento mais perto
  collectNearest() { return this.collect(this.nearest); }

  update(delta) {
    this.nearest = null;
    let best = REACH;
    for (const entry of [...this.drops]) {
      const { view, drop } = entry;
      const dx = this.player.x - view.x;
      const dy = this.player.y - view.y;
      const distance = Math.hypot(dx, dy);
      if (drop.kind === 'equipment') {
        if (!entry.hidden && distance < best) { best = distance; this.nearest = entry; }
        continue;
      }
      if (distance > PULL) { entry.refused = false; continue; }
      if (entry.refused) continue; // não coube: fica no chão até o jogador sair e voltar
      const step = PULL_SPEED * delta / 1000;
      if (distance <= step + 14) entry.refused = !this.collect(entry);
      else view.setPosition(view.x + dx / distance * step, view.y + dy / distance * step);
    }
  }
}
