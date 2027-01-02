import { BLOCK_CAP } from '../config/attack.js';

const ELEMENTS = ['fire', 'cold', 'lightning'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);

// Chance de bloqueio que vale: a soma, com o que a pedra tira, até o teto
export const getBlock = (stats) => Math.min(stats.sum('block') * stats.product('moreBlock'), BLOCK_CAP + stats.sum('maxBlock'));

// Ordem oficial: Evasão → Bloqueio → Defesa → Resistência → Escudo de Vida → Mana (só com a Keystone Mente Sobre o Corpo) → Vida.
// hit: { amount, delivery: 'melee' | 'projectile' | 'area', type: 'physical' | 'fire' | ... }
// ou, com vários tipos de dano, { parts: { physical: 10, fire: 2 }, penetration }
export function receiveHit(stats, { amount, delivery = 'melee', type = 'physical', self = false, parts = { [type]: amount }, penetration = 0, unblockable = false }, random = Math.random) {
  const { values, energyShield, life, mana } = stats;
  // Golpe em si mesmo sempre acerta
  if (!self && random() * 100 < values[`totalEvasion${cap(delivery)}`]) return { result: 'evaded', damage: 0 };
  if (!self && !unblockable && random() * 100 < getBlock(stats)) return { result: 'blocked', damage: 0 };
  let [held, damage, physical] = [0, 0, 0]; // held: só a parte da Defesa, que alimenta o Escudo da Fé
  for (const [kind, part] of Object.entries(parts)) {
    const stopped = part * values.effectiveDefense / 100;
    const own = values[`effectiveResist${cap(kind)}`];
    // A penetração só fura os elementos, e não deixa a resistência abaixo de zero
    const resist = penetration && ELEMENTS.includes(kind) ? Math.max(Math.min(own, 0), own - penetration) : own;
    const dealt = (part - stopped) * (1 - resist / 100);
    held += stopped;
    damage += dealt;
    if (kind === 'physical') physical += dealt;
  }
  const absorbed = Math.min(energyShield.hp, damage);
  if (absorbed > 0) energyShield.set(energyShield.hp - absorbed);
  // A Mana paga a parte dela enquanto tiver; o que faltar volta para a Vida
  const left = damage - absorbed;
  const fromMana = Math.min(mana.hp, left * Math.min(100, stats.sum('damageFromMana')) / 100);
  if (fromMana > 0) mana.set(mana.hp - fromMana);
  if (left > fromMana) life.damage(left - fromMana);
  return { result: 'hit', self, damage, physical, held, absorbed, fromMana };
}
