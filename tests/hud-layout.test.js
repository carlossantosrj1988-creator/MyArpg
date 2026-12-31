import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutButtons, buttonsFit, packButtons, HUD_BUTTONS } from '../src/ui/hudLayout.js';

const area = { left: 4, top: 4, right: 395, bottom: 180 };
const ids = Object.keys(HUD_BUTTONS);
const at = (sizes) => (id) => sizes[id] ?? 100;

test('a fila é vida, mana, movimento e ataque, com PEGAR em cima do ataque', () => {
  for (const size of [50, 70, 100, 130]) {
    const { life, mana, move, skills, pick } = layoutButtons(area, () => size);
    assert.ok(life.x < mana.x && mana.x < move.x && move.x < skills.x);
    for (const one of [life, mana, move, skills]) assert.ok(Math.abs(one.y + one.h - 172) < 1e-6);
    assert.ok(pick.y + pick.h < skills.y);
    assert.ok(Math.abs(pick.x + pick.w - (skills.x + skills.w)) < 1e-6);
  }
});

test('ficam juntos em qualquer tamanho, sem se encostar', () => {
  for (const size of [50, 70, 100, 130, 'misturado']) {
    const sizeOf = size === 'misturado' ? at({ skills: 70, move: 110, mana: 70, life: 60 }) : () => size;
    const { life, mana, move, skills } = layoutButtons(area, sizeOf);
    assert.ok(buttonsFit(sizeOf, packButtons(sizeOf)), String(size));
    for (const [one, next] of [[life, mana], [mana, move], [move, skills]]) {
      const gap = next.x - one.x - one.w;
      assert.ok(Math.abs(gap - 4) < 1e-6, `${size}: ${gap}`);
    }
  }
});

test('ao diminuir um, os outros ficam onde estão', () => {
  const places = packButtons(at({}));
  const before = layoutButtons(area, at({}), places);
  for (const id of ids) {
    const sizeOf = at({ [id]: 60 });
    const after = layoutButtons(area, sizeOf, packButtons(sizeOf, places));
    for (const other of ids) if (other !== id) assert.deepEqual(after[other], before[other], `${id} mexeu em ${other}`);
  }
});
