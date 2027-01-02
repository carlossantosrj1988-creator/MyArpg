import { PHASE_COUNT } from './dropRules.js';

// Fases, chefes e modos. Regras em Claude/decisoes/03-modos-fases-e-pedras.md.
export const MODES = Object.freeze([
  { id: 'stage', name: 'FASE' }, { id: 'survival', name: 'TEMPO' }, { id: 'boss', name: 'CHEFE' }, { id: 'infinite', name: 'INFINITO' }
]);
export const OPEN_AT_START = 1;
export const BOSS_COUNT = 40;
export const STAGE_CONFIG = Object.freeze({ enabled: true, count: PHASE_COUNT });
// Cada fase vale 2 níveis: Normal e Difícil
export const getStageLevel = (phase, hard) => phase * 2 - (hard ? 0 : 1);
// Sobrevivência: 10 min, e mais 2:30 a cada duas fases
export const getSurvivalSeconds = (phase) => 600 + Math.floor((phase - 1) / 2) * 150;

// Imagem viva de cada lugar: posição em buildStages (src/title/planes.js)
export const STAGE_VIEWS = Object.freeze({ beach: 0, cheese: 1 });

// about: o que tem lá. story: a mensagem da história. Até a fase 20, tudo sério.
// Textos em maiúsculas: a letra da tela é em pixel. Só Orvalho foi aprovado; o resto é teste.
const PLACES = {
  1: {
    view: 'beach', color: '#9fd0c8', about: 'CANIBAIS EM BANDO, DE PERTO E DE LONGE.',
    normal: { name: 'PRAIA DOS NÁUFRAGOS', story: 'NENHUM BARCO SAIU DAQUI. MUITOS CHEGARAM.' },
    hard: { name: 'PRAIA DOS NÁUFRAGOS', story: 'A MARÉ DEVOLVEU OS CORPOS. FALTAVAM PEDAÇOS.' }
  },
  21: {
    view: 'cheese', color: '#ffd23f', about: 'CAMPONESES.',
    normal: { name: 'VILA DE ORVALHO', story: 'POVO SIMPLES. PRODUZ QUEIJO.' },
    hard: { name: 'FORTALEZA DE ORVALHO', about: 'MUITAS ARMAS.', story: 'HÁ 312 ANOS NÃO PRODUZ QUEIJO. SÓ ARMAS. ELES LEMBRAM.' }
  }
};
const UNKNOWN = { view: null, color: '#8e86c8', about: 'LUGAR AINDA NÃO CRIADO.', story: '' };

export const getPlace = (phase, hard) => {
  const place = PLACES[phase];
  return place ? { ...place, ...place[hard ? 'hard' : 'normal'] } : { ...UNKNOWN, name: `FASE ${phase}` };
};

// Chefes únicos: sem fase nem tier fixos. As dificuldades (Uber) vêm depois.
const BOSSES = {
  1: { view: 'beach', color: '#9fd0c8', name: 'O INCHADO', about: 'O MAR NÃO QUIS FICAR COM ELE.', story: 'AINDA SEGURA O MASTRO DO PRÓPRIO NAVIO.' }
};
export const getBoss = (number) => BOSSES[number] ?? { ...UNKNOWN, name: 'DESCONHECIDO', about: 'CHEFE AINDA NÃO CRIADO.' };
