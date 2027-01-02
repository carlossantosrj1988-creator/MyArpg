import { RETURN_LIMIT, RETURN_SHARE, VISION_CAP } from '../config/vision.js';
import { isSolid, keepInside } from './walls.js';
import { MAP, PLAYER } from '../config/constants.js';
import { HeroBody } from './HeroBody.js';
import { Player } from '../entities/Player.js';
import { CombatSystem } from './CombatSystem.js';
import { SkillSystem } from './SkillSystem.js';
import { SupportEffects } from './SupportEffects.js';
import { PlayerLifeSystem } from './PlayerLifeSystem.js';
import { EnergyShieldSystem } from './EnergyShieldSystem.js';
import { RegenerationSystem } from './RegenerationSystem.js';
import { StageDebuffs } from './StageMods.js';
import { MobilitySystem } from './MobilitySystem.js';
import { SupportArt } from '../ui/SupportArt.js';

export const TWIN_COLOR = 0x6fa8e8;
// Distâncias em px. Testes do Claude
// leash: o teto, igual ao das nossas criaturas. Bateu nele, larga a briga e volta até a metade
const AI = { leash: VISION_CAP.creature, back: VISION_CAP.creature * RETURN_SHARE, rush: VISION_CAP.creature, side: 64, scared: 130, hurry: 1.35 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const toward = (from, to, strength = 1) => { const far = distance(from, to) || 1; return { x: (to.x - from.x) / far * strength, y: (to.y - from.y) / far * strength }; };

// Para onde ela vai. Corpo a corpo: na loucura, para cima do inimigo. À distância: atrás do personagem, e recua se alguém chega perto.
// Nos dois casos, se o personagem se afasta, ela larga a briga e volta.
export function chooseMove({ twin, player, enemies, ranged, range, returning }) {
  const home = distance(twin, player);
  if (returning ? home > AI.back : home > AI.leash) return { move: toward(twin, player), returning: true };
  const near = [...enemies].sort((a, b) => distance(a, twin) - distance(b, twin))[0];
  if (!ranged) {
    const prey = [...enemies].filter((enemy) => distance(enemy, player) <= AI.rush).sort((a, b) => distance(a, twin) - distance(b, twin))[0];
    if (prey) return { move: distance(prey, twin) > range * 0.85 ? toward(twin, prey) : { x: 0, y: 0 }, prey };
  } else if (near && distance(near, twin) < AI.scared) {
    const [flee, hold] = [toward(near, twin), toward(twin, player, Math.min(1, home / AI.leash))];
    return { move: { x: flee.x + hold.x * 0.8, y: flee.y + hold.y * 0.8 }, scared: near };
  }
  // Atrás do personagem, do lado oposto ao inimigo mais perto
  const away = ranged && near ? toward(near, player, AI.side) : { x: -AI.side, y: AI.side * 0.4 };
  const post = { x: player.x + away.x, y: player.y + away.y };
  return { move: distance(twin, post) > 16 ? toward(twin, post) : { x: 0, y: 0 } };
}

// A duplicata na luta: corpo, vida, ataque e cabeça próprios.
export class TwinFighter {
  constructor(scene, twin, { walls, onDeath }) {
    Object.assign(this, { scene, twin, walls, onDeath });
    const { player, enemySystem, combatEffects } = scene;
    this.body = new Player(scene, player.x - 60, player.y + 30, { stats: twin.stats, color: TWIN_COLOR });
    this.collider = scene.physics.add.collider(this.body, walls);
    this.bar = [scene.add.rectangle(-20, -32, 40, 5, 0x080b10).setOrigin(0, 0), scene.add.rectangle(-19, -31, 38, 3, 0x6fd8ff).setOrigin(0, 0)];
    this.body.add(this.bar);
    this.attacks = twin.attacks;
    this.combat = new CombatSystem(scene, enemySystem, walls, {
      owner: this.body, effects: combatEffects, onHit: () => this.recover('OnHit')
    });
    this.effects = new SupportEffects({
      player: this.body, enemySystem, combatSystem: this.combat, attacks: this.attacks, art: new SupportArt(scene),
      hurtPlayer: (amount) => this.life.takeDamage(amount, { self: true })
    });
    this.combat.supportEffects = this.effects;
    this.skills = new SkillSystem({ player: this.body, enemySystem, combatSystem: this.combat, attacks: this.attacks, effects: this.effects });
    this.skills.enabled = true;
    this.shield = new EnergyShieldSystem(twin.stats);
    this.regeneration = new RegenerationSystem(twin.stats);
    this.mobility = new MobilitySystem(this.body, { isSolid: (x, y, r) => isSolid(walls, x, y, r), protect: (ms) => this.life.protect(ms) });
    this.life = new PlayerLifeSystem(this.body, enemySystem, () => this.die(), (outcome, hit) => { this.debuffs.onHit(outcome, hit); this.shield.interrupt(); this.hurtAt = scene.time.now; });
    this.debuffs = new StageDebuffs(twin.stats);
    enemySystem.allies.add(this.body);
    this.look = new HeroBody(scene, this.body, twin.equipment, { twin: true });
  }

  get active() { return Boolean(this.body?.active); }

  recover(moment) {
    const { stats } = this.twin;
    if (moment === 'OnHit' && stats.sum('noHitRecovery')) return;
    for (const name of ['life', 'mana']) {
      const amount = stats.sum(`${name}${moment}`) * (name === 'life' ? stats.product('moreRecovery') : 1);
      if (amount && !stats.life.isDead) stats[name].set(stats[name].hp + amount);
    }
  }

  update(delta, fighting) {
    if (!this.active) return;
    const { scene, body } = this;
    this.mobility.setLevel(scene.player.stats.level);
    this.mobility.selected = scene.mobility.selected;
    this.mobility.update(delta);
    this.think(delta);
    keepInside(this.walls, body, PLAYER.radius);
    this.life.update(delta);
    if (!this.active) return;
    this.debuffs.update(delta);
    this.shield.update(delta);
    this.regeneration.update(delta);
    this.skills.enabled = fighting;
    this.skills.update(delta);
    this.effects.update(delta);
    this.combat.update(delta);
    if (!this.active) return;
    const { hp, maxHp } = this.twin.stats.life;
    this.bar[1].scaleX = Math.max(0, hp / maxHp);
    body.setDepth(9.5);
    body.animate(delta);
  }

  // Volta para perto do personagem, num ponto sem parede
  reappear() {
    const { scene, body } = this;
    const { player } = scene;
    const free = ({ x, y }) => x > 30 && y > 30 && x < MAP.width - 30 && y < MAP.height - 30 && !isSolid(this.walls, x, y, 22);
    const spots = Array.from({ length: 8 }, (_, i) => ({ x: player.x + Math.cos(i * Math.PI / 4) * 55, y: player.y + Math.sin(i * Math.PI / 4) * 55 }));
    const spot = spots.find(free) ?? player;
    for (const at of [{ x: body.x, y: body.y }, spot]) {
      const ring = scene.add.circle(at.x, at.y, 18, TWIN_COLOR, 0.6).setDepth(8);
      scene.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 300, onComplete: () => ring.destroy() });
    }
    body.body.reset(spot.x, spot.y);
    this.returning = false;
    this.returningFor = 0;
  }

  think(delta) {
    const { scene, body, mobility } = this;
    const { player } = scene;
    const [attack] = this.attacks.getAttacks();
    const enemies = scene.enemySystem.group.getChildren().filter((enemy) => enemy.active && !enemy.ghost && !enemy.asleep && !(enemy.invulnerable > 0));
    const plan = chooseMove({ twin: body, player, enemies, ranged: attack.mode !== 'melee', range: attack.range, returning: this.returning });
    this.returning = Boolean(plan.returning);
    this.returningFor = this.returning ? (this.returningFor ?? 0) + delta : 0;
    if (this.returningFor >= RETURN_LIMIT) return this.reappear(); // presa em algum lugar
    const still = !plan.move.x && !plan.move.y;
    this.attacks.moving = !still;
    // Movimentação sozinha: a de longe foge; a de perto alcança. A Corrida ela não usa
    const wants = plan.scared ? scene.time.now - (this.hurtAt ?? -9999) < 600 : plan.prey ? distance(plan.prey, body) > 150 : plan.returning;
    if (!still && wants && mobility.canUse() && mobility.selected !== 'sprint') mobility.use(plan.move);
    if (mobility.isRolling) return mobility.move(plan.move);
    body.move(plan.move, plan.returning ? AI.hurry : 1);
  }

  die() {
    const { scene, body } = this;
    this.twin.dead = true;
    scene.combatEffects.text(body.x, body.y - 40, 'O IRMÃO CAIU', '#6fd8ff', 1.5);
    this.remove();
    this.onDeath?.();
  }

  remove() {
    this.scene.enemySystem.allies.delete(this.body);
    for (const projectile of [...this.combat.projectiles]) this.combat.remove(projectile);
    this.effects.clear();
    this.collider.destroy();
    this.look.destroy();
    this.body.destroy();
  }
}
