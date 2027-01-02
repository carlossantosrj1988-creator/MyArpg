import test from 'node:test';
import assert from 'node:assert/strict';
import { MobilitySystem } from '../src/systems/MobilitySystem.js';

function setup(option, walls = []) {
  const player = {
    x: 1000, y: 1000, facing: 0, stats: { level: 10 }, moved: null,
    move(direction, multiplier = 1) { this.moved = { ...direction, multiplier }; },
    body: { velocity: null, setVelocity(x, y) { this.velocity = { x, y }; }, reset(x, y) { player.x = x; player.y = y; } }
  };
  const log = [];
  const mobility = new MobilitySystem(player, {
    isSolid: (x, y, r) => walls.some((b) => x > b.left - r && x < b.right + r && y > b.top - r && y < b.bottom + r), protect: (ms) => log.push(['protect', ms]), onEffect: (type) => log.push([type])
  });
  if (option) assert.equal(mobility.choose(option), true);
  return { player, mobility, log };
}

test('só libera no nível 10 e a escolha é permanente', () => {
  const { mobility } = setup();
  mobility.setLevel(9);
  assert.equal(mobility.choose('roll'), false);
  mobility.setLevel(10);
  assert.equal(mobility.choose('voar'), false);
  assert.equal(mobility.choose('roll'), true);
  assert.equal(mobility.choose('sprint'), false);
});

test('rolamento protege pelo tempo da rolagem e entra em recarga', () => {
  const { mobility, player, log } = setup('roll');
  assert.equal(mobility.use({ x: 0, y: 1 }), true);
  assert.deepEqual(log, [['protect', 300], ['roll']]);
  mobility.move({ x: -1, y: 0 });
  assert.equal(Math.round(player.body.velocity.y), 360);
  assert.equal(mobility.use({ x: 1, y: 0 }), false);
  mobility.update(300);
  assert.equal(mobility.isRolling, false);
  mobility.update(9700);
  assert.equal(mobility.canUse(), true);
});

test('teletransporte atravessa parede, mas nunca para dentro dela nem fora do mapa', () => {
  const thin = setup('teleport', [{ left: 1080, right: 1160, top: 900, bottom: 1100 }]);
  assert.equal(thin.mobility.use({ x: 0, y: 0 }), true);
  assert.equal(thin.player.x, 1240);
  const wide = setup('teleport', [{ left: 1100, right: 1400, top: 900, bottom: 1100 }]);
  wide.mobility.use({ x: 1, y: 0 });
  assert.ok(wide.player.x <= 1082 && wide.player.x > 1036);
  const edge = setup('teleport');
  edge.player.x = 2382;
  assert.equal(edge.mobility.use({ x: 1, y: 0 }), false);
  assert.equal(edge.mobility.cooldownRemaining, 0);
});

test('corrida dobra a velocidade e apanhar derruba por 3 segundos', () => {
  const { mobility, player } = setup('sprint');
  assert.equal(mobility.onDamage(), false);
  mobility.use();
  mobility.move({ x: 1, y: 0 });
  assert.equal(player.moved.multiplier, 2);
  assert.equal(mobility.onDamage(), true);
  mobility.move({ x: 1, y: 0 });
  assert.deepEqual(player.moved, { x: 0, y: 0, multiplier: 1 });
  mobility.update(2999);
  assert.equal(mobility.isStunned, true);
  mobility.update(1);
  assert.equal(mobility.isStunned, false);
  assert.equal(mobility.cooldownRemaining, 7000);
});

test('desligar a corrida por conta própria só inicia a recarga', () => {
  const { mobility } = setup('sprint');
  mobility.use();
  assert.equal(mobility.use(), true);
  assert.equal(mobility.sprinting, false);
  assert.equal(mobility.isStunned, false);
  assert.equal(mobility.cooldownRemaining, 10000);
});
