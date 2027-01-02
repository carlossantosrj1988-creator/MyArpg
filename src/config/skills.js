// "behavior" escolhe o código em src/skills. Os números vêm da arma (config/attack.js).
export const SKILLS = {
  basic: { behavior: 'basicAttack', name: 'Ataque básico' }
};

export const EQUIPPED_SKILLS = ['basic'];

// Habilidades dos personagens, criadas pelo Carlos. Decisões em Claude/decisoes/02-personagens-e-suportes.md.
// O efeito de cada uma na luta: AttackSystem.applySkill (a conta) e SupportEffects (área e alvos). Sem Mana, ele usa o ataque básico.
// hits: golpes por uso. converts: vira o elemento da vez. ring: raio da área em volta do alvo, em metros. split: um alvo por tiro.
// damage: [% da arma no nível 1, quanto soma por nível]. mana: do nível 1 ao 10. speed: % da velocidade da arma.
// fits: tipos que ela pode ter, conforme a arma; decide quais suportes encaixam.
// lines: [texto, funciona?]. false = apagado, espera um sistema que o jogo não tem.
const skill = (entry) => Object.freeze(entry);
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
  })
});
// 1 ponto no nível 1, para a primeira habilidade, e mais 1 a cada 5 níveis. O primeiro ponto numa habilidade a libera.
export const SKILL_MAX = 10; // só com pontos; item passa disso
export const getSkillPoints = (heroLevel) => 1 + Math.floor(heroLevel / 5);

// Soma pontos por nível, também acima do 10 (Carlos)
export const getSkillWeaponDamage = ({ damage: [first, step] }, level) => Math.round((first + step * (level - 1)) * 10) / 10;
