import test from 'node:test';
import assert from 'node:assert/strict';
import { PAD_BUTTONS, STANDARD_PAD, cleanPad, describeLink, findInput, getPad, isDown, sameLink } from '../src/systems/Gamepad.js';

const pad = (down = [], axes = [0, 0, 0, 0]) => ({ connected: true, id: 'Wireless Controller', axes, buttons: Array.from({ length: 18 }, (_, i) => ({ pressed: down.includes(i), value: down.includes(i) ? 1 : 0 })) });

test('acha o botão apertado, e o eixo que andou', () => {
  assert.deepEqual(findInput(pad([2]), [0, 0, 0, 0]), { b: 2 });
  assert.equal(findInput(pad(), [0, 0, 0, 0]), null);
  assert.equal(findInput(pad([], [0.1, 0, 0, 0]), [0, 0, 0, 0]), null);
  assert.deepEqual(findInput(pad([], [0, 0, 0.98, 0]), [0, 0, 0, 0]), { a: 2, from: 0, to: 0.98 });
  assert.deepEqual(findInput(pad([], [0, 0, 0, 1]), [0, 0, 0, -1]), { a: 3, from: -1, to: 1 }); // gatilho num eixo
});

test('sabe se está apertado: botão, analógico, gatilho num eixo e setinhas num eixo só', () => {
  assert.equal(isDown(pad([0]), STANDARD_PAD.cross), true);
  assert.equal(isDown(pad([1]), STANDARD_PAD.cross), false);
  assert.equal(isDown(pad([], [-1, 0, 0, 0]), STANDARD_PAD.leftX), false);
  assert.equal(isDown(pad([], [0, 0, 0, -1]), { a: 3, from: -1, to: 1 }), false);
  const [up, down] = [{ a: 0, from: 1.29, to: -1 }, { a: 0, from: 1.29, to: 0.14 }];
  assert.deepEqual([isDown(pad([], [-1]), up), isDown(pad([], [-1]), down), isDown(pad([], [1.29]), up)], [true, false, false]);
  assert.equal(sameLink(up, down), false);
});

test('sem controle não quebra, e o salvo estranho é ignorado', () => {
  assert.equal(getPad({}), null);
  assert.equal(getPad({ getGamepads: () => [null, null] }), null);
  assert.equal(isDown(null, STANDARD_PAD.cross), false);
  assert.equal(cleanPad('x'), null);
  assert.deepEqual(cleanPad({ cross: { b: 1 }, circle: { b: 'a' }, nada: { b: 3 } }), { cross: { b: 1 } });
  assert.deepEqual(PAD_BUTTONS.map(({ id }) => id).sort(), Object.keys(STANDARD_PAD).sort());
  assert.deepEqual([describeLink({ b: 2 }), describeLink(STANDARD_PAD.leftX), describeLink(null)], ['B2', 'E0+', '-']);
});
