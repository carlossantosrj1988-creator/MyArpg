// Afixos de itens: onde aparecem, peso, tiers e valores.
// Fonte: Claude/decisoes/10-afixos.md. T1 é o melhor.

export const AFFIX_TIERS = Object.freeze([
  { tier: 5, ilv: 1, weight: 100 },
  { tier: 4, ilv: 11, weight: 80 },
  { tier: 3, ilv: 31, weight: 50 },
  { tier: 2, ilv: 51, weight: 25 },
  { tier: 1, ilv: 71, weight: 10 }
].map(Object.freeze));

// ---- Valores, do T5 ao T1. "_" = o afixo não existe nesse tier. ----
const _ = null;
const V = {
  life: [[3, 6], [8, 14], [16, 24], [26, 36], [38, 50]],
  mana: [[2, 3], [4, 7], [8, 12], [13, 18], [19, 25]],
  shield: [[4, 8], [10, 16], [20, 30], [32, 44], [46, 60]],
  defense: [[1, 2], [3, 4], [5, 7], [8, 10], [11, 14]],
  evasion: [[1, 1], [2, 3], [4, 5], [6, 7], [8, 10]],
  localDefences: [_, [16, 25], [26, 40], [41, 55], [56, 75]],
  attribute: [[2, 4], [5, 7], [8, 11], [12, 15], [16, 20]],
  resistance: [[4, 6], [7, 9], [10, 13], [14, 17], [18, 22]],
  chaosResistance: [_, [6, 8], [9, 11], [12, 14], [15, 18]],
  physicalResistance: [_, [4, 5], [6, 7], [8, 9], [10, 12]],
  elementalResistance: [_, _, [6, 7], [8, 9], [10, 12]],
  physicalChaosResistance: [_, _, [5, 6], [7, 8], [9, 10]],
  rarity: [_, [4, 6], [7, 10], [11, 14], [15, 20]],
  rarityLate: [_, _, _, [11, 14], [15, 20]],
  localPhysical: [[10, 15], [16, 25], [26, 38], [39, 52], [53, 70]],
  damage: [[5, 8], [9, 14], [15, 21], [22, 29], [30, 38]],
  spellDamage: [[8, 12], [13, 20], [21, 30], [31, 42], [43, 55]],
  weaponSpeed: [[5, 7], [8, 12], [13, 17], [18, 22], [23, 27]],
  speed: [[3, 4], [5, 6], [7, 9], [10, 12], [13, 16]],
  critical: [[8, 12], [13, 18], [19, 26], [27, 35], [36, 45]],
  localAura: [_, [16, 22], [23, 30], [31, 40], [41, 50]],
  minionDamage: [[8, 12], [13, 20], [21, 30], [31, 42], [43, 55]],
  minionLife: [[8, 12], [13, 18], [19, 25], [26, 33], [34, 42]],
  minionResistance: [[6, 9], [10, 14], [15, 19], [20, 25], [26, 32]],
  presence: [_, [10, 14], [15, 20], [21, 28], [29, 38]],
  auraChest: [_, [8, 11], [12, 15], [16, 20], [21, 26]],
  auraAmulet: [_, [5, 7], [8, 10], [11, 14], [15, 18]],
  auraStaff: [_, [10, 14], [15, 20], [21, 28], [29, 36]],
  lifeRegeneration: [[0.2, 0.5], [0.6, 1], [1.1, 2], [2.1, 3.2], [3.3, 5]],
  lifeRegenerationPercent: [_, _, [0.1, 0.2], [0.2, 0.3], [0.3, 0.5]],
  manaRegeneration: [[8, 12], [13, 20], [21, 30], [31, 42], [43, 55]],
  regenerationSpeed: [_, _, [8, 12], [13, 18], [19, 25]],
  shieldRecovery: [_, _, [10, 15], [16, 22], [23, 30]],
  legsMovement: [[5, 9], [10, 15], [16, 22], [23, 29], [30, 35]],
  shieldMovement: [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]],
  typedEvasion: [_, [3, 4], [5, 6], [7, 9], [10, 12]],
  localBlock: [_, [10, 15], [16, 22], [23, 30], [31, 40]],
  projectileSpeed: [_, [8, 12], [13, 18], [19, 25], [26, 34]],
  lifeOnHit: [_, _, [1, 1], [2, 2], [3, 3]],
  manaOnHit: [_, _, [1, 1], [1, 1], [2, 2]],
  lifeOnKill: [_, [1, 2], [3, 4], [5, 7], [8, 10]],
  manaOnKill: [_, [1, 1], [2, 2], [3, 3], [4, 5]],
  totalDefences: [_, [5, 8], [9, 13], [14, 19], [20, 26]]
};
// Um valor inteiro por tier: nível de habilidade, projétil e bônus de crítico.
const flat = (...values) => values.map((value) => value === _ ? _ : [value, value]);

// + dano: [mínimo do golpe, máximo do golpe], cada um com a própria faixa.
const HIT = {
  physical: [[[1, 1], [2, 2]], [[1, 2], [3, 4]], [[3, 4], [6, 8]], [[5, 7], [10, 13]], [[8, 10], [15, 19]]],
  fire: [[[1, 1], [2, 3]], [[2, 3], [4, 5]], [[4, 5], [8, 10]], [[7, 9], [13, 17]], [[11, 13], [20, 25]]],
  cold: [[[1, 1], [2, 2]], [[2, 3], [4, 5]], [[4, 5], [7, 9]], [[6, 8], [12, 15]], [[10, 12], [18, 23]]],
  lightning: [[[1, 1], [3, 4]], [[1, 1], [6, 8]], [[1, 2], [12, 15]], [[1, 3], [20, 26]], [[2, 4], [30, 38]]],
  chaos: [[[1, 1], [2, 2]], [[1, 2], [3, 4]], [[3, 4], [6, 7]], [[5, 6], [9, 12]], [[7, 9], [14, 17]]]
};
// Cada criatura ganha o valor inteiro, então ele é muito menor.
const minionHit = (...pairs) => pairs.map(([low, high]) => [[low, low], [high, high]]);
const MINION_BASIC = minionHit([1, 1], [1, 2], [1, 3], [2, 3], [2, 4]);
const MINION_HIT = {
  physical: MINION_BASIC, fire: MINION_BASIC, cold: MINION_BASIC,
  lightning: minionHit([1, 1], [1, 2], [1, 4], [1, 5], [1, 7]),
  chaos: minionHit([1, 1], [1, 2], [1, 2], [1, 3], [2, 3])
};
const scaleRange = (range, factor) => range.map((value) => Math.max(1, Math.round(value * factor)));
const scale = (tiers, factor) => tiers.map((tier) => tier && (Array.isArray(tier[0])
  ? tier.map((range) => scaleRange(range, factor)) : scaleRange(tier, factor)));
const TWO_HANDED = 2;
const JEWELRY = 0.4;

const DAMAGE_TYPES = ['physical', 'fire', 'cold', 'lightning', 'chaos'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);

// ---- Montagem ----
// group: dois afixos do mesmo grupo não vêm juntos no mesmo item.
const affix = (kind, stat, weight, values, options = {}) => ({ kind, stat, weight, values, group: stat, ...options });
const pre = (...args) => affix('prefix', ...args);
const suf = (...args) => affix('suffix', ...args);

const hits = (prefix, weights, factor = 1, types = DAMAGE_TYPES, table = HIT) => types.map((type) =>
  pre(`${prefix}${cap(type)}Damage`, weights[type], factor === 1 ? table[type] : scale(table[type], factor), { hit: true }));
const attackHits = (factor) => hits('local', { physical: 100, fire: 60, cold: 60, lightning: 60, chaos: 30 }, factor);
const spellHits = (factor) => hits('spell', { physical: 60, fire: 60, cold: 60, lightning: 60, chaos: 30 }, factor);

const LIFE = pre('life', 100, V.life);
const MANA = pre('mana', 100, V.mana);
const SHIELD = pre('shield', 100, V.shield);
const attributes = ['strength', 'dexterity', 'intelligence'].map((stat) => suf(stat, 100, V.attribute));
const resistances = [
  ...['fire', 'cold', 'lightning'].map((type) => suf(`${type}Resistance`, 100, V.resistance)),
  suf('chaosResistance', 20, V.chaosResistance),
  suf('physicalResistance', 20, V.physicalResistance)
];
const regenerations = [
  suf('lifeRegeneration', 40, V.lifeRegeneration, { step: 0.1 }),
  suf('lifeRegenerationPercent', 20, V.lifeRegenerationPercent, { step: 0.1 }),
  suf('manaRegeneration', 40, V.manaRegeneration),
  suf('lifeRegenerationSpeed', 20, V.regenerationSpeed),
  suf('manaRegenerationSpeed', 20, V.regenerationSpeed)
];
const RECHARGE = suf('shieldRecharge', 20, V.shieldRecovery);
const RECOVERY = suf('shieldRecovery', 20, V.shieldRecovery);
const evasions = (families) => ['meleeEvasion', 'projectileEvasion', 'areaEvasion']
  .map((stat) => suf(stat, 50, V.typedEvasion, families ? { families } : {}));
const ELEMENTAL = suf('elementalResistance', 20, V.elementalResistance);
const PHYSICAL_CHAOS = suf('physicalChaosResistance', 10, V.physicalChaosResistance);
const RARITY = suf('itemRarity', 50, V.rarity);
const RARITY_LATE = suf('itemRarity', 20, V.rarityLate);
const LIFE_ON_HIT = suf('lifeOnHit', 10, V.lifeOnHit);
const MANA_ON_HIT = suf('manaOnHit', 10, V.manaOnHit);
const MANA_REGENERATION = suf('manaRegeneration', 40, V.manaRegeneration);
const MANA_ON_KILL = suf('manaOnKill', 50, V.manaOnKill);
const CAST_SPEED = suf('castSpeed', 50, V.weaponSpeed);

const attackWeapon = (factor, ...extra) => [
  ...attackHits(factor),
  pre('localPhysicalDamagePercent', 50, V.localPhysical),
  pre('attackElementalDamage', 50, V.damage),
  suf('localAttackSpeed', 50, V.weaponSpeed),
  suf('localCriticalChance', 50, V.critical),
  LIFE_ON_HIT, MANA_ON_HIT,
  suf('lifeOnKill', 50, V.lifeOnKill),
  ...extra
];
const projectileExtras = (skillLevels, projectiles) => [
  suf('projectileSkillLevel', 20, skillLevels),
  suf('projectileSpeed', 50, V.projectileSpeed),
  suf('additionalProjectiles', 3, projectiles)
];
const spellLevels = (kind, weight, values, group) => DAMAGE_TYPES.map((type) =>
  affix(kind, `${type}SpellLevel`, weight, values, { group }));

const FOR = ['str', 'strDex', 'strInt'];
const DES = ['dex', 'strDex', 'dexInt'];
const INT = ['int', 'strInt', 'dexInt'];
// Na mistura, os dois recursos dividem o peso de um.
const defence = (stat, pure, mixed) => [
  pre(stat === 'shield' ? 'localShield' : `local${cap(stat)}`, 100, V[stat], { families: [pure] }),
  pre(stat === 'shield' ? 'localShield' : `local${cap(stat)}`, 50, V[stat], { families: mixed })
];
const armour = (rarity, ...extra) => [
  LIFE, MANA,
  ...defence('defense', 'str', ['strDex', 'strInt']),
  ...defence('evasion', 'dex', ['strDex', 'dexInt']),
  ...defence('shield', 'int', ['strInt', 'dexInt']),
  pre('localDefencesPercent', 100, V.localDefences),
  ...resistances, ...attributes, ...regenerations,
  { ...RECHARGE, families: INT }, { ...RECOVERY, families: INT },
  ...evasions(DES),
  rarity, ...extra
];

const POOLS = {
  sword: attackWeapon(1, suf('meleeSkillLevel', 20, flat(_, 1, 2, 3, 4))),
  knife: attackWeapon(1, suf('localCriticalBonus', 20, flat(_, _, 1, 2, 3))),
  pistol: attackWeapon(1, ...projectileExtras(flat(_, _, _, 1, 2), flat(_, _, _, 1, 1))),
  rifle: attackWeapon(TWO_HANDED, ...projectileExtras(flat(1, 2, 3, 4, 5), flat(_, _, _, 1, 2))),
  wand: [
    pre('spellDamage', 60, V.spellDamage), ...spellHits(1), MANA,
    pre('spellSkillLevel', 10, flat(_, _, 1, 2, 3), { group: 'spellLevel' }),
    ...spellLevels('prefix', 6, flat(_, 1, 2, 3, 4), 'spellLevel'),
    CAST_SPEED, suf('spellCriticalChance', 50, V.critical), MANA_REGENERATION, MANA_ON_KILL
  ],
  staff: [
    pre('spellDamage', 60, scale(V.spellDamage, TWO_HANDED)), ...spellHits(TWO_HANDED), MANA,
    pre('aura', 20, V.auraStaff),
    pre('spellSkillLevel', 20, flat(_, 1, 2, 3, 4)),
    CAST_SPEED, suf('spellCriticalBonus', 20, flat(_, 2, 3, 4, 5)), MANA_REGENERATION, MANA_ON_KILL,
    ...spellLevels('suffix', 4, flat(1, 2, 3, 4, 5), 'typedSpellLevel')
  ],
  sceptre: [
    pre('localAuraPercent', 100, V.localAura),
    ...hits('minion', { physical: 60, fire: 60, cold: 60, lightning: 60, chaos: 60 }, 1, DAMAGE_TYPES, MINION_HIT),
    pre('minionDamage', 50, V.minionDamage), pre('minionLife', 50, V.minionLife), MANA,
    suf('minionSkillLevel', 20, flat(_, 1, 2, 3, 4)),
    suf('minionAttackSpeed', 50, V.speed), suf('minionElementalResistance', 50, V.minionResistance),
    suf('presenceArea', 50, V.presence), MANA_REGENERATION
  ],
  chest: armour(RARITY_LATE, pre('aura', 20, V.auraChest)),
  head: armour(RARITY, suf('presenceArea', 50, V.presence)),
  gloves: armour(RARITY_LATE,
    ...hits('attack', { physical: 50, fire: 30, cold: 30, lightning: 30 }, JEWELRY, ['physical', 'fire', 'cold', 'lightning']),
    pre('meleeDamage', 60, V.damage, { families: FOR, group: 'gloveDamage' }),
    pre('projectileDamage', 60, V.damage, { families: DES, group: 'gloveDamage' }),
    pre('spellDamage', 60, V.damage, { families: INT, group: 'gloveDamage' }),
    suf('attackSpeed', 50, V.speed), suf('criticalChance', 50, V.critical), LIFE_ON_HIT),
  legs: armour(RARITY_LATE, pre('movementSpeed', 50, V.legsMovement)),
  shield: [
    LIFE, MANA, pre('localBlockPercent', 100, V.localBlock),
    pre('spellDamage', 40, V.damage, { families: INT }),
    ...resistances, ...attributes, ...regenerations,
    ...evasions(DES), { ...RECOVERY, families: INT },
    { ...ELEMENTAL, families: ['strInt'] },
    { ...PHYSICAL_CHAOS, families: ['strDex'] },
    suf('movementSpeed', 50, V.shieldMovement, { families: ['dexInt'] })
  ],
  ring: [
    LIFE, MANA, SHIELD,
    ...hits('attack', { physical: 50, fire: 30, cold: 30, lightning: 30, chaos: 15 }, JEWELRY),
    pre('attackElementalDamage', 40, V.damage), pre('spellDamage', 40, V.damage),
    ...DAMAGE_TYPES.map((type) => pre(`${type}DamagePercent`, 15, V.damage, { group: 'typedDamage' })),
    ...resistances, ELEMENTAL, ...attributes, ...regenerations, ...evasions(),
    suf('attackSpeed', 50, V.speed), suf('castSpeed', 50, V.speed), suf('criticalChance', 50, V.critical),
    RARITY, LIFE_ON_HIT, MANA_ON_HIT
  ],
  amulet: [
    LIFE, MANA, SHIELD, pre('aura', 20, V.auraAmulet),
    ...['defense', 'evasion', 'shield'].map((stat) => pre(`${stat}Percent`, 50, V.totalDefences)),
    ...['melee', 'projectile', 'spell'].map((type) => pre(`${type}Damage`, 60, V.damage)),
    ...resistances, ELEMENTAL, PHYSICAL_CHAOS, ...attributes, ...regenerations,
    // O +3 é ultra raro pelo peso do próprio tier.
    ...['melee', 'projectile', 'spell'].map((type) =>
      suf(`${type}SkillLevel`, 1, flat(_, _, 1, 2, 3), { group: 'skillLevel', tierWeights: [_, _, 50, 25, 1] })),
    suf('criticalChance', 50, V.critical), RARITY
  ],
  belt: [
    LIFE, MANA, SHIELD, pre('defense', 100, V.defense), pre('evasion', 100, V.evasion),
    ...resistances, ...attributes, ...regenerations, RECHARGE, RARITY_LATE
  ]
};

function build(item, { values, tierWeights, ...data }, index) {
  const tiers = AFFIX_TIERS.flatMap(({ tier, ilv, weight }, i) => values[i] === _ ? []
    : [Object.freeze({ tier, ilv, weight: tierWeights?.[i] ?? weight, values: values[i] })]);
  return Object.freeze({ id: `${item}-${data.stat}-${index}`, item, step: 1, hit: false, families: null, ...data, ilv: tiers[0].ilv, tiers });
}

export const ITEM_AFFIXES = Object.freeze(Object.entries(POOLS)
  .flatMap(([item, pool]) => pool.map((data, index) => build(item, data, index))));

// Afixos que podem cair em uma base, naquele nível de item.
export function getAvailableAffixes(base, itemLevel, kind = null) {
  return ITEM_AFFIXES.filter((entry) => entry.item === base.item && itemLevel >= entry.ilv &&
    (!kind || entry.kind === kind) && (!entry.families || entry.families.includes(base.family)));
}
