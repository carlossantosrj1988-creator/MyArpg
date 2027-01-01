import test from 'node:test';
import assert from 'node:assert/strict';
import { Vision } from '../src/systems/Vision.js';
import { ALERT } from '../src/config/vision.js';

test('corpo a corpo e à distância enxergam diferente', () => {
  const [melee, ranged] = [new Vision({ attack: 'melee' }), new Vision({ attack: 'ranged' })];
  assert.equal(melee.look(250), null);
  assert.equal(ranged.look(250), 'noticed');
  assert.equal(melee.look(200), 'noticed');
});

test('hit de longe dobra a área, triplica no raro, e acaba', () => {
  const common = new Vision({});
  assert.equal(common.hit(), true);
  assert.equal(common.radius, 400);
  assert.equal(common.look(450, 100), null);
  common.look(450, ALERT.duration);
  assert.equal(common.radius, 200);
  const rare = new Vision({ category: 'rare' });
  rare.hit();
  assert.equal(rare.radius, 600);
  assert.equal(rare.look(600), 'noticed');
  assert.equal(rare.hit(), false); // já sabe quem é
});

test('teto: além dele o hit não acorda ninguém', () => {
  const monster = new Vision({ attack: 'ranged', alert: 3 });
  monster.hit();
  assert.equal(monster.radius, 600);
  assert.equal(monster.look(601), null);
  const boss = new Vision({ boss: {} });
  boss.hit();
  assert.equal(boss.radius, 400);
});

test('passou do teto, desiste, e só percebe de novo na metade dele', () => {
  const boss = new Vision({ boss: {} });
  boss.look(100);
  assert.equal(boss.look(400), null);
  assert.equal(boss.look(401), 'lost');
  assert.equal(boss.look(250), null);
  assert.equal(boss.look(200), 'noticed');
});
