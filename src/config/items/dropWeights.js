// Pesos dos sorteios que vêm antes dos afixos.
// Fonte: Claude/decisoes/05-drops-itens-e-moedas.md.
export const DROP_CATEGORY_WEIGHTS = Object.freeze({ equipment: 40, currency: 25, support: 20, stone: 15 });

export const EQUIPMENT_TYPE_WEIGHTS = Object.freeze({ armour: 40, weapon: 25, ring: 12, shield: 8, belt: 8, amulet: 7 });
export const WEAPON_WEIGHTS = Object.freeze({ sword: 1, knife: 1, pistol: 1, rifle: 1, wand: 1, staff: 1, sceptre: 1 });
export const ARMOUR_PIECE_WEIGHTS = Object.freeze({ head: 28, gloves: 28, legs: 24, chest: 20 });
// Vale para armadura e escudo.
export const FAMILY_WEIGHTS = Object.freeze({ str: 100, dex: 100, int: 100, strDex: 60, strInt: 60, dexInt: 60 });

// Cor inicial, antes do bônus de raridade. Único ainda não tem lista.
export const RARITY_WEIGHTS = Object.freeze({
  common: Object.freeze({ normal: 75, magic: 22, rare: 3 }),
  magic: Object.freeze({ normal: 55, magic: 38, rare: 7 }),
  rare: Object.freeze({ normal: 30, magic: 50, rare: 20 }),
  unique: Object.freeze({ normal: 30, magic: 50, rare: 20 }) // teste: igual ao raro, até existirem os drops só de chefe
});

export const AFFIX_COUNT_WEIGHTS = Object.freeze({
  magic: Object.freeze({ 1: 60, 2: 40 }),
  rare: Object.freeze({ 2: 20, 3: 50, 4: 30 })
});
export const AFFIX_LIMITS = Object.freeze({
  normal: Object.freeze({ prefix: 0, suffix: 0 }),
  magic: Object.freeze({ prefix: 1, suffix: 1 }),
  rare: Object.freeze({ prefix: 2, suffix: 2 })
});

// O nível do item fica nos 10 últimos níveis até o do monstro.
export const ITEM_LEVEL_WINDOW = 10;
export function getItemLevelRange(monsterLevel) {
  if (!Number.isInteger(monsterLevel) || monsterLevel < 1 || monsterLevel > 101) {
    throw new RangeError('Nível de monstro deve ser um inteiro entre 1 e 101.');
  }
  const maximum = Math.min(100, monsterLevel); // o item para no 100
  return { minimum: Math.max(1, maximum - ITEM_LEVEL_WINDOW + 1), maximum };
}
