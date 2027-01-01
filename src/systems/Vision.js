import { ALERT, RETURN_SHARE, VISION, VISION_CAP } from '../config/vision.js';

// O que um monstro percebe. Dorme até alguém entrar no raio; acordado, persegue até o teto; passou dele, desiste.
export class Vision {
  // type: { attack: 'melee' | 'ranged', boss, category, vision, alert }
  constructor(type) {
    this.base = type.vision ?? (type.boss ? VISION.boss : VISION[type.attack ?? 'melee']);
    this.cap = type.boss ? VISION_CAP.boss : VISION_CAP.monster;
    this.times = type.alert ?? (type.category === 'rare' ? ALERT.rare : ALERT.times);
    this.awake = false;
    this.returning = false;
    this.alert = 0; // ms que faltam
  }

  get radius() {
    const wide = Math.min(this.cap, this.base * (this.alert > 0 ? this.times : 1));
    return this.returning ? Math.min(wide, this.cap * RETURN_SHARE) : wide;
  }

  // Devolve 'noticed' ou 'lost' na hora em que muda, ou null
  look(distance, delta = 0) {
    this.alert = Math.max(0, this.alert - delta);
    if (this.awake) {
      if (distance <= this.cap) return null;
      this.awake = false;
      this.returning = true;
      this.alert = 0;
      return 'lost';
    }
    if (distance > this.radius) return null;
    this.awake = true;
    this.returning = false;
    return 'noticed';
  }

  // Levou um hit. Devolve true se ele não sabe de quem
  hit() {
    if (this.awake) return false;
    this.returning = false;
    this.alert = ALERT.duration;
    return true;
  }

  arrived() { this.returning = false; }
}
