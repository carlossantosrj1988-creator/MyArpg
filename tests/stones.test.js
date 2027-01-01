import test from 'node:test';
import assert from 'node:assert/strict';
import { PhaseStoneSystem, StoneStash, makeStone } from '../src/systems/PhaseStoneSystem.js';

const fill = (bag, amount, stone = { id: 'phase', tier: 3 }) => { for (let i = 0; i < amount; i++) bag.add(makeStone(stone)); };

test('o personagem carrega só 20 pedras', () => {
  const bag = new PhaseStoneSystem({});
  fill(bag, 20);
  assert.equal(bag.add(makeStone({ id: 'boss', tier: 1 })), false);
  assert.equal(bag.items.length, 20);
});

test('o baú guarda 20 por tier, com os 4 tipos juntos', () => {
  const bag = new PhaseStoneSystem({});
  const stash = new StoneStash({ items: [], bag });
  fill(bag, 15); fill(bag, 5, { id: 'boss', tier: 3 });
  assert.equal(stash.storeAll(), 0);
  fill(bag, 1); fill(bag, 1, { id: 'phase', tier: 4 });
  assert.equal(stash.storeAll(), 1); // o T3 está cheio; o T4 entrou
  assert.deepEqual([stash.getTier(3).length, stash.getTier(4).length, bag.items.length], [20, 1, 1]);
  assert.ok(stash.take(stash.getTier(4)[0]));
  fill(bag, 18);
  assert.equal(stash.take(stash.getTier(3)[0]), false); // já carrega 20
  assert.equal(stash.getTier(3).length, 20);
});

test('3 iguais viram 1 do tier seguinte; tipo diferente e T20 não', () => {
  const bag = new PhaseStoneSystem({});
  fill(bag, 2); fill(bag, 1, { id: 'boss', tier: 3 });
  assert.equal(bag.combine(bag.items[0]), null);
  fill(bag, 1);
  const made = bag.combine(bag.items.find(({ id }) => id === 'phase'));
  assert.deepEqual([made.id, made.tier, bag.items.length], ['phase', 4, 2]);
  const top = new PhaseStoneSystem({});
  fill(top, 3, { id: 'phase', tier: 20 });
  assert.equal(top.combine(top.items[0]), null);
});

test('pedras antigas, empilhadas na bolsa, viram peças soltas', () => {
  const bag = new PhaseStoneSystem({});
  const currency = new Map([['currency:spark', 2], ['stone:phase:3', 2], ['stone:boss:7', 1]]);
  bag.load(undefined, currency);
  assert.deepEqual(bag.items.map(({ id, tier }) => [id, tier]), [['boss', 7], ['phase', 3], ['phase', 3]]);
  assert.deepEqual([...currency.keys()], ['currency:spark']);
});

test('cada modo tem o encaixe dele, e só a pedra dele entra', async () => {
  const { STONE_SOCKETS, STONE_TYPES } = await import('../src/config/phaseStones.js');
  const { MODES } = await import('../src/config/stages.js');
  assert.deepEqual(MODES.map(({ id }) => STONE_SOCKETS[id].stone).sort(), STONE_TYPES.map(({ id }) => id).sort());
  const { StoneSocket } = await import('../src/title/StoneSocket.js');
  const bag = new PhaseStoneSystem({});
  fill(bag, 2); fill(bag, 1, { id: 'boss', tier: 9 });
  const pen = { id: 'stage', sound: { tap() {}, swap() {} } };
  const socket = new StoneSocket(pen, bag);
  socket.arrange({ x: 0, y: 20, w: 200, h: 100 }, { x: 0, y: 20, w: 300, h: 150 });
  const middle = ({ x, y, w, h }) => [x + w / 2, y + h / 2];
  assert.equal(socket.fitting.length, 2);
  socket.touch(...middle(socket.box)); socket.touch(...middle(socket.cell(1)));
  assert.equal(socket.stone, socket.fitting[1]);
  pen.id = 'boss'; // outro modo, outro encaixe
  assert.equal(socket.stone, null);
  assert.deepEqual(socket.fitting.map(({ tier }) => tier), [9]);
  pen.id = 'stage';
  socket.touch(...middle(socket.box)); socket.touch(...middle(socket.remove));
  assert.equal(socket.stone, null);
});
