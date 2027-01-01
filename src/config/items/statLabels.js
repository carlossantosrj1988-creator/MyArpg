// Texto de cada atributo no cartão do item. {v} = valor; {a} a {b} = faixa do golpe.
const TYPES = { physical: 'físico', fire: 'de fogo', cold: 'de gelo', lightning: 'de raio', chaos: 'de caos' };
const SPELLS = { physical: 'físicas', fire: 'de fogo', cold: 'de gelo', lightning: 'de raio', chaos: 'de caos' };
const RESISTANCES = { physical: 'física', fire: 'a fogo', cold: 'a gelo', lightning: 'a raio', chaos: 'a caos' };
const cap = (text) => text[0].toUpperCase() + text.slice(1);
const byType = (labels, key, text) => Object.fromEntries(Object.entries(labels).map(([type, label]) => [key(type), text(label)]));

export const STAT_LABELS = Object.freeze({
  life: '+{v} de Vida', mana: '+{v} de Mana', shield: '+{v} de Escudo', defense: '+{v} de Defesa', evasion: '+{v} de Evasão',
  localDefense: '+{v} de Defesa', localEvasion: '+{v} de Evasão', localShield: '+{v} de Escudo',
  localDefencesPercent: '+{v}% de defesas desta peça',
  defensePercent: '+{v}% de Defesa total', evasionPercent: '+{v}% de Evasão total', shieldPercent: '+{v}% de Escudo total',
  strength: '+{v} de Força', dexterity: '+{v} de Destreza', intelligence: '+{v} de Inteligência', allAttributes: '+{v} em todos os atributos',
  ...byType(RESISTANCES, (type) => `${type}Resistance`, (label) => `+{v}% de resistência ${label}`),
  elementalResistance: '+{v}% de resistência a fogo, gelo e raio',
  physicalChaosResistance: '+{v}% de resistência física e a caos',
  twoElementalResistances: '+{v}% em duas resistências elementais',
  itemRarity: '+{v}% de raridade de itens', movementSpeed: '+{v}% de velocidade de movimento',
  ...byType(TYPES, (type) => `local${cap(type)}Damage`, (label) => `Adiciona {a} a {b} de dano ${label}`),
  ...byType(TYPES, (type) => `attack${cap(type)}Damage`, (label) => `Adiciona {a} a {b} de dano ${label} em ataques`),
  ...byType(TYPES, (type) => `spell${cap(type)}Damage`, (label) => `Adiciona {a} a {b} de dano ${label} em magias`),
  ...byType(TYPES, (type) => `minion${cap(type)}Damage`, (label) => `Criaturas causam mais {a} a {b} de dano ${label}`),
  ...byType(TYPES, (type) => `${type}DamagePercent`, (label) => `+{v}% de dano ${label}`),
  ...byType(SPELLS, (type) => `${type}SpellLevel`, (label) => `+{v} no nível de magias ${label}`),
  localPhysicalDamagePercent: '+{v}% de dano físico desta arma', attackElementalDamage: '+{v}% de dano elemental em ataques',
  spellDamage: '+{v}% de dano de magia', meleeDamage: '+{v}% de dano corpo a corpo', projectileDamage: '+{v}% de dano de projétil',
  globalDamage: '+{v}% de dano global',
  localAttackSpeed: '+{v}% de velocidade de ataque', attackSpeed: '+{v}% de velocidade de ataque', castSpeed: '+{v}% de velocidade de conjuração',
  localCriticalChance: '+{v}% de chance de crítico', criticalChance: '+{v}% de chance de crítico', spellCriticalChance: '+{v}% de chance de crítico de magia',
  localCriticalBonus: '+{v} de bônus de crítico', spellCriticalBonus: '+{v} de bônus de crítico em magias',
  spellDoubleDamageChance: '{v}% de chance de dano dobrado em magias',
  meleeSkillLevel: '+{v} no nível de habilidades corpo a corpo', projectileSkillLevel: '+{v} no nível de habilidades de projétil',
  spellSkillLevel: '+{v} no nível de todas as magias', minionSkillLevel: '+{v} no nível de habilidades de invocação',
  additionalProjectiles: '+{v} projétil adicional', projectileSpeed: '+{v}% de velocidade de projétil', pierce: 'Projéteis perfuram {v} inimigo',
  block: '{v}% de chance de bloqueio', localBlockPercent: '+{v}% de bloqueio desta peça',
  aura: '+{v} de Aura', localAura: '+{v} de Aura', localAuraPercent: '+{v}% de Aura deste cetro', presenceArea: '+{v}% de área de presença',
  minionDamage: '+{v}% de dano das criaturas', minionLife: '+{v}% de Vida das criaturas',
  minionAttackSpeed: '+{v}% de velocidade de ataque das criaturas', minionElementalResistance: '+{v}% de resistência elemental das criaturas',
  lifeRegeneration: '+{v} de Vida regenerada por pulso', lifeRegenerationPercent: '+{v}% da Vida máxima regenerada por pulso',
  manaRegeneration: '+{v}% de regeneração de Mana',
  lifeRegenerationSpeed: '+{v}% de velocidade de regeneração de Vida', manaRegenerationSpeed: '+{v}% de velocidade de regeneração de Mana',
  shieldRecharge: '+{v}% de recarga do Escudo', shieldRecovery: '+{v}% de recuperação do Escudo',
  meleeEvasion: '+{v}% de evasão corpo a corpo', projectileEvasion: '+{v}% de evasão de projétil', areaEvasion: '+{v}% de evasão de área',
  lifeOnHit: '+{v} de Vida ao acertar', manaOnHit: '+{v} de Mana ao acertar', lifeOnKill: '+{v} de Vida ao matar', manaOnKill: '+{v} de Mana ao matar',
  potionEffect: '+{v}% de efeito das poções',
  // Só pelo Vírus
  lifePercent: '+{v}% de Vida máxima', manaPercent: '+{v}% de Mana máxima', attackCastSpeed: '+{v}% de velocidade de ataque e conjuração',
  maxElementalResistance: '+{v}% no máximo das resistências elementais', maxPhysicalChaosResistance: '+{v}% no máximo das resistências física e a caos',
  elementalPenetration: '{v}% de penetração elemental', spellPenetration: '{v}% de penetração elemental em magias',
  mobilityRecharge: 'Movimento recarrega {v}% mais rápido', potionRecharge: 'Poções recarregam {v}% mais rápido',
  allSkillLevel: '+{v} no nível de todas as habilidades', maxBlock: '+{v}% no máximo de bloqueio',
  lifeOnBlock: 'Recupera {v}% da Vida ao bloquear', shieldOnBlock: 'Recupera {v}% do Escudo ao bloquear',
  ...Object.fromEntries(['fire', 'cold', 'lightning'].map((type) => [`localPhysicalAs${cap(type)}`, `{v}% do dano físico desta arma também ${TYPES[type]}`])),
  localStrikeRange: '+{v}% de alcance do golpe', allyDamage: 'Aliados por perto causam {v}% mais dano', allySpeed: 'Aliados por perto são {v}% mais rápidos'
});
