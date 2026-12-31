// O baú da base: um só para todos os registros. items é a própria lista guardada no save.
export class StashSystem {
  constructor(context = null) {
    this.enabled = context !== null;
    this.items = context?.items ?? [];
    this.inventory = context?.inventory ?? null;
  }

  has(item) { return this.items.includes(item); }

  store(item) {
    if (!this.inventory.remove(item)) return false;
    this.items.push(item);
    return true;
  }

  take(item) {
    if (!this.has(item) || !this.inventory.add(item)) return false;
    this.items.splice(this.items.indexOf(item), 1);
    return true;
  }
}
