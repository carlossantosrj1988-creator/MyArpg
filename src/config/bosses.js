import { METER } from './supports.js';

// Chefes e a barra de vida de cada um. Regras em Claude/decisoes/04-monstros.md.
// main: 'phase' (fim de fase) e 'uber' têm a barra grande; sem main, o chefe usa a barra dos monstros.
// frame: borda animada (src/ui/bossFrames.js). shield: Escudo, em parte da vida; sem ele, o chefe não tem Escudo.
// type: o monstro dele em config/enemies.js. hp: vezes a vida de um comum.
// layers: só Uber. Quantas barras de vida, uma cor por barra. hp e damage: vezes a de um comum.
export const BOSS_INTRO = 3000; // ms invencível, enquanto a barra se forma

// Os golpes do chefe da praia, transpostos do PoE 2. Tudo físico. strength: vezes o dano dele. Tempos em ms.
// guard: não dá para bloquear, só sair da frente
export const BLOATED = Object.freeze({
  slap: { strength: 1 },
  log: { strength: 1, push: 90 }, // a tora empurra
  wave: { every: 7000, from: 300, wait: 500, length: 380, halfWidth: 26, travel: 340, strength: 1.5, rest: 500 }, // avisa em vermelho e sai em linha reta
  // Avanço: o círculo vermelho enche em warn, e ele cai batendo no meio dele. crouch: quanto fica abaixado antes de saltar. reach: até onde alcança
  leap: { every: 9000, from: 170, warn: 800, crouch: 380, reach: 460, radius: 2 * METER, height: 74, strength: 1.5, rest: 500 },
  roar: { at: [2 / 3, 1 / 3], time: 1400, count: 4, around: 110 }
});

export const BOSSES = Object.freeze({
  bloated: { name: 'O INCHADO', main: 'phase', frame: 'tide', color: '#9fd0c8', type: 'bloated', brain: 'bloated', hp: 11.4, damage: 2, scale: 1, tint: null },
  foreman: { name: 'CAPATAZ CINZENTO', hp: 15, damage: 2, shield: 0.4, scale: 1.5, tint: 0xffb070 },
  sunset: {
    name: 'SENHOR DO OCASO', main: 'uber', frame: 'flame', color: '#ff9a4a', layers: 6,
    hp: 120, damage: 3, shield: 0.3, scale: 2.2, tint: 0xff9a5a
  }
});
