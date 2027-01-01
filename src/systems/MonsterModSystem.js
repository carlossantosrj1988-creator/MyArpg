import { MonsterArt } from '../ui/MonsterArt.js';

const CHECK = 200; // ms entre uma olhada e outra no que muda durante a luta

// O que os modificadores dos monstros fazem durante a luta. Os números parados entram na ficha deles, em EnemySystem.buildType.
// Tudo usa o relógio da partida: pausou, para junto.
export class MonsterModSystem {
  constructor(scene) {
    this.scene = scene;
    this.enemySystem = scene.enemySystem;
    this.art = new MonsterArt(scene);
    this.time = 0;
    this.wait = 0;
  }

  get enemies() { return this.enemySystem.group.getChildren(); }

  update(delta) {
    this.time += delta;
    for (const enemy of this.enemies) if (enemy.type.regeneration) enemy.heal(enemy.type.hp * enemy.type.regeneration / 100 * delta / 1000);
    if ((this.wait -= delta) <= 0) {
      this.wait = CHECK;
      for (const enemy of this.enemies) this.check(enemy);
    }
    this.art.update(delta, this.enemies);
  }

  // Refaz a ficha só quando algo mudou
  check(enemy) {
    const extra = this.getExtra(enemy);
    const sign = extra.map(({ stat, value }) => stat + value).join();
    if (sign === (enemy.sign ?? '')) return;
    enemy.sign = sign;
    enemy.refresh(this.enemySystem.buildType(enemy.base, [...enemy.mods], enemy.share, extra));
  }

  getExtra(enemy) {
    const extra = [];
    const up = (stat, value) => extra.push({ stat, kind: 'increased', value });
    const { type } = enemy;
    // Berserker: cada décimo de Vida que falta
    enemy.rage = type.berserk ? Math.floor((1 - enemy.hp / type.hp) * 10) / 10 : 0;
    if (enemy.rage) {
      up('damage', type.berserk * enemy.rage); up('speed', type.berserk * enemy.rage);
      extra.push({ stat: 'guard', kind: 'flat', value: type.berserkGuard * enemy.rage });
    }
    return extra;
  }

  // ---- O personagem bate ----

  isOutOfReach() { return false; }

  // Quanto do golpe passa
  soften(enemy, amount) {
    return Math.max(1, Math.round(amount * (1 - (enemy.type.guard ?? 0) / 100)));
  }

  // ---- O monstro bate ----

  getHitFactor({ type }, health) {
    const missing = Math.floor((1 - health.hp / health.maxHp) * 10 + 1e-9);
    return 1 + (type.executioner ?? 0) * missing / 100;
  }

  onMonsterHit(enemy, { damage }, victim) {
    if (!enemy.type.leech || !damage) return;
    enemy.heal(damage * enemy.type.leech / 100);
    this.art.drain(victim, enemy);
  }
}
