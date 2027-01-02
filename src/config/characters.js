// Personagens da seleção. Textos em maiúsculas: a letra da tela é em pixel.
// plane: o tema de fundo de cada um, índice em SCENERY (src/title/planes.js). A vila do queijo (4) fica de fora: é piada para as fases altas.
// skills: ids de CHARACTER_SKILLS. weapon: a arma de quem acabou de nascer.
export const getCharacter = (id) => CHARACTERS.find((one) => one.id === id) ?? CHARACTERS[0];

export const CHARACTERS = [
  {
    id: 'errante', name: 'COMBATENTE', style: 'MUITOS ATAQUES', plane: 6, color: '#ff5a6e',
    phrase: 'NÃO SABE ONDE ESTÁ. NEM HÁ QUANTO TEMPO.',
    skills: ['double', 'elemental', 'multi'], weapon: 'pistol-garrucha'
  },
  {
    id: 'piromante', name: 'PIROMANTE', style: 'DEIXA QUEIMAR', plane: 2, color: '#ff8a2a',
    phrase: 'O MUNDO ESTAVA FRIO. ELA RESOLVEU.',
    skills: ['pira', 'lingua', 'manto'], weapon: 'wand-graveto'
  },
  // Ainda sem dono: só a sombra. size = largura e altura da sombra
  { id: null, plane: 1, color: '#7dffc8', size: [1.25, 1.05] },
  { id: null, plane: 3, color: '#ff8ad0', size: [1, 0.85] },
  { id: null, plane: 5, color: '#21e6ff', size: [0.85, 0.95] }
];
