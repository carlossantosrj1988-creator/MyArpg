import {
  WEAPON_DELIVERY, UNARMED, DELIVERY, TEST_SPELL, getSpellDamage, MORE_PER_SKILL_LEVEL, BASE_CRITICAL_MULTIPLIER, LOW_LIFE
} from '../config/attack.js';
import { SUPPORT_RULES } from '../config/supports.js';
import { getItemBase } from '../items/generateItem.js';
import { getLocalStats } from '../items/itemStats.js';

const REPEAT_PACE = 0.55; // as repetições saem em pouco mais da metade do tempo
const TYPES = ['physical', 'fire', 'cold', 'lightning', 'chaos'];
const ELEMENTS = ['fire', 'cold', 'lightning'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);
const percent = (value) => 1 + value / 100;

// Conta do ataque: (base + flat) × increased × more, depois crítico, depois dano dobrado.
// Com duas armas, os golpes alternam entre as mãos.
export class AttackSystem {
  // supports: SupportSystem. Sem ele, o ataque sai puro
  constructor({ stats, equipment, supports = null }) {
    this.supports = supports;
    this.getTrauma = () => 0; // pilhas de Trauma, contadas em SupportEffects
    this.stats = stats;
    this.equipment = equipment;
    this.turn = 0;
    this.count = 0; // golpes dados, para o Terceiro Rugido
    this.beat = 0; // em que ponto da repetição está
    this.debt = 0; // ms que as repetições adiantaram
    this.moving = false; // a cena avisa a cada quadro
  }

  getWeapons() {
    return ['hand1', 'hand2'].map((slot) => this.equipment.slots[slot])
      .filter((item) => item && this.equipment.isActive(item) && WEAPON_DELIVERY[getItemBase(item).item]);
  }

  // Um ataque por arma; sem arma, os punhos.
  getAttacks() {
    const weapons = this.getWeapons();
    return weapons.length ? weapons.map((item, hand) => ({ ...this.build(item), hand })) : [{ ...this.build(null), hand: 0 }];
  }

  current() {
    const attacks = this.getAttacks();
    const attack = attacks[this.turn % attacks.length];
    return { ...attack, ...this.getBeat(attack, this) };
  }

  advance() {
    const { beat, debt, mode, chained } = this.current();
    if (!(mode === 'spell' && chained)) this.turn = (this.turn + 1) % 2; // a repetição da magia sai pela mesma arma
    this.count = (this.count + 1) % 3;
    this.beat = beat;
    this.debt = debt;
  }

  // Sem alvo: a próxima sequência começa do primeiro golpe
  rest() { this.beat = this.debt = 0; }

  // Sequência de golpes. Corpo a corpo (Golpes em Série): só repete PARADO; andando, sobra a velocidade.
  // Magia (Eco): repete sempre, e quem conjura fica preso até a repetição sair (ver basicAttack).
  // As repetições saem mais juntas, e o tempo economizado (debt) é pago na pausa do fim, ou ao começar a andar.
  // boost: quanto este golpe bate a mais. repeat: se é repetição. wait: até o próximo. beat e debt: como fica depois dele.
  getBeat({ mode, interval, repeats }, { beat = 0, count = 0, debt = 0, moving = false } = {}) {
    const melee = mode === 'melee';
    const active = melee && moving ? 0 : repeats;
    const now = active ? beat % (active + 1) : 0;
    const third = (active >= 2 ? now : count) % 3 === 2;
    const boost = (melee && now ? percent(this.stats.sum('meleeRepeatMore') * now) : 1) *
      (melee && third ? percent(this.stats.sum('thirdStrike')) : 1);
    const chained = now < active;
    const wait = chained ? interval * REPEAT_PACE : interval + debt;
    return { boost, repeat: now > 0, chained, wait, beat: chained ? now + 1 : 0, debt: chained ? debt + interval - wait : 0 };
  }

  // Média da sequência parado, para o painel e o DPS
  getSequence(attack) {
    const beats = (attack.repeats + 1) * 3;
    return Array.from({ length: beats }, (_, count) => this.getBeat(attack, { beat: count, count }).boost).reduce((a, b) => a + b) / beats;
  }

  build(item) {
    const sum = (stat) => this.stats.sum(stat);
    const base = item && getItemBase(item);
    const mode = base ? WEAPON_DELIVERY[base.item] : 'melee';
    const spell = mode === 'spell';
    const local = base && !spell ? getLocalStats(item).stats : null;
    const own = spell ? { physical: [0, 0], fire: getSpellDamage(this.stats.level) }
      : local?.damage ?? { physical: UNARMED.damage };

    const tags = spell ? ['spell', 'projectile'] : ['attack', mode, ...(base?.item === 'sword' ? ['sword'] : mode === 'projectile' ? ['gun'] : [])];
    const gems = this.supports?.getActive(tags) ?? new Set();
    const trauma = gems.has('trauma') ? this.getTrauma() : 0;
    const added = (type, i) => sum(`${spell ? 'spell' : 'attack'}${cap(type)}Damage${i ? 'Max' : 'Min'}`) +
      (type === 'physical' ? trauma * SUPPORT_RULES.trauma.damage[i] : 0);

    const shared = sum('globalDamage') + (spell ? sum('spellDamage') : 0) +
      (mode === 'melee' ? sum('meleeDamage') : sum('projectileDamage'));
    const levels = spell ? sum('spellSkillLevel') : sum(mode === 'melee' ? 'meleeSkillLevel' : 'projectileSkillLevel');
    const { hp, maxHp } = this.stats.life;
    const blood = !spell && hp <= maxHp * LOW_LIFE ? maxHp * sum('lowLifePhysical') / 100 : 0; // passiva Fúria Ferida
    const fullLife = !spell && hp >= maxHp ? this.stats.product('moreOnFullLife') : 1;
    const damage = {};
    const steps = { base: 0, flat: 0 }; // média, para o painel mostrar a conta
    for (const type of TYPES) {
      const increased = shared + sum(`${type}DamagePercent`) +
        (!spell && ELEMENTS.includes(type) ? sum('attackElementalDamage') : 0);
      // O nível de um tipo de magia vale para a magia daquele tipo; a de teste é de fogo.
      const level = levels + (spell ? sum('fireSpellLevel') : 0);
      const more = this.getMore(type, mode, spell) * fullLife;
      const range = [0, 1].map((i) =>
        ((own[type]?.[i] ?? 0) + added(type, i) + (type === 'physical' ? blood : 0)) *
        percent(increased) * percent(level * MORE_PER_SKILL_LEVEL) * more * (spell ? 1 : this.stats.product(i ? 'moreAttackMaximum' : 'moreAttackMinimum')));
      if (range[0] > range[1]) range[0] = range[1];
      if (range[1] > 0) damage[type] = range;
      for (const i of [0, 1]) {
        steps.base += (own[type]?.[i] ?? 0) / 2;
        steps.flat += added(type, i) / 2;
      }
    }

    this.addExtras(damage, mode, spell);

    const criticalIncrease = sum('criticalChance') + (spell ? sum('spellCriticalChance') : 0);
    const criticalBase = spell ? TEST_SPELL.criticalChance : local?.criticalChance ?? UNARMED.criticalChance;
    const rate = spell ? TEST_SPELL.castsPerSecond * percent(sum('castSpeed')) * this.stats.product('moreCastSpeed')
      : (local?.attacksPerSecond ?? UNARMED.attacksPerSecond) * percent(sum('attackSpeed')) * this.stats.product('moreAttackSpeed', mode === 'melee' && 'moreMeleeSpeed');
    const attack = {
      item, spell, mode, tags, gems, damage, rate, interval: 1000 / rate,
      criticalChance: Math.min(100, criticalBase * percent(criticalIncrease) * this.stats.product('moreCriticalChance')),
      criticalMultiplier: sum('criticalBonus') + (spell ? BASE_CRITICAL_MULTIPLIER + sum('spellCriticalBonus')
        : local?.criticalMultiplier ?? BASE_CRITICAL_MULTIPLIER),
      doubleChance: spell ? sum('spellDoubleDamageChance') : 0,
      projectiles: mode === 'melee' ? 1 : 1 + sum('additionalProjectiles'),
      pierce: sum('pierce'),
      repeats: mode === 'melee' ? sum('meleeRepeat') : spell ? sum('spellRepeat') : 0,
      moreClose: base?.item === 'sword' ? sum('swordClose') : 0,
      cull: sum('cull'),
      moreAgainstLowLife: mode === 'melee' ? sum('moreAgainstLowLife') : 0,
      ...DELIVERY[mode]
    };
    attack.areaScale = Math.sqrt(this.stats.product('moreAreaSize', mode === 'melee' && 'moreMeleeAreaSize'));
    // Hoje só o golpe corpo a corpo é em área: um arco, e a área cresce com o quadrado do alcance
    if (mode === 'melee') attack.range *= attack.areaScale;
    if (attack.speed) attack.speed *= percent(sum('projectileSpeed'));
    const getHit = () => Object.values(damage).reduce((total, [min, max]) => total + (min + max) / 2, 0);
    const hit = getHit();
    this.applySupports(attack);
    steps.support = hit ? getHit() / hit : 1;
    steps.level = percent((levels + (spell ? sum('fireSpellLevel') : 0)) * MORE_PER_SKILL_LEVEL);
    steps.increased = steps.base + steps.flat > 0 ? hit / (steps.base + steps.flat) / steps.level : 1;
    steps.critical = 1 + attack.criticalChance / 100 * (attack.criticalMultiplier - 1);
    steps.double = percent(attack.doubleChance);
    steps.sequence = this.getSequence(attack);
    attack.steps = steps;
    attack.average = hit * steps.support * steps.critical * steps.double * steps.sequence;
    return attack;
  }

  // A parte parada dos suportes: dano, quantidade e ritmo. O que acontece na luta está em SupportEffects
  applySupports(attack) {
    const { gems, damage } = attack;
    const scale = [...gems].reduce((total, id) => total * percent(-(SUPPORT_RULES.lessDamage[id] ?? 0)), 1);
    for (const [type, range] of Object.entries(damage)) {
      const more = scale * (gems.has('elemental') && ELEMENTS.includes(type) ? percent(SUPPORT_RULES.elemental) : 1);
      damage[type] = range.map((value) => value * more);
    }
    for (const id of ['nova', 'barrage']) if (gems.has(id)) attack.projectiles += SUPPORT_RULES[id].projectiles;
    if (gems.has('barrage')) attack.rate /= percent(SUPPORT_RULES.barrage.slower * attack.projectiles);
    const totem = gems.has('ballista') ? SUPPORT_RULES.ballista : gems.has('spell-totem') ? SUPPORT_RULES.spellTotem : null;
    if (totem) {
      attack.totem = { ...totem, repeats: attack.repeats }; // quem repete a magia é o totem
      attack.repeats = 0;
      attack.rate *= totem.speed / 100;
    }
    attack.interval = 1000 / attack.rate;
  }

  // Magia que um suporte solta sozinha, com os bônus de magia e de área do personagem. null se ele não pode causar esse dano
  getTriggeredSpell(type) {
    const sum = (stat) => this.stats.sum(stat);
    if (sum('noElemental')) return null;
    const more = percent(sum('globalDamage') + sum('spellDamage') + sum(`${type}DamagePercent`)) *
      this.stats.product(`more${cap(type)}`, 'moreElemental', 'moreSpell', 'moreArea');
    return {
      ...DELIVERY.spell, spell: true, triggered: true, gems: new Set(), damage: { [type]: getSpellDamage(this.stats.level).map((value) => value * more) },
      criticalChance: Math.min(100, TEST_SPELL.criticalChance * percent(sum('criticalChance') + sum('spellCriticalChance')) * this.stats.product('moreCriticalChance')),
      criticalMultiplier: BASE_CRITICAL_MULTIPLIER + sum('criticalBonus') + sum('spellCriticalBonus'),
      doubleChance: sum('spellDoubleDamageChance'), cull: sum('cull'), areaScale: Math.sqrt(this.stats.product('moreAreaSize'))
    };
  }

  // "% mais" das passivas médias, por tipo de dano e por jeito de bater. Magia de teste voa: também é projétil
  getMore(type, mode, spell) {
    const physical = type === 'physical';
    return this.stats.product(...[
      `more${cap(type)}`, physical && !spell && 'moreAttackPhysical',
      physical && mode === 'melee' && 'moreMeleePhysical', physical && mode === 'projectile' && 'moreProjectilePhysical',
      ELEMENTS.includes(type) && 'moreElemental', spell && 'moreSpell', mode !== 'melee' && 'moreProjectile',
      ...(mode === 'melee' ? ['moreMelee', 'moreArea', 'moreMeleeArea'] : [])
    ].filter(Boolean));
  }

  // "Ganha X% do dano como extra" conta sobre o dano original: o extra de uma passiva não alimenta a outra.
  // O "% mais" do elemento também vale para o extra, sem contar duas vezes o que o dano original já recebeu
  // Por último, o que o personagem não pode causar some, inclusive o extra
  addExtras(damage, mode, spell) {
    const original = Object.entries(damage);
    for (const [stat, type, on] of [['meleeExtraFire', 'fire', mode === 'melee'], ['projectileExtraCold', 'cold', mode !== 'melee'], ['spellExtraLightning', 'lightning', spell]]) {
      const part = on ? this.stats.sum(stat) / 100 : 0;
      if (part) damage[type] = [0, 1].map((i) => (damage[type]?.[i] ?? 0) + original.reduce((all, [from, range]) =>
        all + range[i] * part * (from === type ? 1 : this.stats.product(`more${cap(type)}`, !ELEMENTS.includes(from) && 'moreElemental')), 0));
    }
    if (this.stats.sum('noElemental')) for (const type of ELEMENTS) delete damage[type];
    if (this.stats.sum('noChaos')) delete damage.chaos;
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
  amount *= attack.boost ?? 1;
  if (critical) amount *= attack.criticalMultiplier;
  if (random() * 100 < attack.doubleChance) amount *= 2;
  return { amount: Math.max(1, Math.round(amount)), critical };
}
