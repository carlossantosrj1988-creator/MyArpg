// Só guarda o HP. Emite 'change' (hp, maxHp) sempre que o valor muda.
export class Health extends Phaser.Events.EventEmitter {
  constructor(maxHp) {
    super();
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.ceiling = null; // até onde dá para recuperar agora (modificadores de monstro). null = sem limite
  }

  get isDead() {
    return this.hp === 0;
  }

  damage(amount) {
    this.set(this.hp - amount);
  }

  refill() {
    this.ceiling = null;
    this.set(this.maxHp);
  }

  set(value) {
    if (this.ceiling !== null && value > this.hp) value = Math.min(value, Math.max(this.hp, this.ceiling));
    this.hp = Phaser.Math.Clamp(value, 0, this.maxHp);
    this.emit('change', this.hp, this.maxHp);
  }
}
