import { FILTER_ROWS } from '../config/itemFilter.js';
import { getBaseTier, getItemBase } from './generateItem.js';

// hidden: os botões apagados, como 'tier:5' ou 'type:staff'
export const filterKey = (row, option) => `${row.id}:${option.id}`;
const KEYS = new Set(FILTER_ROWS.flatMap((row) => row.options.map((option) => filterKey(row, option))));
export const cleanFilter = (hidden) => (Array.isArray(hidden) ? [...new Set(hidden)].filter((key) => KEYS.has(key)) : []);

// Basta um botão apagado para o item sumir. Só equipamento: moeda, suporte e pedra aparecem sempre
export function isHidden(drop, hidden) {
  if (!hidden.length || drop.kind !== 'equipment') return false;
  const { item } = drop;
  const base = getItemBase(item);
  const facts = { item, base, tier: getBaseTier(base) };
  return FILTER_ROWS.some((row) => hidden.includes(`${row.id}:${row.read(facts)}`));
}
