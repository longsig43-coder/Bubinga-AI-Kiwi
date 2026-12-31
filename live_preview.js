// Quote state is used only for the price display and the unfinished candle.
const BubingaLivePreview = (() => {
  const last = new Map();
  const minute = time => Math.floor(time / 60000) * 60000;
  function accept(q, now) {
    if (!/^\d{1,7}$/.test(String(q?.assetId ?? '')) || !Number.isFinite(q.price)
      || q.price <= 0 || !Number.isFinite(q.t) || q.t > now + 2000 || now - q.t > 15000) return false;
    const prev = last.get(String(q.assetId));
    if (prev && (q.t < prev.time || (q.t === prev.time && q.price === prev.bar.c))) return false;
    const t = minute(q.t);
    const bar = prev?.bar.t === t ? {...prev.bar} : {t,o:q.price,h:q.price,l:q.price,c:q.price};
    bar.h = Math.max(bar.h,q.price);
    bar.l = Math.min(bar.l,q.price);
    bar.c = q.price;
    last.set(String(q.assetId),{bar,time:q.t,received:now});
    return true;
  }
  function current(data, now) {
    const stamp = minute(now);
    const tail = Array.isArray(data?.bars) ? data.bars.at(-1) : null;
    const api = tail?.t === stamp ? tail : null;
    const q = last.get(String(data.assetId));
    if (!data.offline && q && now-q.time >= -2000 && now-q.time <= 15000 && q.bar.t === stamp &&
        (!tail || Math.abs(q.bar.c-tail.c) <= Math.max(tail.c*.03,(tail.h-tail.l)*10))) {
      const bar = api ? {...api,h:Math.max(api.h,q.bar.h),l:Math.min(api.l,q.bar.l),c:q.bar.c} : q.bar;
      return {bar,source:'価格配信',time:q.time};
    }
    const received = data.lastSuccessAt || data.at;
    if (!api || data.offline || data.stale || !Number.isFinite(received) || received > now || now-received > 15000) return null;
    return {bar:api,source:'5秒取得',time:received};
  }
  return {accept,current};
})();
if (typeof module !== 'undefined') module.exports = BubingaLivePreview;
