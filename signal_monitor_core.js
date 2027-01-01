/* Bubinga signal monitor v1.2.0: 17-method append-only, observed-live signal research.
 * This module reads already evaluated signals. It never places an order.
 * Reference prices are minute OHLC opens/closes, never broker fills.
 */
(function (root) {
  'use strict';
  const STEP = 60000, SCHEMA = 2, VERSION = '1.3.0';
  const DIRECTIONS = new Set(['HIGH', 'LOW']);
  const RESULTS = new Set(['PENDING', 'WIN', 'LOSS', 'TIE', 'MISSING']);
  const METHODS = ['RCI・DMI', 'kNN類似', '順張り', '高安突破', 'BB反発', 'MA反発', '足の勢い', 'ストキャス・一目', 'Supertrend', 'EMAリボン', 'トレンドゾーン', 'BBスクイーズ突破', 'RSIレジーム', '3分足トレンド', '5分足トレンド', '市場構造', 'RSIダイバージェンス'];
  const copy = value => JSON.parse(JSON.stringify(value));
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const positive = value => finite(value) && value > 0;
  const minute = (value, stepMs = STEP) => Math.floor(value / stepMs) * stepMs;
  const text = value => String(value == null ? '' : value).slice(0, 300);
  function canonicalSymbol(value) {
    return text(value).normalize('NFKC').trim().toUpperCase()
      .replace(/\s*\/\s*/g, '/').replace(/\s*\(\s*OTC\s*\)\s*$/, ' (OTC)').replace(/\s+/g, ' ');
  }
  function identity(symbol, assetId, horizon, intervalSeconds = 60) {
    return canonicalSymbol(symbol) + '|' + text(assetId).trim() + '|' + Number(horizon) + '|' + Number(intervalSeconds);
  }
  function recordId(symbol, assetId, horizon, entryAt, intervalSeconds = 60) {
    return identity(symbol, assetId, horizon, intervalSeconds) + '|' + entryAt;
  }
  function validIdentity(symbol, assetId, horizon) {
    return !!symbol && symbol.length <= 60 && /^[0-9]{1,12}$/.test(assetId) && [1, 3, 5].includes(horizon);
  }
  function strongDetails(pred, direction) {
    const score = finite(pred && pred.weightedScore) ? pred.weightedScore : null;
    const highScore = finite(pred && pred.highScore) ? pred.highScore : 0;
    const lowScore = finite(pred && pred.lowScore) ? pred.lowScore : 0;
    const votes = (pred && pred.votes) || {};
    const effectiveDir = DIRECTIONS.has(direction) ? direction : (score > 0 ? 'HIGH' : score < 0 ? 'LOW' : 'WAIT');
    const agreement = DIRECTIONS.has(effectiveDir) ? METHODS.filter(name => votes[name] === effectiveDir).length : 0;
    const absScore = score !== null ? Math.abs(score) : 0;
    const aligned = DIRECTIONS.has(direction) && (direction === 'HIGH' ? score > 0 : score < 0);
    const strong = aligned && absScore >= 4.0 && agreement >= 4;
    const medium = aligned && !strong && absScore >= 1.35 && agreement >= 3;
    const level = strong ? 'STRONG' : medium ? 'MEDIUM' : 'NONE';
    const levelLabel = strong ? '強' : medium ? '中' : '待機';
    const totalWeight = Math.max(1, highScore + lowScore);
    const ratio = effectiveDir === 'HIGH' ? highScore / totalWeight : effectiveDir === 'LOW' ? lowScore / totalWeight : 0.5;
    const confidencePct = finite(pred && pred.confidencePct)
      ? pred.confidencePct
      : null;
    return { weightedScore: score, agreement: agreement, strong: strong, medium: medium, level: level, levelLabel: levelLabel, confidencePct: confidencePct };
  }
  function normalizeBars(rows, now, stepMs = STEP) {
    if (!Array.isArray(rows) || rows.length > 20000) return { ok: false, reason: 'ローソク足の形式が不正です', bars: new Map() };
    const bars = new Map(), current = minute(now, stepMs);
    for (const source of rows) {
      if (!source || typeof source !== 'object') return { ok: false, reason: 'ローソク足の行が不正です', bars: new Map() };
      const b = { t: source.t, o: source.o, h: source.h, l: source.l, c: source.c };
      if (!Object.values(b).every(finite) || !positive(b.t) || b.t % stepMs !== 0 || b.t > current ||
          !positive(b.l) || b.h < Math.max(b.o, b.c) || b.l > Math.min(b.o, b.c) || b.h < b.l) {
        return { ok: false, reason: '時刻・OHLCが不正、または未来の足です', bars: new Map() };
      }
      const previous = bars.get(b.t);
      if (previous && (previous.o !== b.o || previous.h !== b.h || previous.l !== b.l || previous.c !== b.c)) {
        return { ok: false, reason: '同じ時刻のローソク足が競合しています', bars: new Map() };
      }
      bars.set(b.t, b);
    }
    return { ok: true, reason: '', bars: bars };
  }
  function summarize(records) {
    const stats = { total: records.length, pending: 0, missing: 0, wins: 0, losses: 0, ties: 0, resolved: 0, winRate: null, decisiveRate: null };
    for (const record of records) {
      if (record.result === 'PENDING') stats.pending++;
      else if (record.result === 'MISSING') stats.missing++;
      else if (record.result === 'WIN') stats.wins++;
      else if (record.result === 'LOSS') stats.losses++;
      else if (record.result === 'TIE') stats.ties++;
    }
    stats.resolved = stats.wins + stats.losses + stats.ties;
    stats.winRate = stats.resolved ? stats.wins / stats.resolved : null;
    stats.decisiveRate = stats.wins + stats.losses ? stats.wins / (stats.wins + stats.losses) : null;
    return stats;
  }
  function create(options) {
    options = options || {};
    const maxRecords = Math.max(50, Math.min(5000, Math.floor(Number(options.maxRecords) || 1000)));
    const entryWindowMs = 10000, settlementGraceMs = 90000, observationGapMs = 90000;
    const channels = new Map(), records = new Map();
    let activeKey = '', updatedAt = finite(options.now) ? options.now : Date.now();
    const meta = {
      version: VERSION, strategy: '17手法総合（既存8手法＋追加5指標＋上位足・市場構造・RSIダイバージェンス）', methodId: 'bubinga-ensemble-timeframe-reference-v2',
      method: '記録時に取得済みの開始1分足の始値から、設定した1・3・5分後の確定足終値までを比較するサイン検証。実際の約定・取引成績ではありません。',
      strongRule: '中シグナル：スコア差1.35以上・3票一致 / 強シグナル：スコア差4.0以上・4票一致。勝つ確率を示す値ではありません。',
      lossGuardRule: '連敗による自動停止は無効。連敗数は表示・記録のみ。',
      winRateRule: 'WIN ÷ (WIN + LOSS + TIE)。PENDINGとMISSINGは分母から除外。同値は別件数で表示します。',
      missingRule: '判定期限の90秒後までに同じ銘柄・IDの必要な確定足を確認できなかった記録はMISSINGで確定します。後から結果を補完しません。',
      initializationRule: '開始・銘柄変更・判定時間変更・再開時の最新確定足を基準にし、次の足の確定から新規記録します。',
      entryWindowMs: entryWindowMs, settlementGraceMs: settlementGraceMs, maxRecords: maxRecords
    };
    function clock(value) { return finite(value) && value > 0 ? value : Date.now(); }
    function getLossGuard(now) {
      const settled = Array.from(records.values())
        .filter(r => ['WIN', 'LOSS', 'TIE', 'MISSING'].includes(r.result))
        .sort((a, b) => (b.settledAt || b.expiryAt) - (a.settledAt || a.expiryAt));
      let streak = 0;
      for (const r of settled) {
        if (r.result === 'LOSS') streak++;
        else break;
      }
      // Loss streaks remain visible for statistics, but never suspend or delay signals.
      return { locked: false, enabled: false, consecutiveLosses: streak, remainingMs: 0, unlockAt: null };
    }
    function trimRecords() {
      if (records.size <= maxRecords) return;
      const ordered = Array.from(records.values()).sort((a, b) => a.detectedAt - b.detectedAt);
      for (const record of ordered) {
        if (records.size <= maxRecords) break;
        if (record.result !== 'PENDING') records.delete(record.id);
      }
      // A five-minute observation cannot normally fill the capacity with pending
      // records. Bound even a malformed/imported payload without inventing results.
      for (const record of ordered) {
        if (records.size <= maxRecords) break;
        records.delete(record.id);
      }
    }
    function settleFor(symbol, assetId, normalized, dataValid, now, settledRecords, intervalSeconds = 60) {
      let changed = false;
      for (const record of records.values()) {
        if (record.result !== 'PENDING') continue;
        if (Number(record.intervalSeconds || 60) !== Number(intervalSeconds)) continue;
        const stepMs = Number(record.intervalSeconds || 60) * 1000;
        if (now >= record.expiryAt + settlementGraceMs) {
          record.result = 'MISSING'; record.settledAt = now;
          record.reason = '期限内に同じ銘柄・IDの必要な確定足を確認できませんでした';
          settledRecords.push(copy(record)); changed = true; continue;
        }
        if (!dataValid || !normalized.ok || record.symbol !== symbol || record.assetId !== assetId || now < record.expiryAt) continue;
        const exitAt = record.expiryAt - stepMs, exit = normalized.bars.get(exitAt);
        if (!exit || exit.t + stepMs > now) continue;
        let complete = true;
        for (let t = record.entryAt; t <= exitAt; t += stepMs) if (!normalized.bars.has(t)) { complete = false; break; }
        if (!complete) continue;
        record.exit = exit.c; record.settledAt = now;
        const difference = exit.c - record.entry;
        record.result = difference === 0 ? 'TIE' : ((record.direction === 'HIGH' && difference > 0) || (record.direction === 'LOW' && difference < 0)) ? 'WIN' : 'LOSS';
        record.reason = '保存した基準始値と、判定時刻の確定足終値を比較';
        settledRecords.push(copy(record)); changed = true;
      }
      return changed;
    }
    function stateCopy(channel, now) {
      if (!channel) return null;
      const state = copy(channel.state);
      const stepMs = Number(state.intervalSeconds || 60) * 1000;
      state.nextCloseAt = minute(now, stepMs) + stepMs;
      state.countdownMs = Math.max(0, state.nextCloseAt - now);
      if (state.phase === 'ENTRY' && now > state.entryAt + entryWindowMs) {
        // Keep the last confirmed direction visible after the short entry window.
        // The phase changes to STANDBY so the UI does not imply that entry is still open.
        state.phase = 'STANDBY';
        state.reason = '直前シグナルを保持中／この足の新規エントリー受付時間は終了';
      }
      if (now - state.updatedAt > observationGapMs) {
        // A feed gap must not erase the last known direction. HOLD communicates
        // that freshness is lost while direction/latestId remain available as context.
        state.phase = 'HOLD'; state.reason = '監視データの更新待ち／直前シグナルは参考表示';
      }
      return state;
    }
    function updateState(channel, state) {
      const before = JSON.stringify(channel.state);
      channel.state = state;
      return before !== JSON.stringify(state);
    }
    function observedTail(bars, asOf, stepMs = STEP) {
      const tail = [];
      for (let t = asOf; tail.length < 200 && bars.has(t); t -= stepMs) tail.push(bars.get(t));
      return tail;
    }
    function sameObservedTail(tail, bars) {
      return tail.length > 0 && tail.every(previous => {
        const current = bars.get(previous.t);
        return current && current.o === previous.o && current.h === previous.h && current.l === previous.l && current.c === previous.c;
      });
    }
    function observe(input) {
      input = input || {};
      const now = clock(input.now), symbol = canonicalSymbol(input.symbol), assetId = text(input.assetId).trim();
      const horizon = Number(input.horizon || (input.result && input.result.horizon) || 1), result = input.result || null;
      const intervalSeconds = Number(result && result.intervalSeconds || input.intervalSeconds || 60), stepMs = intervalSeconds * 1000;
      const key = identity(symbol, assetId, horizon, intervalSeconds);
      const normalized = normalizeBars(input.bars || [], now, stepMs);
      const dataValid = input.dataValid === true || (input.dataValid == null && !!(result && result.checks && result.checks.data));
      const settledRecords = [], newRecords = [];
      let changed = settleFor(symbol, assetId, normalized, dataValid && validIdentity(symbol, assetId, horizon), now, settledRecords, intervalSeconds);
      updatedAt = Math.max(updatedAt, now);
      // A passive feed update can settle a previously saved signal without
      // selecting a different instrument or activating a live signal.
      if (!result) return { changed: changed, newRecords: newRecords, settledRecords: settledRecords, state: stateCopy(channels.get(key), now) };
      let channel = channels.get(key);
      if (!channel) {
        channel = { armed: false, lastAllowed: false, baselineAsOf: null, lastSeenAt: null,
          lastValidAsOf: null, lastValidAt: null, lastValidTail: [], state: null };
        channels.set(key, channel);
      }
      const candidate = DIRECTIONS.has(result.pred && result.pred.candidate) ? result.pred.candidate : 'WAIT';
      const strength = strongDetails(result.pred, candidate);
      const previousState = channel.state;
      const asOf = finite(result.asOf) ? result.asOf : null;
      const state = {
        key: key, symbol: symbol, assetId: assetId, horizon: horizon, intervalSeconds: intervalSeconds,
        phase: 'WAIT', reason: '', candidate: candidate, direction: 'WAIT', strong: strength.strong, medium: strength.medium, strengthLevel: strength.level, strengthLabel: strength.levelLabel, confidencePct: strength.confidencePct,
        weightedScore: strength.weightedScore, agreement: strength.agreement,
        asOf: asOf, entryAt: finite(result.entryAt) ? result.entryAt : null,
        expiryAt: finite(result.expiryAt) ? result.expiryAt : null,
        updatedAt: now, latestId: previousState && previousState.latestId || '', source: text(input.source)
      };
      const currentMinute = minute(now, stepMs);
      const identityValid = validIdentity(symbol, assetId, horizon);
      const clockValid = result.horizon === horizon && result.entryAt === currentMinute && result.expiryAt === currentMinute + horizon * stepMs;
      const valid = identityValid && normalized.ok && dataValid &&
        !!(result.checks && result.checks.data) && clockValid && asOf === currentMinute - stepMs;
      const permitted = input.allowed === true;
      const gap = channel.lastSeenAt !== null && now - channel.lastSeenAt > observationGapMs;
      const backwards = channel.lastSeenAt !== null && now < channel.lastSeenAt;
      // A normal feed publishes the newly closed candle a little after the
      // clock crosses a minute boundary. Keep the existing baseline only for
      // that one expected candle, in the same ten-second entry window. This
      // branch never records or notifies; the next observation must pass every
      // normal data/identity/model gate. A changed/truncated historical tail,
      // an older gap, a changed selection or explicit permission loss disarms.
      const waitingForBoundary = permitted && !valid && channel.armed && channel.lastAllowed && activeKey === key &&
        !gap && !backwards && identityValid && normalized.ok && clockValid && now - currentMinute <= entryWindowMs &&
        asOf === currentMinute - 2 * stepMs && channel.lastValidAsOf === asOf &&
        finite(channel.lastValidAt) && channel.lastValidAt >= currentMinute - stepMs && channel.lastValidAt < currentMinute &&
        sameObservedTail(channel.lastValidTail, normalized.bars);
      if (waitingForBoundary) {
        state.phase = 'HOLD'; state.reason = '新しい確定足の到着待ち／監視は継続中';
      } else if (!permitted || !valid || backwards) {
        state.phase = 'HOLD';
        state.reason = text(input.reason) || (!normalized.ok ? normalized.reason : backwards ? '時計が前の観測より戻っています' : !validIdentity(symbol, assetId, horizon) ? '銘柄・ID・判定時間が未確認です' : !valid ? '最新の同一銘柄の確定足と価格を確認中' : '本体の銘柄・通貨切替状態を確認中');
        channel.armed = false; channel.lastAllowed = false; channel.baselineAsOf = asOf;
      } else if (!channel.armed || !channel.lastAllowed || activeKey !== key || gap) {
        channel.armed = true; channel.lastAllowed = true; channel.baselineAsOf = asOf;
        activeKey = key; state.phase = 'BASELINE'; state.reason = '監視開始の基準足を確認／次の足確定から記録';
      } else {
        channel.lastAllowed = true;
        const oldRecord = records.get(recordId(symbol, assetId, horizon, result.entryAt, intervalSeconds));
        if (oldRecord && now <= result.entryAt + entryWindowMs) {
          state.phase = 'ENTRY'; state.direction = oldRecord.direction; state.strong = oldRecord.strong; state.medium = oldRecord.medium || false; state.strengthLevel = oldRecord.strengthLevel || (oldRecord.strong ? 'STRONG' : 'MEDIUM'); state.strengthLabel = oldRecord.strengthLabel || (oldRecord.strong ? '強' : '中'); state.confidencePct = oldRecord.confidencePct ?? strength.confidencePct;
          state.weightedScore = oldRecord.weightedScore; state.agreement = oldRecord.agreement;
          state.latestId = oldRecord.id; state.reason = 'この足のサインは記録済み';
        } else if (asOf <= channel.baselineAsOf) {
          state.phase = 'BASELINE'; state.reason = '次の足確定を待っています';
        } else if (!result.checks.news || ['DATA', 'NEWS', 'SAMPLE', 'PERFORMANCE'].includes(result.stage)) {
          state.phase = 'HOLD'; state.reason = (Array.isArray(result.reasons) ? result.reasons.map(text).join(' ／ ') : '') || '既存判定の条件確認待ち';
        } else if (!DIRECTIONS.has(candidate) || !result.checks.model) {
          state.phase = 'WAIT'; state.reason = '前回確定足はサイン条件に未到達';
          // Preserve the previous confirmed signal as a clearly-labelled reference
          // until the next candle cycle, rather than replacing it with WAIT instantly.
          const previousRecord = previousState && previousState.latestId ? records.get(previousState.latestId) : null;
          if (previousRecord && now <= previousRecord.expiryAt + stepMs) {
            state.phase = 'STANDBY'; state.direction = previousRecord.direction;
            state.strong = previousRecord.strong; state.medium = previousRecord.medium || false;
            state.strengthLevel = previousRecord.strengthLevel || (previousRecord.strong ? 'STRONG' : 'MEDIUM');
            state.strengthLabel = previousRecord.strengthLabel || (previousRecord.strong ? '強' : '中');
            state.confidencePct = previousRecord.confidencePct ?? state.confidencePct;
            state.weightedScore = previousRecord.weightedScore; state.agreement = previousRecord.agreement;
            state.latestId = previousRecord.id;
            state.reason = '直前シグナルを保持中／新しい確定シグナル待ち（エントリー受付中ではありません）';
          }
        } else if (now - result.entryAt > entryWindowMs || !result.checks.timing || result.stage !== 'READY' || !DIRECTIONS.has(result.signal)) {
          state.phase = 'STANDBY'; state.reason = '前回確定足の候補／次回判定待ち';
        } else if (result.signal !== candidate) {
          state.phase = 'HOLD'; state.reason = '候補方向と確定判定が一致しません';
        } else if (!normalized.bars.has(result.entryAt)) {
          state.phase = 'HOLD'; state.reason = '開始足の基準始値を確認中';
        } else {
          const entryBar = normalized.bars.get(result.entryAt);
          const record = {
            id: recordId(symbol, assetId, horizon, result.entryAt, intervalSeconds), symbol: symbol, assetId: assetId, horizon: horizon, intervalSeconds: intervalSeconds,
            direction: result.signal, strong: strength.strong, medium: strength.medium, strengthLevel: strength.level, strengthLabel: strength.levelLabel, confidencePct: strength.confidencePct, weightedScore: strength.weightedScore, agreement: strength.agreement,
            asOf: asOf, entryAt: result.entryAt, expiryAt: result.expiryAt,
            entry: entryBar.o, exit: null, detectedAt: now, settledAt: null, result: 'PENDING',
            source: text(input.source), reason: '確定サインを記録／判定足の到着待ち'
          };
          if (!records.has(record.id)) {
            records.set(record.id, record); newRecords.push(copy(record)); changed = true; trimRecords();
          }
          state.phase = 'ENTRY'; state.direction = record.direction; state.latestId = record.id; state.reason = '確定サインを記録';
        }
      }
      if (permitted && valid && !backwards) {
        channel.lastValidAsOf = asOf; channel.lastValidAt = now;
        channel.lastValidTail = observedTail(normalized.bars, asOf, stepMs);
      }
      channel.lastSeenAt = Math.max(channel.lastSeenAt || 0, now);
      changed = updateState(channel, state) || changed;
      return { changed: changed, newRecords: newRecords, settledRecords: settledRecords, state: stateCopy(channel, now) };
    }
    function tick(input) {
      const now = clock(input && input.now), settledRecords = [];
      let changed = false;
      for (const intervalSeconds of new Set(Array.from(records.values()).map(r => Number(r.intervalSeconds || 60))))
        changed = settleFor('', '', { ok: false, bars: new Map() }, false, now, settledRecords, intervalSeconds) || changed;
      for (const channel of channels.values()) {
        if (!channel.state) continue;
        if (now - channel.state.updatedAt > observationGapMs && channel.armed) {
          channel.armed = false; channel.lastAllowed = false; changed = true;
        }
      }
      updatedAt = Math.max(updatedAt, now);
      return { changed: changed, newRecords: [], settledRecords: settledRecords };
    }
    function snapshot(filters) {
      filters = filters || {};
      const now = finite(filters.now) ? filters.now : updatedAt;
      const symbol = filters.symbol ? canonicalSymbol(filters.symbol) : '';
      const horizon = filters.horizon ? Number(filters.horizon) : 0;
      const intervalSeconds = filters.intervalSeconds ? Number(filters.intervalSeconds) : 0;
      const filter = item => (!symbol || item.symbol === symbol) && (!horizon || item.horizon === horizon) && (!intervalSeconds || Number(item.intervalSeconds || 60) === intervalSeconds) && (!filters.strongOnly || item.strong === true);
      const selected = Array.from(records.values()).filter(filter).sort((a, b) => b.entryAt - a.entryAt || b.detectedAt - a.detectedAt);
      const views = Array.from(channels.values()).map(channel => stateCopy(channel, now)).filter(Boolean).filter(filter);
      return { schemaVersion: SCHEMA, meta: copy(meta), channels: views, records: copy(selected), stats: summarize(selected), lossGuard: getLossGuard(now), updatedAt: updatedAt };
    }
    function exportState() {
      return { schemaVersion: SCHEMA, methodId: meta.methodId, savedAt: updatedAt, records: copy(Array.from(records.values()).sort((a, b) => a.entryAt - b.entryAt)) };
    }
    function restoreState(saved, input) {
      const now = clock(input && input.now);
      const legacyV1 = !!(saved && saved.schemaVersion === 1 && saved.methodId === 'bubinga-ensemble-minute-reference-v1');
      const currentV2 = !!(saved && saved.schemaVersion === SCHEMA && saved.methodId === meta.methodId);
      if ((!legacyV1 && !currentV2) || !Array.isArray(saved.records)) return { restored: 0, ignored: 0, reason: '保存形式が一致しません', settledRecords: [] };
      let restored = 0, ignored = Math.max(0, saved.records.length - maxRecords);
      for (const source of saved.records.slice(-maxRecords)) {
        if (!source || typeof source !== 'object') { ignored++; continue; }
        const symbol = canonicalSymbol(source.symbol), assetId = text(source.assetId).trim(), horizon = Number(source.horizon);
        const intervalSeconds = Number(source.intervalSeconds || 60), stepMs = intervalSeconds * 1000;
        const id = recordId(symbol, assetId, horizon, source.entryAt, intervalSeconds);
        const legacyId = symbol + '|' + assetId + '|' + horizon + '|' + source.entryAt;
        const sourceIdValid = legacyV1 ? source.id === legacyId : source.id === id;
        const basic = validIdentity(symbol, assetId, horizon) && sourceIdValid && DIRECTIONS.has(source.direction) && RESULTS.has(source.result) &&
          positive(source.entry) && positive(source.entryAt) && Number.isFinite(stepMs) && stepMs >= 1000 && stepMs <= 86400000 && source.entryAt % stepMs === 0 &&
          source.asOf === source.entryAt - stepMs && source.expiryAt === source.entryAt + horizon * stepMs &&
          finite(source.detectedAt) && source.detectedAt >= source.entryAt && source.detectedAt <= source.entryAt + entryWindowMs && source.detectedAt <= now &&
          (source.weightedScore === null || finite(source.weightedScore)) && Number.isInteger(source.agreement) && source.agreement >= 0 && source.agreement <= METHODS.length;
        if (!basic || records.has(id)) { ignored++; continue; }
        const pending = source.result === 'PENDING', missing = source.result === 'MISSING';
        let valid = pending ? source.exit === null && source.settledAt === null : finite(source.settledAt) && source.settledAt >= source.expiryAt && source.settledAt <= now;
        if (missing) valid = valid && source.exit === null && source.settledAt >= source.expiryAt + settlementGraceMs;
        else if (!pending) {
          const delta = source.exit - source.entry;
          const actual = delta === 0 ? 'TIE' : ((source.direction === 'HIGH' && delta > 0) || (source.direction === 'LOW' && delta < 0)) ? 'WIN' : 'LOSS';
          valid = valid && positive(source.exit) && actual === source.result && source.settledAt < source.expiryAt + settlementGraceMs;
        }
        if (!valid) { ignored++; continue; }
        const strong = source.agreement >= 4 && (source.direction === 'HIGH' ? source.weightedScore >= 4 : source.weightedScore <= -4);
        records.set(id, {
          id: id, symbol: symbol, assetId: assetId, horizon: horizon, intervalSeconds: intervalSeconds, direction: source.direction,
          strong: strong, weightedScore: source.weightedScore, agreement: source.agreement,
          asOf: source.asOf, entryAt: source.entryAt, expiryAt: source.expiryAt,
          entry: source.entry, exit: source.exit, detectedAt: source.detectedAt, settledAt: source.settledAt,
          result: source.result, source: text(source.source), reason: text(source.reason)
        });
        restored++;
      }
      trimRecords(); suspend({ now: now, reason: '保存履歴を復元／次の足確定から記録' });
      const settled = tick({ now: now });
      return { restored: restored, ignored: ignored, reason: '', settledRecords: settled.settledRecords };
    }
    function suspend(input) {
      const now = clock(input && input.now), reason = text(input && input.reason) || '監視を一時停止';
      activeKey = '';
      for (const channel of channels.values()) {
        channel.armed = false; channel.lastAllowed = false;
        if (channel.state) { channel.state.phase = 'HOLD'; channel.state.direction = 'WAIT'; channel.state.reason = reason; channel.state.updatedAt = now; }
      }
      updatedAt = Math.max(updatedAt, now);
      return { changed: channels.size > 0, newRecords: [], settledRecords: [] };
    }
    function clearHistory(input) {
      const removed = records.size;
      records.clear(); suspend({ now: clock(input && input.now), reason: '記録を消去／次の足確定から記録' });
      for (const channel of channels.values()) if (channel.state) channel.state.latestId = '';
      return { removed: removed, changed: removed > 0, newRecords: [], settledRecords: [] };
    }
    return { observe: observe, tick: tick, snapshot: snapshot, exportState: exportState, restoreState: restoreState, suspend: suspend, clearHistory: clearHistory };
  }
  const api = { version: VERSION, schemaVersion: SCHEMA, create: create, canonicalSymbol: canonicalSymbol, summarize: summarize, strongDetails: strongDetails };
  root.BubingaSignalMonitor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
