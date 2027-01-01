// Implícitos que só o Vírus dá, por tipo de item. Fonte: Claude/virus-nos-itens.md.
// from: sorteia um dos stats. rare: pesa pouco no sorteio.
const imp = (stat, min, max = min, extra = {}) => Object.freeze({ stat, min, max, weight: 100, ...extra });
const one = (from, min, max, extra = {}) => imp(null, min, max, { from, ...extra });
const RARE = { weight: 25 };
const ELEMENTS = ['fire', 'cold', 'lightning'];
const resist = (types, min, max) => one(types.map((type) => `${type}Resistance`), min, max);
const spellLevel = one(['physical', ...ELEMENTS, 'chaos'].map((type) => `${type}SpellLevel`), 1, 1, RARE);

const ATTACK_WEAPON = [
  imp('localPhysicalDamagePercent', 12, 18), imp('localAttackSpeed', 4, 6),
  one(ELEMENTS.map((type) => `localPhysicalAs${type[0].toUpperCase()}${type.slice(1)}`), 5, 8)
];
const BLADE = [...ATTACK_WEAPON, imp('localStrikeRange', 8, 12)];
const GUN = [...ATTACK_WEAPON, imp('additionalProjectiles', 1, 1, RARE)];

export const VIRUS_IMPLICITS = Object.freeze({
  chest: [imp('localDefencesPercent', 15, 25), imp('lifePercent', 5, 8), imp('maxElementalResistance', 1)],
  head: [imp('localAura', 10, 15), imp('manaPercent', 4, 7), imp('criticalChance', 10, 15)],
  gloves: [imp('elementalPenetration', 3, 5), imp('meleeSkillLevel', 1, 1, RARE), imp('projectileSkillLevel', 1, 1, RARE), imp('attackCastSpeed', 3, 5)],
  legs: [imp('movementSpeed', 3, 5), imp('mobilityRecharge', 5, 8), resist(ELEMENTS, 6, 10)],
  belt: [imp('lifePercent', 3, 5), resist(['physical', 'chaos'], 4, 7), imp('potionRecharge', 5, 8), imp('shieldRecovery', 8, 12)],
  amulet: [imp('allSkillLevel', 1, 1, RARE), imp('allAttributes', 6, 10), imp('itemRarity', 5, 8), imp('maxPhysicalChaosResistance', 1)],
  ring: [imp('attackCastSpeed', 2, 3), imp('globalDamage', 8, 12), resist(['chaos'], 4, 7), imp('itemRarity', 3, 5)],
  shield: [imp('localBlockPercent', 8, 12), imp('maxBlock', 2, 2, RARE), imp('lifeOnBlock', 1, 2), imp('shieldOnBlock', 1, 2)],
  sword: BLADE, knife: BLADE, pistol: GUN, rifle: GUN,
  wand: [imp('spellDamage', 12, 18), imp('castSpeed', 4, 6), spellLevel, imp('spellPenetration', 3, 5)],
  staff: [imp('spellDamage', 24, 36), imp('castSpeed', 4, 6), spellLevel, imp('spellPenetration', 6, 10)],
  sceptre: [imp('localAuraPercent', 12, 18), imp('allyDamage', 10, 15), imp('allySpeed', 3, 5), imp('presenceArea', 10, 15)]
});

// Vírus no item, do mais comum ao mais raro. Pesos de teste, aceitos pelo Carlos
export const ITEM_VIRUS_WEIGHTS = Object.freeze({ lower: 25, raise: 20, rewrite: 20, shift: 15, implicit: 12, extra: 8 });
