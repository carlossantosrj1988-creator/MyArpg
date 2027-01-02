// Vidas extras que o personagem carrega: cada moeda usada põe uma. Ao cair, a de maior prioridade vai sozinha.
// Backup vem primeiro porque ele levanta na hora; o Reboot recomeça a fase.
export const LIFE_ORDER = Object.freeze(['backup', 'reboot']);

export class ExtraLives {
  constructor() { this.amounts = { backup: 0, reboot: 0 }; }

  static isLife(id) { return LIFE_ORDER.includes(id); }

  // Gasta a moeda e põe a vida
  use(id, currency) {
    if (!ExtraLives.isLife(id) || !currency.spend({ kind: 'currency', id })) return false;
    this.amounts[id]++;
    return true;
  }

  // Tira a próxima vida e diz qual foi. null: não tem
  take() {
    const id = LIFE_ORDER.find((one) => this.amounts[one] > 0) ?? null;
    if (id) this.amounts[id]--;
    return id;
  }

  save() { return { ...this.amounts }; }
  load(saved) { for (const id of LIFE_ORDER) this.amounts[id] = Number.isInteger(saved?.[id]) && saved[id] > 0 ? saved[id] : 0; }
}
