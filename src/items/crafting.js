// O que cada moeda faz com um equipamento. Fonte: Claude/decisoes/05-drops-itens-e-moedas.md.
import { VIRUS_IMPLICITS, ITEM_VIRUS_WEIGHTS } from '../config/items/virusImplicits.js';
import { ITEM_AFFIXES } from '../config/items/affixes.js';
import { canCraftStone, craftStone } from './stoneMods.js';
import { AFFIX_LIMITS } from '../config/items/dropWeights.js';
import { addAffix, fillAffixes, getItemBase, getRequiredLevel, pickWeighted, rollRange } from './generateItem.js';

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

// Vírus: um resultado só, e o item trava para sempre. Regras em Claude/virus-nos-itens.md.
const pick = (list, random) => list[Math.floor(random() * list.length)];
const neighbor = (affix, way) => AFFIX_BY_ID.get(affix.id)?.tiers.find(({ tier }) => tier === affix.tier + way); // T1 é o melhor

function moveTier(item, way, random) {
  const affix = pick(item.affixes.filter((one) => neighbor(one, way)), random);
  const { hit, step } = AFFIX_BY_ID.get(affix.id);
  const { tier, ilv, values } = neighbor(affix, way);
  Object.assign(affix, { tier, ilv, values: (hit ? values : [values]).map((range) => rollRange(range, step, random)) });
}

// 20% para cima ou para baixo num afixo só. Número pequeno anda um passo, e nunca chega a zero
function shiftAffix(item, random) {
  const affix = pick(item.affixes, random);
  const { step } = AFFIX_BY_ID.get(affix.id);
  const move = (value, way) => Math.round(Math.max(step, value + way * Math.max(step, Math.round(value * 0.2 / step) * step)) * 1000) / 1000;
  const falls = affix.values.some((value) => move(value, -1) !== value); // no mínimo, só dá para subir
  const way = falls && random() < 0.5 ? -1 : 1;
  affix.values = affix.values.map((value) => move(value, way));
  return way > 0 ? 'Um afixo ficou 20% mais forte.' : 'Um afixo ficou 20% mais fraco.';
}

const VIRUS_RESULTS = {
  lower: { can: (item) => item.affixes.some((one) => neighbor(one, 1)), use: (item, random) => { moveTier(item, 1, random); return 'Um afixo desceu 1 tier.'; } },
  raise: { can: (item) => item.affixes.some((one) => neighbor(one, -1)), use: (item, random) => { moveTier(item, -1, random); return 'Um afixo subiu 1 tier!'; } },
  rewrite: { can: (item) => item.affixes.length > 0, use: (item, random) => { reroll(item, item.rarity, random); return 'O vírus trocou todos os afixos.'; } },
  shift: { can: (item) => item.affixes.length > 0, use: shiftAffix },
  implicit: {
    can: () => true,
    use: (item, random) => {
      const { stat, from, min, max } = pickWeighted(VIRUS_IMPLICITS[getItemBase(item).item].map((entry) => [entry, entry.weight]), random);
      item.implicits.push({ stat: stat ?? pick(from, random), values: [rollRange([min, max], 1, random)], virus: true });
      return 'O item ganhou um bônus que não devia existir.';
    }
  },
  extra: {
    can: () => true,
    use: (item, random) => {
      if (item.rarity === 'normal') item.rarity = 'magic';
      const affix = addAffix(item, getItemBase(item), random, undefined, true);
      if (affix) item.affixes.push(affix);
      return affix ? 'Ganhou um afixo além do limite!' : 'Nada mudou. Mas agora está travado.';
    }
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
      const options = Object.entries(ITEM_VIRUS_WEIGHTS).filter(([id]) => VIRUS_RESULTS[id].can(item));
      const message = VIRUS_RESULTS[pickWeighted(options, random)].use(item, random);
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
