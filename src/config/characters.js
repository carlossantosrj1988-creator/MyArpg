// Personagens da seleção. Textos em maiúsculas: a letra da tela é em pixel.
// plane: índice em src/title/planes.js. As habilidades ainda são só demonstração.
export const CHARACTERS = [
  {
    id: 'errante', name: 'ERRANTE', style: 'PERTO E LONGE', plane: 4, color: '#ff5a6e',
    phrase: 'NÃO SABE ONDE ESTÁ. JÁ QUEBROU ALGUMA COISA.',
    skills: [
      { id: 'slash', name: 'CORTE LARGO', tags: 'ATAQUE, CORPO A CORPO, ÁREA', text: 'UM ARCO QUE PEGA TODO MUNDO EM VOLTA.' },
      { id: 'stray', name: 'TIRO PERDIDO', tags: 'ATAQUE, PROJÉTIL', text: 'QUICA DE UM MONSTRO PARA O OUTRO.' },
      { id: 'boomerang', name: 'ESPADA BUMERANGUE', tags: 'ATAQUE, PROJÉTIL', text: 'ATRAVESSA TODO MUNDO E VOLTA.' },
      { id: 'meteor', name: 'METEORO DE BOLSO', tags: 'MAGIA, PROJÉTIL, ÁREA', text: 'CAI DO CÉU E EXPLODE.' },
      { id: 'rift', name: 'RASGO', tags: 'MAGIA, ÁREA', text: 'UM BURACO SUGA OS MONSTROS E ESTOURA.' }
    ]
  },
  // Ainda sem dono: só a sombra. size = largura e altura da sombra
  { id: null, plane: 1, color: '#7dffc8', size: [1.25, 1.05] },
  { id: null, plane: 2, color: '#ffb45a', size: [0.8, 1.12] },
  { id: null, plane: 3, color: '#ff8ad0', size: [1, 0.85] },
  { id: null, plane: 0, color: '#ff9a4a', size: [1.4, 1.15] },
  { id: null, plane: 5, color: '#21e6ff', size: [0.85, 0.95] }
];
