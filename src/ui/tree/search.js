import { MEDIUMS } from '../../config/mediumPassives.js';
import { SMALLS } from '../../config/smallPassives.js';
import { KEYSTONES } from '../../config/keystones.js';
import { ELEMENTS } from '../../config/titan.js';

// Busca da árvore, sem desenho: pelo nome da figura (coruja), pelo nome da passiva e por qualquer palavra da descrição.
// Todas as palavras têm que estar na mesma linha; o nome da figura e o da passiva valem para todas as linhas dela.
const SKIP = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'no', 'na', 'com', 'por', 'que', 'mais']);
// O que o jogador pode escrever no lugar da palavra do jogo
const SAME = {
  block: 'bloqueio', bloquear: 'bloqueio', minion: 'lacaio', criatura: 'lacaio', frio: 'gelo', congelar: 'gelo', eletrico: 'raio', hp: 'vida', mp: 'mana',
  es: 'escudodevida', rapido: 'velocidade', speed: 'velocidade', pistola: 'armadefogo', rifle: 'armadefogo', tiro: 'projetil', flecha: 'projetil', bala: 'projetil',
  aoe: 'area', crit: 'critico', dot: 'veneno', pocao: 'pocoes', cast: 'conjuracao', ataca: 'ataque', envenena: 'veneno', atributo: 'atributo'
};
const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/escudos? de vida/g, 'escudodevida').replace(/armas? de fogo/g, 'armadefogo').replace(/[^a-z0-9%+]+/g, ' ').trim();
const single = (word) => word.length > 3 ? word.replace(/s$/, '') : word;
const split = (text) => plain(text).split(' ').filter((word) => word && !SKIP.has(word)).map(single);

// Palavras próximas que o texto do jogo não escreve: "atacam mais rápido" também é velocidade de ataque
function readLine(text) {
  const words = split(text);
  const has = (start) => words.some((word) => word.startsWith(start));
  if (has('rapid')) words.push('velocidade');
  if (has('atac')) words.push('ataque');
  if (has('conjura')) words.push('conjuracao');
  if (has('envenen')) words.push('veneno');
  return words;
}

// Quantas letras é preciso trocar, pôr ou tirar
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
const exact = (word, text) => text.startsWith(word);
const close = (word, text) => exact(word, text) || (word.length >= 4 && distance(word, text.slice(0, Math.max(word.length, text.length - 2))) <= (word.length >= 8 ? 2 : 1));

const ATTRIBUTES = { for: 'for força', des: 'des destreza', int: 'int inteligência' };

// nodes: os da árvore e os da ascendência. homes: id -> constelação
export function buildSearch(nodes, homes, ascendancy) {
  const keystones = new Map(KEYSTONES.map((keystone) => [keystone.id, keystone]));
  const entries = nodes.filter(({ tipo }) => tipo !== 'centro').map((node) => {
    const [medium, small, keystone, figure] = [MEDIUMS.get(node.id), SMALLS.get(node.id), keystones.get(node.id), homes.get(node.id)];
    const head = [figure?.name, medium?.name, node.elemento && ELEMENTS[node.elemento].name];
    let lines = [];
    if (medium) { head.push('média grande'); lines = medium.lines.map(([text]) => text); }
    else if (small) { head.push('pequena'); lines = [small.line[0]]; }
    else if (keystone) { head.push('keystone', keystone.name); lines = [...keystone.effects.map(({ text }) => text), ...(keystone.options ?? []).map(({ label }) => label)]; }
    else if (node.tipo === 'ascendencia') { head.push('ascendência', node.name, ascendancy.data.name); lines = [node.text]; }
    else lines = [`atributo ${(node.escolha ?? [node.atributos ?? {}]).flatMap((one) => Object.keys(one)).map((key) => ATTRIBUTES[key]).join(' ')}`];
    return { node, head: split(head.filter(Boolean).join(' ')), lines: (lines.length ? lines : ['']).map(readLine) };
  });
  // Devolve um Set de ids. Sem nada igual, aceita letra trocada
  return (query) => {
    const words = split(query).map((word) => SAME[word] ?? word);
    if (!words.length || words.join('').length < 2) return new Set();
    for (const match of [exact, close]) {
      const found = entries.filter(({ head, lines }) => lines.some((line) => words.every((word) => head.some((text) => match(word, text)) || line.some((text) => match(word, text)))));
      if (found.length) return new Set(found.map(({ node }) => node.id));
    }
    return new Set();
  };
}
