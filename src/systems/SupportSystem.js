import { CHARACTER_SKILLS, DEFAULT_SKILL } from '../config/skills.js';
import { getSupport, SUPPORT_TAGS, FUTURE_TAGS } from '../config/supports.js';

export const SUPPORT_SLOTS = 2; // por habilidade (Carlos)

// Qual habilidade está em uso e quais suportes estão em cada uma. Os soltos ficam na bolsa de moedas, empilhados.
export class SupportSystem {
  constructor({ currency } = {}) {
    this.currency = currency;
    this.enabled = Boolean(currency);
    this.skill = DEFAULT_SKILL;
    this.sets = {};
  }

  of(skill) { return this.sets[skill] ??= Array(SUPPORT_SLOTS).fill(null); }
  get slots() { return this.of(this.skill); }

  // Até a 0.28 havia um conjunto só, em lista: vai para a habilidade padrão
  load(saved) {
    const { skill, sets = {} } = Array.isArray(saved) ? { sets: { [DEFAULT_SKILL]: saved } } : saved ?? {};
    this.skill = CHARACTER_SKILLS[skill] ? skill : DEFAULT_SKILL;
    this.sets = {};
    for (const [id, slots] of Object.entries(sets)) {
      if (CHARACTER_SKILLS[id]) this.sets[id] = Array.from({ length: SUPPORT_SLOTS }, (_, i) => getSupport(slots[i]) ? slots[i] : null);
    }
  }

  save() { return { skill: this.skill, sets: this.sets }; }

  equip(id, slot, skill = this.skill) {
    const slots = this.of(skill);
    if (slots.some((other, i) => other === id && i !== slot)) return { ok: false, reason: 'Esse suporte já está no outro espaço.' };
    if (slots[slot] === id) return { ok: true };
    if (!this.currency.spend({ kind: 'support', id })) return { ok: false, reason: 'Você não tem esse suporte.' };
    this.unequip(slot, skill);
    slots[slot] = id;
    return { ok: true };
  }

  unequip(slot, skill = this.skill) {
    const slots = this.of(skill);
    if (slots[slot]) this.currency.add({ kind: 'support', id: slots[slot] });
    slots[slot] = null;
    return { ok: true };
  }

  // Os que valem para uma habilidade com estes tipos
  getActive(tags) { return new Set(this.slots.filter((id) => id && getSupport(id).tags.every((tag) => tags.includes(tag)))); }

  // O que falta para valer com as armas de agora: '' quando funciona
  getMissing(id, attacks) {
    const { tags } = getSupport(id);
    const future = tags.filter((tag) => FUTURE_TAGS.includes(tag));
    if (future.length) return `Ainda não existe no jogo: ${future.map((tag) => SUPPORT_TAGS[tag].toLowerCase()).join(', ')}`;
    if (attacks.some((attack) => tags.every((tag) => attack.tags.includes(tag)))) return '';
    return `Precisa de: ${tags.map((tag) => SUPPORT_TAGS[tag].toLowerCase()).join(', ')}`;
  }
}
