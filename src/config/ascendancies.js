// Ascendência: o retrato do personagem no centro da árvore, com as passivas únicas dele por cima.
// As passivas ainda não têm efeito nem ponto: quem define é o Carlos. Lugares em ângulo, no sentido do relógio a partir da direita.
const at = (degrees, far = 0.77) => ({ x: Math.cos(degrees * Math.PI / 180) * far, y: Math.sin(degrees * Math.PI / 180) * far });

export const ASCENDANCIES = {
  errante: {
    name: 'ERRANTE',
    // Uma pintura entra aqui: { path: 'assets/ascendencia/errante.jpg', smooth: true }, quadrada, já vale para todo zoom
    images: [128, 192, 288, 432].map((size) => ({ path: `assets/ascendencia/errante-${size}.png`, size })),
    // effect: a animação de cada passiva grande
    nodes: [
      { id: 'asc-1', ...at(117), from: null },
      { id: 'asc-2', ...at(146), from: 'asc-1', big: true, effect: 'fire', color: '#ff8a3c' },
      { id: 'asc-3', ...at(175), from: 'asc-2' },
      { id: 'asc-4', ...at(204), from: 'asc-3', big: true, effect: 'orbit', color: '#21e6ff' },
      { id: 'asc-5', ...at(63), from: null },
      { id: 'asc-6', ...at(34), from: 'asc-5', big: true, effect: 'pulse', color: '#ff5a6e' },
      { id: 'asc-7', ...at(5), from: 'asc-6' },
      { id: 'asc-8', ...at(-24), from: 'asc-7', big: true, effect: 'spark', color: '#c8a2ff' }
    ],
    start: at(90, 0.86)
  }
};
