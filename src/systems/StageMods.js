// O que os mods da Pedra de Fase fazem na luta. Regras em Claude/mods-das-pedras.md.
import { MONSTER_CRITICAL } from '../config/enemies.js';
import { getStonePay } from '../items/stoneMods.js';

const ELEMENTS = ['fire', 'cold', 'lightning'];
const RESIST_KEYS = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
const EXTRAS = { physical: 'extraPhysical', fire: 'extraFire', cold: 'extraCold', lightning: 'extraLightning', chaos: 'extraChaos' };
const more = (value) => 1 + value / 100;
const BREAK_TIME = 4000;  // sem golpe físico, a Defesa volta inteira
const MAIM = { time: 3000, slow: 20 };
const COMMON_CHANCE = 2;  // teste: o normal com modificador solta com o dobro da chance

export class StageMods {
  constructor(stone = null) {
    this.stone = stone;
    this.values = new Map((stone?.affixes ?? []).map(({ id, values }) => [id, values]));
    this.pay = stone ? getStonePay(stone) : { rarity: 0, quantity: 0 };
  }

  has(id) { return this.values.has(id); }
  get(id, index = 0) { return this.values.get(id)?.[index] ?? 0; }

  // type: o monstro já com a raridade e o nível. Devolve outro, com os mods por cima
  applyToMonster(type) {
    const boss = type.category === 'unique';
    const furious = boss ? [this.get('furiousBoss', 0), this.get('furiousBoss', 1)] : [0, 0];
    const hp = Math.round(type.hp * more(this.get('life')));
    const damage = type.damage * more(this.get('damage')) * more(furious[0]);
    const speed = this.get('speed') + furious[1];
    const extras = Object.fromEntries(Object.entries(EXTRAS).filter(([, id]) => this.has(id)).map(([kind, id]) => [kind, damage * this.get(id) / 100]));
    const elemental = this.get('resistElemental');
    const other = this.get('resistPhysicalChaos');
    const modifiers = type.modifiers + (type.category === 'common' && this.has('modifierCommon') ? 1 : 0) + (type.category === 'rare' && this.has('modifierRare') ? 1 : 0);
    return {
      ...type, hp, damage: Math.round(damage), modifiers,
      hit: { ...extras, physical: damage + (extras.physical ?? 0) },
      shield: (type.shield ?? 0) + Math.round(hp * this.get('shield') / 100),
      speed: type.speed * more(speed), increasedAttackSpeed: (type.increasedAttackSpeed ?? 0) + speed,
      critical: { chance: MONSTER_CRITICAL.chance * more(this.get('critical', 0)), multiplier: MONSTER_CRITICAL.multiplier + this.get('critical', 1) },
      penetration: this.get('penetration'), armourBreak: this.get('armourBreak'), maim: this.get('maim'),
      resist: { physical: other, chaos: other, fire: elemental, cold: elemental, lightning: elemental },
      dodge: Object.fromEntries([['melee', 'dodgeMelee'], ['projectile', 'dodgeProjectile'], ['area', 'dodgeArea']].map(([way, id]) => [way, this.get('evasive') + this.get(id)])),
      criticalGuard: this.get('criticalGuard'),
      // Guardados para quando existirem monstros que atiram, batem em área e ficam lentos
      extraProjectiles: this.get('projectiles'), chains: this.get('chain'), areaScale: more(this.get('area')), unstoppable: this.has('unstoppable')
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
  getDropBonus(type) {
    return { rarityPercent: this.pay.rarity, quantityPercent: this.pay.quantity, chance: type.category === 'common' && type.modifiers ? COMMON_CHANCE : 1 };
  }
}

// Um golpe de monstro: as partes por tipo de dano, já com o crítico
export function rollMonsterHit(type, random = Math.random) {
  const critical = random() * 100 < (type.critical?.chance ?? 0);
  const scale = critical ? type.critical.multiplier : 1;
  const parts = Object.fromEntries(Object.entries(type.hit ?? { physical: type.damage }).map(([kind, amount]) => [kind, amount * scale]));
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
