// "behavior" escolhe o código em src/skills. Os números vêm da arma (config/attack.js).
import { IGNITE, BEAM, MANTLE, getBeamDamage, getBeamFactor, getBeamTargets, getMantleShare, getMantleRadius } from './afflictions.js';

export const SKILLS = {
  basic: { behavior: 'basicAttack', name: 'Ataque básico' }
};

export const EQUIPPED_SKILLS = ['basic'];

// Habilidades dos personagens, criadas pelo Carlos. Decisões em Claude/decisoes/02-personagens-e-suportes.md.
// O efeito de cada uma na luta: AttackSystem.applySkill (a conta) e SupportEffects (área e alvos). Sem Mana, ele usa o ataque básico.
// hits: golpes por uso. converts: vira o elemento da vez. ring: raio da área em volta do alvo, em metros. split: um alvo por tiro.
// damage: [% da arma no nível 1, quanto soma por nível]. mana: do nível 1 ao 10. speed: % da velocidade da arma.
// fits: tipos que ela pode ter, conforme a arma; decide quais suportes encaixam.
// toggle: liga e desliga num toque, e fica valendo enquanto ele luta (src/systems/FlameSkills.js). rows: a ficha de quem não usa o dano da arma.
// lines: [texto, funciona?]. false = apagado, espera um sistema que o jogo não tem.
const skill = (entry) => Object.freeze(entry);
const show = (value) => String(Math.round(value * 10) / 10).replace('.', ',');
export const CHARACTER_SKILLS = Object.freeze({
  double: skill({
    id: 'double', name: 'ATAQUE DUPLO', short: 'DOIS GOLPES RÁPIDOS NO MESMO ALVO.',
    tags: ['ATAQUE', 'CORPO A CORPO', 'STRIKE'], fits: ['attack', 'melee', 'strike', 'sword', 'cost'], hits: 2,
    weapons: ['sword', 'knife'], starter: 'sword', needs: 'ESPADA OU FACA',
    damage: [100, 9.3], speed: 80, mana: [1, 1, 2, 2, 2, 4, 4, 4, 6, 6], unit: 'POR GOLPE',
    lines: [['DÁ DOIS GOLPES RÁPIDOS NO MESMO ALVO.', true], ['25% DE CHANCE DE SANGRAR.', false]]
  }),
  elemental: skill({
    id: 'elemental', name: 'ATAQUE ELEMENTAL', short: 'FOGO, GELO OU RAIO, E A ÁREA EM VOLTA.',
    tags: ['ATAQUE', 'CORPO A CORPO', 'STRIKE', 'PROJÉTIL', 'ÁREA', 'FOGO', 'GELO', 'RAIO'],
    fits: ['attack', 'melee', 'strike', 'sword', 'projectile', 'gun', 'cost'], converts: true, ring: 1.4,
    weapons: ['sword', 'knife', 'pistol', 'rifle'], starter: 'sword', needs: 'ESPADA, FACA, PISTOLA OU RIFLE',
    damage: [92, 8.6], speed: 120, mana: [1.3, 1.3, 2.6, 2.6, 2.6, 5.2, 5.2, 5.2, 7.4, 7.4], unit: '',
    lines: [
      ['ESCOLHE UM ELEMENTO, SEM REPETIR O ANTERIOR, E CONVERTE O DANO FÍSICO NELE.', true],
      ['AO ACERTAR, DÁ DANO EM CÍRCULO EM VOLTA DO ALVO.', true], ['NÃO CAUSA DANO DE CAOS.', true],
      ['30% DE CHANCE DE QUEIMAR, CONGELAR E ELETRIFICAR.', false],
      ['ÁREA 80% MAIOR E 10% MAIS DANO EM QUEM JÁ SOFRE UM EFEITO.', false]
    ]
  }),
  multi: skill({
    id: 'multi', name: 'TIROS MÚLTIPLOS', short: 'VÁRIOS TIROS, CADA UM NUM ALVO.',
    tags: ['ATAQUE', 'PROJÉTIL'], fits: ['attack', 'projectile', 'gun', 'cost'], split: true, flight: 50,
    weapons: ['pistol', 'rifle'], starter: 'pistol', needs: 'PISTOLA OU RIFLE',
    damage: [117, 8.1], speed: 110, mana: [1.5, 1.5, 3, 3, 3, 6, 6, 6, 8, 8], unit: 'POR TIRO',
    shots: [5, 5, 5, 6, 6, 6, 7, 7, 7, 8],
    lines: [['DISPARA 5 TIROS, CADA UM NUM ALVO DIFERENTE.', true], ['MAIS 1 TIRO NOS NÍVEIS 4, 7 E 10.', true], ['OS TIROS VOAM 50% MAIS RÁPIDO.', true]]
  }),

  // ---- Piromante ----
  // pyre: não bate; o golpe inteiro vira ignição. spellShare: quanto do dano de magia vale neste ataque [no nível 1, por nível]
  pira: skill({
    id: 'pira', name: 'PIRA', short: 'CHAMAS NASCEM EMBAIXO DO ALVO.',
    tags: ['ATAQUE', 'PROJÉTIL', 'VARINHA', 'FOGO', 'AFLIÇÃO', 'ALVO ÚNICO'], fits: ['attack', 'cost', 'ignite'], // sem 'projectile': nada voa, então Ricochete, Bifurcação e Bumerangue não encaixam (Carlos)
    pyre: true, chance: 50, spellShare: [100, 5.6],
    weapons: ['wand'], starter: 'wand', needs: 'VARINHA',
    damage: [90, 7.6], speed: 90, mana: [1, 1, 2, 2, 2, 4, 4, 4, 6, 6], unit: '',
    lines: [
      [`NÃO DÁ DANO DE GOLPE: ELE INTEIRO VIRA IGNIÇÃO, MAIS ${IGNITE.share}%, POR SEGUNDO, DURANTE ${IGNITE.duration / 1000} SEGUNDOS.`, true],
      ['50% DE CHANCE DE CAUSAR IGNIÇÃO. SEM ELA, NÃO HÁ DANO.', true],
      ['SÓ A IGNIÇÃO MAIS FORTE QUEIMA. A RESISTÊNCIA A FOGO DIMINUI, A DEFESA NÃO.', true],
      ['SEU DANO DE MAGIA TAMBÉM VALE PARA ESTE ATAQUE.', true],
      ['CADA PROJÉTIL A MAIS VIRA OUTRA PIRA, SEMPRE EM UM INIMIGO DIFERENTE.', true]
    ],
    rows: (level) => [['MAGIA NO ATAQUE', `${show(100 + 5.6 * (level - 1))}%`, '(150,4% NO 10)'], ['CHANCE DE IGNIÇÃO', '50%', '']]
  }),
  lingua: skill({
    id: 'lingua', name: 'FEIXE SOLAR', short: 'UM RAIO DE FOGO QUE CRESCE ENQUANTO QUEIMA.', // o id ficou do nome antigo, por causa dos registros
    tags: ['MAGIA', 'FOGO', 'ÁREA', 'CANALIZAR', 'FEIXE'], fits: ['cost', 'beam', 'channel'], toggle: 'beam', weapons: null, needs: 'QUALQUER ARMA',
    mana: [0.8, 0.8, 1.6, 1.6, 1.6, 3.2, 3.2, 3.2, 4.5, 4.5],
    lines: [
      [`UM TOQUE LIGA, OUTRO APAGA. VOCÊ ANDA A ${BEAM.walk}% ENQUANTO ELE QUEIMA.`, true],
      [`QUEIMANDO ALGUÉM, GANHA UMA CARGA A CADA ${BEAM.step / 1000} S, ATÉ ${BEAM.charges}. CADA UMA DÁ ${BEAM.perCharge}% A MAIS.`, true],
      [`PEGA 1 INIMIGO. A CADA ${BEAM.targetEvery} CARGAS, FICA MAIS COMPRIDO E ATRAVESSA PARA PEGAR MAIS UM.`, true],
      [`COM ${BEAM.charges} CARGAS, O ALVO PERDE ${BEAM.exposure}% DE RESISTÊNCIA A FOGO POR ${BEAM.exposed / 1000} S.`, true],
      ['ROLAR, TELEPORTAR OU CORRER CORTA O FEIXE. ELE VOLTA SOZINHO NO FIM, SEM CARGA.', true], ['SEU TAMANHO DE ÁREA DEIXA O FEIXE MAIS COMPRIDO.', true], ['SAIU DO FEIXE, QUEIMA POR MAIS 1,5 S.', true], ['SEM NINGUÉM PARA QUEIMAR, AS CARGAS CAEM. APAGOU, ZERA.', true]
    ],
    rows: (level) => [
      ['DANO POR S', show(getBeamDamage(level)), `(${show(getBeamDamage(10))} NO 10)`], ['COM 8 CARGAS', show(getBeamDamage(level) * getBeamFactor(BEAM.charges)), `(${show(getBeamDamage(10) * getBeamFactor(BEAM.charges))} NO 10)`],
      ['ALVOS', `1 A ${getBeamTargets(BEAM.charges)}`, '']
    ], costUnit: 'MANA POR S'
  }),
  manto: skill({
    id: 'manto', name: 'MANTO ARDENTE', short: 'ELA PEGA FOGO, E QUEM CHEGA PERTO TAMBÉM.',
    tags: ['FOGO', 'ÁREA', 'ANEL'], fits: ['ring'], toggle: 'mantle', weapons: null, needs: 'QUALQUER ARMA', mana: null,
    lines: [
      ['UM TOQUE LIGA, OUTRO APAGA. NÃO GASTA MANA.', true],
      [`VOCÊ PERDE ${MANTLE.self}% DA VIDA E DO ESCUDO MÁXIMOS POR SEGUNDO. SUA RESISTÊNCIA A FOGO DIMINUI ISSO.`, true],
      [`APAGA SOZINHO COM ${MANTLE.stop}% DA VIDA.`, true], ['QUANTO MAIS VIDA E ESCUDO VOCÊ TEM, MAIS ELE QUEIMA.', true]
    ],
    rows: (level) => [
      ['DANO POR S', `${show(getMantleShare(level))}%`, `DA VIDA (${show(getMantleShare(10))}% NO 10)`], ['ALCANCE', `${show(getMantleRadius(level))} M`, `(${show(getMantleRadius(10))} M NO 10)`]
    ]
  })
});
// 1 ponto no nível 1, para a primeira habilidade, e mais 1 a cada 5 níveis. O primeiro ponto numa habilidade a libera.
export const SKILL_MAX = 10; // só com pontos; item passa disso
export const getSkillPoints = (heroLevel) => 1 + Math.floor(heroLevel / 5);

// Soma pontos por nível, também acima do 10 (Carlos)
export const getSkillWeaponDamage = ({ damage: [first, step] }, level) => Math.round((first + step * (level - 1)) * 10) / 10;
