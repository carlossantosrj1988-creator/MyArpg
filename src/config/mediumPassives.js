import { buildConstellations } from './constellations.js';
import { TREE_LAYOUT } from './passiveTreeLayout.js';

// Passivas médias: uma por estrela média, pela figura da constelação. Distribuição 1 do Claude, no molde da árvore do PoE 1:
// Vida em toda região (3 ramos), cada lado com a sua defesa, e o dano perto do atributo dele. Nomes provisórios.
// Dano em média é sempre "% MAIS": multiplica, porque as suportes não têm dano (regra do Carlos). O dano somado fica para as pequenas.
// Cada linha: [texto, modificadores]. Sem modificadores = a regra ainda não existe no jogo, e o cartão mostra apagado.
const flat = (stat, value) => ({ stat, kind: 'flat', value });
const more = (stat, value) => ({ stat, kind: 'increased', value }); // % somado
const elements = (stat, value) => ['Fire', 'Cold', 'Lightning'].map((type) => flat(`${stat}${type}`, value));
const LIFE = (value) => [`${value}% DE VIDA MÁXIMA`, [more('life', value)]];
const RESIST = (value) => [`+${value}% NAS TRÊS RESISTÊNCIAS ELEMENTAIS`, elements('resist', value)];
const BLOCK = (value) => [`+${value}% DE BLOQUEIO`, [flat('block', value)]];
const MOVE = (value) => [`${value}% DE VELOCIDADE DE MOVIMENTO`, [flat('movementSpeed', value)]];
const DODGE = (word, stat, value) => [`+${value}% DE EVASÃO CONTRA ${word}`, [flat(`evasion${stat}`, value)]]; // evasão secundária: soma à geral
const REGEN = (value) => [`REGENERA ${String(value).replace('.', ',')}% DA VIDA POR SEGUNDO`, [flat('lifeRegenerationPercent', value)]];
const MANA_REGEN = (value) => [`${value}% DE REGENERAÇÃO DE MANA`, [more('manaRegeneration', value)]];
const SHIELD = (value) => [`${value}% DE ESCUDO DE VIDA`, [more('energyShield', value)]];
const MANA = (value) => [`${value}% DE MANA MÁXIMA`, [more('mana', value)]];

export const MEDIUM_PASSIVES = {
  // FOR: Defesa pura, Vida e um pouco de bloqueio
  TOURO: [{ name: 'SANGUE DE TOURO', lines: [LIFE(10), REGEN(1)] }],
  TORRE: [{ name: 'MURALHA', lines: [['30% DE DEFESA', [more('defense', 30)]], LIFE(5), ['+1% NO MÁXIMO DAS RESISTÊNCIAS ELEMENTAIS', elements('maxResist', 1)]] }],
  ESCUDO: [{ name: 'GUARDA ALTA', lines: [LIFE(8), BLOCK(6), ['+5% DE RESISTÊNCIA FÍSICA', [flat('resistPhysical', 5)]]] }],
  MARTELO: [{ name: 'MÃO PESADA', lines: [['ATAQUES CORPO A CORPO DÃO 30% MAIS DANO FÍSICO', [flat('moreMeleePhysical', 30)]], ['VOCÊ ATACA 10% MAIS DEVAGAR', [flat('moreAttackSpeed', -10)]]] }],
  MACHADO: [{ name: 'CARRASCO', lines: [['ATAQUES CORPO A CORPO DÃO 25% MAIS DANO EM INIMIGOS COM METADE DA VIDA OU MENOS', [flat('moreAgainstLowLife', 25)]]] }],
  VULCÃO: [{ name: 'LÂMINA EM BRASA', lines: [['VOCÊ GANHA 15% DO DANO COMO FOGO EXTRA', [flat('extraFire', 15)]]] }],
  BIGORNA: [{ name: 'ESMAGADOR', lines: [['ATAQUES CORPO A CORPO EM ÁREA DÃO 35% MAIS DANO, COM ÁREA 25% MAIOR', [flat('moreMeleeArea', 35), flat('moreMeleeAreaSize', 25)]], ['VOCÊ ATACA 15% MAIS DEVAGAR', [flat('moreAttackSpeed', -15)]]] }],
  URSO: [{ name: 'BRUTO', lines: [['20% MAIS DANO FÍSICO', [flat('morePhysical', 20)]], ['VOCÊ NÃO CAUSA DANO ELEMENTAL NEM DE CAOS', [flat('noElemental', 1), flat('noChaos', 1)]]] }],
  JAVALI: [{ name: 'FÚRIA FERIDA', lines: [['COM METADE DA VIDA OU MENOS, ATAQUES GANHAM DANO FÍSICO IGUAL A 2% DA VIDA MÁXIMA', [flat('lowLifePhysical', 2)]]] }],
  TOCHA: [{ name: 'FOGO VIVO', lines: [['SUAS QUEIMADURAS DÃO 25% MAIS DANO', [flat('moreBurning', 25)]]] }], // Burning Damage: ignição, feixe e manto
  COROA: [{ name: 'REI INTOCADO', lines: [['ATAQUES DÃO 20% MAIS DANO COM A VIDA CHEIA', [flat('moreOnFullLife', 20)]]] }],
  // FOR + DES: Defesa com Evasão, Vida e um pouco de bloqueio
  ELMO: [{ name: 'SENTINELA', lines: [['20% DE DEFESA E EVASÃO', [more('defense', 20), more('evasion', 20)]], LIFE(5), DODGE('CORPO A CORPO', 'Melee', 5)] }],
  CAVALO: [
    { name: 'FÔLEGO DE CAVALO', lines: [LIFE(10), ['20% DE EFEITO DAS POÇÕES', [flat('potionEffect', 20)]]] },
    { name: 'CAVALARIA', lines: [LIFE(8), BLOCK(4), REGEN(0.5)] }
  ],
  ESPADA: [
    { name: 'CARA A CARA', lines: [['ATAQUES COM ESPADA DÃO ATÉ 25% MAIS DANO QUANTO MAIS PERTO O INIMIGO ESTIVER', [flat('swordClose', 25)]]] },
    { name: 'GOLPES EM SÉRIE', lines: [['ATAQUES CORPO A CORPO SÃO 35% MAIS RÁPIDOS E DÃO 30% MENOS DANO', [flat('moreMeleeSpeed', 35), flat('moreMelee', -30)]], ['PARADO, ELES SE REPETEM MAIS 2 VEZES', [flat('meleeRepeat', 2)]], ['AS REPETIÇÕES DÃO 22% E 44% MAIS DANO', [flat('meleeRepeatMore', 22)]]] }
  ],
  LEÃO: [{ name: 'TERCEIRO RUGIDO', lines: [['A CADA TRÊS ATAQUES CORPO A CORPO, O TERCEIRO DÁ 70% MAIS DANO', [flat('thirdStrike', 70)]]] }],
  TUBARÃO: [{ name: 'SANGUE NA ÁGUA', lines: [['ATAQUES TÊM 25% DE CHANCE DE CAUSAR SANGRAMENTO'], ['SEU SANGRAMENTO DÁ 10% MAIS DANO']] }],
  GARRA: [{ name: 'MUTILAR', lines: [['ATAQUES DÃO 10% MAIS DANO FÍSICO', [flat('moreAttackPhysical', 10)]], ['ATAQUES TÊM 30% DE CHANCE DE MUTILAR']] }],
  LANÇA: [{ name: 'SEDE DE BATALHA', lines: [['ATAQUES RECUPERAM 3 DE VIDA POR INIMIGO ACERTADO', [flat('lifeOnHit', 3)]]] }],
  FOICE: [{ name: 'CEIFAR', lines: [['INIMIGOS COM MENOS DE 5% DA VIDA APÓS SEU GOLPE MORREM NA HORA', [flat('cull', 5)]]] }],
  FALCÃO: [{ name: 'OLHO DO CAÇADOR', lines: [['SUAS BALISTAS SÓ ATIRAM COM VOCÊ, 25% MAIS RÁPIDO, E APARECEM 40% MAIS DEPRESSA']] }],
  // DES: Evasão pura, Vida e movimento
  LOBO: [{ name: 'ALCATEIA', lines: [DODGE('CORPO A CORPO', 'Melee', 10), MOVE(5)] }],
  CERVO: [{ name: 'SOBREVIVENTE', lines: [['20% DE EVASÃO', [more('evasion', 20)]], LIFE(8), RESIST(8), DODGE('PROJÉTEIS', 'Projectile', 10)] }],
  BOTA: [{ name: 'PÉ LIGEIRO', lines: [['30% DE EVASÃO', [more('evasion', 30)]], LIFE(5), ['SUA MOVIMENTAÇÃO RECARREGA 30% MAIS RÁPIDO', [flat('mobilityRecharge', 30)]]] }],
  ADAGA: [{ name: 'MÃO VELOZ', lines: [['25% MAIS VELOCIDADE DE ATAQUE', [flat('moreAttackSpeed', 25)]]] }],
  FLECHA: [{ name: 'TIRO VELOZ', lines: [['PROJÉTEIS VOAM 50% MAIS RÁPIDO', [flat('projectileSpeed', 50)]], ['PROJÉTEIS DÃO 20% MAIS DANO', [flat('moreProjectile', 20)]]] }],
  CORVO: [{ name: 'VOO PESADO', lines: [['PROJÉTEIS VOAM 20% MAIS DEVAGAR', [flat('projectileSpeed', -20)]], ['PROJÉTEIS DÃO 10% MAIS DANO', [flat('moreProjectile', 10)]]] }],
  ESCORPIÃO: [{ name: 'FERRÃO', lines: [['ATAQUES DE PROJÉTIL DÃO 25% MAIS DANO FÍSICO', [flat('moreProjectilePhysical', 25)]], ['VOCÊ ATACA 10% MAIS DEVAGAR', [flat('moreAttackSpeed', -10)]], ['O VENENO E O SANGRAMENTO DELES SÃO 25% MAIS FORTES']] }],
  ARCO: [
    { name: 'LEQUE', lines: [['MAIS 2 PROJÉTEIS', [flat('additionalProjectiles', 2)]], ['PROJÉTEIS DÃO 15% MENOS DANO', [flat('moreProjectile', -15)]]] },
    { name: 'PERFURAR', lines: [['PROJÉTEIS ATRAVESSAM 2 INIMIGOS', [flat('pierce', 2)]]] },
    { name: 'HEADSHOT', lines: [['+1 DE BÔNUS DE CRÍTICO', [flat('criticalBonus', 1)]]] }
  ],
  // DES + INT: Evasão com Escudo de Vida, um pouco de Vida e de Mana
  LIBÉLULA: [
    { name: 'ASA DE VIDRO', lines: [['20% DE EVASÃO', [more('evasion', 20)]], SHIELD(12), LIFE(5), DODGE('ÁREA', 'Area', 10)] },
    { name: 'CORPO E ALMA', lines: [LIFE(8), MANA(12), MANA_REGEN(15), RESIST(8)] }
  ],
  GATO: [{ name: 'SETE VIDAS', lines: [LIFE(10), ['+15% DE RESISTÊNCIA A CAOS', [flat('resistChaos', 15)]], REGEN(0.5)] }],
  SERPENTE: [{ name: 'PEÇONHA', lines: [['SEUS GOLPES TÊM 40% DE CHANCE DE ENVENENAR']] }],
  RAPOSA: [
    { name: 'GOLPE CERTEIRO', lines: [['+1 DE BÔNUS DE CRÍTICO: O X2 VIRA X3', [flat('criticalBonus', 1)]]] },
    { name: 'OLHO VIVO', lines: [['100% DE CHANCE DE CRÍTICO: DOBRA A CHANCE DA ARMA', [flat('criticalChance', 100)]]] }
  ],
  MÁSCARA: [{ name: 'ROSTO DO VAZIO', lines: [['20% MAIS DANO DE CAOS', [flat('moreChaos', 20)]], ['VOCÊ NÃO CAUSA DANO ELEMENTAL', [flat('noElemental', 1)]]] }],
  BORBOLETA: [{ name: 'EFEITO BORBOLETA', lines: [['ATAQUES TÊM 50% MENOS DANO MÍNIMO', [flat('moreAttackMinimum', -50)]], ['ATAQUES TÊM 30% MAIS DANO MÁXIMO', [flat('moreAttackMaximum', 30)]]] }],
  PENA: [{ name: 'PENA GELADA', lines: [['VOCÊ GANHA 15% DO DANO COMO GELO EXTRA', [flat('extraCold', 15)]]] }],
  // Deadly Ailments. Só mexe em habilidade do tipo Aflição, e o preço é reduzido: soma com os aumentos (Carlos)
  GOTA: [{ name: 'AFLIÇÕES MORTAIS', lines: [['SUAS AFLIÇÕES DÃO 20% MAIS DANO', [flat('moreAffliction', 20)]], ['GOLPES DE HABILIDADES DE AFLIÇÃO TÊM 50% DE DANO REDUZIDO', [flat('afflictionHitDamage', -50)]]] }],
  POLVO: [{ name: 'TRÊS MARÉS', lines: [['IGNORA 10% DAS RESISTÊNCIAS A FOGO, GELO E RAIO']] }],
  ARANHA: [{ name: 'OITO PATAS', lines: [['8% DE VELOCIDADE DE ATAQUE', [flat('attackSpeed', 8)]], ['6% DE VELOCIDADE DE CONJURAÇÃO', [flat('castSpeed', 6)]], MOVE(5)] }],
  // INT: Escudo de Vida puro, um pouco de Vida e de Mana
  CRISTAL: [{ name: 'BARREIRA DE CRISTAL', lines: [SHIELD(20), LIFE(5), ['10% DE RECUPERAÇÃO DO ESCUDO', [more('energyShieldRecovery', 10)]]] }],
  LUA: [{ name: 'MARÉ DA LUA', lines: [LIFE(8), SHIELD(12), ['20% DE RECARGA DO ESCUDO DE VIDA', [more('energyShieldRecharge', 20)]]] }],
  CORUJA: [{ name: 'NOITE EM CLARO', lines: [MANA(20), MANA_REGEN(20), LIFE(5)] }],
  OLHO: [{ name: 'SURTO ARCANO', lines: [['AO GASTAR MANA COM MAGIAS, POR 4 S: 14% MAIS DANO DE MAGIA, 20% DE CONJURAÇÃO E 30% DE REGENERAÇÃO DE MANA']] }],
  MAGO: [{ name: 'ECO', lines: [['SUAS MAGIAS SE REPETEM MAIS 1 VEZ. VOCÊ FICA PRESO NO LUGAR ATÉ A REPETIÇÃO SAIR', [flat('spellRepeat', 1)]], ['VOCÊ CONJURA 40% MAIS RÁPIDO', [flat('moreCastSpeed', 40)]]] }],
  LIVRO: [{ name: 'MAGIA CALCULADA', lines: [['MAGIAS DÃO 25% MAIS DANO', [flat('moreSpell', 25)]], ['80% MENOS CHANCE DE CRÍTICO', [flat('moreCriticalChance', -80)]]] }],
  // Elemental Focus: era o Coração do Titã, mas barrava o caminho da ignição (Carlos)
  LENTE: [{ name: 'FOCO ELEMENTAL', lines: [['20% MAIS DANO ELEMENTAL', [flat('moreElemental', 20)]], ['SEUS GOLPES NÃO CAUSAM IGNIÇÃO, NÃO CONGELAM E NÃO ELETRIFICAM', [flat('noAilments', 1)]]] }],
  AMPULHETA: [{ name: 'TEMPO CURTO', lines: [['25% MAIS VELOCIDADE DE CONJURAÇÃO', [flat('moreCastSpeed', 25)]]] }],
  CAJADO: [
    { name: 'CONCENTRAR', lines: [['25% MAIS DANO EM ÁREA', [flat('moreArea', 25)]], ['ÁREA 30% MENOR', [flat('moreAreaSize', -30)]]] },
    { name: 'EXPANDIR', lines: [['ÁREA 30% MAIOR', [flat('moreAreaSize', 30)]]] }
  ],
  CHAVE: [
    { name: 'ABREVIAR', lines: [['HABILIDADES DURAM 40% MENOS E DÃO 10% MAIS DANO']] },
    { name: 'PROLONGAR', lines: [['HABILIDADES DURAM 30% MAIS']] }
  ],
  // FOR + INT: Escudo de Vida com Defesa, um pouco de Vida e de Mana. Casa das criaturas, auras e totens
  BALANÇA: [
    { name: 'FÉ E AÇO', lines: [['15% DE DEFESA', [more('defense', 15)]], SHIELD(10), LIFE(5), ['+3% DE RESISTÊNCIA A FOGO', [flat('resistFire', 3)]]] },
    { name: 'CORPO E MENTE', lines: [LIFE(8), MANA(12), ['15% DE VELOCIDADE DE REGENERAÇÃO DE MANA', [more('manaRegenerationSpeed', 15)]]] }
  ],
  CÁLICE: [{ name: 'CÁLICE CHEIO', lines: [LIFE(10), REGEN(0.5), ['POÇÕES VOLTAM 15% MAIS RÁPIDO', [flat('potionRecharge', 15)]]] }],
  CAVEIRA: [{ name: 'COMUNHÃO', lines: [['MAGIAS GANHAM DANO FÍSICO PARA CADA LACAIO PERMANENTE SEU']] }],
  DRAGÃO: [
    { name: 'FILHOTES FEROZES', lines: [['LACAIOS DÃO 25% MAIS DANO E TÊM 25% MENOS VIDA']] },
    { name: 'BANDO VELOZ', lines: [['LACAIOS ANDAM, ATACAM E CONJURAM 25% MAIS RÁPIDO']] }
  ],
  FÊNIX: [{ name: 'RENASCIDOS', lines: [['LACAIOS TÊM 30% MAIS VIDA']] }],
  CHAMA: [{ name: 'EXÉRCITO ELEMENTAL', lines: [['LACAIOS TÊM 19% DE RESISTÊNCIA ELEMENTAL E DÃO 10% MAIS DANO ELEMENTAL'], ['ELES REDUZEM A RESISTÊNCIA DE QUEM ACERTAM']] }],
  SINO: [{ name: 'BÊNÇÃO ETERNA', lines: [['10% MAIS AURA MÁXIMA', [flat('moreAura', 10)]]] }],
  SOL: [{ name: 'PELE DE DIAMANTE', lines: [RESIST(5)] }],
  MÃO: [{ name: 'MAIS TOTENS', lines: [['VOCÊ PODE TER MAIS 2 TOTENS'], ['TOTENS DÃO 40% MENOS DANO']] }]
};

const heart = (word, type) => [[`30% MAIS DANO DE ${word}`, [flat(`more${type}`, 30)]], [`IGNORA 6% DA RESISTÊNCIA A ${word}`]];
const TITAN_PASSIVES = {
  'tita-elemental-4': { name: 'EQUILÍBRIO', lines: [['QUEM VOCÊ ACERTA COM UM ELEMENTO PERDE 10% DE RESISTÊNCIA AOS OUTROS DOIS POR 5 SEGUNDOS', [flat('equilibrium', 10)]]] },
  'tita-fogo-3': { name: 'CORAÇÃO DE FOGO', lines: heart('FOGO', 'Fire') },
  'tita-fogo-6': { name: 'COMBUSTÃO', lines: [['+10% DE CHANCE DE IGNIÇÃO', [flat('igniteChance', 10)]], ['QUEM ESTÁ EM IGNIÇÃO PERDE 19% DE RESISTÊNCIA A FOGO', [flat('igniteMelt', 19)]]] },
  'tita-fogo-9': { name: 'ANDAR NA BRASA', lines: [['25% MAIS DANO DE FOGO', [flat('moreFire', 25)]], ['+15% DE RESISTÊNCIA A FOGO', [flat('resistFire', 15)]]] },
  'tita-gelo-3': { name: 'CORAÇÃO DE GELO', lines: heart('GELO', 'Cold') },
  'tita-gelo-6': { name: 'RACHAR', lines: [['IGNORA 15% DA RESISTÊNCIA A GELO']] },
  'tita-gelo-9': { name: 'HIPOTERMIA', lines: [['20% MAIS DANO EM INIMIGOS RESFRIADOS'], ['20% DE CHANCE DE CONGELAR INIMIGOS RESFRIADOS']] },
  'tita-raio-3': { name: 'CORAÇÃO DE RAIO', lines: heart('RAIO', 'Lightning') },
  'tita-raio-6': { name: 'CONDUZIR', lines: [['IGNORA 15% DA RESISTÊNCIA A RAIO']] },
  'tita-raio-9': { name: 'PALAVRA ELÉTRICA', lines: [['VOCÊ GANHA 15% DO DANO COMO RAIO EXTRA', [flat('extraLightning', 15)]]] }
};

// Estrela média -> passiva
export function buildMediumPassives(data = TREE_LAYOUT) {
  const types = new Map(data.nos.map(({ id, tipo }) => [id, tipo]));
  const result = new Map(Object.entries(TITAN_PASSIVES));
  for (const { name, ids } of buildConstellations(data)) {
    ids.filter((id) => types.get(id) === 'maior' && !result.has(id)).forEach((id, index) => result.set(id, MEDIUM_PASSIVES[name][index]));
  }
  return result;
}
export const MEDIUMS = buildMediumPassives();
