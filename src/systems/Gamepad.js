// Leitura do controle de videogame. Cada botão é uma ligação: { b: número } ou { a: eixo, from: parado, to: apertado }.
// O nome é o da posição no controle do PS4, porque cada fabricante batiza de um jeito.
export const PAD_BUTTONS = Object.freeze([
  ['cross', 'X'], ['circle', 'BOLINHA'], ['square', 'QUADRADO'], ['triangle', 'TRIÂNGULO'],
  ['up', 'SETA PARA CIMA'], ['down', 'SETA PARA BAIXO'], ['left', 'SETA ESQUERDA'], ['right', 'SETA DIREITA'],
  ['l1', 'L1'], ['r1', 'R1'], ['l2', 'L2'], ['r2', 'R2'], ['share', 'SHARE'], ['options', 'OPTIONS'], // o touchpad fica de fora: no Android ele vira mouse, e não botão
  ['leftX', 'ANALÓGICO ESQUERDO PARA A DIREITA'], ['leftY', 'ANALÓGICO ESQUERDO PARA BAIXO'],
  ['rightX', 'ANALÓGICO DIREITO PARA A DIREITA'], ['rightY', 'ANALÓGICO DIREITO PARA BAIXO']
].map(([id, name]) => Object.freeze({ id, name })));

// O padrão dos navegadores
const button = (b) => Object.freeze({ b });
const axis = (a) => Object.freeze({ a, from: 0, to: 1 });
export const STANDARD_PAD = Object.freeze({
  cross: button(0), circle: button(1), square: button(2), triangle: button(3), l1: button(4), r1: button(5), l2: button(6), r2: button(7),
  share: button(8), options: button(9), up: button(12), down: button(13), left: button(14), right: button(15),
  leftX: axis(0), leftY: axis(1), rightX: axis(2), rightY: axis(3)
});

const MOVED = 0.55; // quanto um eixo precisa andar para contar
const isButtonDown = (one) => Boolean(one && (one.pressed || one.value > 0.5));

export function getPad(source = globalThis.navigator) {
  try { return [...source.getGamepads?.() ?? []].find((pad) => pad?.connected && (pad.buttons.length || pad.axes.length)) ?? null; } catch { return null; }
}

export const getRest = (pad) => [...pad.axes];

// O que está apertado agora, qualquer coisa. rest: os eixos com o controle solto
export function findInput(pad, rest) {
  const b = pad.buttons.findIndex(isButtonDown);
  if (b >= 0) return { b };
  const a = pad.axes.findIndex((value, i) => Math.abs(value - (rest[i] ?? 0)) > MOVED);
  return a < 0 ? null : { a, from: round(rest[a] ?? 0), to: round(pad.axes[a]) };
}
const round = (value) => Math.round(value * 100) / 100;

export function isDown(pad, link) {
  if (!pad || !link) return false;
  if (link.b !== undefined) return isButtonDown(pad.buttons[link.b]);
  const value = pad.axes[link.a];
  if (value === undefined) return false;
  // Setinhas num eixo só: cada uma é um valor, e solto fica fora de -1 a 1
  if (Math.abs(link.from) > 1.05) return Math.abs(value - link.to) < 0.2;
  return (value - link.from) / (link.to - link.from) > MOVED;
}

// O mesmo botão do controle em dois lugares, ou diferente do padrão
export const sameLink = (one, other) => Boolean(one && other) && (one.b !== undefined ? one.b === other.b
  : one.a === other.a && Math.abs(one.from - other.from) < 0.3 && Math.sign(one.to - one.from) === Math.sign(other.to - other.from) && (Math.abs(one.from) <= 1.05 || Math.abs(one.to - other.to) < 0.2));
export const describeLink = (link) => (!link ? '-' : link.b !== undefined ? `B${link.b}` : `E${link.a}${link.to > link.from ? '+' : '-'}`);

const valid = (link) => link && (Number.isInteger(link.b) || (Number.isInteger(link.a) && Number.isFinite(link.from) && Number.isFinite(link.to)));
export function cleanPad(saved) {
  if (!saved || typeof saved !== 'object') return null;
  const entries = PAD_BUTTONS.map(({ id }) => [id, saved[id]]).filter(([, link]) => valid(link));
  return entries.length ? Object.fromEntries(entries) : null;
}
