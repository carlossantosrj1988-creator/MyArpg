// A Pedra de Fase com mods: sorteio, textos, quanto ela paga e o que cada moeda faz nela.
import { STONE_MODS, PAY_BY_TIER, STONE_VIRUS_WEIGHTS } from '../config/stoneMods.js';
import { STONE_TOP_TIER, getPhaseStoneStartLevel } from '../config/phaseStones.js';
import { AFFIX_COUNT_WEIGHTS, AFFIX_LIMITS } from '../config/items/dropWeights.js';
import { pickWeighted, rollRange } from './generateItem.js';

const MOD_BY_ID = new Map(STONE_MODS.map((mod) => [mod.id, mod]));
const rollValue = (range, random) => rollRange(range, 1, random);

export const hasStoneMods = (stone) => stone.id === 'phase'; // as outras pedras ainda não têm mods

// Sorteia um mod que a pedra ainda não tem, entre os que o nível dela permite
function rollMod(stone, kinds, random) {
  const level = getPhaseStoneStartLevel(stone.tier);
  const used = new Set(stone.affixes.map(({ id }) => id));
  const pool = STONE_MODS.filter(({ id, kind, tiers }) => kinds.includes(kind) && !used.has(id) && tiers.some(({ ilv }) => ilv <= level));
  const mod = pool[Math.floor(random() * pool.length)];
  if (!mod) return null;
  const tier = pickWeighted(mod.tiers.filter(({ ilv }) => ilv <= level).map((entry) => [entry, entry.weight]), random);
  return { id: mod.id, kind: mod.kind, tier: tier.tier, values: tier.ranges.map((range) => rollValue(range, random)) };
}

const openKinds = (stone) => Object.entries(AFFIX_LIMITS[stone.rarity])
  .filter(([kind, limit]) => stone.affixes.filter((mod) => mod.kind === kind).length < limit).map(([kind]) => kind);

function addMod(stone, random, kinds = openKinds(stone)) {
  const mod = kinds.length ? rollMod(stone, kinds, random) : null;
  if (mod) stone.affixes.push(mod);
  return Boolean(mod);
}

export function rollStone(stone, rarity, random = Math.random) {
  stone.rarity = rarity;
  stone.affixes = [];
  const count = rarity === 'normal' ? 0 : Number(pickWeighted(Object.entries(AFFIX_COUNT_WEIGHTS[rarity]), random));
  for (let i = 0; i < count; i++) addMod(stone, random);
  return stone;
}

const fill = (text, values) => text.replace('{a}', String(values[0]).replace('.', ',')).replace('{b}', String(values[1]).replace('.', ','));
export const describeStoneMod = ({ id, values }) => fill(MOD_BY_ID.get(id).text, values);
export const shortStoneMod = ({ id, values }) => fill(MOD_BY_ID.get(id).short, values);

// Pedras guardadas antes da 0.55: o +1 nos normais virou o dos mágicos, e o dos raros ganhou valor
export function updateStoneMods(stone) {
  stone.affixes = stone.affixes.map((mod) => {
    if (mod.id === 'modifierCommon') return { ...mod, id: 'modifierMagic' };
    return mod.id === 'modifierRare' && !mod.values.length ? { ...mod, values: [2] } : mod;
  }).filter(({ id }) => MOD_BY_ID.has(id));
  return stone;
}

// Raridade e quantidade que a pedra paga, com o que o Vírus mexeu
export function getStonePay(stone) {
  const total = (kind) => stone.affixes.filter((mod) => mod.kind === kind).reduce((sum, { tier }) => sum + PAY_BY_TIER[tier], 0);
  const pay = { rarity: total('prefix'), quantity: total('suffix') };
  if (stone.payFactor) pay[stone.payFactor.stat] *= stone.payFactor.by;
  return pay;
}

const VIRUS = {
  lower: {
    use(stone) {
      if (stone.tier <= 1) return 'Nada mudou: não existe tier abaixo do T1.';
      stone.tier--;
      return `Caiu para T${stone.tier}.`;
    }
  },
  raise: { use(stone) { stone.tier = Math.min(STONE_TOP_TIER, stone.tier + 1); return `Subiu para T${stone.tier}!`; } },
  rewrite: { can: (stone) => stone.affixes.length > 0, use(stone, random) { rollStone(stone, stone.rarity, random); return 'Todos os mods foram trocados.'; } },
  extra: {
    use(stone, random) {
      if (stone.rarity === 'normal') stone.rarity = 'magic';
      return addMod(stone, random, ['prefix', 'suffix']) ? 'Ganhou um mod além do limite!' : 'Nada mudou.';
    }
  },
  pay: {
    can: (stone) => Object.values(getStonePay(stone)).some((value) => value > 0),
    use(stone, random) {
      const pay = getStonePay(stone);
      const options = Object.keys(pay).filter((stat) => pay[stat] > 0);
      const stat = options[Math.floor(random() * options.length)];
      const by = random() < 0.5 ? 2 : 0.5;
      stone.payFactor = { stat, by };
      return `${stat === 'rarity' ? 'Raridade' : 'Quantidade'} ${by > 1 ? 'dobrada!' : 'cortada pela metade.'}`;
    }
  }
};

const isRarity = (...list) => (stone) => list.includes(stone.rarity);
const room = (stone) => openKinds(stone).length > 0;
const CRAFTS = {
  spark: { can: isRarity('normal'), use: (stone, random) => { rollStone(stone, 'magic', random); } },
  restart: { can: isRarity('magic'), use: (stone, random) => { rollStone(stone, 'magic', random); } },
  'extra-module': { can: (stone) => stone.rarity === 'magic' && room(stone), use: (stone, random) => { addMod(stone, random); } },
  upgrade: { can: isRarity('magic'), use: (stone, random) => { stone.rarity = 'rare'; addMod(stone, random); } },
  overload: { can: isRarity('normal'), use: (stone, random) => { rollStone(stone, 'rare', random); } },
  format: { can: isRarity('magic', 'rare'), use: (stone) => { rollStone(stone, 'normal'); } },
  'short-circuit': { can: isRarity('rare'), use: (stone, random) => { rollStone(stone, 'rare', random); } },
  virus: {
    can: () => true,
    use(stone, random) {
      const id = pickWeighted(Object.entries(STONE_VIRUS_WEIGHTS).filter(([key]) => !VIRUS[key].can || VIRUS[key].can(stone)), random);
      const message = VIRUS[id].use(stone, random);
      stone.corrupted = true;
      return message;
    }
  },
  'pure-core': { can: (stone) => stone.rarity === 'rare' && room(stone), use: (stone, random) => { addMod(stone, random); } },
  eraser: { can: (stone) => stone.affixes.length > 0, use: (stone, random) => { stone.affixes.splice(Math.floor(random() * stone.affixes.length), 1); } },
  calibrator: {
    can: (stone) => stone.affixes.some((mod) => getRanges(mod).some(([min, max]) => min !== max)),
    use: (stone, random) => { for (const mod of stone.affixes) mod.values = getRanges(mod).map((range) => rollValue(range, random)); }
  }
};
const getRanges = ({ id, tier }) => MOD_BY_ID.get(id).tiers.find((entry) => entry.tier === tier).ranges;

export const canCraftStone = (stone, id) => hasStoneMods(stone) && !stone.corrupted && Object.hasOwn(CRAFTS, id) && CRAFTS[id].can(stone);

// Muda a pedra no lugar. Devolve false se a moeda não serve, ou o aviso
export function craftStone(stone, id, random = Math.random) {
  if (!canCraftStone(stone, id)) return false;
  return CRAFTS[id].use(stone, random) ?? '';
}
