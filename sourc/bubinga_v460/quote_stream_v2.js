(() => {
  'use strict';
  const Native = window.WebSocket;
  if (!Native || Native.__bai_quote_v2) return;

  // Bubinga may publish quote packets as channel objects, Phoenix-style
  // [join_ref, ref, topic, event, payload] arrays, or JSON nested in `data`.
  // Keep this observer passive: it only forwards explicitly identified
  // assets/<id>/quotes messages and never alters the broker socket.
  const TOPIC = /(?:^|:|\/)assets\/(\d+)\/(?:quotes|ticks|prices)(?:\?.*)?$/i;
  const MAX_DEPTH = 12;
  const MAX_TEXT = 300000;

  function topicFrom(value) {
    if (typeof value !== 'string') return '';
    const s = value.trim();
    return TOPIC.test(s) ? s : '';
  }

  function parseNested(value) {
    if (typeof value !== 'string') return value;
    const s = value.trim();
    if (!s || s.length > MAX_TEXT || !/^[\[{]/.test(s)) return value;
    try { return JSON.parse(s); } catch (_) { return value; }
  }

  function normalizeTimestamp(raw) {
    let t = Number(raw);
    if (!Number.isFinite(t) || t <= 0) return Date.now();
    if (t < 1e11) t *= 1000;
    else if (t > 1e14 && t < 1e17) t = Math.floor(t / 1000);
    else if (t >= 1e17) t = Math.floor(t / 1e6);
    return t;
  }

  function emitQuote(assetId, node) {
    if (!node || typeof node !== 'object') return false;
    const id = String(assetId || node.assetId || node.asset_id || node.instrument_id || '').trim();
    if (!/^\d{1,7}$/.test(id)) return false;
    const price = Number(node.value ?? node.price ?? node.rate ?? node.last ?? node.close ?? node.bid ?? node.ask);
    const t = normalizeTimestamp(node.timestamp ?? node.ts ?? node.time ?? node.t ?? Date.now());
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(t) || t <= 0) return false;
    window.top.postMessage({ type: 'BAI_LIVE_QUOTE', assetId: id, price, t }, '*');
    return true;
  }

  function walk(node, inheritedTopic = '', depth = 0) {
    if (depth > MAX_DEPTH || node == null) return;
    node = parseNested(node);
    if (Array.isArray(node)) {
      let topic = inheritedTopic;
      for (const item of node) {
        const found = topicFrom(item);
        if (found) topic = found;
      }
      for (const item of node) walk(item, topic, depth + 1);
      return;
    }
    if (typeof node !== 'object') return;

    let topic = inheritedTopic;
    for (const key of ['channel', 'topic', 'stream', 'subscription', 'event']) {
      const found = topicFrom(node[key]);
      if (found) { topic = found; break; }
    }
    const match = TOPIC.exec(topic);
    if (match) {
      const payload = node.data ?? node.payload ?? node.quote ?? node.tick ?? node;
      const parsed = parseNested(payload);
      if (Array.isArray(parsed)) {
        for (const item of parsed) if (emitQuote(match[1], item)) return;
      } else if (parsed && typeof parsed === 'object') {
        if (emitQuote(match[1], parsed)) return;
      }
    } else if ((node.asset_id || node.assetId) && (node.price || node.value || node.rate)) {
      if (emitQuote(node.asset_id || node.assetId, node)) return;
    }
    for (const child of Object.values(node)) walk(child, topic, depth + 1);
  }

  async function readMessage(event) {
    let data = event.data;
    if (typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer && data.byteLength <= MAX_TEXT)
      data = new TextDecoder().decode(data);
    if (typeof Blob !== 'undefined' && data instanceof Blob && data.size <= MAX_TEXT) {
      try { data = await data.text(); } catch (_) { return; }
    }
    if (typeof data !== 'string' || data.length > MAX_TEXT) return;
    if (!/(?:quotes|ticks|prices|asset_id|assetId)/i.test(data)) return;
    for (const line of data.split('\n')) {
      try { walk(JSON.parse(line)); } catch (_) { walk(line); }
    }
  }

  const wrapped = new Proxy(Native, {
    construct(target, args, ctor) {
      const socket = Reflect.construct(target, args, ctor);
      try {
        const url = new URL(socket.url, location.href);
        const brokerHost = /(^|\.)(?:bubinga\.com|bubinga-[a-z0-9-]+\.com|livtex\.me)$/i.test(url.hostname);
        if ((url.protocol === 'wss:' || url.protocol === 'ws:') && brokerHost)
          socket.addEventListener('message', readMessage);
      } catch (_) {}
      return socket;
    },
    get(target, prop, receiver) {
      return prop === '__bai_quote_v2' || Reflect.get(target, prop, receiver);
    }
  });
  window.WebSocket = wrapped;
})();
