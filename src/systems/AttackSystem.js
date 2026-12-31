import {
  WEAPON_DELIVERY, UNARMED, DELIVERY, TEST_SPELL, getSpellDamage, MORE_PER_SKILL_LEVEL, BASE_CRITICAL_MULTIPLIER
} from '../config/attack.js';
import { getItemBase } from '../items/generateItem.js';
import { getLocalStats } from '../items/itemStats.js';

const TYPES = ['physical', 'fire', 'cold', 'lightning', 'chaos'];
const ELEMENTS = ['fire', 'cold', 'lightning'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);
const percent = (value) => 1 + value / 100;

// Conta do ataque: (base + flat) × increased × more, depois crítico, depois dano dobrado.
// Com duas armas, os golpes alternam entre as mãos.
export class AttackSystem {
  constructor({ stats, equipment }) {
    this.stats = stats;
    this.equipment = equipment;
    this.turn = 0;
  }

  getWeapons() {
    return ['hand1', 'hand2'].map((slot) => this.equipment.slots[slot])
      .filter((item) => item && this.equipment.isActive(item) && WEAPON_DELIVERY[getItemBase(item).item]);
  }

  // Um ataque por arma; sem arma, os punhos.
  getAttacks() {
    const weapons = this.getWeapons();
    return weapons.length ? weapons.map((item) => this.build(item)) : [this.build(null)];
  }

  current() {
    const attacks = this.getAttacks();
    return attacks[this.turn % attacks.length];
  }

  advance() { this.turn = (this.turn + 1) % 2; }

  build(item) {
    const sum = (stat) => this.stats.sum(stat);
    const base = item && getItemBase(item);
    const mode = base ? WEAPON_DELIVERY[base.item] : 'melee';
    const spell = mode === 'spell';
    const local = base && !spell ? getLocalStats(item).stats : null;
    const own = spell ? { physical: [0, 0], fire: getSpellDamage(this.stats.level) }
      : local?.damage ?? { physical: UNARMED.damage };

    const shared = sum('globalDamage') + (spell ? sum('spellDamage') : 0) +
      (mode === 'melee' ? sum('meleeDamage') : sum('projectileDamage'));
    const levels = spell ? sum('spellSkillLevel') : sum(mode === 'melee' ? 'meleeSkillLevel' : 'projectileSkillLevel');
    const damage = {};
    const steps = { base: 0, flat: 0 }; // média, para o painel mostrar a conta
    for (const type of TYPES) {
      const increased = shared + sum(`${type}DamagePercent`) +
        (!spell && ELEMENTS.includes(type) ? sum('attackElementalDamage') : 0);
      // O nível de um tipo de magia vale para a magia daquele tipo; a de teste é de fogo.
      const level = levels + (spell ? sum('fireSpellLevel') : 0);
      const range = ['Min', 'Max'].map((end, i) =>
        ((own[type]?.[i] ?? 0) + sum(`${spell ? 'spell' : 'attack'}${cap(type)}Damage${end}`)) *
        percent(increased) * percent(level * MORE_PER_SKILL_LEVEL));
      if (range[1] > 0) damage[type] = range;
      for (const [i, end] of ['Min', 'Max'].entries()) {
        steps.base += (own[type]?.[i] ?? 0) / 2;
        steps.flat += sum(`${spell ? 'spell' : 'attack'}${cap(type)}Damage${end}`) / 2;
      }
    }

    const criticalIncrease = sum('criticalChance') + (spell ? sum('spellCriticalChance') : 0);
    const criticalBase = spell ? TEST_SPELL.criticalChance : local?.criticalChance ?? UNARMED.criticalChance;
    const rate = spell ? TEST_SPELL.castsPerSecond * percent(sum('castSpeed'))
      : (local?.attacksPerSecond ?? UNARMED.attacksPerSecond) * percent(sum('attackSpeed'));
    const attack = {
      item, spell, mode, damage, rate, interval: 1000 / rate,
      criticalChance: Math.min(100, criticalBase * percent(criticalIncrease)),
      criticalMultiplier: spell ? BASE_CRITICAL_MULTIPLIER + sum('spellCriticalBonus')
        : local?.criticalMultiplier ?? BASE_CRITICAL_MULTIPLIER,
      doubleChance: spell ? sum('spellDoubleDamageChance') : 0,
      projectiles: mode === 'melee' ? 1 : 1 + sum('additionalProjectiles'),
      pierce: sum('pierce'),
      ...DELIVERY[mode]
    };
    if (attack.speed) attack.speed *= percent(sum('projectileSpeed'));
    const hit = Object.values(damage).reduce((total, [min, max]) => total + (min + max) / 2, 0);
    steps.level = percent((levels + (spell ? sum('fireSpellLevel') : 0)) * MORE_PER_SKILL_LEVEL);
    steps.increased = steps.base + steps.flat > 0 ? hit / (steps.base + steps.flat) / steps.level : 1;
    steps.critical = 1 + attack.criticalChance / 100 * (attack.criticalMultiplier - 1);
    steps.double = percent(attack.doubleChance);
    attack.steps = steps;
    attack.average = hit * steps.critical * steps.double;
    return attack;
  }

  // Dano por segundo num alvo só, alternando as mãos.
  getDps() {
    const attacks = this.getAttacks();
    return attacks.reduce((total, attack) => total + attack.average, 0) /
      attacks.reduce((total, attack) => total + 1 / attack.rate, 0);
  }
}

// Um golpe: cada tipo sorteia o próprio valor.
export function rollHit(attack, random = Math.random) {
  let amount = Object.values(attack.damage).reduce((total, [min, max]) => total + min + random() * (max - min), 0);
  const critical = random() * 100 < attack.criticalChance;
  if (critical) amount *= attack.criticalMultiplier;
  if (random() * 100 < attack.doubleChance) amount *= 2;
  return { amount: Math.max(1, Math.round(amount)), critical };
}
