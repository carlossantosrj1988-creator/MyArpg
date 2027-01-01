import { POTIONS } from '../config/potions.js';

// Poções independentes de Vida e Mana. A recuperação é contínua e não altera a regeneração natural.
export class PotionSystem {
  constructor(stats) {
    this.stats = stats;
    this.pace = 1; // velocidade da recarga (modificadores de monstro)
    this.potions = {
      life: this.createPotion(stats.life),
      mana: this.createPotion(stats.mana)
    };
  }

  createPotion(resource) {
    return { resource, charges: POTIONS.initialCharges, cooldown: 0, remaining: 0, recoveryPerSecond: 0 };
  }

  use(type) {
    const potion = this.potions[type];
    if (!potion || potion.charges <= 0 || potion.remaining > 0) return false;
    potion.charges--;
    potion.cooldown = potion.total = POTIONS.rechargeTime / ((1 + this.stats.sum('potionRecharge') / 100) * this.stats.product('morePotionRecharge'));
    potion.remaining = POTIONS.duration;
    potion.recoveryPerSecond = (POTIONS.baseRecoveryPerSecond +
      Math.floor(this.stats.level / 10) * POTIONS.recoveryPerTenLevels) * (1 + this.stats.sum('potionEffect') / 100) * (type === 'life' ? this.stats.product('moreRecovery') : 1);
    return true;
  }

  update(delta) {
    for (const potion of Object.values(this.potions)) {
      if (potion.cooldown > 0) {
        potion.cooldown = Math.max(0, potion.cooldown - delta * this.pace);
        if (potion.cooldown === 0) potion.charges = Math.min(potion.charges + 1, POTIONS.maxCharges);
      }
      if (potion.remaining > 0) {
        const activeTime = Math.min(delta, potion.remaining);
        const amount = potion.resource.maxHp * potion.recoveryPerSecond * (activeTime / 1000);
        if (amount > 0 && potion.resource.hp < potion.resource.maxHp) potion.resource.set(potion.resource.hp + amount);
        potion.remaining = Math.max(0, potion.remaining - delta);
      }
    }
  }

  getState(type) {
    const potion = this.potions[type];
    return { charges: potion.charges, cooldown: potion.cooldown, total: potion.total ?? POTIONS.rechargeTime, remaining: potion.remaining, active: potion.remaining > 0 };
  }
}
