// Ascendência: o retrato do personagem no centro da árvore, com as passivas únicas dele por cima.
// Regras do Carlos: 2 pontos por personagem e no mínimo 4 passivas para escolher, todas soltas: nenhuma exige outra.
export const ASCENDANCY_POINTS = 2;
export const MIN_ASCENDANCY_NODES = 4;

export const ASCENDANCIES = {
  errante: {
    name: 'COMBATENTE',
    // Pintura de verdade, de propósito: o resto do jogo é pixel. Quadrada, já recortada na borda do círculo.
    images: [{ path: 'assets/ascendencia/errante.jpg', smooth: true }],
    points: { x: 0.02, y: 0.9 }, // onde ficam as pedras dos pontos
    // x e y: do meio, de -1 a 1, sem tapar o rosto. art: o desenho de dentro (src/ui/tree/medallions.js). effect: o que se mexe em volta.
    // ready false: proposta do Claude, sem efeito no jogo até o Carlos decidir.
    nodes: [
      { id: 'asc-1', x: -0.58, y: -0.5, art: 'whirl', effect: 'blades', color: '#ff6a3c', name: 'EMBALO', ready: false,
        text: 'CADA ACERTO DÁ 3% DE VELOCIDADE DE ATAQUE POR 4 SEGUNDOS, ATÉ 10 VEZES.' },
      { id: 'asc-2', x: 0.67, y: -0.4, art: 'flame', effect: 'fire', color: '#3ca8ff', name: 'FÔLEGO DE GUERRA', ready: false,
        text: 'CADA ACERTO DEVOLVE 1 DE MANA.' },
      { id: 'asc-3', x: -0.56, y: 0.56, art: 'eye', effect: 'reticle', color: '#ffc83c', name: 'FOCO', ready: false,
        text: 'CADA ACERTO SEGUIDO NO MESMO ALVO DÁ 4% MAIS DANO NELE, ATÉ 5 VEZES.' },
      { id: 'asc-4', x: 0.69, y: 0.36, art: 'quake', effect: 'pulse', color: '#b07aff', name: 'RESSONÂNCIA', ready: false,
        text: 'A CADA 10 ACERTOS, O PRÓXIMO EXPLODE EM VOLTA COM O MESMO DANO.' }
    ]
  }
};
