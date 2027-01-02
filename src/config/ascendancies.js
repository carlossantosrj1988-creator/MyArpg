// Ascendência: o retrato do personagem no centro da árvore, com as passivas únicas dele por cima.
// Regras do Carlos: 2 pontos por personagem e no mínimo 4 passivas para escolher, todas soltas: nenhuma exige outra.
export const ASCENDANCY_POINTS = 2;
export const MIN_ASCENDANCY_NODES = 4;

const flat = (stat, value) => ({ stat, kind: 'flat', value });

export const ASCENDANCIES = {
  errante: {
    name: 'COMBATENTE',
    // Pintura de verdade, de propósito: o resto do jogo é pixel. Quadrada, já recortada na borda do círculo.
    images: [{ path: 'assets/ascendencia/errante.jpg', smooth: true }],
    points: { x: 0.02, y: 0.9 }, // onde ficam as pedras dos pontos
    // x e y: do meio, de -1 a 1, sem tapar o rosto. art: o desenho de dentro (src/ui/tree/medallions.js). effect: o que se mexe em volta.
    // Criadas pelo Carlos. ready false: ainda não funciona no jogo.
    nodes: [
      { id: 'comb-1', x: -0.58, y: -0.5, art: 'arms', effect: 'blades', color: '#ff6a3c', name: 'AJUSTE DE ARMAMENTO', ready: true,
        text: 'ARMAS DE 2 MÃOS ACEITAM PISTOLA OU FACA NA MÃO 2. 50% DE TUDO QUE A ARMA SECUNDÁRIA TEM É SOMADO À PRIMÁRIA. SÓ A PRIMÁRIA ATACA.',
        modifiers: [flat('armamentFit', 1)] },
      { id: 'comb-2', x: 0.67, y: -0.4, art: 'dash', effect: 'fire', color: '#3ca8ff', name: 'COMBATE TÉCNICO', ready: true,
        text: 'CADA HIT REDUZ EM 1 SEGUNDO A RECARGA DA SUA MOVIMENTAÇÃO.',
        modifiers: [flat('hitRecharge', 1)] },
      { id: 'comb-3', x: -0.56, y: 0.56, art: 'shell', effect: 'reticle', color: '#ffc83c', name: 'PROJÉTEIS COLISORES', ready: true,
        text: 'PROJÉTEIS SEM ALVO BATEM NO CHÃO NO FIM DO ALCANCE, EM VEZ DE SUMIR. 50% MENOS VELOCIDADE DE PROJÉTIL.',
        modifiers: [flat('terrainCollision', 1), flat('moreProjectileSpeed', -50)] },
      { id: 'comb-4', x: 0.69, y: 0.36, art: 'twins', effect: 'pulse', color: '#b07aff', name: 'IRMÃOS DE COMBATE', ready: true,
        text: 'CRIA UMA DUPLICATA SUA COM METADE DE TUDO QUE VOCÊ TEM. VOCÊ A EQUIPA E ESCOLHE A HABILIDADE DELA, COM 1 SUPORTE. SE MORRER, CUSTA 1 CONTINUE.',
        modifiers: [flat('comrade', 1)] }
    ]
  },
  piromante: {
    name: 'PIROMANTE',
    images: [{ path: 'assets/ascendencia/piromante.png', smooth: false }], // desenho do jogo, até ela ganhar a pintura dela
    points: { x: 0.02, y: 0.9 },
    // Encaixe pronto. As quatro são propostas do Claude: quem cria é o Carlos. Nenhuma funciona ainda
    nodes: [
      { id: 'piro-1', x: -0.66, y: -0.42, art: 'spread', effect: 'fire', color: '#ff7a2c', name: 'FOGO PEGA', ready: false,
        text: 'PROPOSTA: QUEM MORRE QUEIMANDO PASSA A IGNIÇÃO DELE PARA OS INIMIGOS PERTO, COM A MESMA FORÇA.' },
      { id: 'piro-2', x: 0.66, y: -0.42, art: 'phoenix', effect: 'pulse', color: '#ffc83c', name: 'DAS CINZAS', ready: false,
        text: 'PROPOSTA: A MORTE VIRA CINZA. VOCÊ VOLTA COM 50% DA VIDA E QUEIMA TUDO EM VOLTA. UMA VEZ A CADA 2 MINUTOS.' },
      { id: 'piro-3', x: -0.66, y: 0.44, art: 'twofold', effect: 'fire', color: '#ff4a6a', name: 'LENHA NA FOGUEIRA', ready: false,
        text: 'PROPOSTA: 2 IGNIÇÕES DOEM AO MESMO TEMPO NO MESMO ALVO.' },
      { id: 'piro-4', x: 0.66, y: 0.44, art: 'heart', effect: 'pulse', color: '#ff9a4c', name: 'FILHA DO FOGO', ready: false,
        text: 'PROPOSTA: O MANTO ARDENTE NÃO QUEIMA MAIS VOCÊ. ENQUANTO ELE ESTÁ ACESO, VOCÊ RECUPERA VIDA POR INIMIGO QUEIMANDO.' }
    ]
  }
};
