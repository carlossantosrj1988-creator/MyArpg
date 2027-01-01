import { PlayerStats } from '../entities/PlayerStats.js';
import { STATS_PER_LEVEL } from '../config/attributes.js';
import { EquipmentSystem } from './EquipmentSystem.js';
import { SupportSystem } from './SupportSystem.js';
import { AttackSystem } from './AttackSystem.js';

export const TWIN_SHARE = 0.5; // metade de tudo (Carlos)
const HALVED = ['life', 'mana', 'strength', 'dexterity', 'intelligence'];

// A habilidade dela é uma das que o personagem já liberou, no mesmo nível, com 1 suporte só
class TwinSupports extends SupportSystem {
  constructor({ currency, main }) { super({ currency, slots: 1 }); this.main = main; }
  getLevel(id) { return this.main?.getLevel(id) ?? 0; }
  freePoints() { return 0; }
  learn() { return false; }
  forget() { return false; }
  load(saved) {
    this.sets = {};
    this.levels = {};
    this.started = true;
    for (const [id, slots] of Object.entries(saved?.sets ?? {})) if (slots?.[0]) this.sets[id] = [slots[0]];
    this.skill = saved?.skill ?? null;
  }
  save() { return { skill: this.skill, sets: this.sets }; }
}

// Ascendência Irmãos de Combate: a duplicata, sem desenho. Veste, escolhe habilidade e guarda se está caída.
// Conta como personagem, e não como criatura. Não recebe o outro ponto de ascendência. Quem a põe para lutar é TwinFighter.
export class TwinSystem {
  // hero: { player, inventory, currency, supports } do personagem
  constructor(hero) {
    this.hero = hero;
    this.stats = new PlayerStats();
    this.dead = false;
    this.equipment = new EquipmentSystem({ inventory: hero.inventory, stats: this.stats, share: TWIN_SHARE });
    this.supports = new TwinSupports({ currency: hero.currency, main: hero.supports });
    this.attacks = new AttackSystem({ stats: this.stats, equipment: this.equipment, supports: this.supports, share: TWIN_SHARE });
  }

  get enabled() { return this.hero.player.stats.sum('comrade') > 0; }

  // O que as telas de itens e de habilidades precisam, no lugar do personagem
  getView() {
    const { hero, stats, equipment, supports, attacks } = this;
    return { ...hero, player: { stats }, equipment, supports, attacks, twin: this };
  }

  // Chamar quando muda nível, árvore ou item
  refresh() {
    const { stats: main } = this.hero.player;
    const { stats } = this;
    stats.level = main.level;
    stats.setModifiers('twin', HALVED.map((stat) => ({ stat, kind: 'flat', value: -(stats.base[stat] + (STATS_PER_LEVEL[stat] ?? 0) * (main.level - 1)) * (1 - TWIN_SHARE) })));
    stats.setModifiers('passive-tree', main.modifiers.filter(({ source, ascendancy }) => source === 'passive-tree' && !ascendancy)
      .map(({ stat, kind, value }) => ({ stat, kind, value: value * TWIN_SHARE })));
    // Cetro com Vírus: o que o personagem dá aos aliados. Inteiro, sem a metade
    const [damage, speed] = ['allyDamage', 'allySpeed'].map((stat) => this.hero.player.stats.sum(stat));
    stats.setModifiers('ally', [['globalDamage', damage], ['attackSpeed', speed], ['castSpeed', speed]].filter(([, value]) => value).map(([stat, value]) => ({ stat, kind: 'flat', value })));
    this.equipment.refresh();
    if (!this.supports.getLevel(this.supports.skill)) this.supports.skill = this.hero.supports.skill;
  }

  rest() { for (const name of ['life', 'mana']) this.stats[name].refill(); }

  revive() {
    if (!this.dead || !this.hero.currency.spend({ kind: 'currency', id: 'continue' })) return false;
    this.dead = false;
    this.rest();
    return true;
  }

  // Perdeu a passiva: o que ela vestia e encaixava volta. put: recebe cada item
  strip(put) {
    for (const [slot, item] of Object.entries(this.equipment.slots)) if (item) { this.equipment.slots[slot] = null; put(item); }
    for (const id of Object.keys(this.supports.sets)) this.supports.take(0, id);
    this.equipment.refresh();
  }

  load(saved, known = Boolean) {
    this.dead = Boolean(saved?.dead);
    for (const slot of Object.keys(this.equipment.slots)) this.equipment.slots[slot] = known(saved?.equipped?.[slot]) ? saved.equipped[slot] : null;
    this.supports.load(saved?.supports);
  }

  save() { return { dead: this.dead, equipped: this.equipment.slots, supports: this.supports.save() }; }
}
