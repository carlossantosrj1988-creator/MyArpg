// O que é sólido no mapa. A arena de teste só tem retângulos; a praia tem também o terreno (barranco em cima e mar embaixo),
// que vem do desenho do mapa: walls.terrain = { clamp(x, y, raio), blocked(x, y, raio), blocksShot(x, y) }.
export function getBounds(walls) {
  walls.solid ??= walls.getChildren().map((wall) => { const { left, right, top, bottom } = wall.getBounds(); return { left, right, top, bottom }; });
  return walls.solid;
}
export const inBounds = (b, x, y, r) => x > b.left - r && x < b.right + r && y > b.top - r && y < b.bottom + r;

export function isSolid(walls, x, y, r = 0) {
  return Boolean(walls.terrain?.blocked(x, y, r)) || getBounds(walls).some((b) => inBounds(b, x, y, r));
}

// O tiro passa por cima do mar, e para no barranco e no que está em pé
export function stopsShot(walls, { x, y, radius }) {
  if (walls.terrain?.blocksShot(x, y)) return true;
  return getBounds(walls).some((b) => Math.hypot(x - Math.max(b.left, Math.min(x, b.right)), y - Math.max(b.top, Math.min(y, b.bottom))) <= radius);
}

// Quem anda não sai da areia: escorrega pela beirada, sem travar
export function keepInside(walls, body, r) {
  const at = walls.terrain?.clamp(body.x, body.y, r);
  if (at) body.setPosition(at.x, at.y);
}
