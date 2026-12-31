// Vida em camadas, como nos jogos de briga de rua: cada camada tem uma cor, e debaixo dela já aparece a próxima.
// A última é sempre a amarela; quando ela cai, o que aparece é o vermelho.
// Sem azul nem ciano: azul é só o Escudo.
export const LAYER_COLORS = ['yellow', 'orange', 'green', 'purple', 'pink'];

// Devolve { left: camadas que restam, ratio: quanto resta da atual, color, under: cor de baixo ('red' na última) }
export function getLifeLayer(hp, maximum, layers) {
  const size = maximum / layers;
  const left = Math.min(layers, Math.max(0, Math.ceil(hp / size - 1e-9)));
  const colorOf = (number) => number <= 1 ? LAYER_COLORS[0] : LAYER_COLORS[1 + (number - 2) % (LAYER_COLORS.length - 1)];
  if (!left) return { left: 0, ratio: 0, color: 'yellow', under: 'red' };
  return { left, ratio: Math.min(1, (hp - (left - 1) * size) / size), color: colorOf(left), under: left === 1 ? 'red' : colorOf(left - 1) };
}
