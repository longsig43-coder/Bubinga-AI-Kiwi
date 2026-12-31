/* Bubinga TradingView Analyzer v3.3.34
 * Diagnostic-aware Bubinga candle API bridge. No TradingView price scraping.
 * Authentication failures, rate limits and malformed data are never reported as success.
 */
(()=>{
  'use strict';
  if(globalThis.__BST322_BG__)return;globalThis.__BST322_BG__=true;
  const cache=new Map(),inFlight=new Map(),MAX=2097152;
  const cleanId=v=>String(v||'').replace(/\D/g,'');
  const message=e=>String(e?.message||e||'UNKNOWN').slice(0,180);
  function delayMs(status, retryAfter=''){
    if(status===401||status===403)return 60000;
    if(status===404)return 120000;
    if(status===429){
      const v=String(retryAfter||'').trim();let seconds=Number(v);
      if(!Number.isFinite(seconds)){const when=Date.parse(v);seconds=Number.isFinite(when)?(when-Date.now())/1000:15;}
      return Math.min(180000,Math.max(15000,Math.round(seconds*1000)||15000));
    }
    return status>=500?15000:status===200?30000:12000;
  }
  async function fetchActual(id, before){
    const now=Date.now(),minute=Math.floor(now/60000)*60000;
    const attempts=before ? [{
      tag:'older',from:new Date(before-479*60000).toISOString(),to:new Date(before+60000).toISOString()
    }] : [
      {tag:'main-shape',from:new Date(minute-8*3600000).toISOString(),to:new Date(minute+180000).toISOString()},
      {tag:'no-future',from:new Date(minute-4*3600000).toISOString(),to:new Date(minute).toISOString()},
      {tag:'short-window',from:new Date(minute-2*3600000).toISOString(),to:new Date(minute).toISOString()}
    ];
    let last={ok:false,status:0,error:'NO_RESPONSE',assetId:id};
    for(const a of attempts){
      const url='https://api.bubinga.com/api/v1/assets/'+encodeURIComponent(id)+'/candles?from='+encodeURIComponent(a.from)+'&to='+encodeURIComponent(a.to)+'&detalization=1m';
      let resp=null;
      try{
        const ac=typeof AbortController==='function'?new AbortController():null;
        const timer=ac?setTimeout(()=>{try{ac.abort()}catch(_){}},5200):null;
        try{resp=await fetch(url,{credentials:'include',cache:'no-store',redirect:'follow',headers:{Accept:'application/json, text/plain, */*'},...(ac?{signal:ac.signal}:{})});}
        finally{if(timer!==null)clearTimeout(timer);}
        const status=Number(resp?.status)||0,ctype=String(resp?.headers?.get?.('content-type')||'').slice(0,100),retryAfter=String(resp?.headers?.get?.('retry-after')||'');
        if(!resp?.ok){
          last={ok:false,status,assetId:id,error:status===429?'RATE_LIMITED':status===401||status===403?'AUTH_REQUIRED':status===404?'ENDPOINT_NOT_FOUND':'HTTP_ERROR',contentType:ctype,via:'bubinga-'+a.tag,retryAfterMs:delayMs(status,retryAfter),at:Date.now()};
          if([401,403,404,429].includes(status))break;
          continue;
        }
        if(ctype&&!/\bjson\b|\+json\b|text\/plain/i.test(ctype)){
          last={ok:false,status,assetId:id,error:'UNEXPECTED_CONTENT_TYPE',contentType:ctype,via:'bubinga-'+a.tag,retryAfterMs:30000,at:Date.now()};break;
        }
        const ab=await resp.arrayBuffer(),len=ab?.byteLength||0;
        if(len<2||len>MAX){last={ok:false,status,assetId:id,error:len>MAX?'BODY_TOO_LARGE':'EMPTY_BODY',len,contentType:ctype,via:'bubinga-'+a.tag,retryAfterMs:30000,at:Date.now()};continue;}
        const body=new TextDecoder().decode(new Uint8Array(ab));
        let parsed;try{parsed=JSON.parse(body);}catch(_){last={ok:false,status,assetId:id,error:'INVALID_JSON',len,contentType:ctype,via:'bubinga-'+a.tag,retryAfterMs:30000,at:Date.now()};continue;}
        if(!parsed||typeof parsed!=='object'){
          last={ok:false,status,assetId:id,error:'INVALID_JSON_SHAPE',len,contentType:ctype,via:'bubinga-'+a.tag,retryAfterMs:30000,at:Date.now()};continue;
        }
        return {ok:true,status,assetId:id,text:body,len,at:Date.now(),via:'bubinga-'+a.tag,contentType:ctype,cacheAgeMs:0};
      }catch(e){last={ok:false,status:resp?.status||0,assetId:id,error:'NETWORK_ERROR',detail:message(e),via:'bubinga-'+a.tag,retryAfterMs:12000,at:Date.now()};}
    }
    return last;
  }
  async function candleFetch(assetId){
    const id=cleanId(assetId);if(!id)return {ok:false,status:0,error:'NO_ASSET_ID'};
    const now=Date.now(),hit=cache.get(id);
    if(hit&&now<hit.until)return {...hit.result,cached:true,cacheAgeMs:Math.max(0,now-hit.at),retryInMs:hit.result.ok?0:hit.until-now};
    if(inFlight.has(id))return inFlight.get(id);
    const job=fetchActual(id).then(result=>{
      const at=Date.now(),ttl=result.ok?2400:Math.max(12000,Number(result.retryAfterMs)||12000);
      cache.set(id,{at,until:at+ttl,result});return result;
    }).finally(()=>inFlight.delete(id));
    inFlight.set(id,job);return job;
  }
  // Optional read-only catalog fallback. The broker may not expose this URL on
  // every account/session; HTTP errors are reported, never treated as success.
  // Only pair-name/numeric-ID metadata crosses back to the UI.
  let assetListCache=null,assetListUntil=0,assetListPending=null;
  function extractAssetList417(value){
    const found=new Map(),seen=new Set(),stack=[value];let scanned=0;
    const cc=new Set(['USD','JPY','EUR','GBP','AUD','NZD','CAD','CHF','SGD','HKD','CNH','SEK','NOK','MXN','ZAR','TRY','PLN','BRL']);
    const pair=v=>{let s=String(v||'').trim().toUpperCase().replace(/\s+/g,' ');const otc=/\s*(?:\(OTC\)|OTC)$/.test(s);s=s.replace(/\s*(?:\(OTC\)|OTC)$/,'').trim();const m=s.match(/^([A-Z]{3})\s*[\/_ -]?\s*([A-Z]{3})$/);if(m&&cc.has(m[1])&&cc.has(m[2])&&m[1]!==m[2])return m[1]+'/'+m[2]+(otc?' (OTC)':'');return ['BIN IDX','ASIA','LATAM','CRYPTO IDX'].includes(s)?s:'';};
    while(stack.length&&scanned<5000&&found.size<150){const v=stack.pop();if(!v||typeof v!=='object'||seen.has(v))continue;seen.add(v);scanned++;
      if(!Array.isArray(v)){
        const id=String(v.assetId??v.asset_id??v.instrumentId??v.instrument_id??v.id??'').trim();
        const name=pair(v.name??v.symbol??v.ticker??v.assetName??v.displayName);
        if(/^\d{1,7}$/.test(id)&&name)found.set(name+'|'+id,{name,assetId:id});
      }
      if(Array.isArray(v))for(const x of v.slice(0,300))stack.push(x);
      else for(const x of Object.values(v).slice(0,70))if(x&&typeof x==='object')stack.push(x);
    }
    return [...found.values()];
  }
  async function listAssets417(){
    const now=Date.now();if(assetListCache&&now<assetListUntil)return {...assetListCache,cached:true};
    if(assetListPending)return assetListPending;
    assetListPending=(async()=>{
      let out={ok:false,error:'ASSET_LIST_UNAVAILABLE',rows:[],source:'READ_ONLY_BUBINGA_API'};
      const ac=typeof AbortController==='function'?new AbortController():null;
      const tm=ac?setTimeout(()=>ac.abort(),6500):null;
      try{
        const r=await fetch('https://api.bubinga.com/api/v1/assets',{credentials:'include',cache:'no-store',headers:{Accept:'application/json'},...(ac?{signal:ac.signal}:{})});
        if(!r.ok){out={...out,status:r.status,error:'ASSET_LIST_HTTP_'+r.status};}
        else{
          const ct=String(r.headers?.get?.('content-type')||'');const len=Number(r.headers?.get?.('content-length')||0);
          if((ct&&!/json|text\/plain/.test(ct))||len>850000)out={...out,status:r.status,error:'ASSET_LIST_BAD_RESPONSE'};
          else{
            const txt=await r.text();
            if(txt.length>850000)out={...out,error:'ASSET_LIST_TOO_LARGE'};
            else{const rows=extractAssetList417(JSON.parse(txt));out={ok:rows.length>0,rows,source:'READ_ONLY_BUBINGA_API',error:rows.length?'':'ASSET_LIST_EMPTY'};}
          }
        }
      }catch(e){out={...out,error:'ASSET_LIST_NETWORK_ERROR'};}
      finally{if(tm!==null)clearTimeout(tm)}
      assetListCache=out;assetListUntil=Date.now()+(out.ok?120000:30000);
      return out;
    })().finally(()=>{assetListPending=null});
    return assetListPending;
  }
  chrome.runtime.onMessage.addListener((m,sender,sendResponse)=>{
    if(m?.__BST417_ASSET_LIST===true){listAssets417().then(sendResponse,()=>sendResponse({ok:false,rows:[],error:'ASSET_LIST_FAILED'}));return true;}
    if(!m||m.__BST322_CANDLE_FETCH!==true)return false;
    if (m.before !== undefined) {
      const before=m.before, age=Date.now()-before;
      if (!/^\d{1,7}$/.test(String(m.assetId)) || !Number.isSafeInteger(before) ||
          before % 60000 !== 0 || age < 0 || age > 2010*60000) {
        sendResponse({ok:false,error:'INVALID_HISTORY_RANGE'});
      } else {
        fetchActual(String(m.assetId),before).then(sendResponse,()=>sendResponse({ok:false,error:'HISTORY_FAILED'}));
      }
      return true;
    }
    candleFetch(m.assetId).then(r=>{try{sendResponse(r)}catch(_){}}).catch(e=>{try{sendResponse({ok:false,status:0,error:'UNEXPECTED_ERROR',detail:message(e)})}catch(_){}});
    return true;
  });
})();

