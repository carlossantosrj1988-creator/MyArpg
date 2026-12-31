// Keystones: cada uma é um planeta na árvore. Mudam uma regra do jogo e cobram um preço.
// from: o nó de onde se chega nela. degrees e far: ângulo e distância do centro da árvore. radius: tamanho do planeta. label: a que distância abaixo fica o nome. art: o desenho em src/ui/tree/planets.js.
export const KEYSTONES = [
  {
    id: 'ks-duas-espadas', name: 'DUAS ESPADAS', from: 'c4-9', degrees: 150, far: 1590, radius: 70, label: 161, art: 'swords', color: '#ff5a3c',
    effects: [
      { good: true, text: 'A ESPADA VIRA ARMA DE 1 MÃO: DÁ PARA USAR UMA EM CADA MÃO.' },
      { good: false, text: 'ARMAS PEDEM O TRIPLO DE ATRIBUTO.' },
      { good: false, text: 'A FORÇA DÁ METADE DA VIDA.' }
    ],
    modifiers: [
      { stat: 'oneHandedSwords', kind: 'flat', value: 1 },
      { stat: 'weaponRequirementMore', kind: 'flat', value: 200 }, // +200% = o triplo
      { stat: 'lifeFromStrengthLess', kind: 'flat', value: 50 }
    ]
  },
  {
    // No vão entre o começo do FOR e do FOR + DES, ao lado da Coroa
    id: 'ks-espada-escudo', name: 'ESPADA E ESCUDO', from: 'i-J', degrees: 104.5, far: 432, radius: 42, label: 140, art: 'shield', color: '#7fd0ff',
    effects: [
      { good: true, text: 'DÁ PARA USAR ESCUDO COM A ESPADA.' },
      { good: true, text: 'SEM NENHUMA PENALIDADE.' }
    ],
    modifiers: [{ stat: 'shieldWithSword', kind: 'flat', value: 1 }]
  }
];
