// Usa a habilidade em uso, ou o ataque básico, no inimigo mais próximo, com a arma da vez. Devolve o intervalo até o próximo golpe, ou 0 se não havia alvo.
export function castBasicAttack({ player, enemySystem, combatSystem, attacks, lock, effects }) {
  const attack = attacks.current();
  let target = enemySystem.findNearest(player.x, player.y, attack.range + (attack.mode === 'melee' ? 16 : 0));
  const echo = attack.mode === 'spell' && attack.repeat; // a repetição da magia sai mesmo que o alvo tenha morrido
  if (!target && !echo) { attacks.rest(); return 0; }
  // Repetição corpo a corpo: cada uma vai num inimigo qualquer ao alcance
  if (attack.repeat && attack.mode === 'melee') target = pickNear(enemySystem, player, attack) ?? target;
  // Pira: primeiro quem ainda não queima, porque ignição em cima de ignição não soma
  if (attack.pyre && target) target = getPyreTargets(enemySystem, player, attack, 1)[0] ?? target;
  const angle = target ? Math.atan2(target.y - player.y, target.x - player.x) : attacks.lastAngle;
  attacks.lastAngle = angle;
  if (attack.mode === 'spell' && attack.chained) lock?.(attack.wait);
  if (attack.totem && effects) {
    const wait = effects.placeTotem(attack, target);
    if (effects.placed) attacks.pay(attack);
    attacks.advance();
    return wait;
  }
  attacks.pay?.(attack);
  if (attack.mode === 'melee') {
    combatSystem.swing(player, angle, attack, target);
    // Ataque Duplo: o segundo golpe vem logo atrás, no mesmo alvo; se ele caiu, no que estiver mais perto
    for (let i = 1; i < (attack.hits ?? 1); i++) {
      effects?.after(attack.interval * 0.38 * i, () => {
        const next = target.active ? target : enemySystem.findNearest(player.x, player.y, attack.range + 16);
        if (next) combatSystem.swing(player, Math.atan2(next.y - player.y, next.x - player.x), attack, next, i % 2 > 0);
      });
    }
  }
  else if (effects) effects.launch(player, angle, target, attack, effects.caster);
  else {
    for (let i = 0; i < attack.projectiles; i++) {
      combatSystem.fireProjectile(player, angle + (i - (attack.projectiles - 1) / 2) * attack.spread, attack);
    }
  }
  attacks.advance();
  return attack.wait;
}

// Em quem nascem as piras: um inimigo diferente para cada, primeiro quem ainda não queima, do mais perto para o mais longe.
// first: o alvo já escolhido
export function getPyreTargets({ group, afflictions }, player, attack, count, first) {
  const far = (enemy) => Math.hypot(enemy.x - player.x, enemy.y - player.y);
  return group.getChildren().filter((enemy) => enemy === first || (enemy.active && !enemy.ghost && !enemy.asleep && !enemy.waiting && !enemy.immune && far(enemy) <= attack.range))
    .sort((a, b) => (b === first) - (a === first) || afflictions.isIgnited(a) - afflictions.isIgnited(b) || far(a) - far(b)).slice(0, count);
}

function pickNear(enemySystem, player, attack) {
  const near = enemySystem.group.getChildren().filter((enemy) => enemy.active && !enemy.ghost && !(enemy.invulnerable > 0) &&
    Math.hypot(enemy.x - player.x, enemy.y - player.y) <= attack.range + enemy.type.radius);
  return near[Math.floor(Math.random() * near.length)];
}

