// Só guarda o HP. Emite 'change' (hp, maxHp) sempre que o valor muda.
export class Health extends Phaser.Events.EventEmitter {
  constructor(maxHp) {
    super();
    this.maxHp = maxHp;
    this.hp = maxHp;
  }

  get isDead() {
    return this.hp === 0;
  }

  damage(amount) {
    this.set(this.hp - amount);
  }

  refill() {
    this.set(this.maxHp);
  }

  set(value) {
    this.hp = Phaser.Math.Clamp(value, 0, this.maxHp);
    this.emit('change', this.hp, this.maxHp);
  }
}
