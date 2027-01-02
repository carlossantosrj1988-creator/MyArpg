// O que os mods da Pedra de Fase fazem na luta. Regras em Claude/mods-das-pedras.md.
import { MONSTER_CRITICAL } from '../config/enemies.js';
import { EVASION_CATEGORIES } from '../config/attributes.js';
import { PlayerStats } from '../entities/PlayerStats.js';
import { getStonePay } from '../items/stoneMods.js';
import { getBlock } from './DefenseSystem.js';

const RESIST_KEYS = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
const EXTRAS = { physical: 'extraPhysical', fire: 'extraFire', cold: 'extraCold', lightning: 'extraLightning', chaos: 'extraChaos' };
// Os que a luta lê direto
const PLAIN = ['penetration', 'armourBreak', 'maim', 'criticalGuard', 'extraProjectiles', 'chains', 'wallChain', 'farShot',
  'regeneration', 'leech', 'executioner', 'berserk', 'berserkGuard', 'guard'];
const more = (value) => 1 + value / 100;
const BREAK_TIME = 4000;  // sem golpe físico, a Defesa volta inteira
const MAIM = { time: 3000, slow: 20 };

export class StageMods {
  constructor(stone = null) {
    this.stone = stone;
    this.values = new Map((stone?.affixes ?? []).map(({ id, values }) => [id, values]));
    this.pay = stone ? getStonePay(stone) : { rarity: 0, quantity: 0 };
  }

  has(id) { return this.values.has(id); }
  get(id, index = 0) { return this.values.get(id)?.[index] ?? 0; }

  // Os mods da pedra na ficha do monstro
  getMonsterModifiers(category) {
    const list = [];
    const put = (stat, id, kind = 'flat', index = 0) => { if (this.has(id)) list.push({ stat, kind, value: this.get(id, index) }); };
    put('life', 'life', 'increased');
    put('damage', 'damage', 'increased');
    put('speed', 'speed', 'increased');
    put('area', 'area', 'increased');
    put('criticalChance', 'critical', 'increased');
    put('criticalBonus', 'critical', 'flat', 1);
    put('shieldFromLife', 'shield');
    for (const id of [...Object.values(EXTRAS), 'penetration', 'armourBreak', 'maim', 'criticalGuard']) put(id, id);
    for (const key of ['Fire', 'Cold', 'Lightning']) put(`resist${key}`, 'resistElemental');
    for (const key of ['Physical', 'Chaos']) put(`resist${key}`, 'resistPhysicalChaos');
    for (const key of EVASION_CATEGORIES) { put(`evasion${key}`, 'evasive'); put(`evasion${key}`, `dodge${key}`); }
    put('extraProjectiles', 'projectiles');
    put('chains', 'chain');
    if (category === 'unique') { put('moreDamage', 'furiousBoss', 'more'); put('speed', 'furiousBoss', 'increased', 1); }
    return list;
  }

  // Quantos modificadores a pedra soma
  getExtraModifiers(category) { return category === 'magic' && this.has('modifierMagic') ? 1 : category === 'rare' ? this.get('modifierRare') : 0; }

  // type: o monstro já com a raridade, o tipo e o nível. Devolve outro, com os mods por cima.
  // A ficha é a do personagem: mesmas contas e mesmos tetos. Os aumentos da pedra e dos modificadores somam entre si.
  applyToMonster(type, modifiers = []) {
    const sheet = new PlayerStats();
    sheet.level = type.level ?? 1;
    const { defense = 0, evasion = 0, resistPhysical = 0, resistElemental = 0 } = type;
    Object.assign(sheet.base, { defense, evasion, resistPhysical, resistFire: resistElemental, resistCold: resistElemental, resistLightning: resistElemental });
    sheet.setModifiers('monster', [...this.getMonsterModifiers(type.category), ...modifiers]);
    const { values } = sheet;
    const sum = (stat) => sheet.sum(stat);
    const inc = (stat) => more(sheet.sum(stat, 'increased'));
    const hp = Math.round(type.hp * inc('life'));
    const damage = type.damage * inc('damage') * sheet.product('moreDamage');
    const speed = sheet.sum('speed', 'increased');
    const extras = Object.fromEntries(Object.entries(EXTRAS).filter(([, id]) => sum(id)).map(([kind, id]) => [kind, damage * sum(id) / 100]));
    return {
      ...type, hp, damage: Math.round(damage),
      modifiers: type.modifiers + (type.rolled ? 0 : this.getExtraModifiers(type.category)),
      hit: { ...extras, physical: damage + (extras.physical ?? 0) },
      shield: (type.shield ?? 0) + Math.round(hp * sum('shieldFromLife') / 100),
      speed: type.speed * more(speed), run: (type.run ?? type.speed) * more(speed), increasedAttackSpeed: (type.increasedAttackSpeed ?? 0) + speed,
      critical: {
        chance: (type.criticalChance ?? MONSTER_CRITICAL.chance[type.category]) * inc('criticalChance'),
        multiplier: MONSTER_CRITICAL.multiplier + sum('criticalBonus')
      },
      defensePercent: values.effectiveDefense, block: getBlock(sheet),
      resist: Object.fromEntries(RESIST_KEYS.map((key) => [key.toLowerCase(), values[`effectiveResist${key}`]])),
      dodge: Object.fromEntries(EVASION_CATEGORIES.map((key) => [key.toLowerCase(), values[`totalEvasion${key}`]])),
      ...Object.fromEntries(PLAIN.map((stat) => [stat, sum(stat)])),
      // Guardados para quando existirem monstros que atiram, batem em área e ficam lentos
      areaScale: inc('area'), unstoppable: this.has('unstoppable')
    };
  }

  // Os que mexem no personagem, como modificadores dele
  getPlayerModifiers() {
    const less = (stat, id) => (this.has(id) ? [{ stat, kind: 'more', value: -this.get(id) }] : []);
    const flag = (id) => (this.has(id) ? [{ stat: id, kind: 'flat', value: 1 }] : []);
    return [
      ...(this.has('maxResist') ? RESIST_KEYS.map((key) => ({ stat: `maxResist${key}`, kind: 'flat', value: -this.get('maxResist') })) : []),
      ...less('morePotionRecharge', 'potions'), ...less('moreRecovery', 'recovery'), ...less('moreMobilityRecharge', 'cooldown'),
      ...less('moreAreaSize', 'playerArea'), ...less('moreBlock', 'playerBlock'),
      ...flag('noRegeneration'), ...flag('noHitRecovery')
    ];
  }

  // Somado ao que o personagem já tem
  getDropBonus() {
    return { rarityPercent: this.pay.rarity, quantityPercent: this.pay.quantity };
  }
}

// Um golpe de monstro: as partes por tipo de dano, já com o crítico
export function rollMonsterHit(type, random = Math.random) {
  const critical = random() * 100 < (type.critical?.chance ?? 0);
  const [low, high] = type.spread ?? [1, 1]; // do menor ao maior golpe, sorteado como nas armas
  const scale = (critical ? type.critical.multiplier : 1) * (low + (high - low) * random());
  const parts = Object.fromEntries(Object.entries(type.hit ?? { physical: type.damage }).map(([kind, amount]) => [kind, type.spread ? Math.round(amount * scale) : amount * scale]));
  return { parts, critical, penetration: type.penetration ?? 0, from: type };
}

// Debuffs que a pedra põe em quem apanha: Defesa quebrada e mancar
export class StageDebuffs {
  constructor(stats) { Object.assign(this, { stats, broken: 0, mending: 0, maimed: 0 }); }

  // outcome: o que receiveHit devolveu. hit: o de rollMonsterHit
  onHit({ physical = 0 }, { from } = {}, random = Math.random) {
    if (!from) return;
    const breaks = from.armourBreak && physical > 0;
    const maims = from.maim && random() * 100 < from.maim;
    if (physical > 0) this.mending = BREAK_TIME;
    if (breaks) this.broken += physical * from.armourBreak / 100;
    if (maims) this.maimed = MAIM.time;
    if (breaks || maims) this.apply();
  }

  update(delta) {
    const before = [this.broken > 0, this.maimed > 0].join();
    this.mending = Math.max(0, this.mending - delta);
    this.maimed = Math.max(0, this.maimed - delta);
    if (!this.mending) this.broken = 0;
    if (before !== [this.broken > 0, this.maimed > 0].join()) this.apply();
  }

  clear() { this.broken = this.maimed = this.mending = 0; this.apply(); }

  apply() {
    this.stats.setModifiers('stage-debuff', [
      ...(this.broken ? [{ stat: 'brokenDefense', kind: 'flat', value: this.broken }] : []),
      ...(this.maimed ? [{ stat: 'moreMovement', kind: 'more', value: -MAIM.slow }] : [])
    ]);
  }
}
