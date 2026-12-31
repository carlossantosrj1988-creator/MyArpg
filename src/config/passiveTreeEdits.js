// Mudanças do Carlos sobre a árvore original (passiveTreeData.js), já na medida final. Aplicadas em passiveTreeLayout.js.
// Quem tinha ponto num galho que mudou de lugar recebe o ponto de volta ao carregar o save.
export const TREE_EDITS = {
  // O Arco saiu do lado do anel de fora (e-K), que virou lugar de Keystone, e foi para a quina do DES (c2-9), à direita do Lobo
  cut: [['e-K', 'g284']],
  place: { g284: [2822, 2352], g285: [2848, 2406], g286: [2808, 2456], g287: [2786, 2514], g288: [2774, 2576] },
  // Ganhou mais dois caminhos e mais duas médias: três flechas em leque, todas do mesmo comprimento
  add: [
    { id: 'arco-1', tipo: 'pequena', x: 2880, y: 2462 }, { id: 'arco-2', tipo: 'pequena', x: 2912, y: 2516 }, { id: 'arco-3', tipo: 'maior', x: 2946, y: 2572 },
    { id: 'arco-4', tipo: 'pequena', x: 2908, y: 2410 }, { id: 'arco-5', tipo: 'pequena', x: 2968, y: 2426 }, { id: 'arco-6', tipo: 'maior', x: 3030, y: 2446 }
  ],
  link: [['c2-9', 'g284'], ['g285', 'arco-1'], ['arco-1', 'arco-2'], ['arco-2', 'arco-3'], ['g285', 'arco-4'], ['arco-4', 'arco-5'], ['arco-5', 'arco-6']]
};
