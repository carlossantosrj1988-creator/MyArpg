import { Projectile } from '../entities/Projectile.js';
import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
import { stopsShot } from './walls.js';
import { PLAYER } from '../config/constants.js';
import { LOW_LIFE } from '../config/attack.js';
import { SUPPORT_RULES } from '../config/supports.js';
import { rollHit } from './AttackSystem.js';
import { getWeakened } from './Afflictions.js';
export class CombatSystem {
  // onHit: chamado uma vez por monstro acertado
  // owner: de quem são estes golpes (o personagem ou a duplicata)
  constructor(scene, enemySystem, walls, { effects, onHit, owner } = {}) {
    this.scene = scene; this.enemySystem = enemySystem; this.walls = walls;
    this.effects = effects; this.onHit = onHit; this.owner = owner;
    this.projectiles = new Set();
  }
  // hits: quem este projétil não acerta mais. home: para quem ele volta (suporte Bumerangue)
  fireProjectile(from, angle, attack, { hits = [], home = from, forks, chains } = {}) {
    if (from === this.owner) from.act?.('shoot', angle, Math.min(260, 800 / (attack.rate || 1)));
    const projectile = new Projectile(this.scene, from.x, from.y, attack, angle);
    hits.forEach((enemy) => projectile.hits.add(enemy));
    projectile.home = home;
    projectile.pierceLeft = attack.pierce;
    projectile.forks = forks ?? (attack.gems?.has('fork') ? 1 : 0);
    projectile.chains = chains ?? (attack.gems?.has('chain') ? SUPPORT_RULES.chain.jumps : 0);
    this.projectiles.add(projectile);
    this.effects?.shot?.(projectile, from);
    return projectile;
  }
  // Golpe corpo a corpo: Strike, num alvo só. O que se espalha em volta dele está em SupportEffects.swing
  swing(player, angle, attack, target, back = false) {
    this.effects?.swing(player, angle, attack, back);
    if (player === this.owner) player.act?.(back || attack.hand === 1 ? 'back' : 'strike', angle, Math.min(360, (attack.interval ?? 600) * ((attack.hits ?? 1) > 1 ? 0.38 : 0.7)));
    if (!target?.active) return;
    const distance = Math.hypot(target.x - player.x, target.y - player.y);
    this.damage(target, attack, this.closeness(distance, target, attack));
    if (attack.gems?.size || attack.ring) this.supportEffects?.swing(player, attack, target);
  }
  // 1 = encostado, 0 = na ponta do alcance
  closeness(distance, enemy, attack) {
    const touch = PLAYER.radius + enemy.type.radius;
    return Math.min(1, Math.max(0, 1 - (distance - touch) / (attack.range + enemy.type.radius - touch)));
  }
  // O golpe entrou? Imune, esquiva e bloqueio
  lands(enemy, attack) {
    if (enemy.ghost) return false;
    const rules = this.enemySystem.monsterMods;
    if (enemy.invulnerable > 0 || enemy.ward > 0 || rules?.isOutOfReach(enemy, this.owner)) { this.effects?.immune(enemy); return false; }
    if (this.dodged(enemy, attack)) { this.enemySystem.focusOn(enemy); this.effects?.missed(enemy); return false; }
    if (enemy.type.block && Math.random() * 100 < enemy.type.block) { this.enemySystem.focusOn(enemy); this.effects?.blocked(enemy); return false; }
    return true;
  }
  // Pira: acerta como um ataque, mas não bate. O golpe cheio, antes de o alvo reduzir, vira ignição (Carlos, base do PoE 2)
  ignite(enemy, attack, from, angle) {
    if (from === this.owner) from.act?.('shoot', angle, Math.min(320, 800 / (attack.rate || 1)));
    if (!enemy?.active) return;
    if (!this.lands(enemy, attack)) return;
    const { amount, critical } = rollHit(attack, Math.random, { criticalGuard: enemy.type.criticalGuard });
    this.enemySystem.focusOn(enemy);
    enemy.vision.hit();
    if (attack.equilibrium) this.enemySystem.afflictions.unbalance(enemy, attack);
    const lit = Math.random() * 100 < attack.igniteChance;
    this.effects?.pyre?.(enemy, lit, critical);
    this.onHit?.(enemy);
    if (lit) this.enemySystem.afflictions.ignite(enemy, amount * attack.pyre * (this.enemySystem.monsterMods?.getDealt(this.owner) ?? 1), { melt: attack.melt, spreads: attack.gems?.has('wildfire'), owner: this.owner });
    this.supportEffects?.onHit(enemy, attack, false);
  }
  damage(enemy, attack, closeness = 0) {
    if (!this.lands(enemy, attack)) return;
    const rules = this.enemySystem.monsterMods;
    const { amount: rolled, critical } = rollHit(attack, Math.random, getWeakened(enemy));
    if (attack.equilibrium) this.enemySystem.afflictions.unbalance(enemy, attack);
    const low = enemy.hp <= enemy.type.hp * LOW_LIFE ? attack.moreAgainstLowLife ?? 0 : 0;
    const full = Math.round(rolled * (1 + low / 100) * (1 + (attack.moreClose ?? 0) * closeness / 100) * (rules?.getDealt(this.owner) ?? 1));
    this.enemySystem.focusOn(enemy);
    this.effects?.hit?.(enemy, attack, this.owner, critical);
    if (!attack.minion) this.onHit?.(enemy);
    const amount = rules ? rules.soften(enemy, full) : full; // o que o monstro segura por conta dos modificadores
    if (rules && !enemy.active) return;
    const dead = enemy.takeDamage(amount);
    // Passiva Ceifar. No Uber, conta sobre a última camada de Vida
    const last = enemy.type.hp / (enemy.type.boss?.layers ?? 1);
    const culled = !dead && attack.cull && enemy.hp < last * attack.cull / 100 && enemy.takeDamage(enemy.hp + enemy.shield);
    this.supportEffects?.onHit(enemy, attack, Boolean(dead || culled));
    if (dead || culled) this.enemySystem.kill(enemy);
  }
  // A Evasão dele, pelo tipo de golpe
  dodged({ type }, { delivery, mode }) {
    return Math.random() * 100 < (type.dodge?.[delivery ?? (mode === 'melee' ? 'melee' : 'projectile')] ?? 0);
  }
  hit(projectile, enemy) {
    if (!projectile.active || !enemy.active) return;
    projectile.hits.add(enemy);
    const { attack } = projectile;
    const { x, y } = enemy;
    this.afterHit(projectile, enemy);
    this.damage(enemy, attack);
    if (attack.ring) this.supportEffects?.openRing(x, y, attack, enemy); // Ataque Elemental no tiro
  }
  // Ordem do PoE: atravessa, divide, pula e, por último, volta
  afterHit(projectile, enemy) {
    if (projectile.returning || projectile.pierceLeft-- > 0) return;
    if (projectile.forks > 0) {
      for (const side of [-1, 1]) {
        const child = this.fireProjectile(projectile, projectile.angleNow + side * SUPPORT_RULES.fork.angle, projectile.attack,
          { hits: projectile.hits, home: projectile.home, forks: 0, chains: projectile.chains });
        child.pierceLeft = 0;
      }
      this.remove(projectile);
      return;
    }
    if (projectile.chains > 0) {
      const next = this.getChainTarget(projectile, enemy);
      if (next) {
        projectile.chains--;
        projectile.turn(Math.atan2(next.y - projectile.y, next.x - projectile.x));
        return;
      }
    }
    this.finish(projectile, enemy);
  }
  // Projéteis Colisores: o chão conta como impacto. O alvo antigo deixa de ser deste projétil, e o pulo trava no mais perto
  land(projectile) {
    const { x, y, attack } = projectile;
    this.supportEffects?.touchGround(x, y, attack);
    projectile.hits.clear();
    if (projectile.forks > 0) {
      for (const side of [-1, 1]) this.fireProjectile(projectile, projectile.angleNow + side * SUPPORT_RULES.fork.angle, attack, { home: projectile.home, forks: 0, chains: projectile.chains });
      this.remove(projectile);
      return;
    }
    if (projectile.chains > 0) {
      const next = this.getChainTarget(projectile);
      if (next) { projectile.chains--; projectile.turn(Math.atan2(next.y - y, next.x - x)); return; }
    }
    this.finish(projectile);
  }
  getChainTarget(projectile, except) {
    const far = (enemy) => Math.hypot(enemy.x - projectile.x, enemy.y - projectile.y);
    return this.enemySystem.group.getChildren().filter((enemy) => enemy.active && !enemy.ghost && enemy !== except && !projectile.hits.has(enemy) && far(enemy) <= SUPPORT_RULES.chain.range)
      .sort((a, b) => far(a) - far(b))[0] ?? null;
  }
  // Fim do caminho: some, ou volta para quem atirou
  finish(projectile, enemy) {
    if (projectile.returning || !projectile.attack.gems?.has('returning')) { this.remove(projectile); return; }
    projectile.returning = true;
    if (enemy) { projectile.x = enemy.x; projectile.y = enemy.y; } // volta de dentro do alvo: pega ele de novo
    projectile.hits.clear();
    projectile.attack = { ...projectile.attack, boost: (projectile.attack.boost ?? 1) * (1 - SUPPORT_RULES.returning.less / 100) };
  }
  remove(projectile) { this.projectiles.delete(projectile); projectile.destroy(); }
  hitsWall(hitbox) {
    return stopsShot(this.walls, hitbox);
  }
  update(delta = 16) {
    for (const projectile of [...this.projectiles]) {
      if (!projectile.active) { this.projectiles.delete(projectile); continue; }
      if (projectile.returning) {
        const dx = projectile.home.x - projectile.x, dy = projectile.home.y - projectile.y;
        if (Math.hypot(dx, dy) <= PLAYER.radius + projectile.attack.speed * delta / 1000) { this.remove(projectile); continue; }
        projectile.turn(Math.atan2(dy, dx));
      }
      projectile.advance(delta);
      const hitbox = projectile.getHitbox();
      let hitEnemy = false;
      for (const enemy of [...this.enemySystem.group.getChildren()]) {
        if (enemy.active && !enemy.ghost && !projectile.hits.has(enemy) && AnimationHitboxSystem.overlapsCircle(hitbox, enemy.x, enemy.y, enemy.type.radius)) {
          this.hit(projectile, enemy); hitEnemy = !projectile.active; break;
        }
      }
      if (hitEnemy) continue;
      if (!projectile.returning && (this.hitsWall(hitbox) || projectile.isOutOfRange())) {
        if (projectile.attack.collides) { projectile.advance(-delta); this.land(projectile); } else this.finish(projectile); // -delta: sai de dentro da parede
      }
    }
  }
}
