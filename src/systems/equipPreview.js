import { PlayerStats } from '../entities/PlayerStats.js';
import { getBlock } from './DefenseSystem.js';
import { EquipmentSystem } from './EquipmentSystem.js';
import { AttackSystem } from './AttackSystem.js';

// Como o personagem ficaria com o item naquele espaço, sem mexer em nada. view: { player, equipment, attacks, supports }
// out: quem sai. broken: quem continua vestido, mas para de valer por falta de atributo
export function previewEquip({ player, equipment, attacks, supports }, item, slot) {
  const stats = new PlayerStats();
  stats.base = { ...player.stats.base };
  stats.level = player.stats.level;
  stats.modifiers = player.stats.modifiers.filter(({ source }) => source !== 'equipment');
  stats.recalculate();
  const next = new EquipmentSystem({ inventory: null, stats, share: equipment.share });
  Object.assign(next.slots, equipment.slots);
  const out = next.getDisplaced(item, slot);
  for (const old of out) next.slots[next.getSlotOf(old)] = null;
  next.slots[slot] = item;
  next.refresh();
  for (const name of ['life', 'mana', 'energyShield']) { // a mesma parte cheia de agora
    const now = player.stats[name];
    stats[name].set(now.maxHp ? now.hp / now.maxHp * stats[name].maxHp : stats[name].maxHp);
  }
  const broken = Object.values(next.slots).filter((one) => one && one !== item && equipment.isActive(one) && !next.isActive(one));
  return {
    player: { stats }, equipment: next, supports, out, broken,
    attacks: new AttackSystem({ stats, equipment: next, supports, share: attacks.share })
  };
}

const RESISTANCES = [['Physical', 'física'], ['Fire', 'a fogo'], ['Cold', 'a gelo'], ['Lightning', 'a raio'], ['Chaos', 'a caos']];

// Os status do personagem, um por linha: { key, label, value, unit, digits, less }. less: quanto menor, melhor
export function getSheet({ player: { stats }, attacks }) {
  const v = stats.values;
  const hits = attacks.getAttacks();
  const [hit] = hits;
  const mean = (pick) => hits.reduce((total, one) => total + pick(one), 0) / hits.length;
  const row = (key, label, value, extra = {}) => ({ key, label, value, unit: '', digits: 1, ...extra });
  const percent = { unit: '%' };
  return [
    ['ATAQUE', [
      row('dps', 'Dano por segundo', attacks.getDps()),
      row('hit', hit.pyre ? 'Ignição por segundo' : 'Dano por golpe', mean((one) => (one.pyre ?? 1) * Object.values(one.damage).reduce((all, [min, max]) => all + (min + max) / 2, 0))),
      row('rate', hit.spell ? 'Magias por segundo' : 'Golpes por segundo', mean((one) => one.rate), { digits: 2 }),
      row('critical', 'Chance de crítico', mean((one) => one.criticalChance), percent),
      row('multiplier', 'Dano crítico', mean((one) => one.criticalMultiplier), { prefix: 'x', digits: 2 }),
      ...(hit.mode === 'melee' || hit.pyre ? [] : [row('projectiles', 'Projéteis', hit.projectiles, { digits: 0 })]),
      row('range', 'Alcance', hit.range, { digits: 0 }),
      row('cost', hit.gems.has('lifetap') ? 'Custo de Vida' : 'Custo de Mana', hit.cost ?? 0, { less: true })
    ]],
    ['DEFESA', [
      row('life', 'Vida', stats.life.maxHp), row('mana', 'Mana', stats.mana.maxHp), row('shield', 'Escudo de Vida', stats.energyShield.maxHp),
      row('defense', 'Defesa', v.effectiveDefense, percent), row('evasion', 'Evasão', v.effectiveEvasion, percent),
      row('evasionMelee', 'Evasão, corpo a corpo', v.totalEvasionMelee, percent), row('evasionProjectile', 'Evasão, projéteis', v.totalEvasionProjectile, percent), row('evasionArea', 'Evasão, área', v.totalEvasionArea, percent),
      row('block', 'Bloqueio', getBlock(stats), percent)
    ]],
    ['ATRIBUTOS', [row('strength', 'FOR', v.strength), row('dexterity', 'DES', v.dexterity), row('intelligence', 'INT', v.intelligence)]],
    ['RESISTÊNCIA', RESISTANCES.map(([key, label]) => row(`resist${key}`, label[0].toUpperCase() + label.slice(1), v[`effectiveResist${key}`], percent))],
    ['OUTROS', [
      row('lifeRegeneration', 'Vida por segundo', v.lifeRegeneration / v.lifeRegenerationInterval * 1000, { digits: 2 }),
      row('manaRegeneration', 'Mana por segundo', v.manaRegeneration / v.manaRegenerationInterval * 1000, { digits: 2 }),
      row('lifeOnHit', 'Vida ao acertar', stats.sum('lifeOnHit')), row('manaOnHit', 'Mana ao acertar', stats.sum('manaOnHit')),
      row('shieldDelay', 'Espera do Escudo', v.energyShieldDelay / 1000, { unit: ' s', digits: 2, less: true }),
      row('movement', 'Movimento', stats.sum('movementSpeed'), percent), row('aura', 'Aura', v.aura ?? 0),
      row('potion', 'Efeito das poções', stats.sum('potionEffect'), percent), row('rarity', 'Raridade de itens', stats.sum('itemRarity'), percent)
    ]]
  ];
}

// O que muda entre as duas fichas: chave -> { from, to, way } com way 1 (ganha) ou -1 (perde)
export function diffSheets(before, after) {
  const old = new Map(before.flatMap(([, rows]) => rows).map((one) => [one.key, one]));
  const changes = new Map();
  for (const one of after.flatMap(([, rows]) => rows)) {
    const from = old.get(one.key)?.value ?? 0;
    if (Math.abs(one.value - from) < 0.5 * 10 ** -one.digits) continue;
    changes.set(one.key, { from, to: one.value, way: (one.value > from) === !one.less ? 1 : -1 });
  }
  return changes;
}
