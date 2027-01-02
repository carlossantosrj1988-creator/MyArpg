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

const { PAD_ACTIONS, PAD_SIGNS, cleanPadMap, swapPad } = await import('../src/config/padActions.js');
const { pickNext } = await import('../src/ui/padHandlers.js');

test('trocar botão: quem usava ele fica com o antigo, e mapa estranho volta ao padrão', () => {
  const map = cleanPadMap(null);
  assert.deepEqual([map.attack, map.pick, map.move, map.life, map.tree], ['square', 'cross', 'circle', 'l1', 'l2']);
  const next = swapPad(map, 'attack', 'cross');
  assert.deepEqual([next.attack, next.pick], ['cross', 'square']);
  assert.equal(swapPad(map, 'attack', 'r2').attack, 'r2');
  assert.deepEqual(cleanPadMap(next), next);
  assert.deepEqual(cleanPadMap({ ...map, attack: 'cross' }), map); // repetido
  assert.deepEqual(cleanPadMap({ attack: 'x' }), map);
  const { map: r2, ...old } = next; // salvo antes de existir o mapa: a troca dele fica, e o mapa entra
  assert.equal(r2, 'r2');
  assert.deepEqual(cleanPadMap(old), next);
  assert.equal(new Set(Object.values(cleanPadMap({ ...old, tree: 'r2' }))).size, Object.keys(map).length);
  for (const { button } of PAD_ACTIONS) assert.ok(PAD_SIGNS[button], button);
});

test('a setinha vai para o mais perto naquele sentido', () => {
  const box = (x, y) => ({ x, y, w: 20, h: 10 });
  const grid = [box(0, 0), box(30, 0), box(60, 0), box(0, 20), box(30, 20)];
  assert.equal(pickNext(grid[0], grid, 1, 0), grid[1]);
  assert.equal(pickNext(grid[1], grid, 0, 1), grid[4]);
  assert.equal(pickNext(grid[4], grid, -1, 0), grid[3]);
  assert.equal(pickNext(grid[2], grid, 1, 0), null);
  assert.equal(pickNext(grid[2], grid, 0, 1), grid[4]); // não há nada embaixo: vale o da diagonal
});

test('na árvore, a setinha respeita a direção antes da distância, e tem diagonal', async () => {
  const { pickNode } = await import('../src/ui/padHandlers.js');
  const at = (id, x, y) => ({ id, x, y });
  const from = at('meio', 0, 0), ahead = at('frente', 200, 10), beside = at('lado', 60, 55), corner = at('canto', 100, -100), low = at('baixo', 0, 90);
  const all = [from, ahead, beside, corner, low];
  assert.equal(pickNode(from, all, 1, 0), ahead); // o do lado está mais perto, mas não é para lá
  assert.equal(pickNode(from, all, 1, 0, new Set(['lado'])), ahead); // nem ligado ele passa na frente
  assert.equal(pickNode(from, all, 1, -1), corner);
  assert.equal(pickNode(from, all, 0, 1), low);
  assert.equal(pickNode(from, [from, beside], 1, 0), beside); // sem ninguém na frente, abre o leque
  assert.equal(pickNode(from, all, -1, 0), null);
});
