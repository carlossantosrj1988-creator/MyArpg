import test from 'node:test';
import assert from 'node:assert/strict';
import { VirtualJoystick } from '../src/ui/VirtualJoystick.js';

test('direcional: velocidade cheia com o dedo perto ou longe do centro', () => {
  const quiet = { on() {}, once() {}, off() {} };
  const stick = new VirtualJoystick({ input: quiet, game: { events: quiet }, scale: { ...quiet, width: 800 }, events: quiet });
  stick.start({ id: 1, x: 100, y: 200 });
  for (const distance of [12, 30, 60, 300]) {
    stick.move({ id: 1, x: 100 + distance * 0.6, y: 200 - distance * 0.8 });
    assert.ok(Math.abs(Math.hypot(stick.value.x, stick.value.y) - 1) < 1e-9, String(distance));
    assert.ok(Math.abs(stick.value.x - 0.6) < 1e-9);
  }
  stick.move({ id: 1, x: 103, y: 200 }); // tremida no centro não anda
  assert.deepEqual(stick.value, { x: 0, y: 0 });
});
