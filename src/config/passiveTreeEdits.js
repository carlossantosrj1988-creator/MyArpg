// Mudanças do Carlos sobre a árvore original (passiveTreeData.js), já na medida final. Aplicadas em passiveTreeLayout.js.
// Quem tinha ponto num galho que mudou de lugar recebe o ponto de volta ao carregar o save.
export const TREE_EDITS = {
  // O Arco saiu do lado do anel de fora (e-K), que virou lugar de Keystone, e foi para a quina do DES (c2-9), à direita do Lobo
  cut: [['e-K', 'g284'], ['g54', 'g55']],
  // 0.40, com as pequenas: quem sai. Chave sem tronco; um caminho só no Mago, Olho, Cervo, Martelo, Urso e Fênix; Lobo mais curto;
  // Gato, Tubarão e Balança deixam de ser ponte
  remove: ['g308', 'g309', 'g237', 'g238', 'g239', 'g6', 'g7', 'g219', 'g220', 'g159', 'g160', 'g161', 'g304', 'g305', 'g86', 'g87',
    'g20', 'g21', 'g116', 'g117', 'g118', 'g327', 'g328', 'g329', 'g334', 'g335', 'g336'],
  together: [['g310', 'g313']], // a Chave se divide no nó de atributo, mas continua uma constelação só
  place: {
    g284: [2822, 2352], g285: [2848, 2406], g286: [2808, 2456], g287: [2786, 2514], g288: [2774, 2576],
    g310: [1099, 640], g311: [1173, 687], g313: [1055, 674], g314: [1085, 755], // Chave
    g235: [1428, 485], g236: [1376, 512], g4: [1969, 241], g5: [2007, 218], g84: [901, 455], g85: [902, 410], // Mago, Olho e Fênix
    g261: [645, 2335], g262: [692, 2299], g263: [748, 2290], g264: [796, 2314], g265: [808, 2364], // Javali: subiu, para não encostar no nó de atributo (0.101)
    g322: [2407, 1318], g321: [2362, 1356], g320: [2320, 1402], g119: [2282, 1450], // 0.103: o Gato subiu,
    g181: [2378, 1515], g182: [2328, 1550], g183: [2304, 1606], g184: [2318, 1664], // e a Pena foi para a esquerda, longe do nó de atributo
    g17: [2632, 2469], g18: [2640, 2557], g19: [2566, 2587], g54: [2908, 1628], g55: [2972, 1692] // Lobo e Borboleta
  },
  // Ganhou mais dois caminhos e mais duas médias: três flechas em leque, todas do mesmo comprimento
  add: [
    { id: 'arco-1', tipo: 'pequena', x: 2880, y: 2462 }, { id: 'arco-2', tipo: 'pequena', x: 2912, y: 2516 }, { id: 'arco-3', tipo: 'maior', x: 2946, y: 2572 },
    { id: 'arco-4', tipo: 'pequena', x: 2908, y: 2410 }, { id: 'arco-5', tipo: 'pequena', x: 2968, y: 2426 }, { id: 'arco-6', tipo: 'maior', x: 3030, y: 2446 },
    { id: 'polvo-1', tipo: 'pequena', x: 2339, y: 805 }, { id: 'polvo-2', tipo: 'pequena', x: 2296, y: 819 }, // o terceiro tentáculo
    { id: 'borboleta-1', tipo: 'pequena', x: 2927, y: 1673 },
    { id: 'sol-1', tipo: 'pequena', x: 836, y: 1085 }, { id: 'sol-2', tipo: 'pequena', x: 857, y: 1040 },
    { id: 'sol-3', tipo: 'pequena', x: 866, y: 995 }, { id: 'sol-4', tipo: 'pequena', x: 869, y: 949 }, // o lado do Escudo
    // Tocha (0.101): entre o Martelo e o Javali. Uma entrada, dois caminhos de duas e uma média só. Fica por último: a ordem dá o nome
    { id: 'tocha-1', tipo: 'pequena', x: 912, y: 2244 }, { id: 'tocha-2', tipo: 'pequena', x: 867, y: 2290 }, { id: 'tocha-3', tipo: 'pequena', x: 867, y: 2352 },
    { id: 'tocha-4', tipo: 'pequena', x: 957, y: 2290 }, { id: 'tocha-5', tipo: 'pequena', x: 957, y: 2352 }, { id: 'tocha-6', tipo: 'maior', x: 912, y: 2404 },
    // Lente (0.102): três casas à esquerda do Titã, subindo em curva para o lado dele
    { id: 'lente-1', tipo: 'pequena', x: 1150, y: 446 }, { id: 'lente-2', tipo: 'pequena', x: 1180, y: 390 }, { id: 'lente-3', tipo: 'pequena', x: 1240, y: 366 },
    { id: 'lente-4', tipo: 'pequena', x: 1272, y: 312 }, { id: 'lente-5', tipo: 'maior', x: 1262, y: 248 },
    // Gota (0.103): à direita da Pena, subindo, entre a Raposa e a Valsa dos Mortos
    { id: 'gota-1', tipo: 'pequena', x: 2502, y: 1556 }, { id: 'gota-2', tipo: 'pequena', x: 2550, y: 1512 }, { id: 'gota-3', tipo: 'maior', x: 2604, y: 1478 }
  ],
  link: [['e-AM', 'g310'], ['e-AM', 'g313'], ['g19', 'g22'], ['g242', 'polvo-1'], ['polvo-1', 'polvo-2'], ['polvo-2', 'g247'],
    ['g54', 'borboleta-1'], ['borboleta-1', 'g55'], ['c5-6', 'sol-1'], ['sol-1', 'sol-2'], ['sol-2', 'sol-3'], ['sol-3', 'sol-4'], ['sol-4', 'g278'],
    ['c2-9', 'g284'], ['g285', 'arco-1'], ['arco-1', 'arco-2'], ['arco-2', 'arco-3'], ['g285', 'arco-4'], ['arco-4', 'arco-5'], ['arco-5', 'arco-6'],
    ['m-T', 'tocha-1'], ['tocha-1', 'tocha-2'], ['tocha-2', 'tocha-3'], ['tocha-3', 'tocha-6'], ['tocha-1', 'tocha-4'], ['tocha-4', 'tocha-5'], ['tocha-5', 'tocha-6'],
    ['e-AN', 'lente-1'], ['lente-1', 'lente-2'], ['lente-2', 'lente-3'], ['lente-3', 'lente-4'], ['lente-4', 'lente-5'],
    ['m-H', 'gota-1'], ['gota-1', 'gota-2'], ['gota-2', 'gota-3']]
};
