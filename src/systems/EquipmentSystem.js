import { EQUIPMENT_SLOTS, ATTRIBUTE_NAMES } from '../config/items/slots.js';
import { getItemBase } from '../items/generateItem.js';
import { getItemModifiers } from '../items/itemModifiers.js';

const isTwoHanded = (item) => Boolean(item) && getItemBase(item).hands === 2;
const isSceptre = (item) => Boolean(item) && getItemBase(item).item === 'sceptre';

// Quem veste o quê, e o que isso dá ao personagem.
export class EquipmentSystem {
  // context: { inventory, stats }
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
    this.slots = Object.fromEntries(EQUIPMENT_SLOTS.map(({ id }) => [id, null]));
    this.active = new Set(); // vestidos cujo requisito está cumprido
  }

  // Espaços em que o item cabe, sem olhar requisito.
  getSlotsFor(item) {
    const base = getItemBase(item);
    if (base.category === 'shield') return ['hand2'];
    if (base.category === 'weapon') return base.hands === 2 ? ['hand1'] : ['hand1', 'hand2'];
    if (base.item === 'ring') return ['ring1', 'ring2'];
    return [base.item];
  }

  // O que falta para usar: ['nível 71', '75 DES']. Vazio = pode.
  getMissing(item, attributes = this.context.stats.values) {
    const { stats } = this.context;
    const missing = stats.level < item.requiredLevel ? [`nível ${item.requiredLevel}`] : [];
    for (const [attribute, value] of Object.entries(getItemBase(item).requirements)) {
      if ((attributes[attribute] ?? 0) < value) missing.push(`${value} ${ATTRIBUTE_NAMES[attribute]}`);
    }
    return missing;
  }

  // Quem precisa sair para o item entrar naquele espaço.
  getDisplaced(item, slot) {
    const out = new Set([this.slots[slot]]);
    const { hand1, hand2 } = this.slots;
    if (isTwoHanded(item)) out.add(hand2);                              // ocupa as duas mãos
    else if (slot === 'hand2' && isTwoHanded(hand1)) out.add(hand1);    // Keystones de espada: depois
    if (isSceptre(item)) for (const other of [hand1, hand2]) if (isSceptre(other)) out.add(other); // só um cetro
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
        modifiers.push(...getItemModifiers(item));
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

  // A arma de 2 mãos trava a mão 2.
  isBlocked(slot) { return slot === 'hand2' && isTwoHanded(this.slots.hand1); }
}
