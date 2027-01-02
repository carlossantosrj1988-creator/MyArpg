import { getItemBase, generateItem } from '../items/generateItem.js';
import { getCharacter } from '../config/characters.js';
import { EQUIPMENT_SLOTS } from '../config/items/slots.js';

// O personagem em forma de texto e de volta. A árvore vai à parte porque mora no painel dela.
export function captureHero({ player, experience, inventory, equipment, currency, stones, mobility, supports, twin, lives }, tree) {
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
    stones: stones.save(),
    lives: lives?.save() ?? null,
    supports: supports?.save() ?? null,
    twin: twin?.save() ?? null,
    tree: [...tree.active],
    ascendancy: [...tree.ascendancy.active],
    ascendancyPoints: tree.ascendancy.points,
    mobility: mobility.selected
  };
}

// Item cuja base saiu do jogo é deixado de lado, em vez de travar tudo
const known = (item) => Boolean(item && getItemBase(item));

export function restoreHero({ experience, player, inventory, equipment, currency, stones, mobility, supports, twin, lives }, hero) {
  experience.level = hero.level;
  experience.experience = hero.experience;
  experience.validateState();
  player.stats.setLevel(hero.level);
  inventory.items = hero.backpack.filter(known).slice(0, inventory.capacity);
  for (const { id } of EQUIPMENT_SLOTS) equipment.slots[id] = known(hero.equipped[id]) ? hero.equipped[id] : null;
  currency.amounts = new Map(hero.currency);
  stones.load(hero.stones, currency.amounts);
  lives?.load(hero.lives);
  supports?.load(hero.supports);
  twin?.load(hero.twin, known);
  mobility.setLevel(hero.level);
  if (hero.mobility) mobility.choose(hero.mobility);
}

// Personagem novo: uma arma simples na mão
export function giveStarter({ inventory, equipment }, character) {
  const weapon = generateItem({ monsterLevel: 1, force: { baseId: getCharacter(character).weapon, rarity: 'normal' } });
  inventory.add(weapon);
  equipment.equip(weapon);
}

// Depois da árvore e dos itens, porque os dois mudam o máximo.
export function restoreResources({ player: { stats } }, hero) {
  stats.life.set(hero.life ?? stats.life.maxHp);
  stats.mana.set(hero.mana ?? stats.mana.maxHp);
}
