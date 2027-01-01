// Bases de itens. Fonte: Claude/decisoes/08-numeros-e-armas.md e 09-acessorios.md.
// ilv = faixa de nível do item em que a base cai; level = nível para usar.
import { ARMOUR_ROWS } from './armourRows.js';

export const BASE_LEVELS = Object.freeze([1, 11, 31, 51, 71]);

// Armas, armaduras e escudos: a base nova chega rara e a antiga sai do drop.
export const GEAR_BASE_ILV = Object.freeze([[1, 20], [11, 40], [31, 60], [51, 80], [71, 100]]);
export const GEAR_BASE_WEIGHT = Object.freeze({ established: 100, arriving: 30 });

const imp = (stat, min, max = min, extra = {}) => ({ stat, min, max, ...extra });
const slug = (name) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function gear(item, index, name, data) {
  return { id: `${item}-${slug(name)}`, item, name, level: BASE_LEVELS[index], ilv: GEAR_BASE_ILV[index], implicits: [], ...data };
}

// Atributo exigido por base. Quem pede dois atributos pede cerca de 2/3 de cada,
// menos a espada, que é de 2 mãos e pede os dois inteiros.
const REQUIREMENT = [0, 12, 30, 50, 75];
const MIXED_REQUIREMENT = [0, 8, 20, 33, 50];
const FAMILY_ATTRIBUTES = {
  str: ['strength'], dex: ['dexterity'], int: ['intelligence'],
  strDex: ['strength', 'dexterity'], strInt: ['strength', 'intelligence'], dexInt: ['dexterity', 'intelligence']
};
const WEAPON_ATTRIBUTES = {
  sword: ['strength', 'dexterity'], knife: ['dexterity'], pistol: ['dexterity'], rifle: ['dexterity'],
  wand: ['intelligence'], staff: ['intelligence'], sceptre: ['intelligence']
};
const requires = (attributes, value) => value ? Object.fromEntries(attributes.map((name) => [name, value])) : {};
const familyRequires = (family, index) => {
  const attributes = FAMILY_ATTRIBUTES[family];
  return requires(attributes, (attributes.length > 1 ? MIXED_REQUIREMENT : REQUIREMENT)[index]);
};

// nome, dano, crítico %, ataques por segundo, implícitos
const WEAPONS = {
  sword: { hands: 2, rows: [
    ['Espada Enferrujada', [2, 5], 1, 1.35, []],
    ['Espada de Cavaleiro', [4, 8], 1, 1.3, [imp('life', 5, 8)]],
    ['Lâmina Serrilhada', [10, 18], 1, 1.3, []],
    ['Katana de Neon', [17, 30], 2.5, 1.5, [imp('localCriticalBonus', 1)]],
    ['Sabre de Plasma', [29, 48], 2, 1.4, []]
  ] },
  knife: { hands: 1, rows: [
    ['Faca de Cozinha', [1, 4], 1.5, 1.5, []],
    ['Punhal', [1, 7], 1.5, 1.5, [imp('localCriticalChance', 30)]],
    ['Faca Tática', [4, 15], 2, 1.5, []],
    ['Bisturi a Laser', [8, 28], 3, 1.5, [imp('localAttackSpeed', 10)]],
    ['Lâmina Fantasma', [12, 44], 2.5, 1.5, []]
  ] },
  pistol: { hands: 1, rows: [
    ['Garrucha', [1, 3], 1.5, 1.6, []],
    ['Revólver', [2, 5], 1.5, 1.6, [imp('localCriticalBonus', 1)]],
    ['Pistola de Pregos', [6, 10], 1.5, 1.6, []],
    ['Pistola Dupla', [12, 19], 2, 1.6, [imp('additionalProjectiles', 1)]],
    ['Pistola a Laser', [19, 29], 2, 1.6, []]
  ] },
  rifle: { hands: 2, rows: [
    ['Espingarda', [4, 10], 2, 0.8, []],
    ['Rifle de Caça', [6, 15], 2, 0.8, [imp('globalDamage', 10)]],
    ['Rifle de Precisão', [14, 36], 2, 0.8, []],
    ['Canhão de Trilho', [28, 67], 2.5, 0.8, [imp('pierce', 1)]],
    ['Rifle a Laser', [42, 103], 2.5, 0.8, []]
  ] },
  wand: { hands: 1, rows: [
    ['Graveto', [1, 3], 5.5, 1, [imp('spellFireDamage', 1, 2, { range: true })]],
    ['Varinha de Osso', [2, 6], 5.5, 1, [imp('spellDamage', 12, 16)]],
    ['Antena', [6, 12], 6, 1, [imp('spellLightningDamage', 3, 6, { range: true })]],
    ['Caneta Laser', [10, 20], 6.5, 1, [imp('spellDamage', 24, 28)]],
    ['Varinha Quântica', [18, 32], 6.5, 1, [imp('spellChaosDamage', 8, 14, { range: true })]]
  ] },
  staff: { hands: 2, rows: [
    ['Cabo de Vassoura', [2, 4], 2, 1, [imp('block', 10)]],
    ['Cajado de Druida', [3, 7], 2, 1, [imp('spellCriticalBonus', 2)]],
    ['Poste de Luz', [8, 14], 2, 1, [imp('block', 15)]],
    ['Bobina de Tesla', [14, 24], 3, 1, [imp('spellDoubleDamageChance', 5)]],
    ['Cajado de Antimatéria', [22, 36], 3, 1, [imp('block', 20)]]
  ] },
  // O cetro não bate: não tem dano, crítico nem velocidade.
  sceptre: { hands: 1, rows: [
    ['Cetro Rachado', null, 0, 0, [imp('localAura', 20)]],
    ['Cetro de Osso', null, 0, 0, [imp('localAura', 25)]],
    ['Cetro Real', null, 0, 0, [imp('localAura', 30)]],
    ['Controle Remoto', null, 0, 0, [imp('localAura', 35)]],
    ['Cetro do Soberano', null, 0, 0, [imp('localAura', 40)]]
  ] }
};

const weapons = Object.entries(WEAPONS).flatMap(([item, { hands, rows }]) =>
  rows.map(([name, damage, criticalChance, attacksPerSecond, implicits], index) =>
    gear(item, index, name, { category: 'weapon', hands, damage, criticalChance, attacksPerSecond, implicits,
      requirements: requires(WEAPON_ATTRIBUTES[item], REQUIREMENT[index]) })));

const PIECES = ['chest', 'head', 'gloves', 'legs'];
const PIECE_NAMES = {
  str: ['Peitoral', 'Elmo', 'Manoplas', 'Grevas'],
  dex: ['Jaqueta', 'Capuz', 'Luvas', 'Calça'],
  int: ['Manto', 'Chapéu', 'Luvas', 'Calça'],
  strDex: ['Colete', 'Capacete', 'Luvas', 'Calça'],
  strInt: ['Couraça', 'Capacete', 'Luvas', 'Calça'],
  dexInt: ['Casaco', 'Capuz', 'Luvas', 'Calça']
};
// Linhas que são adjetivo e precisam concordar com a peça.
const AGREEMENT = {
  Remendado: ['Remendado', 'Remendado', 'Remendadas', 'Remendadas'],
  'Quântico': ['Quântico', 'Quântico', 'Quânticas', 'Quântica']
};

const armours = Object.entries(ARMOUR_ROWS).flatMap(([family, { stats, rows }]) =>
  rows.flatMap(([line, ...cells], index) => cells.map((cell, piece) => {
    const ranges = stats.length === 1 ? [cell] : cell;
    const name = `${PIECE_NAMES[family][piece]} ${AGREEMENT[line]?.[piece] ?? line}`;
    return gear(PIECES[piece], index, name, {
      category: 'armour', family, theme: line.replace(/^de /, ''), requirements: familyRequires(family, index),
      defences: Object.fromEntries(stats.map((stat, i) => [stat, ranges[i]]))
    });
  })));

const SHIELD_BLOCK = [15, 17, 20, 22, 25];
const SHIELDS = {
  str: ['life', [['Tampa de Panela', 5, 8], ['Escudo de Cavaleiro', 8, 12], ['Porta de Carro', 12, 16], ['Escudo de Choque', 16, 22], ['Escudo de Plasma', 22, 30]]],
  dex: ['projectileEvasion', [['Broquel de Madeira', 3, 4], ['Broquel de Ladino', 4, 5], ['Calota', 5, 6], ['Broquel de Camuflagem', 6, 8], ['Broquel de Holograma', 8, 10]]],
  int: ['spellDamage', [['Livro Velho', 8, 8], ['Escudo de Osso', 10, 10], ['Espelho', 12, 12], ['Tablet', 14, 14], ['Escudo Quântico', 16, 16]]],
  strDex: ['meleeEvasion', [['Tampa de Lixo', 3, 4], ['Escudo de Gladiador', 4, 5], ['Placa de Trânsito', 5, 6], ['Escudo de Mercenário', 6, 8], ['Escudo de Ciborgue', 8, 10]]],
  strInt: ['elementalResistance', [['Bandeja', 3, 4], ['Escudo de Templário', 4, 6], ['Tampa de Bueiro', 6, 8], ['Escudo de Astronauta', 8, 10], ['Escudo de Androide', 10, 12]]],
  dexInt: ['movementSpeed', [['Caderno', 2, 3], ['Escudo de Bruxo', 3, 4], ['Guarda-Chuva', 4, 5], ['Teclado', 5, 6], ['Escudo de Espectro', 6, 8]]]
};
const shields = Object.entries(SHIELDS).flatMap(([family, [stat, rows]]) =>
  rows.map(([name, min, max], index) => gear('shield', index, name, {
    category: 'shield', family, requirements: familyRequires(family, index), block: SHIELD_BLOCK[index], implicits: [imp(stat, min, max)]
  })));

// Acessórios: a base nunca sai do drop, cada uma tem o próprio peso, e só pedem nível.
const accessory = (item, name, level, weight, ...implicits) => ({
  id: `${item}-${slug(name)}`, item, category: 'accessory', name, level, ilv: [level, 100], weight, implicits, requirements: {}
});
const accessories = [
  accessory('ring', 'Anel de Ferro', 1, 100, imp('attackPhysicalDamage', 1, 2, { range: true })),
  accessory('ring', 'Anel de Coral', 1, 100, imp('life', 5, 8)),
  accessory('ring', 'Anel de Madrepérola', 1, 100, imp('mana', 4, 6)),
  accessory('ring', 'Anel de Safira', 11, 80, imp('coldResistance', 12, 16)),
  accessory('ring', 'Anel de Topázio', 11, 80, imp('lightningResistance', 12, 16)),
  accessory('ring', 'Anel de Rubi', 11, 80, imp('fireResistance', 12, 16)),
  accessory('ring', 'Anel de Ouro', 11, 4, imp('itemRarity', 6, 10)),
  // Sorteia duas das três resistências elementais quando o item cai.
  accessory('ring', 'Anel de Duas Pedras', 31, 30, imp('twoElementalResistances', 7, 9, { pick: 2, from: ['fireResistance', 'coldResistance', 'lightningResistance'] })),
  accessory('ring', 'Anel de Diamante', 31, 20, imp('criticalChance', 15, 20)),
  accessory('ring', 'Anel da Lua', 31, 20, imp('castSpeed', 4, 6)),
  accessory('ring', 'Anel Orgânico', 31, 10, imp('physicalResistance', 6, 9)),
  accessory('ring', 'Anel de Ametista', 51, 10, imp('chaosResistance', 8, 12)),
  accessory('ring', 'Anel Prismático', 51, 5, imp('elementalResistance', 5, 7)),

  accessory('amulet', 'Amuleto de Coral', 1, 100, imp('lifeRegeneration', 1, 3, { step: 0.1 })),
  accessory('amulet', 'Amuleto de Madrepérola', 1, 100, imp('manaRegeneration', 20, 30)),
  accessory('amulet', 'Amuleto de Âmbar', 6, 80, imp('strength', 9, 13)),
  accessory('amulet', 'Amuleto de Jade', 6, 80, imp('dexterity', 9, 13)),
  accessory('amulet', 'Amuleto de Lápis', 6, 80, imp('intelligence', 9, 13)),
  accessory('amulet', 'Amuleto de Citrino', 31, 30, imp('strength', 7, 9), imp('dexterity', 7, 9)),
  accessory('amulet', 'Amuleto de Ágata', 31, 30, imp('strength', 7, 9), imp('intelligence', 7, 9)),
  accessory('amulet', 'Amuleto de Turquesa', 31, 30, imp('dexterity', 7, 9), imp('intelligence', 7, 9)),
  accessory('amulet', 'Amuleto do Esgrimista', 31, 15, imp('meleeEvasion', 8, 12)),
  accessory('amulet', 'Amuleto do Atirador', 31, 15, imp('projectileEvasion', 8, 12)),
  accessory('amulet', 'Amuleto do Bombardeiro', 31, 15, imp('areaEvasion', 8, 12)),
  accessory('amulet', 'Amuleto de Ônix', 31, 10, imp('allAttributes', 5, 7)),
  accessory('amulet', 'Amuleto de Ouro', 51, 3, imp('itemRarity', 8, 12)),

  accessory('belt', 'Cinto de Couro', 1, 100, imp('life', 8, 12)),
  accessory('belt', 'Cinto de Corrente', 1, 100, imp('shield', 6, 10)),
  accessory('belt', 'Cinto de Utilidades', 31, 30, imp('potionEffect', 15, 20)),
  accessory('belt', 'Cinto de Vanguarda', 31, 30, imp('defense', 8, 12), imp('evasion', 8, 12)),
  accessory('belt', 'Cinto de Ouro', 51, 2, imp('itemRarity', 8, 12))
];

export const ITEM_BASES = Object.freeze([...weapons, ...armours, ...shields, ...accessories].map(Object.freeze));

// Peso de uma base para um nível de item; 0 = não cai.
export function getBaseWeight(base, itemLevel) {
  if (itemLevel < base.ilv[0] || itemLevel > base.ilv[1]) return 0;
  if (base.weight) return base.weight;
  const index = BASE_LEVELS.indexOf(base.level);
  const previousStillDrops = index > 0 && itemLevel <= GEAR_BASE_ILV[index - 1][1];
  return previousStillDrops ? GEAR_BASE_WEIGHT.arriving : GEAR_BASE_WEIGHT.established;
}
