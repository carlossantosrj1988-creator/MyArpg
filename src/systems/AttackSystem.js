import {
  WEAPON_DELIVERY, UNARMED, BASIC_SHARE, DELIVERY, TEST_SPELL, getSpellDamage, MORE_PER_SKILL_LEVEL, BASE_CRITICAL_MULTIPLIER, LOW_LIFE, ELEMENT_COLORS
} from '../config/attack.js';
import { SUPPORT_RULES, METER } from '../config/supports.js';
import { CHARACTER_SKILLS, getSkillWeaponDamage } from '../config/skills.js';
import { IGNITE, BEAM, MANTLE, getBeamDamage, getBeamFactor, getMantleShare, getMantleRadius } from '../config/afflictions.js';
import { getItemBase } from '../items/generateItem.js';
import { getLocalStats } from '../items/itemStats.js';
import { SIDEARM_SHARE } from './EquipmentSystem.js';

const REPEAT_PACE = 0.55; // as repetições saem em pouco mais da metade do tempo
const TYPES = ['physical', 'fire', 'cold', 'lightning', 'chaos'];
const ELEMENTS = ['fire', 'cold', 'lightning'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);
const percent = (value) => 1 + value / 100;

// Conta do ataque: (base + flat) × increased × more, depois crítico, depois dano dobrado.
// Com duas armas, os golpes alternam entre as mãos.
export class AttackSystem {
  // supports: SupportSystem. Sem ele, o ataque sai puro
  constructor({ stats, equipment, supports = null, share = 1 }) {
    this.share = share; // quanto do dano da arma vale: metade na duplicata
    this.supports = supports;
    this.getTrauma = () => 0; // pilhas de Trauma, contadas em SupportEffects
    this.stats = stats;
    this.equipment = equipment;
    this.turn = 0;
    this.element = 'fire'; // o da vez, para quem converte
    this.count = 0; // golpes dados, para o Terceiro Rugido
    this.beat = 0; // em que ponto da repetição está
    this.debt = 0; // ms que as repetições adiantaram
    this.moving = false; // a cena avisa a cada quadro
  }

  getWeapons() {
    const sidearm = this.equipment.getSidearm?.(); // a de apoio não ataca
    return ['hand1', 'hand2'].map((slot) => this.equipment.slots[slot])
      .filter((item) => item && item !== sidearm && this.equipment.isActive(item) && WEAPON_DELIVERY[getItemBase(item).item]);
  }

  // Um ataque por arma; sem arma, os punhos.
  getAttacks() {
    const weapons = this.getWeapons();
    return weapons.length ? weapons.map((item, hand) => ({ ...this.build(item), hand })) : [{ ...this.build(null), hand: 0 }];
  }

  current() {
    const attacks = this.getAttacks();
    const attack = attacks[this.turn % attacks.length];
    const beat = this.getBeat(attack, this);
    if (beat.repeat || this.canPay(attack)) return { ...attack, ...beat }; // a repetição não gasta de novo
    const basic = { ...this.build(attack.item, { skill: null }), hand: attack.hand };
    return { ...basic, ...this.getBeat(basic, this) };
  }

  // A habilidade em uso, se a arma servir nela
  getSkill(type) {
    const skill = CHARACTER_SKILLS[this.supports?.using];
    return skill?.weapons.includes(type) ? skill : null;
  }

  // Só tem habilidade de ligar: ela não ataca, quem dá dano é o fogo
  get resting() { return Boolean(this.supports?.skill) && !this.supports.using; }

  // Quanto queima por segundo cada habilidade de ligar, antes da resistência do alvo. null se ele não a tem
  getFlame(id) {
    const skill = CHARACTER_SKILLS[id];
    if (!this.supports?.getLevel(id)) return null;
    const sum = (stat) => this.stats.sum(stat);
    const wide = skill.toggle === 'mantle';
    const spell = skill.tags.includes('MAGIA'); // o Manto não é Magia: só Fogo, Área e Anel. O nível de magia de fogo vale, por ser de fogo (Carlos)
    const level = this.supports.getLevel(id) + (spell ? sum('spellSkillLevel') : 0) + sum('fireSpellLevel');
    const factor = sum('noElemental') ? 0 : percent(sum('globalDamage') + (spell ? sum('spellDamage') : 0) + this.getIncreased('fire', true) + sum('areaDamage')) * // as duas têm o tipo Área
      this.stats.product('moreFire', 'moreElemental', spell && 'moreSpell', 'moreArea', 'moreBurning');
    const size = percent(sum('areaSize')) * this.stats.product('moreAreaSize');
    const gems = this.supports.getActive(skill.fits, id);
    if (wide) {
      const pool = this.stats.life.maxHp + this.stats.energyShield.maxHp;
      const dps = pool * getMantleShare(level) / 100 * factor;
      return { skill, level, dps, gems, most: dps, radius: getMantleRadius(level) * METER * Math.sqrt(size), self: pool * MANTLE.self / 100 };
    }
    const dps = getBeamDamage(level) * factor;
    return {
      skill, level, dps, gems, reach: size, most: dps * getBeamFactor(BEAM.charges), step: BEAM.step / (percent(sum('castSpeed')) * this.stats.product('moreCastSpeed')),
      cost: skill.mana[Math.min(10, level) - 1] * percent(gems.has('inspiration') ? -SUPPORT_RULES.inspiration : 0)
    };
  }

  // Todas as ligadas juntas, no máximo delas
  getFlamesDps() { return (this.supports?.toggles ?? []).reduce((total, id) => total + this.getFlame(id).most, 0); }

  // Quanto do golpe queima por segundo: ele inteiro, mais os 20% da ignição. A magnitude (a da ignição e a de toda aflição, que somam)
  // e o "mais" das aflições mexem só nesta parte
  getPyreFactor() { return (1 + IGNITE.share / 100 * percent(this.stats.sum('igniteMagnitude') + this.stats.sum('afflictionMagnitude')) * this.stats.product('moreAffliction')) * this.stats.product('moreBurning'); }

  // O fraquinho: bate de perto com a arma que tiver na mão
  isBasic(skill) { return !skill && Boolean(this.supports?.skill); }

  canPay({ cost, gems }) { return !cost || (gems.has('lifetap') ? this.stats.life.hp > cost : this.stats.mana.hp >= cost); }

  pay({ cost, gems, repeat }) {
    if (!cost || repeat) return;
    const pool = gems.has('lifetap') ? this.stats.life : this.stats.mana;
    pool.set(Math.max(0, Math.round((pool.hp - cost) * 1e6) / 1e6));
  }

  advance() {
    const { beat, debt, mode, chained, element } = this.current();
    // Sorteia o próximo elemento, sem repetir. O golpe e as repetições dele são do mesmo
    if (element && !chained) this.element = ELEMENTS[(ELEMENTS.indexOf(element) + 1 + Math.floor(Math.random() * 2)) % 3];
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

  // Ajuste de Armamento: metade do dano, da velocidade, da chance e do dano crítico da arma de apoio
  addSidearm(main, item) {
    const sidearm = this.equipment.getSidearm?.();
    if (!sidearm || item !== this.equipment.slots.hand1) return main;
    const { stats: side } = getLocalStats(sidearm);
    const damage = { ...main.damage };
    for (const [type, range] of Object.entries(side.damage)) damage[type] = range.map((value, i) => (damage[type]?.[i] ?? 0) + value * SIDEARM_SHARE);
    return {
      ...main, damage, attacksPerSecond: main.attacksPerSecond + side.attacksPerSecond * SIDEARM_SHARE,
      criticalChance: main.criticalChance + side.criticalChance * SIDEARM_SHARE,
      criticalMultiplier: main.criticalMultiplier + (side.criticalMultiplier - 1) * SIDEARM_SHARE // só o que passa de x1
    };
  }

  // skill: null força o ataque básico. element: o da vez, ou um fixo para a média do painel
  build(item, { skill: forced, element = this.element } = {}) {
    const sum = (stat) => this.stats.sum(stat);
    const base = item && getItemBase(item);
    const skill = forced === undefined ? this.getSkill(base?.item) : forced;
    const basic = this.isBasic(skill);
    const wand = Boolean(skill?.pyre);
    const mode = wand ? 'wand' : base && !basic ? WEAPON_DELIVERY[base.item] : 'melee';
    const spell = mode === 'spell';
    const local = base && (wand || WEAPON_DELIVERY[base.item] !== 'spell') ? this.addSidearm(getLocalStats(item).stats, item) : null;
    const own = spell ? { physical: [0, 0], fire: getSpellDamage(this.stats.level) }
      : local?.damage ?? { physical: UNARMED.damage };

    const tags = spell ? ['spell', 'projectile'] : wand ? ['attack', 'ignite'] : ['attack', mode, ...(mode === 'melee' ? ['strike'] : ['gun']), ...(base?.item === 'sword' ? ['sword'] : [])];
    if (skill) tags.push('cost');
    const gems = (!basic && this.supports?.getActive(tags)) || new Set();
    const trauma = gems.has('trauma') ? this.getTrauma() : 0;
    // Pira: parte do dano de magia vale para este ataque (Carlos)
    const borrowed = skill?.spellShare ? (skill.spellShare[0] + skill.spellShare[1] * (this.supports.getLevel(skill.id) - 1)) / 100 : 0;
    const added = (type, i) => sum(`${spell ? 'spell' : 'attack'}${cap(type)}Damage${i ? 'Max' : 'Min'}`) + (borrowed && sum(`spell${cap(type)}Damage${i ? 'Max' : 'Min'}`) * borrowed) +
      (type === 'physical' ? trauma * SUPPORT_RULES.trauma.damage[i] : 0);

    const gun = ['pistol', 'rifle'].includes(base?.item);
    const shared = sum('globalDamage') + (spell ? sum('spellDamage') : sum('attackDamage')) + (gun ? sum('gunDamage') : 0) + sum('spellDamage') * borrowed + (wand ? sum('afflictionHitDamage') : 0) + // a Pira é do tipo Aflição
     
      (gems.has('ballista') || gems.has('spell-totem') ? sum('totemDamage') : 0) +
      (mode === 'melee' ? sum('meleeDamage') : sum('projectileDamage')); // a Pira também tem o tipo Projétil
    const itemLevels = spell ? sum('spellSkillLevel') : sum(mode === 'melee' ? 'meleeSkillLevel' : 'projectileSkillLevel');
    const levels = skill ? 0 : itemLevels; // na habilidade, o nível dos itens soma no nível dela
    const skillLevel = skill ? this.supports.getLevel(skill.id) + itemLevels : 0;
    const scale = skill ? getSkillWeaponDamage(skill, skillLevel) / 100 : basic && base ? BASIC_SHARE : 1;
    const { hp, maxHp } = this.stats.life;
    const blood = !spell && hp <= maxHp * LOW_LIFE ? maxHp * sum('lowLifePhysical') / 100 : 0; // passiva Fúria Ferida
    const fullLife = !spell && hp >= maxHp ? this.stats.product('moreOnFullLife') : 1;
    const damage = {};
    let [whole, withArea] = [0, 0]; // quanto o dano em área aumentado renderia, só para a parte em área
    const steps = { base: 0, flat: 0 }; // média, para o painel mostrar a conta
    for (const type of TYPES) {
      const target = type !== 'physical' ? type : skill?.converts ? element : wand ? 'fire' : type;
      // O convertido recebe os bônus do que era e do que virou, como no PoE
      const increased = shared + this.getIncreased(type, spell) + (target === type ? 0 : this.getIncreased(target, spell));
      // O nível de um tipo de magia vale para a magia daquele tipo; a de teste é de fogo.
      const level = levels + (spell ? sum('fireSpellLevel') : 0);
      const more = this.stats.product(...this.getMoreStats(type, mode, spell), ...this.getMoreStats(target, mode, spell)) * fullLife * (borrowed ? percent((this.stats.product('moreSpell') - 1) * 100 * borrowed) : 1);
      const range = [0, 1].map((i) =>
        ((own[type]?.[i] ?? 0) * this.share + added(type, i) + (type === 'physical' ? blood : 0)) * scale *
        percent(increased) * percent(level * MORE_PER_SKILL_LEVEL) * more * (spell ? 1 : this.stats.product(i ? 'moreAttackMaximum' : 'moreAttackMinimum')));
      if (range[0] > range[1]) range[0] = range[1];
      whole += range[0] + range[1];
      withArea += (range[0] + range[1]) * percent(increased + sum('areaDamage')) / percent(increased);
      if (range[1] > 0) damage[target] = range.map((value, i) => value + (damage[target]?.[i] ?? 0));
      for (const i of [0, 1]) {
        steps.base += (own[type]?.[i] ?? 0) * this.share / 2;
        steps.flat += added(type, i) / 2;
      }
    }
    if (skill?.converts) delete damage.chaos;

    if (!spell) this.addWeaponExtras(damage, item);
    this.addExtras(damage, shared, spell);

    const criticalIncrease = sum('criticalChance') + (spell ? sum('spellCriticalChance') : 0);
    const criticalBase = spell ? TEST_SPELL.criticalChance : local?.criticalChance ?? UNARMED.criticalChance;
    const rate = spell ? TEST_SPELL.castsPerSecond * percent(sum('castSpeed')) * this.stats.product('moreCastSpeed')
      : (local?.attacksPerSecond ?? UNARMED.attacksPerSecond) * percent(sum('attackSpeed')) * this.stats.product('moreAttackSpeed', mode === 'melee' && 'moreMeleeSpeed');
    const attack = {
      skill, skillLevel, item, spell, mode, tags, gems, damage, rate, interval: 1000 / rate,
      criticalChance: Math.min(100, criticalBase * percent(criticalIncrease) * this.stats.product('moreCriticalChance')),
      criticalMultiplier: sum('criticalBonus') + (spell ? BASE_CRITICAL_MULTIPLIER + sum('spellCriticalBonus')
        : local?.criticalMultiplier ?? BASE_CRITICAL_MULTIPLIER),
      doubleChance: spell ? sum('spellDoubleDamageChance') : 0,
      projectiles: mode === 'melee' ? 1 : 1 + Math.floor(sum('additionalProjectiles') + this.getWeaponStat(item, 'additionalProjectiles')), // o da arma só vale nos tiros dela; meio projétil, da de apoio, só com outra metade
      penetration: sum('elementalPenetration') + (spell ? sum('spellPenetration') : 0),
      pierce: Math.floor(sum('pierce')),
      repeats: basic ? 0 : Math.floor(mode === 'melee' ? sum('meleeRepeat') : spell ? sum('spellRepeat') : 0),
      moreClose: base?.item === 'sword' ? sum('swordClose') : 0,
      cull: sum('cull'), equilibrium: sum('equilibrium'),
      moreAgainstLowLife: mode === 'melee' ? sum('moreAgainstLowLife') : 0,
      ...DELIVERY[mode]
    };
    attack.areaScale = Math.sqrt(percent(sum('areaSize')) * this.stats.product('moreAreaSize', mode === 'melee' && 'moreMeleeAreaSize'));
    attack.areaMore = this.stats.product('moreArea', mode === 'melee' && 'moreMeleeArea') * (whole ? withArea / whole : 1); // só para a parte em área
    if (mode === 'melee') attack.range = (attack.range + sum('strikeRange')) * percent(this.getWeaponStat(item, 'localStrikeRange'));
    if (skill) this.applySkill(attack, element);
    if (attack.speed) attack.speed *= percent(sum('projectileSpeed')) * this.stats.product('moreProjectileSpeed');
    if (attack.speed) attack.range *= attack.speed / DELIVERY[mode].speed; // mais rápido vai mais longe, como no PoE 1
    // melt: quanto de resistência a fogo perde quem ela põe em ignição (passiva Combustão)
    if (wand) Object.assign(attack, { pyre: this.getPyreFactor(), igniteChance: sum('noAilments') ? 0 : Math.min(100, skill.chance + sum('igniteChance')), melt: sum('igniteMelt') });
    attack.collides = mode !== 'melee' && !wand && sum('terrainCollision') > 0;
    const getHit = () => Object.values(damage).reduce((total, [min, max]) => total + (min + max) / 2, 0);
    const hit = getHit();
    this.applySupports(attack);
    steps.support = hit ? getHit() / hit : 1;
    steps.level = scale * percent((levels + (spell ? sum('fireSpellLevel') : 0)) * MORE_PER_SKILL_LEVEL);
    steps.hits = attack.hits ?? 1;
    steps.increased = steps.base + steps.flat > 0 ? hit / (steps.base + steps.flat) / steps.level : 1;
    steps.critical = 1 + attack.criticalChance / 100 * (attack.criticalMultiplier - 1);
    steps.double = percent(attack.doubleChance);
    steps.sequence = this.getSequence(attack);
    attack.steps = steps;
    attack.average = hit * steps.hits * steps.support * steps.critical * steps.double * steps.sequence;
    return attack;
  }

  // A parte parada da habilidade: velocidade, tiros, custo e o que ela faz ao acertar
  applySkill(attack, element) {
    const { skill, skillLevel, gems } = attack;
    const at = (list) => list[Math.min(list.length, Math.floor(skillLevel)) - 1];
    attack.rate *= skill.speed / 100;
    attack.interval = 1000 / attack.rate;
    attack.hits = skill.hits ?? 1;
    attack.cost = at(skill.mana) * percent(gems.has('inspiration') ? -SUPPORT_RULES.inspiration : 0);
    if (skill.shots) attack.projectiles += at(skill.shots) - 1;
    if (skill.flight) attack.speed *= percent(skill.flight);
    if (skill.ring) attack.ring = skill.ring * METER;
    attack.split = Boolean(skill.split);
    if (skill.converts) { attack.element = element; attack.color = ELEMENT_COLORS[element]; }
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
    const more = percent(sum('globalDamage') + sum('spellDamage') + sum('areaDamage') + this.getIncreased(type, true)) *
      this.stats.product(`more${cap(type)}`, 'moreElemental', 'moreSpell', 'moreArea');
    return {
      ...DELIVERY.spell, spell: true, triggered: true, gems: new Set(), damage: { [type]: getSpellDamage(this.stats.level).map((value) => value * more) },
      criticalChance: Math.min(100, TEST_SPELL.criticalChance * percent(sum('criticalChance') + sum('spellCriticalChance')) * this.stats.product('moreCriticalChance')),
      criticalMultiplier: BASE_CRITICAL_MULTIPLIER + sum('criticalBonus') + sum('spellCriticalBonus'),
      doubleChance: sum('spellDoubleDamageChance'), cull: sum('cull'), equilibrium: sum('equilibrium'), areaScale: Math.sqrt(percent(sum('areaSize')) * this.stats.product('moreAreaSize'))
    };
  }

  // "% mais" das passivas médias, por tipo de dano e por jeito de bater. Magia de teste voa: também é projétil.
  // O de área não entra: o golpe é num alvo só, e a parte em área recebe areaMore
  getMoreStats(type, mode, spell) {
    const physical = type === 'physical';
    return [
      `more${cap(type)}`, physical && !spell && 'moreAttackPhysical',
      physical && mode === 'melee' && 'moreMeleePhysical', physical && ['projectile', 'wand'].includes(mode) && 'moreProjectilePhysical',
      ELEMENTS.includes(type) && 'moreElemental', spell && 'moreSpell', mode === 'melee' ? 'moreMelee' : 'moreProjectile'
    ].filter(Boolean);
  }

  // O "% aumentado" de um tipo de dano: o do tipo e, nos elementos, o elemental
  getIncreased(type, spell) {
    const sum = (stat) => this.stats.sum(stat);
    return sum(`${type}DamagePercent`) + (ELEMENTS.includes(type) ? sum('elementalDamage') + (spell ? 0 : sum('attackElementalDamage')) : 0);
  }

  // Mod que vale só para a arma deste golpe. A de apoio empresta metade do dela
  getWeaponStat(item, stat) {
    if (!item) return 0;
    const sidearm = item === this.equipment.slots.hand1 ? this.equipment.getSidearm?.() : null;
    const own = (one) => [...one.implicits, ...one.affixes].reduce((total, mod) => mod.stat === stat ? total + mod.values[0] : total, 0);
    return (own(item) + (sidearm ? own(sidearm) * SIDEARM_SHARE : 0)) * this.share;
  }

  // Implícito de Vírus: parte do dano físico desta arma também sai como um elemento
  addWeaponExtras(damage, item) {
    if (!damage.physical) return;
    const physical = [...damage.physical];
    for (const type of ELEMENTS) {
      const part = this.getWeaponStat(item, `localPhysicalAs${cap(type)}`) / 100;
      if (part) damage[type] = physical.map((value, i) => (damage[type]?.[i] ?? 0) + value * part);
    }
  }

  // "Ganha X% do dano como extra" conta sobre o dano original: o extra de uma passiva não alimenta a outra.
  // O "% mais" do elemento também vale para o extra, sem contar duas vezes o que o dano original já recebeu
  // Por último, o que o personagem não pode causar some, inclusive o extra
  // O % aumentado do elemento também, somando com os que o original já tinha (shared e os do tipo dele)
  addExtras(damage, shared, spell) {
    const original = Object.entries(damage);
    for (const type of ELEMENTS) {
      const part = this.stats.sum(`extra${cap(type)}`) / 100; // vale para qualquer golpe (Carlos)
      const gain = (from) => { const own = percent(shared + this.getIncreased(from, spell)); return own > 0 ? (own + this.getIncreased(type, spell) / 100) / own : 1; };
      if (part) damage[type] = [0, 1].map((i) => (damage[type]?.[i] ?? 0) + original.reduce((all, [from, range]) =>
        all + range[i] * part * (from === type ? 1 : gain(from) * this.stats.product(`more${cap(type)}`, !ELEMENTS.includes(from) && 'moreElemental')), 0));
    }
    if (this.stats.sum('noElemental')) for (const type of ELEMENTS) delete damage[type];
    if (this.stats.sum('noChaos')) delete damage.chaos;
  }

  // Dano por segundo num alvo só, alternando as mãos.
  getDps() {
    if (this.resting) return this.getFlamesDps();
    const attacks = this.getAttacks();
    // Quem troca de elemento: a média dos três
    const getAverage = (attack) => attack.element
      ? ELEMENTS.reduce((total, element) => total + this.build(attack.item, { element }).average, 0) / 3 : attack.average;
    // Ignição não soma: com ela acesa, o alvo queima um golpe por segundo, por mais rápido que ela ataque
    if (attacks[0].pyre) return Math.max(...attacks.map(({ average, pyre }) => average * pyre)) + this.getFlamesDps();
    return attacks.reduce((total, attack) => total + getAverage(attack), 0) /
      attacks.reduce((total, attack) => total + 1 / attack.rate, 0);
  }
}

// Um golpe: cada tipo sorteia o próprio valor.
// foe: o tipo do monstro, com resistência e proteção contra crítico
export function rollHit(attack, random = Math.random, foe = null) {
  const pass = (type) => {
    const own = foe?.resist?.[type] ?? 0;
    return (foe?.elements?.[type] ?? 1) * (1 - (foe?.defensePercent ?? 0) / 100) * (1 - (ELEMENTS.includes(type) ? Math.max(Math.min(own, 0), own - (attack.penetration ?? 0)) : own) / 100);
  };
  let amount = Object.entries(attack.damage).reduce((total, [type, [min, max]]) => total + (min + random() * (max - min)) * pass(type), 0);
  const critical = random() * 100 < attack.criticalChance;
  amount *= attack.boost ?? 1;
  if (critical) amount *= Math.max(1, attack.criticalMultiplier - (foe?.criticalGuard ?? 0));
  if (random() * 100 < attack.doubleChance) amount *= 2;
  return { amount: Math.max(1, Math.round(amount)), critical };
}
