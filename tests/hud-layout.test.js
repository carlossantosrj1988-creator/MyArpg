import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutButtons, buttonFits, HUD_BUTTONS } from '../src/ui/hudLayout.js';

const area = { left: 4, top: 4, right: 395, bottom: 180 };
const ids = Object.keys(HUD_BUTTONS);
const small = { left: 4, top: 4, right: 365, bottom: 156 };

test('mudar um botão não mexe em nenhum outro', () => {
  const normal = layoutButtons(area, () => 100);
  for (const id of ids) for (const size of [50, 160]) {
    const spots = layoutButtons(area, (one) => (one === id ? size : 100));
    for (const other of ids) if (other !== id) assert.deepEqual(spots[other], normal[other], `${id} mexeu em ${other}`);
  }
});

test('no tamanho normal ninguém se encosta, e dá para crescer antes do limite', () => {
  for (const id of ids) {
    assert.ok(buttonFits(id, () => 100), id);
    assert.ok(buttonFits(id, (one) => (one === id ? 120 : 100)), `${id} não cresce`);
    assert.ok(buttonFits(id, (one) => (one === id ? 100 : 50)), id);
  }
});

test('nenhum tamanho sai da tela', () => {
  for (const place of [area, small]) for (const size of [50, 100, 160]) {
    const spots = layoutButtons(place, () => size);
    for (const id of ids) {
      const { x, y, w, h } = spots[id];
      assert.ok(x >= 0 && y >= 0 && x + w <= place.right + 13 && y + h <= place.bottom, `${id} ${size}`);
      if (size <= 100) assert.ok(x + w <= place.right + 0.01, id);
    }
  }
});
