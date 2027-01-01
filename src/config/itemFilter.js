import { BASE_LEVELS } from './items/bases.js';
import { ITEM_TYPE_NAMES } from './items/slots.js';

// As fileiras do filtro de itens do chão. Fileira nova entra aqui: um id, os botões e o que ler no item.
// read({ item, base, tier }): o botão que fala deste item.
const named = (names) => Object.entries(names).map(([id, name]) => ({ id, name: name.toUpperCase() }));

export const FILTER_ROWS = Object.freeze([
  { id: 'tier', name: 'TIER', color: '#3fe0c0', options: BASE_LEVELS.map((_, i) => BASE_LEVELS.length - i).map((tier) => ({ id: String(tier), name: `T${tier}` })), read: ({ tier }) => String(tier) },
  { id: 'rarity', name: 'RARIDADE', options: [
    { id: 'normal', name: 'NORMAL', color: '#c9d2f2' }, { id: 'magic', name: 'MÁGICO', color: '#5c9bff' },
    { id: 'rare', name: 'RARO', color: '#ffd23f' }, { id: 'unique', name: 'ÚNICO', color: '#ff8a3c' } // ainda não existe no jogo
  ], read: ({ item }) => item.rarity },
  { id: 'type', name: 'TIPO', color: '#c9a2ff', columns: 5, options: named(ITEM_TYPE_NAMES), read: ({ base }) => base.item }
]);
