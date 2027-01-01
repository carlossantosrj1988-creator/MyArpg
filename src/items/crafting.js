// O que cada moeda faz com um equipamento. Fonte: Claude/decisoes/05-drops-itens-e-moedas.md.
import { ITEM_AFFIXES, getAvailableAffixes } from '../config/items/affixes.js';
import { canCraftStone, craftStone } from './stoneMods.js';
import { AFFIX_LIMITS } from '../config/items/dropWeights.js';
import { addAffix, fillAffixes, getItemBase, getRequiredLevel, pickWeighted, rollAffix, rollRange } from './generateItem.js';

const AFFIX_BY_ID = new Map(ITEM_AFFIXES.map((affix) => [affix.id, affix]));
const maximum = (item) => Object.values(AFFIX_LIMITS[item.rarity]).reduce((total, value) => total + value, 0);
const hasRoom = (item) => item.affixes.length < maximum(item) && addAffix(item, getItemBase(item), () => 0) !== null;

function reroll(item, rarity, random) {
  item.rarity = rarity;
  item.affixes = [];
  fillAffixes(item, getItemBase(item), random);
}

function addOne(item, random) {
  const affix = addAffix(item, getItemBase(item), random);
  if (affix) item.affixes.push(affix);
}

// Mantém afixo e tier; só os números mudam.
function recalibrate(item, random) {
  for (const affix of item.affixes) {
    const { hit, step, tiers } = AFFIX_BY_ID.get(affix.id);
    const { values } = tiers.find((entry) => entry.tier === affix.tier);
    affix.values = (hit ? values : [values]).map((range) => rollRange(range, step, random));
  }
  const ranges = getItemBase(item).implicits;
  for (const implicit of item.implicits) {
    const source = ranges.find(({ stat, from }) => stat === implicit.stat || from?.includes(implicit.stat));
    if (!implicit.virus && source && !source.range) implicit.values = [rollRange([source.min, source.max], source.step ?? 1, random)];
  }
}

// Vírus: um de quatro resultados, com a mesma chance, e o item trava para sempre.
const VIRUS_RESULTS = {
  nothing: () => 'Nada mudou. Mas agora está travado.',
  rewrite: (item, random) => { reroll(item, 'rare', random); return 'O vírus reescreveu o item inteiro.'; },
  implicit: (item, random) => {
    const pool = getAvailableAffixes(getItemBase(item), item.itemLevel);
    const affix = rollAffix(pickWeighted(pool.map((entry) => [entry, entry.weight]), random), item.itemLevel, random);
    item.implicits.push({ stat: affix.stat, values: affix.values, virus: true });
    return 'O item ganhou um bônus que não devia existir.';
  },
  overflow: (item, random) => {
    for (const affix of item.affixes) {
      const { step } = AFFIX_BY_ID.get(affix.id);
      const factor = 0.8 + random() * 0.4;
      affix.values = affix.values.map((value) => Math.max(step, Math.round(value * factor / step) * step))
        .map((value) => Math.round(value * 1000) / 1000);
    }
    return 'Os números saíram do limite, para mais ou para menos.';
  }
};

const isRarity = (...rarities) => (item) => rarities.includes(item.rarity);

// can: quando a moeda serve. use: muda o item e pode devolver um aviso.
const CRAFTS = {
  spark: { can: isRarity('normal'), use: (item, random) => reroll(item, 'magic', random) },
  restart: { can: isRarity('magic'), use: (item, random) => reroll(item, 'magic', random) },
  'extra-module': { can: (item) => item.rarity === 'magic' && hasRoom(item), use: addOne },
  upgrade: { can: isRarity('magic'), use: (item, random) => { item.rarity = 'rare'; addOne(item, random); } },
  overload: { can: isRarity('normal'), use: (item, random) => reroll(item, 'rare', random) },
  format: { can: isRarity('magic', 'rare'), use: (item) => { item.rarity = 'normal'; item.affixes = []; } },
  'short-circuit': { can: isRarity('rare'), use: (item, random) => reroll(item, 'rare', random) },
  virus: {
    can: () => true,
    use: (item, random) => {
      const results = Object.values(VIRUS_RESULTS).filter((result) => result !== VIRUS_RESULTS.overflow || item.affixes.length);
      const message = results[Math.floor(random() * results.length)](item, random);
      item.corrupted = true;
      return message;
    }
  },
  'pure-core': { can: (item) => item.rarity === 'rare' && hasRoom(item), use: addOne },
  eraser: {
    can: (item) => item.affixes.length > 0,
    use: (item, random) => { item.affixes.splice(Math.floor(random() * item.affixes.length), 1); }
  },
  calibrator: { can: (item) => item.affixes.length > 0 || getItemBase(item).implicits.some(({ min, max, range }) => !range && min !== max), use: recalibrate }
};

export const isCraftingCurrency = (id) => Object.hasOwn(CRAFTS, id);

export function canCraft(item, id) {
  if (item.kind === 'stone') return canCraftStone(item, id);
  return isCraftingCurrency(id) && item.identified && !item.corrupted && CRAFTS[id].can(item);
}

// Muda o item no lugar. Devolve false se a moeda não serve, ou o aviso (texto vazio se não houver).
export function craft(item, id, random = Math.random) {
  if (item.kind === 'stone') return craftStone(item, id, random);
  if (!canCraft(item, id)) return false;
  const message = CRAFTS[id].use(item, random) ?? '';
  item.identified = true;
  item.requiredLevel = getRequiredLevel(getItemBase(item), item.affixes);
  return message;
}
