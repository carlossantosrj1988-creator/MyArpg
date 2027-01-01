// Bate no inimigo mais próximo com a arma da vez. Devolve o intervalo até o próximo golpe, ou 0 se não havia alvo.
export function castBasicAttack({ player, enemySystem, combatSystem, attacks, lock, effects }) {
  const attack = attacks.current();
  let target = enemySystem.findNearest(player.x, player.y, attack.range + (attack.mode === 'melee' ? 16 : 0));
  const echo = attack.mode === 'spell' && attack.repeat; // a repetição da magia sai mesmo que o alvo tenha morrido
  if (!target && !echo) { attacks.rest(); return 0; }
  // Repetição corpo a corpo: cada uma vai num inimigo qualquer ao alcance
  if (attack.repeat && attack.mode === 'melee') target = pickNear(enemySystem, player, attack) ?? target;
  const angle = target ? Math.atan2(target.y - player.y, target.x - player.x) : attacks.lastAngle;
  attacks.lastAngle = angle;
  if (attack.mode === 'spell' && attack.chained) lock?.(attack.wait);
  if (attack.totem && effects) { attacks.advance(); return effects.placeTotem(attack, target); }
  if (attack.mode === 'melee') combatSystem.swing(player, angle, attack);
  else if (effects) effects.launch(player, angle, target, attack, effects.caster);
  else {
    for (let i = 0; i < attack.projectiles; i++) {
      combatSystem.fireProjectile(player, angle + (i - (attack.projectiles - 1) / 2) * attack.spread, attack);
    }
  }
  attacks.advance();
  return attack.wait;
}

function pickNear(enemySystem, player, attack) {
  const near = enemySystem.group.getChildren().filter((enemy) => enemy.active && !(enemy.invulnerable > 0) &&
    Math.hypot(enemy.x - player.x, enemy.y - player.y) <= attack.range + enemy.type.radius);
  return near[Math.floor(Math.random() * near.length)];
}

