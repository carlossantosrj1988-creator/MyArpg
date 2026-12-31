// Keystones: cada uma é um planeta na árvore. Mudam uma regra do jogo e cobram um preço.
// from: o nó de onde se chega nela. far: distância do centro da árvore. art: o desenho em src/ui/tree/planets.js.
export const KEYSTONES = [
  {
    id: 'ks-duas-espadas', name: 'DUAS ESPADAS', from: 'c4-9', degrees: 150, far: 1590, art: 'swords', color: '#ff5a3c',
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
  }
];
