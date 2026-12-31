// Keystones: cada uma é um planeta na árvore. Mudam uma regra do jogo e cobram um preço.
// from: o nó de onde se chega nela. degrees e far: ângulo e distância do centro da árvore. radius: tamanho do planeta. art: o desenho em src/ui/tree/planets.js.
// x e y, no lugar de degrees e far: posição direta na árvore.
// opens: galhos que andam um pouco para abrir espaço, por qualquer estrela deles.
export const KEYSTONES = [
  {
    id: 'ks-duas-espadas', name: 'DUAS ESPADAS', from: 'c4-9', degrees: 150, far: 1590, radius: 70, art: 'swords', color: '#ff5a3c',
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
    id: 'ks-espada-escudo', name: 'ESPADA E ESCUDO', from: 'i-J', degrees: 104.5, far: 432, radius: 42, art: 'shield', color: '#7fd0ff',
    effects: [
      { good: true, text: 'DÁ PARA USAR ESCUDO COM A ESPADA.' },
      { good: true, text: 'SEM NENHUMA PENALIDADE.' }
    ],
    modifiers: [{ stat: 'shieldWithSword', kind: 'flat', value: 1 }]
  },
  {
    // Mind Over Matter do PoE 1 (não a do 2), entre a Balança e a Ampulheta
    id: 'ks-mente', name: 'MENTE SOBRE O CORPO', from: 'i-Q', x: 1291, y: 1068, radius: 40, art: 'mind', color: '#b89aff',
    opens: [{ star: 'g138', by: [-34, -10] }, { star: 'g199', by: [56, -20] }],
    effects: [
      { good: true, text: '40% DO DANO QUE IRIA PARA A VIDA SAI ANTES DA MANA.' },
      { text: 'O ESCUDO DE VIDA CONTINUA NA FRENTE DOS DOIS.' }
    ],
    modifiers: [{ stat: 'damageFromMana', kind: 'flat', value: 40 }]
  },
  {
    // Eldritch Battery do PoE 2: sai do nó do hexágono ao lado do Olho e fica do lado de dentro, no campo do Cristal
    id: 'ks-bateria', name: 'BATERIA ARCANA', from: 'e-B', x: 1984, y: 668, radius: 54, art: 'battery', color: '#5ad8ff',
    effects: [
      { good: true, text: 'TODO O ESCUDO DE VIDA FIXO VIRA MANA.' },
      { text: 'OS BÔNUS EM % DE ESCUDO NÃO CONTAM NA TROCA.' },
      { good: false, text: 'VOCÊ FICA SEM ESCUDO DE VIDA.' }
    ],
    modifiers: [{ stat: 'shieldToMana', kind: 'flat', value: 1 }]
  }
];
