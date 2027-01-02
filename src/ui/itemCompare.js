import { getLocalStats, describeMod, formatNumber, getModTag } from '../items/itemStats.js';

// O que um item dá, linha por linha, e como cada linha se sai contra a do outro item.
const DAMAGE = { physical: 'Dano físico', fire: 'Dano de fogo', cold: 'Dano de gelo', lightning: 'Dano de raio', chaos: 'Dano de caos' };
const mean = (list) => list.reduce((total, value) => total + value, 0) / (list.length || 1);

export function getItemLines(item) {
  const { stats } = getLocalStats(item);
  const lines = [];
  let tag = ''; // P ou S e o tier, só nos mods
  let part = 'stat'; // de onde a linha vem: 'stat' (números da peça), 'base' (implícito) ou 'mod'
  const add = (key, text, value) => lines.push({ key, text, value, part, tag });
  if (stats.damage) {
    add('dps', `Dano/s ${formatNumber(stats.dps)}`, stats.dps);
    for (const [type, range] of Object.entries(stats.damage)) add(`damage-${type}`, `${DAMAGE[type]} ${range[0]}–${range[1]}`, mean(range));
    add('rate', `Ataques/s ${formatNumber(stats.attacksPerSecond)}`, stats.attacksPerSecond);
    add('critical', `Crítico ${formatNumber(stats.criticalChance)}%`, stats.criticalChance);
    add('multiplier', `Dano crítico x${stats.criticalMultiplier}`, stats.criticalMultiplier);
  }
  for (const [stat, label] of [['defense', 'de Defesa'], ['evasion', 'de Evasão'], ['shield', 'de Escudo']]) if (stats[stat] !== undefined) add(stat, `${formatNumber(stats[stat])} ${label}`, stats[stat]);
  if (stats.block) add('block', `${stats.block}% de bloqueio`, stats.block);
  if (stats.aura) add('aura', `${stats.aura} de Aura`, stats.aura);
  if (!item.identified) return lines;
  for (const mod of [...item.implicits, ...[...item.affixes].sort((a, b) => a.kind.localeCompare(b.kind))]) {
    part = item.implicits.includes(mod) ? 'base' : 'mod';
    tag = part === 'mod' ? getModTag(mod) : '';
    const key = `mod-${mod.stat}`;
    const text = describeMod(mod);
    const same = lines.find((one) => one.key === key); // implícito e afixo do mesmo tipo: duas linhas, uma conta
    const value = mean(mod.values ?? [0]);
    if (same) { same.value += value; lines.push({ key, text, twin: same, part, tag }); } else add(key, text, value);
  }
  return lines;
}

// way: 1 ganha, -1 perde, 0 igual. gone: a linha só existe no item que sai
export function compareItems(next, current) {
  const [mine, theirs] = [getItemLines(next), current ? getItemLines(current) : []];
  const find = (list, key) => list.find((one) => one.key === key);
  const weigh = (line, list, absent) => {
    const value = (line.twin ?? line).value;
    const other = find(list, line.key);
    if (!other) return absent;
    return Math.abs(value - other.value) < 1e-6 ? 0 : value > other.value ? 1 : -1;
  };
  return {
    next: mine.map((line) => ({ text: line.text, part: line.part, tag: line.tag, way: weigh(line, theirs, 1) })),
    current: theirs.map((line) => ({ text: line.text, part: line.part, tag: line.tag, way: find(mine, line.key) ? 0 : -1 }))
  };
}
