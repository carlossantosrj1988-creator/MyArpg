import { BACKPACK_SIZE } from '../config/items/slots.js';

// Mochila: cada item ocupa um espaço, seja qual for o tamanho dele.
export class InventorySystem {
  constructor(context = null) {
    this.context = context;
    this.enabled = context !== null;
    this.capacity = BACKPACK_SIZE;
    this.items = [];
  }

  get free() { return this.capacity - this.items.length; }

  add(item) {
    if (this.free <= 0) return false;
    this.items.push(item);
    return true;
  }

  remove(item) {
    const index = this.items.indexOf(item);
    if (index < 0) return false;
    this.items.splice(index, 1);
    return true;
  }
}
