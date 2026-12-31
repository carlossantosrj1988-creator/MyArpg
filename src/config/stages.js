import { PHASE_COUNT } from './dropRules.js';

// Fases e modos. Regras em Claude/decisoes/03-modos-fases-e-pedras.md.
export const MODES = Object.freeze([
  { id: 'stage', name: 'FASE', ready: true }, { id: 'survival', name: 'TEMPO' },
  { id: 'boss', name: 'CHEFE' }, { id: 'infinite', name: 'INFINITO' }
]);
export const OPEN_AT_START = 3;
// Cada fase vale 2 níveis: Normal e Difícil
export const getStageLevel = (phase, hard) => phase * 2 - (hard ? 0 : 1);

// Texto do lugar, na letra em pixel. Só Orvalho foi aprovado até agora, e fica
// lá na frente: o começo do jogo é sério.
const PLACES = {
  21: {
    normal: ['VILA DE ORVALHO', 'POVO SIMPLES. PRODUZ QUEIJO.'],
    hard: ['FORTALEZA DE ORVALHO', 'HÁ 312 ANOS NÃO PRODUZ QUEIJO. SÓ ARMAS. ELES LEMBRAM.']
  }
};
export const getPlace = (phase, hard) => {
  const [name, text] = PLACES[phase]?.[hard ? 'hard' : 'normal'] ?? [`FASE ${phase}`, 'NINGUÉM SABE O QUE TEM AQUI.'];
  return { name, text };
};
export const STAGE_CONFIG = Object.freeze({ enabled: true, count: PHASE_COUNT });
