import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
import { BLOATED } from '../config/bosses.js';
import { PLAYER } from '../config/constants.js';

// A cabeça do chefe da praia: bate devagar e pesado, e avisa antes dos dois golpes de que só dá para sair da frente.
// Números e a origem deles: src/config/bosses.js.
export class BloatedBrain {
  constructor(enemy) {
    this.enemy = enemy;
    this.act = null; // { name, time, ... } o que ele está fazendo agora
    this.clock = { wave: 2500, charge: 5000 };
    this.roars = [...BLOATED.roar.at];
    this.turn = 0;
  }

  get system() { return this.enemy.scene.enemySystem; }

  start(name, angle, duration, more = {}) {
    const { enemy } = this;
    this.act = { name, angle, duration, time: 0, ...more };
    enemy.body.setVelocity(0, 0);
    enemy.facing = angle;
    enemy.attackHitbox = null; enemy.attackHitRegistered = false; enemy.onLand = null;
    enemy.pose(name, angle, duration);
  }
  stop() { const { enemy } = this; this.act = null; enemy.attackHitbox = null; enemy.strength = 1; enemy.onLand = null; enemy.hitExtra = null; }

  update(target, delta, targetRadius, movement, others) {
    const { enemy } = this;
    for (const name of ['wave', 'charge']) this.clock[name] -= delta * (enemy.attackPace ?? 1);
    if (this.act) { this.act.time += delta; this[this.act.name](delta); return; }

    const dx = target.x - enemy.x, dy = target.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1, angle = Math.atan2(dy, dx);
    enemy.vision.look(distance, delta);
    if (this.roars.length && enemy.hp <= enemy.type.hp * this.roars[0]) { this.roars.shift(); this.start('roar', angle, BLOATED.roar.time); return; }
    if (!enemy.vision.awake) { // largou a briga: volta para o meio da arena
      if (enemy.goHome()) enemy.moveTo(enemy.home, enemy.type.speed, movement, others);
      else { enemy.body.setVelocity(0, 0); enemy.animationSystem?.idle(enemy.sprite, enemy.skin, enemy.facing); }
      return;
    }
    const { wave, charge } = BLOATED;
    if (this.clock.wave <= 0 && distance <= wave.from) { this.clock.wave = wave.every; this.startWave(angle); return; }
    if (this.clock.charge <= 0 && distance >= charge.from) { this.clock.charge = charge.every; this.start('charge', angle, charge.wait, { target, ran: 0, running: false }); return; }
    if (distance <= enemy.type.meleeStrikeRange + targetRadius) {
      const name = this.turn++ % 2 ? 'log' : 'slap';
      this.start(name, angle, 1000 / this.pace);
      enemy.strength = BLOATED[name].strength;
      if (name === 'log') enemy.onLand = (victim) => this.push(victim, angle, BLOATED.log.push);
      return;
    }
    enemy.moveTo(target, enemy.type.run, movement, others);
  }

  // Ataques por segundo de agora, com o que a pedra soma
  get pace() { const { baseAttackSpeed, increasedAttackSpeed = 0 } = this.enemy.type; return baseAttackSpeed * (1 + increasedAttackSpeed / 100); }

  slap() { this.strike(); }
  log() { this.strike(); }
  strike() {
    const { enemy, act } = this;
    const progress = Math.min(1, act.time / act.duration);
    enemy.attackHitbox = enemy.attackHitRegistered ? null : AnimationHitboxSystem.capsuleAtProgress(enemy.x, enemy.y, act.angle, progress, enemy.type.attackHitbox);
    if (progress >= 1) this.stop();
  }

  startWave(angle) {
    const { wave } = BLOATED;
    this.start('wave', angle, wave.wait + wave.rest);
    this.system.waves.add({ enemy: this.enemy, angle, ...wave, x: this.enemy.x + Math.cos(angle) * 30, y: this.enemy.y + Math.sin(angle) * 30 });
  }
  wave() { if (this.act.time >= this.act.duration) this.stop(); }

  // Abaixa, trava a direção e corre. Para no primeiro que acertar, na parede ou quando cansa
  charge(delta) {
    const { enemy, act } = this;
    const rule = BLOATED.charge;
    if (act.resting) { if (act.time >= rule.rest) this.stop(); return; }
    if (!act.running) {
      if (act.time < rule.wait) { act.angle = Math.atan2(act.target.y - enemy.y, act.target.x - enemy.x); enemy.facing = act.angle; return; }
      Object.assign(act, { running: true, time: 0 });
      enemy.pose('walk', act.angle, 1000 / rule.speed);
    }
    const speed = enemy.type.run * rule.speed;
    act.ran += speed * delta / 1000;
    const [cos, sin] = [Math.cos(act.angle), Math.sin(act.angle)];
    const blocked = enemy.scene.enemyMovement.pathBlocked(enemy.x, enemy.y, cos * 20, sin * 20, enemy.type.radius * 0.8);
    enemy.body.setVelocity(cos * speed, sin * speed);
    const victim = enemy.scene.monsterMods.victims.find(({ body, life }) => !life.health.isDead && Math.hypot(body.x - enemy.x, body.y - enemy.y) <= enemy.type.radius + PLAYER.radius + 4);
    if (victim) {
      victim.life.takeHit(enemy, { unblockable: true, strength: rule.strength * (1 + rule.far * Math.min(1, act.ran / rule.full)) });
      this.push(victim.body, act.angle, 70);
    }
    if (!victim && !blocked && act.time < rule.most) return;
    enemy.body.setVelocity(0, 0);
    Object.assign(act, { resting: true, time: 0 });
    enemy.animationSystem?.idle(enemy.sprite, enemy.skin, act.angle);
  }

  roar() {
    const { enemy, act } = this;
    if (!act.called && act.time >= BLOATED.roar.time * 0.5) { act.called = true; this.system.raiseUndead(enemy, BLOATED.roar); }
    if (act.time >= act.duration) this.stop();
  }

  push(body, angle, distance) {
    body.scene?.tweens.add({ targets: body, x: body.x + Math.cos(angle) * distance, y: body.y + Math.sin(angle) * distance, duration: 160, ease: 'Quad.easeOut' });
  }
}
