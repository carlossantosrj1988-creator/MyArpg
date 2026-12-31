import { PHASE_COUNT } from './dropRules.js';

// Fases, chefes e modos. Regras em Claude/decisoes/03-modos-fases-e-pedras.md.
export const MODES = Object.freeze([
  { id: 'stage', name: 'FASE' }, { id: 'survival', name: 'TEMPO' }, { id: 'boss', name: 'CHEFE' }, { id: 'infinite', name: 'INFINITO' }
]);
export const OPEN_AT_START = 3;
export const BOSS_COUNT = 40;
export const STAGE_CONFIG = Object.freeze({ enabled: true, count: PHASE_COUNT });
// Cada fase vale 2 níveis: Normal e Difícil
export const getStageLevel = (phase, hard) => phase * 2 - (hard ? 0 : 1);
// Sobrevivência: 10 min, e mais 2:30 a cada duas fases
export const getSurvivalSeconds = (phase) => 600 + Math.floor((phase - 1) / 2) * 150;

// Imagem viva de cada lugar: posição em buildStages (src/title/planes.js)
export const STAGE_VIEWS = Object.freeze({ cemetery: 0, castle: 1, forest: 2, cheese: 3, crypt: 4 });

// about: o que tem lá. story: a mensagem da história. Até a fase 20, tudo sério.
// Textos em maiúsculas: a letra da tela é em pixel. Só Orvalho foi aprovado; o resto é teste.
const PLACES = {
  1: {
    view: 'cemetery', color: '#7dffc8', about: 'MORTOS QUE LEVANTAM DO CHÃO. LUTA DE PERTO.',
    normal: { name: 'VALE DOS TÚMULOS', story: 'AS COVAS FORAM ABERTAS. POR DENTRO.' },
    hard: { name: 'VALE DOS TÚMULOS', story: 'ALGUÉM FECHOU AS COVAS DE NOVO. POR FORA.' }
  },
  2: {
    view: 'castle', color: '#ff9a4a', about: 'SOLDADOS DE ARMADURA E ARQUEIROS.',
    normal: { name: 'FORTALEZA DO OCASO', story: 'AS JANELAS ESTÃO ACESAS. NINGUÉM MORA AQUI.' },
    hard: { name: 'FORTALEZA DO OCASO', story: 'REFORÇARAM O PORTÃO. ESPERAVAM VOCÊ.' }
  },
  3: {
    view: 'forest', color: '#ff7a5a', about: 'FERAS RÁPIDAS, SEMPRE EM BANDO.',
    normal: { name: 'MATA QUEIMADA', story: 'O FOGO APAGOU HÁ ANOS. O CHÃO AINDA ESTÁ QUENTE.' },
    hard: { name: 'MATA QUEIMADA', story: 'ELES APRENDERAM A USAR O FOGO.' }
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
  1: { view: 'crypt', color: '#7dffc8', name: 'O COVEIRO', about: 'ENTERRA QUEM AINDA RESPIRA.', story: 'ELE CAVOU UMA A MAIS. TEM O SEU TAMANHO.' }
};
export const getBoss = (number) => BOSSES[number] ?? { ...UNKNOWN, name: 'DESCONHECIDO', about: 'CHEFE AINDA NÃO CRIADO.' };
