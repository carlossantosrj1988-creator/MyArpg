// Dispara no inimigo mais próximo. Devolve true se atacou.
export function castProjectile(skill, { player, enemySystem, combatSystem }) {
  const target = enemySystem.findNearest(player.x, player.y, skill.range);
  if (!target) return false;
  combatSystem.fireProjectile(player, target, skill);
  return true;
}
