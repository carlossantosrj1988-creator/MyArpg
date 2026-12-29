// Hitboxes ofensivas pertencem à linha do tempo da animação, nunca ao corpo físico.
export class AnimationHitboxSystem {
  static capsuleAtProgress(originX, originY, angle, progress, config) {
    if (!config || progress < config.activeProgress[0] || progress > config.activeProgress[1]) return null;
    const [start, end] = config.activeProgress;
    const t = end === start ? 0 : Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const offset = config.offsetStart + (config.offsetEnd - config.offsetStart) * t;
    const ux = Math.cos(angle), uy = Math.sin(angle);
    return {
      ax: originX + ux * config.offsetStart,
      ay: originY + uy * config.offsetStart,
      bx: originX + ux * offset,
      by: originY + uy * offset,
      radius: config.halfWidth
    };
  }

  static overlapsCapsuleCircle(hitbox, x, y, radius) {
    if (!hitbox) return false;
    const dx = hitbox.bx - hitbox.ax, dy = hitbox.by - hitbox.ay;
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1,
      ((x - hitbox.ax) * dx + (y - hitbox.ay) * dy) / lengthSq
    ));
    const closestX = hitbox.ax + t * dx;
    const closestY = hitbox.ay + t * dy;
    return Math.hypot(x - closestX, y - closestY) <= hitbox.radius + radius;
  }

  static overlapsCircle(hitbox, x, y, radius) {
    return !!hitbox && Math.hypot(hitbox.x - x, hitbox.y - y) <= hitbox.radius + radius;
  }

  static overlapsRectangle(hitbox, rectangle) {
    if (!hitbox) return false;
    const x = Math.max(rectangle.left, Math.min(hitbox.x, rectangle.right));
    const y = Math.max(rectangle.top, Math.min(hitbox.y, rectangle.bottom));
    return Math.hypot(hitbox.x - x, hitbox.y - y) <= hitbox.radius;
  }
}
