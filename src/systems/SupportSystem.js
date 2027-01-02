import { CHARACTER_SKILLS, SKILL_MAX, getSkillPoints } from '../config/skills.js';
import { getSupport, SUPPORT_TAGS, FUTURE_TAGS } from '../config/supports.js';

export const SUPPORT_SLOTS = 2; // por habilidade (Carlos)

// As habilidades do personagem: o nível de cada uma, qual está em uso e quais suportes estão nos encaixes.
// Os suportes soltos ficam na bolsa de moedas, empilhados.
export class SupportSystem {
  constructor({ currency, slots = SUPPORT_SLOTS } = {}) {
    this.size = slots;
    this.currency = currency;
    this.enabled = Boolean(currency);
    this.load(null);
  }

  of(skill) { return skill ? this.sets[skill] ??= Array(this.size).fill(null) : Array(this.size).fill(null); }
  get slots() { return this.of(this.skill); }

  load(saved) {
    // Até a 0.29 não havia níveis: o que estava encaixado volta para a bolsa, e ele escolhe a primeira habilidade
    const old = Array.isArray(saved) ? { sets: { old: saved } } : saved ?? {};
    this.skill = null;
    this.levels = {};
    this.sets = {};
    this.started = Boolean(old.started); // já escolheu a primeira alguma vez
    for (const id of Object.keys(CHARACTER_SKILLS)) {
      const level = Math.floor(Number(old.levels?.[id]) || 0);
      if (level > 0) this.levels[id] = Math.min(SKILL_MAX, level);
    }
    for (const [id, slots] of Object.entries(old.sets ?? {})) {
      const known = Array.from({ length: this.size }, (_, i) => getSupport(slots[i]) ? slots[i] : null);
      if (this.levels[id]) this.sets[id] = known;
      else for (const support of known) if (support) this.currency?.add({ kind: 'support', id: support });
    }
    this.skill = this.levels[old.skill] ? old.skill : Object.keys(this.levels)[0] ?? null;
  }

  // A habilidade de ataque em uso. As que ligam e desligam (toggle) valem por fora: quem olha uma delas continua atacando com a outra
  get using() {
    if (!this.skill || !CHARACTER_SKILLS[this.skill].toggle) return this.skill;
    return Object.keys(this.levels).find((id) => !CHARACTER_SKILLS[id].toggle) ?? null;
  }
  get toggles() { return Object.keys(CHARACTER_SKILLS).filter((id) => CHARACTER_SKILLS[id].toggle && this.getLevel(id)); }

  save() { return { skill: this.skill, levels: this.levels, sets: this.sets, started: this.started }; }

  // ---- Pontos ----

  getLevel(id) { return this.levels[id] ?? 0; }
  freePoints(heroLevel) { return getSkillPoints(heroLevel) - Object.values(this.levels).reduce((total, level) => total + level, 0); }

  // O primeiro ponto libera; os outros sobem o nível
  learn(id, heroLevel) {
    if (this.freePoints(heroLevel) < 1 || this.getLevel(id) >= SKILL_MAX) return false;
    this.levels[id] = this.getLevel(id) + 1;
    this.skill ??= id;
    this.started = true;
    return true;
  }

  // 1 Desfazer tira 1 ponto. Sem nível, a habilidade tranca e os suportes dela voltam para a bolsa
  forget(id) {
    if (!this.getLevel(id) || !this.currency.spend({ kind: 'currency', id: 'undo' })) return false;
    if (--this.levels[id]) return true;
    delete this.levels[id];
    for (let slot = 0; slot < this.size; slot++) this.unequip(slot, id);
    if (this.skill === id) this.skill = Object.keys(this.levels)[0] ?? null;
    return true;
  }

  equip(id, slot, skill = this.skill) {
    if (!this.getLevel(skill)) return { ok: false, reason: 'Escolha uma habilidade primeiro, no estandarte.' };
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

  take(slot, skill) { return this.unequip(slot, skill); }

  // Os que valem para uma habilidade com estes tipos
  getActive(tags, skill = this.using) { return new Set(this.of(skill).filter((id) => id && getSupport(id).tags.every((tag) => tags.includes(tag)))); }

  // O que falta para valer com as armas de agora: '' quando funciona
  getMissing(id, attacks) {
    const { tags } = getSupport(id);
    const own = CHARACTER_SKILLS[this.skill];
    if (own?.toggle) attacks = [{ tags: own.fits }];
    const future = tags.filter((tag) => FUTURE_TAGS.includes(tag));
    if (future.length) return `Ainda não existe no jogo: ${future.map((tag) => SUPPORT_TAGS[tag].toLowerCase()).join(', ')}`;
    if (attacks.some((attack) => tags.every((tag) => attack.tags.includes(tag)))) return '';
    return `Precisa de: ${tags.map((tag) => SUPPORT_TAGS[tag].toLowerCase()).join(', ')}`;
  }
}
