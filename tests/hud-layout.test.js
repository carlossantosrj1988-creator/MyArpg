import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutButtons, HUD_BUTTONS } from '../src/ui/hudLayout.js';

const area = { left: 4, top: 4, right: 395, bottom: 180 };
const ids = Object.keys(HUD_BUTTONS);
const overlap = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

test('em qualquer tamanho os botões não se encostam nem saem da tela', () => {
  let seed = 3;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cases = [() => 50, () => 100, () => 160, ...Array.from({ length: 200 }, () => {
    const sizes = Object.fromEntries(ids.map((id) => [id, 50 + Math.floor(random() * 12) * 10]));
    return (id) => sizes[id];
  })];
  for (const sizeOf of cases) {
    const spots = layoutButtons(area, sizeOf);
    ids.forEach((id, i) => {
      const spot = spots[id];
      assert.ok(spot.x >= 0 && spot.y >= 0 && spot.x + spot.w <= area.right + 0.01 && spot.y + spot.h <= area.bottom, id);
      for (const other of ids.slice(i + 1)) assert.ok(!overlap(spot, spots[other]), `${id} em cima de ${other}`);
    });
  }
});
