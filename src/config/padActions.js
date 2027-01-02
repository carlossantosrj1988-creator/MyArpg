// O que cada botão do controle faz na luta. Dá para trocar em Opções, CONTROLE. Decidido com o Carlos em 2027-01-01.
// Nos menus é fixo: setinhas andam, X aciona e bolinha volta.
export const PAD_ACTIONS = Object.freeze([
  ['attack', 'HABILIDADE', 'square'], ['move', 'MOVIMENTO', 'circle'], ['pick', 'PEGAR ITEM', 'cross'], ['life', 'POÇÃO DE VIDA', 'l1'], ['mana', 'POÇÃO DE MANA', 'r1'],
  ['items', 'ITENS', 'triangle'], ['tree', 'PASSIVAS', 'l2'], ['status', 'STATUS', 'share'], ['options', 'OPÇÕES', 'options'], ['map', 'MAPA', 'r2'],
  ['flame1', 'HABILIDADE 2', 'up'], ['flame2', 'HABILIDADE 3', 'right'] // só para quem tem habilidade de ligar
].map(([id, name, button]) => Object.freeze({ id, name, button })));
export const BATTLE_BUTTONS = Object.freeze(['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2', 'share', 'options', 'up', 'down', 'left', 'right']);

// O sinal de cada botão: desenho, ou o nome curto
export const PAD_SIGNS = Object.freeze({
  cross: { color: '#7ab8ff', lines: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'] }, circle: { color: '#ff6a7a', lines: ['.###.', '#...#', '#...#', '#...#', '.###.'] },
  square: { color: '#ff8ad8', lines: ['#####', '#...#', '#...#', '#...#', '#####'] }, triangle: { color: '#5affb0', lines: ['..#..', '.#.#.', '.#.#.', '#...#', '#####'] },
  up: { color: '#c8d0ff', lines: ['..#..', '.###.', '#####'] }, down: { color: '#c8d0ff', lines: ['#####', '.###.', '..#..'] },
  left: { color: '#c8d0ff', lines: ['..#', '.##', '###', '.##', '..#'] }, right: { color: '#c8d0ff', lines: ['#..', '##.', '###', '##.', '#..'] },
  l1: { text: 'L1' }, r1: { text: 'R1' }, l2: { text: 'L2' }, r2: { text: 'R2' }, share: { text: 'SHARE' }, options: { text: 'OPT' }
});

// { ação: botão }, completo e sem botão repetido
export function cleanPadMap(saved) {
  const map = Object.fromEntries(PAD_ACTIONS.map(({ id, button }) => [id, button]));
  // Ação que nasceu depois da troca dele: entra no botão dela, ou no primeiro que sobrou
  if (saved && typeof saved === 'object') for (const { id, button } of PAD_ACTIONS) {
    if (saved[id] !== undefined) continue;
    const used = new Set(Object.values(saved));
    saved = { ...saved, [id]: used.has(button) ? BATTLE_BUTTONS.find((one) => !used.has(one)) : button };
  }
  const good = saved && typeof saved === 'object' && PAD_ACTIONS.every(({ id }) => BATTLE_BUTTONS.includes(saved[id]));
  if (!good) return map;
  const chosen = PAD_ACTIONS.map(({ id }) => saved[id]);
  return new Set(chosen).size === chosen.length ? Object.fromEntries(PAD_ACTIONS.map(({ id }, i) => [id, chosen[i]])) : map;
}

// Quem já usava o botão fica com o que sobrou
export function swapPad(map, action, button) {
  const other = Object.keys(map).find((id) => map[id] === button);
  return { ...map, ...(other ? { [other]: map[action] } : {}), [action]: button };
}
