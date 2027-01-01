import { BLOCK_CAP } from '../config/attack.js';

const cap = (text) => text[0].toUpperCase() + text.slice(1);

// Ordem oficial: Evasão → Bloqueio → Defesa → Resistência → Escudo de Vida → Mana (só com a Keystone Mente Sobre o Corpo) → Vida.
// hit: { amount, delivery: 'melee' | 'projectile' | 'area', type: 'physical' | 'fire' | ... }
export function receiveHit(stats, { amount, delivery = 'melee', type = 'physical', self = false }, random = Math.random) {
  const { values, energyShield, life, mana } = stats;
  // Golpe em si mesmo sempre acerta
  if (!self && random() * 100 < values[`totalEvasion${cap(delivery)}`]) return { result: 'evaded', damage: 0 };
  if (!self && random() * 100 < Math.min(stats.sum('block'), BLOCK_CAP)) return { result: 'blocked', damage: 0 };
  const held = amount * values.effectiveDefense / 100; // só a parte da Defesa: alimenta o Escudo da Fé
  const damage = (amount - held) * (1 - values[`effectiveResist${cap(type)}`] / 100);
  const absorbed = Math.min(energyShield.hp, damage);
  if (absorbed > 0) energyShield.set(energyShield.hp - absorbed);
  // A Mana paga a parte dela enquanto tiver; o que faltar volta para a Vida
  const left = damage - absorbed;
  const fromMana = Math.min(mana.hp, left * Math.min(100, stats.sum('damageFromMana')) / 100);
  if (fromMana > 0) mana.set(mana.hp - fromMana);
  if (left > fromMana) life.damage(left - fromMana);
  return { result: 'hit', self, damage, held, absorbed, fromMana };
}
