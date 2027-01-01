import { SKILLS, EQUIPPED_SKILLS } from '../config/skills.js';
import { castBasicAttack } from '../skills/basicAttack.js';

// Um novo tipo de habilidade entra aqui. Cada um devolve o intervalo até o próximo uso (0 = não usou).
const BEHAVIORS = { basicAttack: castBasicAttack };

// Liga/desliga as habilidades equipadas e controla o intervalo de cada uma
export class SkillSystem {
  constructor(context) {
    this.context = context;
    this.pace = 1; // mais lento dentro da Bolha do tempo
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
      skill.remaining = Math.max(skill.remaining - delta * this.pace, 0);
      if (!this.enabled || skill.remaining > 0) continue;
      skill.remaining = BEHAVIORS[skill.config.behavior](this.context);
    }
  }
}
