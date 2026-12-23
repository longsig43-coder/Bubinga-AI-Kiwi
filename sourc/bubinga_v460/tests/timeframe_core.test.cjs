'use strict';
const assert = require('node:assert/strict');
const tf = require('../timeframe_core.js');

assert.equal(tf.intervalSeconds('10秒'), 10);
assert.equal(tf.intervalSeconds('5m'), 300);
assert.equal(tf.intervalSeconds('1h'), 3600);

const base = 1_800_000_000 - (1_800_000_000 % 300);
const oneMinute = Array.from({ length: 5 }, (_, i) => ({
  t: base + i * 60, o: 100 + i, h: 102 + i, l: 99 + i, c: 101 + i, v: 2
}));
const five = tf.aggregateOHLC(oneMinute, '1m', '5m');
assert.equal(five.ok, true);
assert.equal(five.bars.length, 1);
assert.equal(five.bars[0].o, 100);
assert.equal(five.bars[0].c, 105);
assert.equal(five.bars[0].h, 106);
assert.equal(five.bars[0].l, 99);
assert.equal(five.bars[0].v, 10);
assert.equal(five.bars[0].complete, true);

const partial = tf.aggregateOHLC(oneMinute.slice(0, 3), '1m', '5m');
assert.equal(partial.bars[0].complete, false);
assert.equal(tf.aggregateOHLC(oneMinute, '1m', '10s').ok, false);

const ticks = [
  { t: base + 1, price: 100 }, { t: base + 4, price: 102 },
  { t: base + 7, price: 99 }, { t: base + 11, price: 101 }
];
const ten = tf.buildTickBars(ticks, '10s', { now: base + 30, minTicks: 2 });
assert.equal(ten.ok, true);
assert.equal(ten.bars.length, 2);
assert.equal(ten.bars[0].complete, true);
assert.equal(ten.bars[0].o, 100);
assert.equal(ten.bars[0].h, 102);
assert.equal(ten.bars[0].l, 99);
assert.equal(ten.bars[0].c, 99);
assert.equal(ten.bars[1].complete, false);

console.log('timeframe_core: all tests passed');
