'use strict';
const assert = require('node:assert/strict');
const ai = require('../ai_core.js');

for (const stepMs of [10_000, 60_000, 300_000]) {
  let price = 100;
  const bars = Array.from({ length: 240 }, (_, i) => {
    const open = price;
    price += Math.sin(i / 7) * 0.08 + Math.cos(i / 13) * 0.025;
    return {
      t: 1_800_000_000_000 - (1_800_000_000_000 % stepMs) - 240 * stepMs + i * stepMs,
      o: open,
      h: Math.max(open, price) + 0.03,
      l: Math.min(open, price) - 0.03,
      c: price
    };
  });
  const last = bars.at(-1);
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
  const latest = result.series.at(-1);
  assert.ok(Number.isFinite(latest.bb1Upper) && Number.isFinite(latest.bb1Lower));
  assert.ok(latest.bb1Upper > latest.ma20 && latest.bb1Lower < latest.ma20);
}

console.log('ai_interval: all tests passed');
