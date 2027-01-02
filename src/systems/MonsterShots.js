import { PROJECTILE_SPEED } from '../config/attack.js';
import { PLAYER } from '../config/constants.js';
import { stopsShot } from './walls.js';

const SPREAD = 0.2;      // radianos entre um e outro, com Projéteis
const REACH = 340;       // até onde vai, na velocidade base. Mais lento vai menos longe, como o nosso
const CHAIN_RANGE = 260; // até onde o Ricochete acha outro alvo
const P = 4;

// O que os monstros atiram. Não para em outro monstro, e acerta o personagem e a duplicata.
export class MonsterShots {
  constructor(scene) { this.scene = scene; this.list = []; }

  get victims() { return this.scene.monsterMods.victims; }

  fire(enemy, angle) {
    const { shot, extraProjectiles = 0, chains = 0 } = enemy.type;
    const speed = PROJECTILE_SPEED * (1 - shot.less / 100);
    const count = 1 + Math.round(extraProjectiles);
    for (let i = 0; i < count; i++) {
      const way = angle + (i - (count - 1) / 2) * SPREAD;
      const view = this.scene.add.graphics().setDepth(12.6); // por cima da neblina
      view.fillStyle(0x0a0c12).fillRect(-P * 2, -P * 2, P * 4, P * 4).fillStyle(0x8f9690).fillRect(-P * 1.5, -P * 1.5, P * 3, P * 3).fillStyle(0xd8ded2).fillRect(-P, -P, P, P);
      this.list.push({ enemy, view, x: enemy.x + Math.cos(way) * 16, y: enemy.y - 6 + Math.sin(way) * 16, way, speed, radius: shot.radius, left: REACH * speed / PROJECTILE_SPEED, flown: 0, chains, hit: new Set() });
    }
  }

  clear() { for (const { view } of this.list) view.destroy(); this.list = []; }

  update(delta) {
    for (const shot of [...this.list]) {
      const step = shot.speed * delta / 1000;
      const before = { x: shot.x, y: shot.y };
      shot.x += Math.cos(shot.way) * step; shot.y += Math.sin(shot.way) * step;
      shot.left -= step; shot.flown += step;
      shot.view.setPosition(shot.x, shot.y).setRotation(shot.flown / 24);
      const struck = this.victims.find(({ body, life }) => !shot.hit.has(body) && !(life.invulnerable > 0) && !life.health.isDead && Math.hypot(body.x - shot.x, body.y - shot.y) <= shot.radius + PLAYER.radius);
      if (struck) {
        shot.hit.add(struck.body);
        const { farShot = 0 } = shot.enemy.type; // Tiro longo: até +30%, conforme a distância
        struck.life.takeHit(shot.enemy, { delivery: 'projectile', strength: 1 + farShot / 100 * Math.min(1, shot.flown / REACH) });
        if (!this.bounce(shot)) this.remove(shot);
      } else if (stopsShot(this.scene.walls, shot)) {
        Object.assign(shot, before); // sai de dentro da parede
        if (!(Math.random() * 100 < (shot.enemy.type.wallChain ?? 0) && this.bounce(shot, true))) this.remove(shot);
      } else if (shot.left <= 0) this.remove(shot);
    }
  }

  // Ricochete: pula para outro de nós, ou da parede de volta para quem estiver perto
  bounce(shot, wall = false) {
    if (shot.chains < 1) return false;
    const far = ({ body }) => Math.hypot(body.x - shot.x, body.y - shot.y);
    if (wall) shot.hit.clear();
    const next = this.victims.filter((victim) => !shot.hit.has(victim.body) && far(victim) <= CHAIN_RANGE).sort((a, b) => far(a) - far(b))[0];
    if (!next) return false;
    shot.chains--;
    shot.way = Math.atan2(next.body.y - shot.y, next.body.x - shot.x);
    shot.left = Math.max(shot.left, CHAIN_RANGE);
    return true;
  }

  remove(shot) {
    this.list.splice(this.list.indexOf(shot), 1);
    this.scene.monsterMods.art.burst(shot.x, shot.y, [0x8f9690, 0xd8ded2, 0x5a605c], { count: 5, reach: 16, duration: 220, size: 1 });
    shot.view.destroy();
  }
}
