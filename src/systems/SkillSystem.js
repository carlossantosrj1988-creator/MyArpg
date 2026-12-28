import { SKILLS, EQUIPPED_SKILLS } from '../config/skills.js';
import { castProjectile } from '../skills/projectileSkill.js';

// Um novo tipo de habilidade entra aqui
const BEHAVIORS = { projectile: castProjectile };

// Liga/desliga as habilidades equipadas e controla o intervalo de cada uma
export class SkillSystem {
  constructor(context) {
    this.context = context;
    this.enabled = false; // sempre começa desligado ao entrar no mapa
    this.skills = EQUIPPED_SKILLS.map((id) => ({ config: SKILLS[id], remaining: 0 }));
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  update(delta) {
    for (const skill of this.skills) {
      // O intervalo corre mesmo desligado, então ligar e desligar não o reinicia
      skill.remaining = Math.max(skill.remaining - delta, 0);
      if (!this.enabled || skill.remaining > 0) continue;
      const cast = BEHAVIORS[skill.config.behavior];
      if (cast(skill.config, this.context)) skill.remaining = skill.config.cooldown;
    }
  }
}
