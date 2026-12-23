'use strict';
const assert = require('node:assert/strict');
const api = require('../signal_monitor_core.js');

const monitor = api.create({ now: 1_800_000_000_000 });
const stepMs = 10_000;
const slot1 = 1_800_000_000_000 - (1_800_000_000_000 % stepMs) + stepMs;
const makeBars = end => {
  const out = [];
  for (let t = slot1 - 20 * stepMs; t <= end; t += stepMs) {
    const p = 100 + Math.sin((t - slot1) / stepMs / 4) * 0.2;
    out.push({ t, o: p, h: p + 0.05, l: p - 0.05, c: p + 0.01 });
  }
  return out;
};
const resultAt = (slot, asOf) => ({
  horizon: 1,
  intervalSeconds: 10,
  asOf,
  entryAt: slot,
  expiryAt: slot + stepMs,
  stage: 'READY',
  signal: 'HIGH',
  pred: { candidate: 'HIGH', weightedScore: 5, highScore: 6, lowScore: 1, votes: {} },
  checks: { data: true, news: true, model: true, timing: true }
});

const firstNow = slot1 + 1000;
monitor.observe({
  symbol: 'TEST/TEST',
  assetId: '123',
  horizon: 1,
  intervalSeconds: 10,
  result: resultAt(slot1, slot1 - stepMs),
  bars: makeBars(slot1 - stepMs),
  now: firstNow,
  allowed: true,
  dataValid: true
});

const slot2 = slot1 + stepMs;
const second = monitor.observe({
  symbol: 'TEST/TEST',
  assetId: '123',
  horizon: 1,
  intervalSeconds: 10,
  result: resultAt(slot2, slot2 - stepMs),
  bars: makeBars(slot2),
  now: slot2 + 1000,
  allowed: true,
  dataValid: true
});
assert.equal(second.newRecords.length, 1);
assert.equal(second.newRecords[0].intervalSeconds, 10);
assert.equal(second.newRecords[0].entryAt, slot2);

const settled = monitor.observe({
  symbol: 'TEST/TEST',
  assetId: '123',
  horizon: 1,
  intervalSeconds: 10,
  result: null,
  bars: makeBars(slot2),
  now: slot2 + stepMs + 1000,
  dataValid: true
});
assert.equal(settled.settledRecords.length, 1);
assert.equal(settled.settledRecords[0].intervalSeconds, 10);
assert.ok(['WIN', 'LOSS', 'TIE'].includes(settled.settledRecords[0].result));
assert.equal(monitor.snapshot({ intervalSeconds: 10 }).records.length, 1);

// Existing v1 minute records remain importable and are upgraded to the
// timeframe-aware v2 identity without losing their historical outcomes.
const legacyNow = slot2 + stepMs + 2000;
const legacyEntry = Math.floor((legacyNow - 120_000) / 60_000) * 60_000;
const legacyRecord = {
  id: 'TEST/TEST|123|1|' + legacyEntry,
  symbol: 'TEST/TEST',
  assetId: '123',
  horizon: 1,
  direction: 'HIGH',
  weightedScore: 5,
  agreement: 4,
  asOf: legacyEntry - 60_000,
  entryAt: legacyEntry,
  expiryAt: legacyEntry + 60_000,
  entry: 100,
  exit: 101,
  detectedAt: legacyEntry + 1000,
  settledAt: legacyEntry + 60_000,
  result: 'WIN',
  source: 'legacy-v1',
  reason: 'legacy minute result'
};
const legacyMonitor = api.create({ now: legacyNow });
const migration = legacyMonitor.restoreState({
  schemaVersion: 1,
  methodId: 'bubinga-ensemble-minute-reference-v1',
  records: [legacyRecord]
}, { now: legacyNow });
assert.equal(migration.restored, 1);
assert.equal(legacyMonitor.snapshot({ intervalSeconds: 60 }).records.length, 1);
console.log('signal_monitor_interval: all tests passed');
