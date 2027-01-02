// Moedas, na ordem de peso. Fonte: Claude/decisoes/05-drops-itens-e-moedas.md.
// level = nível do monstro em que começa a cair.
const currency = (id, name, weight, level, description) => Object.freeze({ id, name, weight, level, description });

export const CURRENCY_TYPES = Object.freeze([
  currency('spark', 'Faísca', 100, 1, 'Normal vira Mágico'),
  currency('restart', 'Reinício', 80, 5, 'Troca os afixos do Mágico'),
  currency('extra-module', 'Módulo Extra', 55.5, 10, '+1 afixo no Mágico'),
  currency('upgrade', 'Upgrade', 34.3, 40, 'Mágico vira Raro, +1 afixo'),
  currency('overload', 'Sobrecarga', 28, 20, 'Normal vira Raro'),
  currency('format', 'Formatação', 26, 15, 'Volta a Normal'),
  currency('undo', 'Desfazer', 26, 10, 'Remove 1 ponto de habilidade, aura ou passiva'),
  currency('short-circuit', 'Curto-Circuito', 24, 30, 'Troca os afixos do Raro'),
  currency('virus', 'Vírus', 21, 50, 'Muda de forma imprevisível e trava'),
  currency('pure-core', 'Núcleo Puro', 18.1, 60, '+1 afixo no Raro'),
  currency('eraser', 'Apagador', 8, 65, 'Tira 1 afixo ao acaso'),
  currency('calibrator', 'Calibrador', 4, 70, 'Sorteia de novo os valores'),
  // Salvam da morte. Pesos e níveis de teste
  currency('reboot', 'Reboot', 10, 5, 'Vida extra. Ao cair, recomeça a fase do início e perde o que pegou nela'),
  currency('backup', 'Backup', 3, 15, 'Vida extra. Ao cair, levanta na hora, com 3 segundos de invencibilidade. Vai antes do Reboot'),
  currency('continue', 'Continue', 2, 10, 'Ao morrer, evita o fim de jogo e volta para a fogueira')
]);
