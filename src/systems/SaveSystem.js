// Guarda o progresso no aparelho: três registros e os baús.
// Um baú pode servir a mais de um registro: NOVO JOGO cria um vazio; NOVO JOGO + usa o último usado.
export const SAVE_KEY = 'dimensoes-e-planos';
export const SAVE_VERSION = 1;
export const SLOT_COUNT = 3;

const empty = () => ({ version: SAVE_VERSION, slots: Array(SLOT_COUNT).fill(null), chests: {}, lastChest: null, nextChest: 1 });
const valid = (data) => data?.version === SAVE_VERSION && Array.isArray(data.slots) && data.slots.length === SLOT_COUNT &&
  data.slots.every((slot) => slot === null || (typeof slot === 'object' && slot.chest in (data.chests ?? {})));

export class SaveSystem {
  // adapter: algo como o localStorage. Sem ele, o progresso dura só enquanto o jogo está aberto.
  constructor(adapter = null) {
    this.adapter = adapter;
    this.enabled = adapter !== null;
    this.working = this.enabled;
    this.data = this.read();
  }

  static open() {
    let storage = null;
    try { storage = window.localStorage; } catch { /* navegador sem armazenamento */ }
    return new SaveSystem(storage);
  }

  read() {
    if (!this.adapter) return empty();
    let text = null;
    try { text = this.adapter.getItem(SAVE_KEY); } catch { this.working = false; }
    if (!text) return empty();
    try {
      const data = JSON.parse(text);
      if (valid(data)) return data;
    } catch { /* estragado: tratado abaixo */ }
    // Não apaga o que não entende: guarda uma cópia antes de começar outro
    try { this.adapter.setItem(`${SAVE_KEY}-copia`, text); } catch { this.working = false; }
    return empty();
  }

  write() {
    if (!this.adapter) return false;
    try {
      this.adapter.setItem(SAVE_KEY, JSON.stringify(this.data));
      this.working = true;
    } catch { this.working = false; }
    return this.working;
  }

  get slots() { return this.data.slots; }
  get freeSlot() { return this.slots.indexOf(null); }
  get hasChest() { return this.data.lastChest !== null; }

  // Devolve o número do registro criado, ou -1 se não houver espaço (ou baú, no caso do +).
  create({ keepChest = false } = {}) {
    const index = this.freeSlot;
    if (index < 0 || (keepChest && !this.hasChest)) return -1;
    let chest = this.data.lastChest;
    if (!keepChest) {
      chest = String(this.data.nextChest++);
      this.data.chests[chest] = [];
    }
    this.slots[index] = { chest, place: 'ARENA', level: 1, playedMs: 0, kills: 0, hero: null };
    this.use(index);
    return index;
  }

  // Marca o registro como o último usado, para o NOVO JOGO + saber qual é o baú.
  use(index) {
    this.data.lastChest = this.slots[index].chest;
    this.write();
  }

  update(index, changes) {
    if (!this.slots[index]) return false;
    Object.assign(this.slots[index], changes);
    return this.write();
  }

  // O baú fica: é dele que vem o NOVO JOGO +.
  erase(index) {
    if (!this.slots[index]) return false;
    this.data.lastChest = this.slots[index].chest;
    this.slots[index] = null;
    return this.write();
  }
}
