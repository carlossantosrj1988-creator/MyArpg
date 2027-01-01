import { EQUIPMENT_SLOTS, ATTRIBUTE_NAMES } from '../config/items/slots.js';
import { getItemBase } from '../items/generateItem.js';
import { getItemModifiers } from '../items/itemModifiers.js';

const SIDEARMS = ['pistol', 'knife']; // o que o Ajuste de Armamento aceita na mão 2
const isSceptre = (item) => Boolean(item) && getItemBase(item).item === 'sceptre';

export const SIDEARM_SHARE = 0.5;

// Quem veste o quê, e o que isso dá ao personagem.
export class EquipmentSystem {
  // context: { inventory, stats, share }. share: quanto dos itens vale, e quanto do requisito é pedido (a duplicata usa metade)
  constructor(context = null) {
    this.context = context;
    this.share = context?.share ?? 1;
    this.enabled = context !== null;
    this.slots = Object.fromEntries(EQUIPMENT_SLOTS.map(({ id }) => [id, null]));
    this.active = new Set(); // vestidos cujo requisito está cumprido
  }

  // Com a Keystone Duas Espadas, a espada passa a ser de 1 mão.
  getHands(item) {
    const { hands, item: type } = getItemBase(item);
    return type === 'sword' && this.context.stats.sum('oneHandedSwords') > 0 ? 1 : hands;
  }

  // As duas mãos aceitam estes dois juntos? Escudo com espada depende da Keystone Espada e Escudo.
  canPair(first, second) {
    if (!first || !second) return true;
    const types = [first, second].map((item) => getItemBase(item).item);
    if (types.includes('sword') && types.includes('shield')) return this.context.stats.sum('shieldWithSword') > 0;
    if (this.fitsSidearm(first, second) || this.fitsSidearm(second, first)) return true;
    if (this.getHands(first) === 2 || this.getHands(second) === 2) return false;
    return !(isSceptre(first) && isSceptre(second)); // só um cetro
  }

  // Ascendência Ajuste de Armamento: arma de 2 mãos com pistola ou faca de apoio
  fitsSidearm(main, side) {
    const [first, second] = [main, side].map((item) => item && getItemBase(item));
    return Boolean(first && second) && this.context.stats.sum('armamentFit') > 0 && first.category === 'weapon' && first.hands === 2 && SIDEARMS.includes(second.item);
  }

  // A arma de apoio que está valendo: não ataca, e dá metade do que tem à principal
  getSidearm() {
    const { hand1, hand2 } = this.slots;
    return this.fitsSidearm(hand1, hand2) && this.isActive(hand1) && this.isActive(hand2) ? hand2 : null;
  }

  // O que a mão 2 está segurando sem poder, por ter perdido a Keystone.
  isMisplaced(item) {
    return Boolean(item) && this.slots.hand2 === item && (this.getHands(item) === 2 || !this.canPair(this.slots.hand1, item));
  }

  // Nível à parte: aqui só FOR, DES e INT.
  getRequirements(item) {
    const { category, requirements } = getItemBase(item);
    const more = category === 'weapon' ? 1 + this.context.stats.sum('weaponRequirementMore') / 100 : 1;
    return Object.fromEntries(Object.entries(requirements).map(([attribute, value]) => [attribute, Math.ceil(value * more * this.share)]));
  }

  // Espaços em que o item cabe, sem olhar requisito.
  getSlotsFor(item) {
    const base = getItemBase(item);
    if (base.category === 'shield') return ['hand2'];
    if (base.category === 'weapon') return this.getHands(item) === 2 ? ['hand1'] : ['hand1', 'hand2'];
    if (base.item === 'ring') return ['ring1', 'ring2'];
    return [base.item];
  }

  // O que falta para usar: ['nível 71', '75 DES']. Vazio = pode.
  getMissing(item, attributes = this.context.stats.values) {
    const { stats } = this.context;
    const missing = stats.level < item.requiredLevel ? [`nível ${item.requiredLevel}`] : [];
    for (const [attribute, value] of Object.entries(this.getRequirements(item))) {
      if ((attributes[attribute] ?? 0) < value) missing.push(`${value} ${ATTRIBUTE_NAMES[attribute]}`);
    }
    if (this.isMisplaced(item)) {
      const { item: type } = getItemBase(item);
      missing.push(SIDEARMS.includes(type) ? 'a ascendência Ajuste de Armamento' : `a Keystone ${type === 'shield' ? 'Espada e Escudo' : 'Duas Espadas'}`);
    }
    return missing;
  }

  // Quem precisa sair para o item entrar naquele espaço.
  getDisplaced(item, slot) {
    const out = new Set([this.slots[slot]]);
    if (slot === 'hand1' || slot === 'hand2') {
      const other = this.slots[slot === 'hand1' ? 'hand2' : 'hand1'];
      if (!this.canPair(item, other)) out.add(other);
    }
    out.delete(null);
    return [...out];
  }

  equip(item, slot = this.getSlotsFor(item)[0]) {
    const { inventory } = this.context;
    if (!item.identified) return { ok: false, reason: 'Identifique antes de usar.' };
    if (!this.getSlotsFor(item).includes(slot)) return { ok: false, reason: 'Não cabe nesse espaço.' };
    const missing = this.getMissing(item);
    if (missing.length) return { ok: false, reason: `Falta ${missing.join(' e ')}.` };
    const displaced = this.getDisplaced(item, slot);
    // O próprio item libera um espaço ao sair da mochila.
    if (displaced.length > inventory.free + 1) return { ok: false, reason: 'Mochila cheia: libere um espaço.' };
    if (!inventory.remove(item)) return { ok: false, reason: 'O item não está na mochila.' };
    for (const old of displaced) {
      this.slots[this.getSlotOf(old)] = null;
      inventory.add(old);
    }
    this.slots[slot] = item;
    this.refresh();
    return { ok: true };
  }

  isActive(item) { return this.active.has(item); }

  // Item que perdeu o requisito (ex.: tirou o anel que dava DES) continua vestido, mas para de valer.
  // Um item pode cumprir o requisito de outro, então repete até ninguém mais entrar.
  refresh() {
    const { stats } = this.context;
    const waiting = new Set(Object.values(this.slots).filter(Boolean));
    const modifiers = [];
    this.active = new Set();
    for (let changed = true; changed;) {
      changed = false;
      const attributes = stats.previewAttributes('equipment', modifiers);
      for (const item of waiting) {
        if (this.getMissing(item, attributes).length) continue;
        waiting.delete(item);
        this.active.add(item);
        const part = this.share * (item === this.slots.hand2 && this.fitsSidearm(this.slots.hand1, item) ? SIDEARM_SHARE : 1);
        modifiers.push(...getItemModifiers(item).map((modifier) => part === 1 ? modifier : { ...modifier, value: modifier.value * part }));
        changed = true;
      }
    }
    stats.setModifiers('equipment', modifiers);
  }

  unequip(slot) {
    const item = this.slots[slot];
    if (!item) return { ok: false, reason: 'Espaço vazio.' };
    if (!this.context.inventory.add(item)) return { ok: false, reason: 'Mochila cheia: libere um espaço.' };
    this.slots[slot] = null;
    this.refresh();
    return { ok: true };
  }

  getSlotOf(item) { return Object.keys(this.slots).find((slot) => this.slots[slot] === item) ?? null; }

  // A arma de 2 mãos trava a mão 2, menos a espada de quem pode usar escudo.
  isBlocked(slot) {
    const { hand1 } = this.slots;
    if (slot !== 'hand2' || !hand1 || this.getHands(hand1) !== 2) return false;
    return !(this.context.stats.sum('armamentFit') > 0) && !(getItemBase(hand1).item === 'sword' && this.context.stats.sum('shieldWithSword') > 0);
  }
}
