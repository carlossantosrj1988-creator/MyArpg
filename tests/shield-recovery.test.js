import test from 'node:test';
import assert from 'node:assert/strict';
import { getShieldRecovery } from '../src/systems/EnergyShieldSystem.js';

test('Escudo: nada por 5 s sem apanhar, e depois 10% por segundo', () => {
  let elapsed = 0;
  let shield = 0;
  const run = (ms) => {
    for (let i = 0; i < ms / 50; i++) {
      elapsed += 50;
      shield += getShieldRecovery({ elapsed, delta: 50, maximum: 200, delay: 5000, recovery: 10 });
    }
  };
  run(5000);
  assert.equal(shield, 0);
  run(3000);
  assert.ok(Math.abs(shield - 60) < 1e-6, String(shield));
});
