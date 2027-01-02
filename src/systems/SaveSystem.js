// Guarda o progresso no aparelho: três registros e um baú só, de todos eles.
// O baú não pertence a personagem nenhum: quem chega depois encontra tudo lá.
export const SAVE_KEY = 'dimensoes-e-planos';
export const SAVE_VERSION = 2;
export const SLOT_COUNT = 3;

const empty = () => ({ version: SAVE_VERSION, slots: Array(SLOT_COUNT).fill(null), chest: [], stones: [], last: null });
const valid = (data) => data?.version === SAVE_VERSION && Array.isArray(data.chest) && Array.isArray(data.slots) &&
  data.slots.length === SLOT_COUNT && data.slots.every((slot) => slot === null || typeof slot === 'object');

// Versão 1 tinha um baú por NOVO JOGO: junta todos num só
function upgrade(data) {
  if (data?.version !== 1) return data;
  const { chests, lastChest, nextChest, ...rest } = data;
  return { ...rest, version: 2, chest: Object.values(chests ?? {}).flat(), last: null };
}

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
      const data = upgrade(JSON.parse(text));
      if (valid(data)) return { ...data, stones: Array.isArray(data.stones) ? data.stones : [] }; // pedras no baú: desde a 0.51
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

  // Devolve o número do registro criado, ou -1 se não houver espaço.
  create(character, name = null) {
    const index = this.freeSlot;
    if (index < 0) return -1;
    this.slots[index] = { character, name, place: 'ARENA', level: 1, playedMs: 0, kills: 0, hero: null };
    this.use(index);
    return index;
  }

  // Lembra o último usado, para a tela de save já abrir nele.
  use(index) {
    this.data.last = index;
    this.write();
  }

  update(index, changes) {
    if (!this.slots[index]) return false;
    Object.assign(this.slots[index], changes);
    return this.write();
  }

  // GAME OVER. Guarda uma cópia do último que caiu, só para o caso de um engano: o jogo não mostra
  bury(index) {
    if (!this.slots[index]) return false;
    this.data.fallen = this.slots[index];
    return this.erase(index);
  }

  // Só o personagem sai. O baú fica.
  erase(index) {
    if (!this.slots[index]) return false;
    this.slots[index] = null;
    if (this.data.last === index) this.data.last = null;
    return this.write();
  }
}
