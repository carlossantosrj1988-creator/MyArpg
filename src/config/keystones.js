// Keystones: cada uma é um planeta na árvore. Mudam uma regra do jogo e cobram um preço.
// from: o nó de onde se chega nela. degrees e far: ângulo e distância do centro da árvore. radius: tamanho do planeta. art: o desenho em src/ui/tree/planets.js.
// x e y, no lugar de degrees e far: posição direta na árvore.
// options: a Keystone pede uma escolha. Só vale depois de escolher; a primeira é de graça e trocar custa 1 Desfazer.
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
  },
  {
    // Divine Shield do PoE 1. Sai do mesmo nó do Dragão, descendo inclinada. A regra completa está em FaithShieldSystem.js
    id: 'ks-fe', name: 'ESCUDO DA FÉ', from: 'e-AF', x: 226, y: 1742, radius: 56, art: 'faith', color: '#ffd76a',
    effects: [
      { good: true, text: '3% DO DANO DE GOLPES SEGURADO PELA DEFESA NOS ÚLTIMOS 4 S REGENERA COMO ESCUDO DE VIDA POR SEGUNDO.' },
      { good: false, text: 'O ESCUDO DE VIDA NÃO SE RECUPERA ACIMA DA DEFESA.' }
    ],
    modifiers: [
      { stat: 'heldDamageToShield', kind: 'flat', value: 3 },
      { stat: 'shieldLimitedByDefense', kind: 'flat', value: 1 }
    ]
  },
  {
    // Ghost Dance do PoE 1, o espelho do Escudo da Fé, no nó oposto da árvore e no lugar antigo do Arco. Regra em GhostShroudSystem.js
    id: 'ks-valsa', name: 'VALSA DOS MORTOS', from: 'e-K', x: 2624, y: 1672, radius: 56, art: 'ghost', color: '#9affd8',
    effects: [
      { good: true, text: 'A CADA 2 S, GANHE UM ESPÍRITO, ATÉ 3.' },
      { good: true, text: 'AO LEVAR UM GOLPE, PERCA UM ESPÍRITO E RECUPERE 3% DA EVASÃO COMO ESCUDO DE VIDA.' },
      { good: false, text: 'O ESCUDO DE VIDA NÃO SE RECUPERA ACIMA DA EVASÃO.' }
    ],
    modifiers: [
      { stat: 'evasionToShieldPerShroud', kind: 'flat', value: 3 },
      { stat: 'shieldLimitedByEvasion', kind: 'flat', value: 1 }
    ]
  },
  {
    // Iron Reflexes do PoE, na ponta do FOR + DES, ao lado da Espada. A conta está em PlayerStats.calculate
    id: 'ks-aco', name: 'CORPO DE AÇO', from: 'c3-9', x: 1615, y: 3140, radius: 60, art: 'iron', color: '#c4d0e4',
    effects: [
      { good: true, text: 'CONVERTE TODA A EVASÃO EM DEFESA.' },
      { good: false, text: 'VOCÊ NÃO PODE EVADIR.' }
    ],
    modifiers: [{ stat: 'evasionToDefense', kind: 'flat', value: 1 }]
  },
  {
    // A primeira original do Carlos. Sai do mesmo nó do Arco, na quina do DES. A conta está em PlayerStats.calculate
    id: 'ks-intocavel', name: 'INTOCÁVEL', from: 'c2-9', x: 2985, y: 2215, radius: 54, art: 'wind', color: '#7dffa8',
    effects: [
      { good: false, text: 'VOCÊ NÃO TEM EVASÃO BASE.' },
      { good: true, text: 'ESCOLHA 1 PARA EVADIR 100%:' }
    ],
    options: [
      { label: 'CORPO A CORPO', color: '#ff8a6a', modifiers: [{ stat: 'evadeAllMelee', kind: 'flat', value: 1 }] },
      { label: 'PROJÉTEIS', color: '#ffe07a', modifiers: [{ stat: 'evadeAllProjectile', kind: 'flat', value: 1 }] },
      { label: 'ÁREA', color: '#7ad8ff', modifiers: [{ stat: 'evadeAllArea', kind: 'flat', value: 1 }] }
    ],
    modifiers: [{ stat: 'noBaseEvasion', kind: 'flat', value: 1 }]
  }
];
