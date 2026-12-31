import { getItemBase } from '../items/generateItem.js';
import { EQUIPMENT_SLOTS } from '../config/items/slots.js';

// O personagem em forma de texto e de volta. A árvore vai à parte porque mora no painel dela.
export function captureHero({ player, experience, inventory, equipment, currency, mobility }, tree) {
  const { life, mana } = player.stats;
  return {
    level: experience.level,
    experience: experience.experience,
    // Morto volta inteiro: na arena, morrer ainda não apaga ninguém
    life: life.isDead ? null : life.hp,
    mana: life.isDead ? null : mana.hp,
    backpack: inventory.items,
    equipped: equipment.slots,
    currency: [...currency.amounts],
    tree: [...tree.active],
    mobility: mobility.selected
  };
}

// Item cuja base saiu do jogo é deixado de lado, em vez de travar tudo
const known = (item) => Boolean(item && getItemBase(item));

export function restoreHero({ experience, player, inventory, equipment, currency, mobility }, hero) {
  experience.level = hero.level;
  experience.experience = hero.experience;
  experience.validateState();
  player.stats.setLevel(hero.level);
  inventory.items = hero.backpack.filter(known).slice(0, inventory.capacity);
  for (const { id } of EQUIPMENT_SLOTS) equipment.slots[id] = known(hero.equipped[id]) ? hero.equipped[id] : null;
  currency.amounts = new Map(hero.currency);
  mobility.setLevel(hero.level);
  if (hero.mobility) mobility.choose(hero.mobility);
}

// Depois da árvore e dos itens, porque os dois mudam o máximo.
export function restoreResources({ player: { stats } }, hero) {
  stats.life.set(hero.life ?? stats.life.maxHp);
  stats.mana.set(hero.mana ?? stats.mana.maxHp);
}
