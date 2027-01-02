import test from 'node:test';
import assert from 'node:assert/strict';
import { DropGenerator } from '../src/systems/DropGenerator.js';
import { CurrencySystem, describeDrop } from '../src/systems/CurrencySystem.js';
import { CURRENCY_TYPES } from '../src/config/currency.js';

function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const generator = new DropGenerator({});
const near = (value, expected, tolerance, label) => assert.ok(Math.abs(value - expected) <= tolerance, `${label}: ${value} (esperado ${expected})`);

test('comum começa seco: 1% no nível 1 e 8% no nível 100', () => {
  const random = seeded(3);
  for (const [level, expected] of [[1, 1], [100, 8]]) {
    let dropped = 0;
    for (let i = 0; i < 50000; i++) if (generator.generate({ level, random }).length) dropped++;
    near(dropped / 500, expected, 0.4, `nível ${level}`);
  }
});

test('mágico e raro soltam dentro da faixa, puxando para o mínimo', () => {
  const random = seeded(4);
  for (const [category, minimum, maximum] of [['magic', 1, 4], ['rare', 2, 5]]) {
    const amounts = Array.from({ length: 4000 }, () => generator.generate({ level: 1, category, random }).length);
    assert.deepEqual([Math.min(...amounts), Math.max(...amounts)], [minimum, maximum]);
    near(amounts.filter((amount) => amount === minimum).length / 40, 53.3, 3, category);
  }
});

test('categorias, níveis mínimos e tier das pedras são respeitados', () => {
  const random = seeded(5);
  const count = { equipment: 0, currency: 0, support: 0, stone: 0 };
  for (let i = 0; i < 40000; i++) count[generator.rollDrop({ level: 100, category: 'common', rarityPercent: 0, random }).kind]++;
  near(count.equipment / 400, 40, 1, 'equipamento');
  near(count.support / 400, 20, 1, 'suporte');
  near(count.currency / 400, 25, 1, 'moeda');
  near(count.stone / 400, 15, 1, 'pedra');
  for (let i = 0; i < 5000; i++) {
    const level = 1 + i % 100;
    const drop = generator.rollDrop({ level, category: 'common', rarityPercent: 250, random });
    if (drop.kind === 'currency') assert.ok(CURRENCY_TYPES.find(({ id }) => id === drop.id).level <= level);
    if (drop.kind === 'stone') assert.ok(level >= 5 && drop.tier >= 1 && drop.tier <= Math.min(20, Math.floor((level - 5) / 4) + 1));
    if (drop.kind === 'equipment') assert.ok(drop.item.itemLevel <= level);
    if (drop.kind !== 'equipment') assert.ok(describeDrop(drop).name);
  }
});

test('bolsa empilha por moeda', () => {
  const bag = new CurrencySystem({});
  for (const drop of [{ kind: 'currency', id: 'spark' }, { kind: 'currency', id: 'spark' }, { kind: 'currency', id: 'undo' }]) bag.add(drop);
  assert.deepEqual(bag.list().map(({ id, amount }) => [id, amount]).sort(), [['spark', 2], ['undo', 1]]);
  assert.equal(bag.spend({ kind: 'currency', id: 'spark' }, 3), false);
  assert.equal(bag.spend({ kind: 'currency', id: 'spark' }, 2), true);
  assert.equal(bag.get({ kind: 'currency', id: 'spark' }), 0);
});

test('a faixa de 0 a 3 é a mesma em todas as fases', () => {
  const random = seeded(8);
  for (const level of [1, 20, 60, 80, 100]) {
    const amounts = Array.from({ length: 3000 }, () => generator.generate({ level, category: 'magic', random }).length);
    assert.deepEqual([Math.min(...amounts), Math.max(...amounts)], [1, 4], `nível ${level}`);
  }
});

test('chefe sempre solta de 1 a 3', () => {
  const generator = new DropGenerator({});
  for (const level of [1, 40, 100]) for (let i = 0; i < 300; i++) {
    const { length } = generator.generate({ level, category: 'unique' });
    assert.ok(length >= 1 && length <= 3, String(length));
  }
});

test('equipamento raro não cai na fase 1, cresce aos poucos e vale inteiro na 30', async () => {
  const { generateItem } = await import('../src/items/generateItem.js');
  const random = seeded(12);
  const rares = (monsterLevel, rarityPercent = 0) => Array.from({ length: 12000 }, () => generateItem({ monsterLevel, monsterCategory: 'rare', rarityPercent, random }).rarity).filter((rarity) => rarity === 'rare').length / 120;
  assert.equal(rares(1, 300), 0);
  assert.equal(rares(2, 300), 0);
  const [middle, full, last] = [rares(30), rares(60), rares(80)];
  near(middle, 10.8, 1.5); near(full, 20, 1.5); near(last, 20, 1.5);
});
