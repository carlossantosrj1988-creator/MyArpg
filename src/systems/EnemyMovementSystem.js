import { getBounds, inBounds } from './walls.js';

// Navegação simples e reutilizável para criaturas com colisão Arcade.
export class EnemyMovementSystem {
  constructor(walls) {
    this.walls = walls;
  }

  pathBlocked(x, y, dx, dy, radius) {
    const distance = Math.hypot(dx, dy);
    const { terrain } = this.walls;
    const reach = distance + radius;
    const near = getBounds(this.walls).filter((b) => inBounds(b, x, y, reach));
    if (!near.length && !terrain) return false;
    const steps = Math.max(2, Math.ceil(distance / 12));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = x + dx * t;
      const py = y + dy * t;
      if (terrain?.blocked(px, py, radius)) return true;
      if (near.some((b) => inBounds(b, px, py, radius))) return true;
    }
    return false;
  }

  getVelocity(enemy, target, others) {
    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1;
    const directAngle = Math.atan2(dy, dx);

    // Separação suave: evita que vários mobs ocupem exatamente o mesmo ponto.
    let separateX = 0, separateY = 0;
    for (const other of others) {
      if (other === enemy || !other.active) continue;
      const ox = enemy.x - other.x;
      const oy = enemy.y - other.y;
      const d = Math.hypot(ox, oy) || 0.001;
      const desired = (enemy.type.radius + other.type.radius) * 1.65;
      if (d < desired) {
        const strength = (desired - d) / desired;
        separateX += ox / d * strength;
        separateY += oy / d * strength;
      }
    }

    const separationLength = Math.hypot(separateX, separateY);
    if (separationLength > 1) {
      separateX /= separationLength;
      separateY /= separationLength;
    }

    const blendedX = Math.cos(directAngle) + separateX * 0.9;
    const blendedY = Math.sin(directAngle) + separateY * 0.9;
    const preferred = Math.atan2(blendedY, blendedX);
    const offsets = [0, -Math.PI/4, Math.PI/4, -Math.PI/2, Math.PI/2,
      -3*Math.PI/4, 3*Math.PI/4, Math.PI];
    const probe = Math.max(42, Math.min(88, distance));
    const radius = enemy.type.radius + 5;
    let best = null;
    let bestScore = Infinity;

    for (const offset of offsets) {
      const angle = preferred + offset;
      const vx = Math.cos(angle), vy = Math.sin(angle);
      if (this.pathBlocked(enemy.x, enemy.y, vx * probe, vy * probe, radius)) continue;
      const remaining = Math.hypot(target.x - (enemy.x + vx * probe), target.y - (enemy.y + vy * probe));
      const turnCost = Math.abs(offset) * 18;
      const score = remaining + turnCost;
      if (score < bestScore) {
        bestScore = score;
        best = { x: vx, y: vy };
      }
    }

    // Se todas as saídas estiverem bloqueadas, aguarda a colisão liberar espaço.
    return best || { x: 0, y: 0 };
  }
}
