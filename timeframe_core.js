/* Bubinga AI timeframe foundation.
 * This module never fabricates missing OHLC. Sub-minute bars are built only
 * from timestamped live quotes; higher intervals may be aggregated from
 * verified lower-interval OHLC.
 */
(function (root) {
  'use strict';

  function toSeconds(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return NaN;
    return Math.floor(n > 1e12 ? n / 1000 : n);
  }

  function intervalSeconds(value) {
    if (Number.isFinite(Number(value)) && Number(value) > 0) {
      return Math.floor(Number(value));
    }
    const s = String(value == null ? '' : value).trim().toLowerCase();
    const m = s.match(/^(\d{1,4})\s*(s|sec|secs|秒|m|min|mins|分|h|hr|時間)$/i);
    if (!m) return NaN;
    const n = Number(m[1]);
    const unit = m[2].toLowerCase();
    return n * (['s', 'sec', 'secs', '秒'].includes(unit) ? 1 :
      ['h', 'hr', '時間'].includes(unit) ? 3600 : 60);
  }

  function normalizeBars(rows, sourceSeconds) {
    const src = intervalSeconds(sourceSeconds);
    if (!Array.isArray(rows) || !Number.isFinite(src)) return [];
    const map = new Map();
    for (const row of rows) {
      const t = toSeconds(row && (row.t ?? row.time));
      const o = Number(row && (row.o ?? row.open));
      const h = Number(row && (row.h ?? row.high));
      const l = Number(row && (row.l ?? row.low));
      const c = Number(row && (row.c ?? row.close));
      const v = Number(row && (row.v ?? row.volume ?? 0));
      if (![t, o, h, l, c].every(Number.isFinite) || t % src !== 0 ||
          o <= 0 || h < Math.max(o, c) || l > Math.min(o, c) || h < l) continue;
      if (!map.has(t)) map.set(t, { t, o, h, l, c, v: Number.isFinite(v) && v >= 0 ? v : 0 });
    }
    return [...map.values()].sort((a, b) => a.t - b.t);
  }

  function aggregateOHLC(rows, sourceInterval, targetInterval) {
    const src = intervalSeconds(sourceInterval);
    const dst = intervalSeconds(targetInterval);
    if (!Number.isFinite(src) || !Number.isFinite(dst) || dst < src || dst % src !== 0) {
      return { ok: false, reason: 'INVALID_INTERVAL', bars: [] };
    }
    const input = normalizeBars(rows, src);
    if (!input.length) return { ok: false, reason: 'NO_VALID_SOURCE_BARS', bars: [] };
    const groups = new Map();
    for (const b of input) {
      const t = Math.floor(b.t / dst) * dst;
      let g = groups.get(t);
      if (!g) {
        g = { t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v, sourceCount: 0 };
        groups.set(t, g);
      } else {
        g.h = Math.max(g.h, b.h);
        g.l = Math.min(g.l, b.l);
        g.c = b.c;
        g.v += b.v;
      }
      g.sourceCount++;
    }
    const expected = dst / src;
    const bars = [...groups.values()].sort((a, b) => a.t - b.t).map(g => {
      const complete = g.sourceCount === expected;
      return { ...g, complete, expectedSourceCount: expected };
    });
    return { ok: true, sourceSeconds: src, intervalSeconds: dst, bars };
  }

  function buildTickBars(ticks, interval, options) {
    const seconds = intervalSeconds(interval);
    const opts = options || {};
    const minTicks = Math.max(1, Math.floor(Number(opts.minTicks) || 2));
    if (!Number.isFinite(seconds) || seconds >= 60 || !Array.isArray(ticks)) {
      return { ok: false, reason: 'LIVE_SUBMINUTE_TICKS_REQUIRED', bars: [] };
    }
    const sorted = ticks.map(q => ({
      t: toSeconds(q && (q.t ?? q.time ?? q.timestamp)),
      p: Number(q && (q.price ?? q.p ?? q.close))
    })).filter(q => Number.isFinite(q.t) && Number.isFinite(q.p) && q.p > 0)
      .sort((a, b) => a.t - b.t);
    const groups = new Map();
    for (const q of sorted) {
      const t = Math.floor(q.t / seconds) * seconds;
      let g = groups.get(t);
      if (!g) groups.set(t, g = { t, o: q.p, h: q.p, l: q.p, c: q.p, v: 0, tickCount: 0, lastTickAt: q.t });
      g.h = Math.max(g.h, q.p);
      g.l = Math.min(g.l, q.p);
      g.c = q.p;
      g.tickCount++;
      g.lastTickAt = q.t;
    }
    const now = toSeconds(opts.now == null ? Date.now() : opts.now);
    const bars = [...groups.values()].sort((a, b) => a.t - b.t).map(g => ({
      ...g,
      complete: Number.isFinite(now) && now >= g.t + seconds && g.tickCount >= minTicks,
      expectedSourceCount: null
    }));
    return { ok: true, intervalSeconds: seconds, bars };
  }

  const api = Object.freeze({ toSeconds, intervalSeconds, normalizeBars, aggregateOHLC, buildTickBars });
  root.BST_TIMEFRAME_CORE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
