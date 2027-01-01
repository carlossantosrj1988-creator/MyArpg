import { PHASE_STONE_MAX_TIER, STONE_TOP_TIER, STONE_TYPES, getPhaseStoneCombinedTier } from '../config/phaseStones.js';
import { isStoneMod } from '../items/stoneMods.js';

export const STONES_CARRIED = 20;    // no personagem
export const STONES_PER_TIER = 20;   // no baú, em cada tier, os 4 tipos juntos
export const STONES_TO_COMBINE = 3;

// Cada pedra é uma peça só, porque cada uma vai ter os mods dela.
export const makeStone = ({ id, tier }) => ({ kind: 'stone', id, tier, rarity: 'normal', affixes: [] });

const ORDER = STONE_TYPES.map(({ id }) => id);
const byTier = (a, b) => b.tier - a.tier || ORDER.indexOf(a.id) - ORDER.indexOf(b.id);
const known = (stone) => ORDER.includes(stone?.id) && Number.isInteger(stone.tier) && stone.tier >= 1 && stone.tier <= STONE_TOP_TIER;

// As pedras que o personagem carrega
export class PhaseStoneSystem {
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
    this.capacity = STONES_CARRIED;
    this.items = [];
  }

  get free() { return this.capacity - this.items.length; }

  add(stone) {
    if (this.free <= 0) return false;
    this.items.push(stone.affixes ? stone : makeStone(stone));
    this.items.sort(byTier);
    return true;
  }

  remove(stone) {
    const index = this.items.indexOf(stone);
    if (index < 0) return false;
    this.items.splice(index, 1);
    return true;
  }

  // As iguais a esta: mesmo tipo e mesmo tier. A própria vem primeiro, e depois as que menos valem
  getEqual(stone) {
    return [stone, ...this.items.filter((one) => one !== stone && one.id === stone.id && one.tier === stone.tier)
      .sort((a, b) => a.affixes.length - b.affixes.length)];
  }

  canCombine(stone) { return this.items.includes(stone) && stone.tier < PHASE_STONE_MAX_TIER && this.getEqual(stone).length >= STONES_TO_COMBINE; }

  // 3 iguais viram 1 do tier seguinte. Devolve a nova, ou null
  combine(stone) {
    if (!this.canCombine(stone)) return null;
    const used = this.getEqual(stone).slice(0, STONES_TO_COMBINE);
    for (const one of used) this.remove(one);
    const made = makeStone({ id: stone.id, tier: getPhaseStoneCombinedTier(used.map(({ tier }) => tier)) });
    this.add(made);
    return made;
  }

  // Um de cada grupo que já dá para combinar
  listCombinable() {
    return this.items.filter((stone, index) => this.canCombine(stone) && this.items.findIndex((one) => one.id === stone.id && one.tier === stone.tier) === index);
  }

  save() { return this.items; }

  // currency: as pedras de antes da 0.51, que empilhavam na bolsa. Ninguém perde nada, mesmo passando de 20
  load(stones, currency = null) {
    this.items = (stones ?? []).filter(known).map((stone) => Object.assign(stone, { affixes: stone.affixes.filter(isStoneMod) }));
    for (const [key, amount] of [...currency ?? []]) {
      const [kind, id, tier] = key.split(':');
      if (kind !== 'stone') continue;
      currency.delete(key);
      const stone = { id, tier: Number(tier) };
      if (known(stone)) for (let i = 0; i < amount; i++) this.items.push(makeStone(stone));
    }
    this.items.sort(byTier);
  }
}

// O baú de pedras: um compartimento por tier. items é a própria lista guardada no save
export class StoneStash {
  constructor({ items, bag }) { this.items = items; this.bag = bag; }

  has(stone) { return this.items.includes(stone); }
  getTier(tier) { return this.items.filter((stone) => stone.tier === tier).sort(byTier); }
  hasRoom(tier) { return this.getTier(tier).length < STONES_PER_TIER; }

  store(stone) {
    if (!this.hasRoom(stone.tier) || !this.bag.remove(stone)) return false;
    this.items.push(stone);
    return true;
  }

  take(stone) {
    if (!this.has(stone) || !this.bag.add(stone)) return false;
    this.items.splice(this.items.indexOf(stone), 1);
    return true;
  }

  // Devolve quantas ficaram por falta de espaço no tier
  storeAll() {
    for (const stone of [...this.bag.items]) this.store(stone);
    return this.bag.items.length;
  }
}
