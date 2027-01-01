// Traduz os mods de um item vestido para os modificadores do personagem.
// Mods "local..." já entraram no valor da própria peça (itemStats.js) e não passam por aqui.
import { getLocalStats } from './itemStats.js';
import { getItemBase } from './generateItem.js';

const flat = (...stats) => stats.map((stat) => [stat, 'flat']);
const increased = (stat) => [[stat, 'increased']];

const TRANSLATION = {
  shield: flat('energyShield'),
  defensePercent: increased('defense'), evasionPercent: increased('evasion'), shieldPercent: increased('energyShield'),
  allAttributes: flat('strength', 'dexterity', 'intelligence'),
  physicalResistance: flat('resistPhysical'), fireResistance: flat('resistFire'), coldResistance: flat('resistCold'),
  lightningResistance: flat('resistLightning'), chaosResistance: flat('resistChaos'),
  elementalResistance: flat('resistFire', 'resistCold', 'resistLightning'),
  physicalChaosResistance: flat('resistPhysical', 'resistChaos'),
  meleeEvasion: flat('evasionMelee'), projectileEvasion: flat('evasionProjectile'), areaEvasion: flat('evasionArea'),
  manaRegeneration: increased('manaRegeneration'),
  lifeRegenerationSpeed: increased('lifeRegenerationSpeed'), manaRegenerationSpeed: increased('manaRegenerationSpeed'),
  // Só pelo Vírus
  lifePercent: increased('life'), manaPercent: increased('mana'), attackCastSpeed: flat('attackSpeed', 'castSpeed'),
  allSkillLevel: flat('meleeSkillLevel', 'projectileSkillLevel', 'spellSkillLevel'),
  maxElementalResistance: flat('maxResistFire', 'maxResistCold', 'maxResistLightning'), maxPhysicalChaosResistance: flat('maxResistPhysical', 'maxResistChaos'),
  shieldRecharge: increased('energyShieldRecharge'), shieldRecovery: increased('energyShieldRecovery')
};
const LOCAL_TO_GLOBAL = { defense: 'defense', evasion: 'evasion', shield: 'energyShield', block: 'block', aura: 'aura' };

export function getItemModifiers(item) {
  const { stats } = getLocalStats(item);
  const modifiers = Object.entries(LOCAL_TO_GLOBAL)
    .filter(([local]) => stats[local])
    .map(([local, stat]) => ({ stat, kind: 'flat', value: stats[local] }));
  for (const { stat, values } of [...item.implicits, ...item.affixes]) {
    if (stat.startsWith('local') || (stat === 'additionalProjectiles' && getItemBase(item).damage)) continue; // o da arma vale só nos tiros dela
    if (values.length === 2) { // golpe: mínimo e máximo
      modifiers.push({ stat: `${stat}Min`, kind: 'flat', value: values[0] }, { stat: `${stat}Max`, kind: 'flat', value: values[1] });
      continue;
    }
    for (const [target, kind] of TRANSLATION[stat] ?? flat(stat)) modifiers.push({ stat: target, kind, value: values[0] });
  }
  return modifiers;
}
