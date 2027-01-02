// Sorteio dos modificadores de um monstro, e o que eles viram na ficha dele.
import { MONSTER_MODS, MONSTER_MOD_BY_ID, RARE_COUNTS } from '../config/monsterMods.js';
import { pickWeighted } from './generateItem.js';

const NEEDS = { projectile: (base) => base.attack === 'ranged', area: (base) => Boolean(base.area), evasion: (base) => Boolean(base.base?.evasion || base.growth?.evasion) };
const fits = (base, needs) => !needs || NEEDS[needs](base);

export const rollRareCount = (level, random = Math.random) => pickWeighted(RARE_COUNTS.find((entry) => level >= entry.level).weights, random);

export function getModPool({ level, rank, base = {} }) {
  return MONSTER_MODS.filter((mod) => mod.ilv <= level && !mod.waits && mod.ranks.includes(rank) && fits(base, mod.needs));
}

// first: modificadores que vêm com certeza (botão de teste)
export function rollMonsterMods({ level, rank, count, base, first = [] }, random = Math.random) {
  const ids = [...first];
  while (ids.length < count) {
    const pool = getModPool({ level, rank, base }).filter(({ id }) => !ids.includes(id));
    if (!pool.length) break;
    ids.push(pickWeighted(pool.map((mod) => [mod.id, mod.weight]), random));
  }
  return ids;
}

export const getInherited = (ids) => ids.filter((id) => MONSTER_MOD_BY_ID.get(id).inherits);

// share: a parte que vale (o bando do raro leva metade)
export const toModifiers = (ids, share = 1) => ids.flatMap((id) => MONSTER_MOD_BY_ID.get(id).stats.map(([stat, kind, value]) => ({ stat, kind, value: value * share })));

// Os nomes para a barra de vida, dois por linha
export function getModLines({ mods }) {
  const names = [...mods].map((id) => MONSTER_MOD_BY_ID.get(id).name);
  return Array.from({ length: Math.ceil(names.length / 2) }, (_, i) => names.slice(i * 2, i * 2 + 2).join(' - '));
}
