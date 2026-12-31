import { EQUIPMENT_SLOTS, ATTRIBUTE_NAMES } from '../config/items/slots.js';
import { getItemBase } from '../items/generateItem.js';

const isTwoHanded = (item) => Boolean(item) && getItemBase(item).hands === 2;
const isSceptre = (item) => Boolean(item) && getItemBase(item).item === 'sceptre';

// Quem veste o quê. Os bônus ainda não chegam ao personagem: é a próxima etapa.
export class EquipmentSystem {
  // context: { inventory, stats }
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
    this.slots = Object.fromEntries(EQUIPMENT_SLOTS.map(({ id }) => [id, null]));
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
  getMissing(item) {
    const { stats } = this.context;
    const missing = stats.level < item.requiredLevel ? [`nível ${item.requiredLevel}`] : [];
    for (const [attribute, value] of Object.entries(getItemBase(item).requirements)) {
      if ((stats.values[attribute] ?? 0) < value) missing.push(`${value} ${ATTRIBUTE_NAMES[attribute]}`);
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
    return { ok: true };
  }

  unequip(slot) {
    const item = this.slots[slot];
    if (!item) return { ok: false, reason: 'Espaço vazio.' };
    if (!this.context.inventory.add(item)) return { ok: false, reason: 'Mochila cheia: libere um espaço.' };
    this.slots[slot] = null;
    return { ok: true };
  }

  getSlotOf(item) { return Object.keys(this.slots).find((slot) => this.slots[slot] === item) ?? null; }

  // A arma de 2 mãos trava a mão 2.
  isBlocked(slot) { return slot === 'hand2' && isTwoHanded(this.slots.hand1); }
}
