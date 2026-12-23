(() => {
  'use strict';
  const Native = window.WebSocket;
  if (!Native || Native.__bai404) return;
  const wrapped = new Proxy(Native, {
    construct(target, args, ctor) {
      const socket = Reflect.construct(target, args, ctor);
      const url = new URL(socket.url);
      if ((url.protocol === 'wss:' || url.protocol === 'ws:') &&
          /(^|\.)(?:bubinga\.com|livtex\.me)$/i.test(url.hostname))
        socket.addEventListener('message', readMessage);
      return socket;
    },
    get(target, prop, receiver) {
      return prop === '__bai404' || Reflect.get(target, prop, receiver);
    }
  });
  function walk(node, channel = '', depth = 0) {
    if (!node || typeof node !== 'object' || depth > 10) return;
    channel = typeof node.channel === 'string' ? node.channel : channel;
    const match = /^(?:anonymous:)?assets\/(\d+)\/quotes$/.exec(channel);
    if (match) {
      const price = Number(node.value ?? node.price);
      const stamp = Number(node.timestamp ?? node.ts ?? node.time);
      const t = stamp < 1e11 ? stamp * 1000 : stamp;
      if (Number.isFinite(price) && price > 0 && Number.isFinite(t)) {
        window.top.postMessage({type:'BAI_LIVE_QUOTE', assetId:match[1], price, t}, '*');
        return;
      }
    }
    for (const child of Object.values(node)) walk(child, channel, depth + 1);
  }
  async function readMessage(event) {
    let text = event.data;
    if (typeof ArrayBuffer !== 'undefined' && text instanceof ArrayBuffer && text.byteLength <= 300000)
      text = new TextDecoder().decode(text);
    if (typeof Blob !== 'undefined' && text instanceof Blob && text.size <= 300000) {
      try { text = await text.text(); } catch (_) { return; }
    }
    if (typeof text !== 'string' || text.length > 300000 || !text.includes('/quotes')) return;
    for (const line of text.split('\n')) {
      try { walk(JSON.parse(line)); } catch (_) {}
    }
  }
  window.WebSocket = wrapped;
})();
