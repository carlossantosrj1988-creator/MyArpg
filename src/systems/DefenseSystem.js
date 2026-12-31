import { BLOCK_CAP } from '../config/attack.js';

const cap = (text) => text[0].toUpperCase() + text.slice(1);

// Ordem oficial: Evasão → Bloqueio → Defesa → Resistência → Escudo de Vida → Vida.
// hit: { amount, delivery: 'melee' | 'projectile' | 'area', type: 'physical' | 'fire' | ... }
export function receiveHit(stats, { amount, delivery = 'melee', type = 'physical' }, random = Math.random) {
  const { values, energyShield, life } = stats;
  if (random() * 100 < values[`totalEvasion${cap(delivery)}`]) return { result: 'evaded', damage: 0 };
  if (random() * 100 < Math.min(stats.sum('block'), BLOCK_CAP)) return { result: 'blocked', damage: 0 };
  const damage = amount * (1 - values.effectiveDefense / 100) * (1 - values[`effectiveResist${cap(type)}`] / 100);
  const absorbed = Math.min(energyShield.hp, damage);
  if (absorbed > 0) energyShield.set(energyShield.hp - absorbed);
  if (damage > absorbed) life.damage(damage - absorbed);
  return { result: 'hit', damage, absorbed };
}
