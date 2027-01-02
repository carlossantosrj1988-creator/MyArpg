import test from 'node:test';
import assert from 'node:assert/strict';

// O Health usa duas peças do Phaser; no teste bastam versões mínimas
globalThis.Phaser = {
  Events: { EventEmitter: class { emit() {} on() {} } },
  Math: { Clamp: (value, min, max) => Math.min(Math.max(value, min), max) }
};
const { PlayerStats } = await import('../src/entities/PlayerStats.js');

test('cada nível dá 1 de Vida e 0,5 de Mana, escalados pelos aumentos', () => {
  const stats = new PlayerStats();
  assert.deepEqual([stats.life.maxHp, stats.mana.maxHp], [50, 30]);
  stats.setLevel(2);
  assert.deepEqual([stats.life.maxHp, stats.mana.maxHp], [51, 30.5]);
  stats.setLevel(100);
  assert.deepEqual([stats.life.maxHp, stats.mana.maxHp], [149, 79.5]);
  stats.addModifier({ stat: 'life', kind: 'increased', value: 100 });
  assert.equal(stats.life.maxHp, 298);
});

test('Força e Destreza dão 1 de Defesa e de Evasão a cada 10 pontos', () => {
  const stats = new PlayerStats();
  stats.addModifier({ stat: 'strength', kind: 'flat', value: 100 });
  stats.addModifier({ stat: 'dexterity', kind: 'flat', value: 100 });
  assert.deepEqual([stats.values.defense, stats.values.evasion], [10, 10]);
  assert.deepEqual([stats.values.maxDefense, stats.values.maxEvasion], [21, 21]);
});

test('o mesmo valor de Defesa protege menos a cada nível, até o teto', () => {
  const stats = new PlayerStats();
  stats.addModifier({ stat: 'defense', kind: 'flat', value: 33 });
  assert.equal(stats.values.effectiveDefense, 20);
  stats.setLevel(10);
  assert.equal(stats.values.effectiveDefense, 20);
  stats.setLevel(100);
  assert.equal(stats.values.effectiveDefense, 3.1);
});
