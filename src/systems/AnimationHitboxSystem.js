// Hitboxes ofensivas pertencem à linha do tempo da animação, nunca ao corpo físico.
export class AnimationHitboxSystem {
  static circleAtProgress(originX, originY, angle, progress, config) {
    if (!config || progress < config.activeProgress[0] || progress > config.activeProgress[1]) return null;
    const [start, end] = config.activeProgress;
    const t = end === start ? 0 : Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const offset = config.offsetStart + (config.offsetEnd - config.offsetStart) * t;
    return { x: originX + Math.cos(angle) * offset, y: originY + Math.sin(angle) * offset, radius: config.radius };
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
