import test from 'node:test';
import assert from 'node:assert/strict';
import { SHEETS, SHEET_SIZE, paintSheets } from '../src/ui/fxSheets.js';

test('a folha dos efeitos cabe, e cada golpe tem todos os quadros', () => {
  const frames = new Map();
  const nothing = new Proxy({}, { get: () => () => {}, set: () => true });
  for (const name of paintSheets(nothing, (frame, x, y, w, h) => { assert.ok(x + w <= SHEET_SIZE.width && y + h <= SHEET_SIZE.height, frame); frames.set(frame, 1); })) assert.ok(SHEETS[name]);
  assert.equal(frames.size, Object.values(SHEETS).reduce((total, { kinds, frames: count }) => total + kinds.length * count, 0));
});

test('runas do feixe: só com carga, e sempre dentro dele', async () => {
  const { drawRunes } = await import('../src/ui/fireRunes.js');
  const draw = (power) => { const dots = []; for (let t = 0; t < 12; t += 0.13) drawRunes((...dot) => dots.push(dot), { t, from: 30, to: 320, power, tall: 8, grain: 2 }); return dots; };
  assert.equal(draw(0).length, 0);
  const full = draw(1);
  assert.ok(full.length > draw(0.3).length && draw(0.3).length > 0);
  for (const [along, side, tone] of full) assert.ok(Number.isFinite(along) && Math.abs(side) < 8 * 2.5 && ['halo', 'ink', 'glow', 'tip', 'ash'].includes(tone));
});
