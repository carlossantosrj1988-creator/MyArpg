// Ascendência: o retrato do personagem no centro da árvore, com as passivas únicas dele por cima.
// Regras do Carlos: só passivas médias, no mínimo 6 (há personagem com 8 ou 10), em sequências que podem se ramificar.
// Todo personagem tem 4 pontos no total: sempre fica algo de fora.
export const ASCENDANCY_POINTS = 4;
export const MIN_ASCENDANCY_NODES = 6;

// Lugares em ângulo, no sentido do relógio a partir da direita; far é a distância do meio, de 0 a 1.
const at = (degrees, far = 0.77) => ({ x: Math.cos(degrees * Math.PI / 180) * far, y: Math.sin(degrees * Math.PI / 180) * far });

export const ASCENDANCIES = {
  errante: {
    name: 'ERRANTE',
    // Pintura de verdade, de propósito: o resto do jogo é pixel. Quadrada, já recortada na borda do círculo.
    images: [{ path: 'assets/ascendencia/errante.jpg', smooth: true }],
    start: at(90, 0.82),
    // requires: a passiva que precisa vir antes. effect: a animação dela. text: ainda por definir com o Carlos.
    nodes: [
      { id: 'asc-1', ...at(136), requires: null, effect: 'fire', color: '#ff8a3c' },
      { id: 'asc-2', ...at(172), requires: 'asc-1', effect: 'orbit', color: '#21e6ff' },
      { id: 'asc-3', ...at(208), requires: 'asc-2', effect: 'frost', color: '#bfe8ff' },
      { id: 'asc-4', ...at(46), requires: null, effect: 'pulse', color: '#ff5a6e' },
      { id: 'asc-5', ...at(12, 0.82), requires: 'asc-4', effect: 'rune', color: '#ffd23f' },
      { id: 'asc-6', ...at(-24, 0.72), requires: 'asc-4', effect: 'spark', color: '#c8a2ff' }
    ]
  }
};
