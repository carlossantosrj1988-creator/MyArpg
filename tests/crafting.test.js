import test from 'node:test';
import assert from 'node:assert/strict';
import { canCraft, craft } from '../src/items/crafting.js';
import { generateItem } from '../src/items/generateItem.js';
import { describeMod } from '../src/items/itemStats.js';
import { ITEM_AFFIXES } from '../src/config/items/affixes.js';

const make = (rarity, item = 'ring') => {
  const made = generateItem({ monsterLevel: 90, force: { item, rarity } });
  made.identified = true;
  return made;
};
const until = (rarity, amount) => { for (;;) { const item = make(rarity); if (item.affixes.length === amount) return item; } };
const count = (item, kind) => item.affixes.filter((affix) => affix.kind === kind).length;
const valid = (item) => {
  const limit = { normal: 0, magic: 1, rare: 2 }[item.rarity];
  assert.ok(count(item, 'prefix') <= limit && count(item, 'suffix') <= limit);
  assert.equal(new Set(item.affixes.map((affix) => affix.group)).size, item.affixes.length);
};

test('Faísca, Sobrecarga e Formatação trocam a cor', () => {
  for (let i = 0; i < 300; i++) {
    const item = make('normal');
    craft(item, i % 2 ? 'spark' : 'overload');
    assert.equal(item.rarity, i % 2 ? 'magic' : 'rare');
    assert.ok(item.affixes.length >= (i % 2 ? 1 : 2) && item.identified);
    valid(item);
    craft(item, 'format');
    assert.deepEqual([item.rarity, item.affixes.length], ['normal', 0]);
  }
});

test('Módulo Extra, Upgrade e Núcleo Puro somam um afixo sem mexer nos outros', () => {
  for (let i = 0; i < 200; i++) {
    const item = until('magic', 1);
    const first = item.affixes[0];
    craft(item, 'extra-module');
    assert.equal(item.affixes.length, 2);
    assert.equal(canCraft(item, 'extra-module'), false);
    craft(item, 'upgrade');
    assert.deepEqual([item.rarity, item.affixes.length], ['rare', 3]);
    craft(item, 'pure-core');
    assert.equal(item.affixes.length, 4);
    assert.equal(canCraft(item, 'pure-core'), false);
    assert.equal(item.affixes[0], first);
    valid(item);
  }
});

test('Apagador tira um, e Calibrador muda só os números, dentro do tier', () => {
  const item = until('rare', 4);
  craft(item, 'eraser');
  assert.equal(item.affixes.length, 3);
  const names = item.affixes.map((affix) => [affix.id, affix.tier].join());
  for (let i = 0; i < 100; i++) craft(item, 'calibrator');
  assert.deepEqual(item.affixes.map((affix) => [affix.id, affix.tier].join()), names);
  for (const affix of item.affixes) {
    const { hit, tiers } = ITEM_AFFIXES.find((entry) => entry.id === affix.id);
    const { values } = tiers.find((entry) => entry.tier === affix.tier);
    (hit ? values : [values]).forEach(([min, max], index) => assert.ok(affix.values[index] >= min && affix.values[index] <= max));
  }
});

test('moeda errada, item não identificado e item infectado são recusados', () => {
  assert.equal(craft(make('normal'), 'restart'), false);
  assert.equal(craft(make('rare'), 'spark'), false);
  assert.equal(craft(make('rare'), 'undo'), false);
  const hidden = make('rare');
  hidden.identified = false;
  assert.equal(canCraft(hidden, 'short-circuit'), false);
});

test('Vírus no item: os seis resultados, na proporção, e o item trava', () => {
  const messages = {};
  const total = 6000;
  for (let i = 0; i < total; i++) {
    const item = make('rare', ['ring', 'sword', 'chest', 'staff', 'pistol', 'belt'][i % 6]);
    const before = JSON.parse(JSON.stringify(item));
    const message = craft(item, 'virus');
    messages[message.replace(/(forte|fraco)/, '')] = (messages[message.replace(/(forte|fraco)/, '')] ?? 0) + 1;
    assert.ok(item.corrupted && !canCraft(item, 'short-circuit') && !canCraft(item, 'virus'));
    assert.ok(!/undefined|[{}]/.test([...item.implicits, ...item.affixes].map(describeMod).join()));
    for (const affix of item.affixes) assert.ok(affix.values.every((value) => value > 0));
    const changed = item.affixes.filter((affix, k) => JSON.stringify(affix) !== JSON.stringify(before.affixes[k])).length;
    if (/tier|20%/.test(message)) assert.equal(changed, 1, message); // mexe num afixo só
    if (/limite/.test(message)) assert.equal(item.affixes.length, before.affixes.length + 1);
    if (/não devia/.test(message)) assert.ok(item.implicits.at(-1).virus && item.implicits.length === before.implicits.length + 1);
  }
  const share = Object.entries(messages).map(([text, amount]) => [text, amount / total]);
  assert.equal(share.length, 6, JSON.stringify(messages));
  for (const [text, want] of [['desceu', 0.25], ['subiu', 0.2], ['todos', 0.2], ['20%', 0.15], ['devia', 0.12], ['limite', 0.08]]) {
    const [, got] = share.find(([message]) => message.includes(text));
    assert.ok(Math.abs(got - want) < 0.06, `${text} ${got}`);
  }
});

test('Vírus: 30 de Força vira 36 ou 24, e um número pequeno anda 1', () => {
  const seen = new Set();
  for (let i = 0; i < 3000; i++) {
    const item = make('normal');
    item.rarity = 'magic';
    const { id, kind, group, stat } = ITEM_AFFIXES.find((entry) => entry.item === 'ring' && entry.stat === 'strength');
    item.affixes = [{ id, kind, group, stat, tier: 1, ilv: 71, values: [30] }];
    if (/20%/.test(craft(item, 'virus'))) seen.add(item.affixes[0].values[0]);
  }
  assert.deepEqual([...seen].sort(), [24, 36]);
});
