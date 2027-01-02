import test from 'node:test';
import assert from 'node:assert/strict';
import { SHEETS, SHEET_SIZE, paintSheets } from '../src/ui/fxSheets.js';

test('a folha dos efeitos cabe, e cada golpe tem todos os quadros', () => {
  const frames = new Map();
  const nothing = new Proxy({}, { get: () => () => {}, set: () => true });
  for (const name of paintSheets(nothing, (frame, x, y, w, h) => { assert.ok(x + w <= SHEET_SIZE.width && y + h <= SHEET_SIZE.height, frame); frames.set(frame, 1); })) assert.ok(SHEETS[name]);
  assert.equal(frames.size, Object.values(SHEETS).reduce((total, { kinds, frames: count }) => total + kinds.length * count, 0));
});
