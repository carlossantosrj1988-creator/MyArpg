import { buildConstellations } from './constellations.js';
import { TREE_LAYOUT } from './passiveTreeLayout.js';

// Passivas pequenas, decididas pelo Carlos (Claude/passivas-pequenas.md). Aqui é tudo aumentado: soma. Quem multiplica são as médias.
// Cada uma: [texto, modificadores]. Sem modificadores = a regra ainda não existe no jogo, e o cartão mostra apagado.
const sum = (stat, value) => [{ stat, kind: 'flat', value }]; // somado em quem lê
const increased = (stat, value) => [{ stat, kind: 'increased', value }];

export const SMALL_KINDS = {
  life: ['4% DE VIDA MÁXIMA', increased('life', 4)],
  shield: ['4% DE ESCUDO DE VIDA', increased('energyShield', 4)],
  defense: ['5% DE DEFESA', increased('defense', 5)],
  evasion: ['5% DE EVASÃO', increased('evasion', 5)],
  block: ['+1% DE BLOQUEIO', sum('block', 1)],
  mana: ['10% DE REGENERAÇÃO DE MANA', increased('manaRegeneration', 10)],
  aura: ['1% DE AURA MÁXIMA', increased('aura', 1)],
  potion: ['3% DE EFEITO DAS POÇÕES', sum('potionEffect', 3)],
  attackSpeed: ['6% DE VELOCIDADE DE ATAQUE', sum('attackSpeed', 6)],
  castSpeed: ['6% DE VELOCIDADE DE CONJURAÇÃO', sum('castSpeed', 6)],
  critical: ['5% DE CHANCE DE CRÍTICO', sum('criticalChance', 5)],
  attack: ['10% DE DANO DE ATAQUE', sum('attackDamage', 10)],
  melee: ['10% DE DANO CORPO A CORPO', sum('meleeDamage', 10)],
  projectile: ['10% DE DANO DE PROJÉTIL', sum('projectileDamage', 10)],
  gun: ['10% DE DANO COM ARMAS DE FOGO', sum('gunDamage', 10)],
  spell: ['10% DE DANO DE MAGIA', sum('spellDamage', 10)],
  physical: ['10% DE DANO FÍSICO', sum('physicalDamagePercent', 10)],
  chaos: ['10% DE DANO DE CAOS', sum('chaosDamagePercent', 10)],
  elemental: ['10% DE DANO ELEMENTAL', sum('elementalDamage', 10)],
  fire: ['10% DE DANO DE FOGO', sum('fireDamagePercent', 10)],
  igniteMagnitude: ['10% DE MAGNITUDE DA IGNIÇÃO', sum('igniteMagnitude', 10)],
  igniteChance: ['+5% DE CHANCE DE IGNIÇÃO', sum('igniteChance', 5)],
  affliction: ['10% DE MAGNITUDE DE AFLIÇÃO', sum('afflictionMagnitude', 10)], // ignição, sangramento e veneno
  cold: ['10% DE DANO DE GELO', sum('coldDamagePercent', 10)],
  titanFire: ['12% DE DANO DE FOGO', sum('fireDamagePercent', 12)], // 12% é só no Titã
  titanCold: ['12% DE DANO DE GELO', sum('coldDamagePercent', 12)],
  titanLightning: ['12% DE DANO DE RAIO', sum('lightningDamagePercent', 12)],
  area10: ['10% DE DANO EM ÁREA', sum('areaDamage', 10)],
  area12: ['12% DE DANO EM ÁREA', sum('areaDamage', 12)],
  areaSize: ['5% DE ÁREA DE EFEITO', sum('areaSize', 5)],
  totem: ['10% DE DANO DE TOTEM', sum('totemDamage', 10)],
  shorter: ['10% DE DURAÇÃO DE HABILIDADE REDUZIDA'],
  longer: ['10% DE DURAÇÃO DE HABILIDADE AUMENTADA'],
  poison: ['5% DE CHANCE DE ENVENENAR'],
  bleed: ['10% DE EFEITO DE SANGRAMENTO'],
  pierceFire: ['IGNORA 5% DA RESISTÊNCIA A FOGO'],
  pierceCold: ['IGNORA 5% DA RESISTÊNCIA A GELO'],
  pierceLightning: ['IGNORA 5% DA RESISTÊNCIA A RAIO'],
  minionDamage: ['10% DE DANO DE LACAIO'],
  minionLife: ['10% DE VIDA DE LACAIO'],
  minionSpeed: ['LACAIOS ANDAM, ATACAM E CONJURAM 6% MAIS RÁPIDO']
};

// Por constelação, em sentido horário. Um texto só: todas iguais. Senão, o resto das estrelas é o `rest`
export const SMALL_PASSIVES = {
  // INT
  CHAVE: { shorter: 'g310 g311', longer: 'g313 g314' },
  AMPULHETA: { rest: 'castSpeed' },
  CAJADO: { area10: 'g167', area12: 'g168 g169', areaSize: 'g171 g172' },
  MAGO: { rest: 'castSpeed' },
  CRISTAL: { rest: 'shield' },
  CORUJA: { mana: 'g109 g110 g111', life: 'g112 g113 g114' },
  OLHO: { rest: 'mana' },
  LUA: { rest: 'shield' },
  LIVRO: { rest: 'spell' },
  LENTE: { rest: 'elemental' },
  TITÃ: {
    elemental: 'tita-elemental-1 tita-elemental-2 tita-elemental-3',
    igniteMagnitude: 'tita-fogo-4 tita-fogo-5', // o caminho da Combustão (Carlos)
    titanFire: 'tita-fogo-1 tita-fogo-2 tita-fogo-7 tita-fogo-8',
    titanCold: 'tita-gelo-1 tita-gelo-2 tita-gelo-4 tita-gelo-5 tita-gelo-7 tita-gelo-8',
    titanLightning: 'tita-raio-1 tita-raio-2 tita-raio-4 tita-raio-5 tita-raio-7 tita-raio-8'
  },
  // DES + INT
  LIBÉLULA: { mana: 'g174 g178 g179', shield: 'g175 g176' },
  POLVO: { elemental: 'g241 g242', pierceFire: 'g243 g244', pierceCold: 'polvo-1 polvo-2', pierceLightning: 'g245 g246' },
  MÁSCARA: { rest: 'chaos' },
  ARANHA: { attackSpeed: 'g316 g317 g318 g319', castSpeed: 'g279 g280 g281 g282' },
  RAPOSA: { rest: 'critical' },
  SERPENTE: { chaos: 'g9 g10 g11 g12 g13', poison: 'g14 g15' },
  GATO: { rest: 'life' },
  BORBOLETA: { attack: 'g51 g52 g53 g56 g57', attackSpeed: 'g54 borboleta-1 g55' },
  PENA: { rest: 'cold' },
  GOTA: { rest: 'affliction' },
  // DES
  ADAGA: { rest: 'attackSpeed' },
  BOTA: { evasion: 'g146 g147 g148', life: 'g149 g150' },
  ESCORPIÃO: { rest: 'projectile' },
  ARCO: { gun: 'g284 g285 arco-1 arco-2', attackSpeed: 'g286 g287', critical: 'arco-4 arco-5' },
  CERVO: { rest: 'evasion' },
  CORVO: { rest: 'projectile' },
  LOBO: { rest: 'evasion' },
  FLECHA: { rest: 'projectile' },
  // FOR + DES
  LEÃO: { rest: 'attack' },
  FALCÃO: { attack: 'g289 g290 g291 g292', attackSpeed: 'g293 g294' },
  ELMO: { life: 'g185', defense: 'g186 g187', evasion: 'g188 g189' },
  CAVALO: { life: 'g253 g254', potion: 'g255 g256', block: 'g258 g259' },
  GARRA: { rest: 'attack' },
  FOICE: { rest: 'attack' },
  LANÇA: { rest: 'life' },
  ESPADA: { attack: 'g23 g24 g25 g26 g27', attackSpeed: 'g29 g30 g31' },
  TUBARÃO: { attack: 'g124 g125 g126', bleed: 'g127 g128 g129' },
  // FOR
  TOURO: { rest: 'life' },
  VULCÃO: { rest: 'fire' },
  COROA: { rest: 'attack' },
  MARTELO: { rest: 'melee' },
  JAVALI: { rest: 'life' },
  ESCUDO: { rest: 'block' },
  BIGORNA: { rest: 'areaSize' },
  MACHADO: { rest: 'attack' },
  TORRE: { rest: 'defense' },
  URSO: { rest: 'physical' },
  TOCHA: { igniteMagnitude: 'tocha-1 tocha-4 tocha-5', igniteChance: 'tocha-2 tocha-3' },
  // FOR + INT
  DRAGÃO: { minionDamage: 'g71 g72 g73 g74 g75', minionSpeed: 'g77 g78 g79' },
  CÁLICE: { rest: 'potion' },
  MÃO: { rest: 'totem' },
  CHAMA: { minionLife: 'g266 g267 g270 g271 g272', minionDamage: 'g268 g269' },
  CAVEIRA: { rest: 'spell' },
  SOL: { defense: 'g274 g275 g276 g277', shield: 'sol-1 sol-2 sol-3 sol-4' },
  BALANÇA: { defense: 'g135 g136 g137', mana: 'g139 g140' },
  FÊNIX: { rest: 'minionLife' },
  SINO: { rest: 'aura' }
};

// Estrela pequena -> { kind, line: [texto, modificadores] }
export function buildSmallPassives(data = TREE_LAYOUT) {
  const types = new Map(data.nos.map(({ id, tipo }) => [id, tipo]));
  const result = new Map();
  for (const { name, ids } of buildConstellations(data)) {
    const { rest, ...groups } = SMALL_PASSIVES[name];
    const own = new Map(Object.entries(groups).flatMap(([kind, list]) => list.split(' ').map((id) => [id, kind])));
    for (const id of ids) {
      const kind = types.get(id) === 'pequena' && (own.get(id) ?? rest);
      if (kind) result.set(id, { kind, line: SMALL_KINDS[kind] });
    }
  }
  return result;
}
export const SMALLS = buildSmallPassives();
