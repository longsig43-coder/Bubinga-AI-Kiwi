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

// The Bubinga feed supplies Unix milliseconds; the core must normalize them
// without losing the sub-minute candle boundaries.
const ticksMs = ticks.map(q => ({ t: (base + (q.t - base)) * 1000, price: q.price }));
const tenMs = tf.buildTickBars(ticksMs, '10s', { now: (base + 30) * 1000, minTicks: 2 });
assert.equal(tenMs.ok, true);
assert.equal(tenMs.bars[0].t, base);
assert.equal(tenMs.bars[0].c, 99);

// A missing one-minute source candle must never be labelled a complete 5m bar.
const withGap = [oneMinute[0], oneMinute[1], oneMinute[3], oneMinute[4]];
const gapResult = tf.aggregateOHLC(withGap, '1m', '5m');
assert.equal(gapResult.bars[0].complete, false);

// The AI evaluator must accept the actual candle interval and calculate
// entry/expiry timestamps in that interval, not silently fall back to 1m.
const ai = require('../ai_core.js');
for (const stepMs of [10_000, 300_000]) {
  let price = 100;
  const bars = Array.from({ length: 240 }, (_, i) => {
    const open = price;
    price += Math.sin(i / 7) * 0.08 + Math.cos(i / 13) * 0.025;
    return {
      t: 1_800_000_000_000 - (1_800_000_000_000 % stepMs) - 240 * stepMs + i * stepMs,
      o: open, h: Math.max(open, price) + 0.03,
      l: Math.min(open, price) - 0.03, c: price
    };
  });
  const last = bars[bars.length - 1];
  const result = ai.evaluate(bars, {
    now: last.t + stepMs + 1000,
    horizon: 3,
    intervalSeconds: stepMs / 1000,
    strategy: 'ensemble',
    strict: false,
    gate: false
  });
  assert.equal(result.intervalSeconds, stepMs / 1000);
  assert.equal(result.asOf, last.t);
  assert.equal(result.entryAt, last.t + stepMs);
  assert.equal(result.expiryAt - result.entryAt, 3 * stepMs);
}

console.log('timeframe_core: all tests passed');
