// Mudanças do Carlos sobre a árvore original (passiveTreeData.js), já na medida final. Aplicadas em passiveTreeLayout.js.
// Quem tinha ponto num galho que mudou de lugar recebe o ponto de volta ao carregar o save.
export const TREE_EDITS = {
  // Galhos que só andam um pouco: qualquer estrela dele, e quanto
  shift: [{ star: 'g120', by: [-98, 40] }], // o Corvo abre espaço para o Arco
  // O Arco saiu do lado do anel de fora (e-K), que virou lugar de Keystone, e foi para o quinto nó do DES
  cut: [['e-K', 'g284']],
  place: { g284: [2302, 2084], g285: [2252, 2116], g286: [2196, 2104], g287: [2148, 2138], g288: [2106, 2180] },
  // Ganhou mais dois caminhos e mais duas médias
  add: [
    { id: 'arco-1', tipo: 'pequena', x: 2236, y: 2168 }, { id: 'arco-2', tipo: 'maior', x: 2190, y: 2208 },
    { id: 'arco-3', tipo: 'pequena', x: 2348, y: 2108 }, { id: 'arco-4', tipo: 'maior', x: 2292, y: 2148 }
  ],
  link: [['c2-5', 'g284'], ['g285', 'arco-1'], ['arco-1', 'arco-2'], ['g284', 'arco-3'], ['arco-3', 'arco-4']]
};
