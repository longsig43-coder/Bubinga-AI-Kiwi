/* v4.1.1 - Bubinga-native verified OHLC + cautious active-symbol discovery.
 * Source of OHLC: api.bubinga.com. TradingView is display only.
 */
(()=>{
  'use strict';
  if(window.top!==window||globalThis.__BST322_BUBINGA_FEED__)return;globalThis.__BST322_BUBINGA_FEED__=true;
  const NAMES=['BIN IDX','ASIA','LATAM'];
  const ALLOWED421=new Set(['GBP/JPY','USD/JPY','EUR/USD','EUR/JPY','AUD/JPY','LATAM','BIN IDX','ASIA']);
  const pairCanonical=x=>{const t=String(x||'').normalize('NFKC').trim().toUpperCase();const m=t.match(/^([A-Z]{3})\s*[\/_\- ]?\s*([A-Z]{3})(?:\s*\(OTC\)|\s+OTC)?$/);const known=['USD','JPY','EUR','GBP','AUD','NZD','CAD','CHF','SGD','HKD','CNH','SEK','NOK','MXN','ZAR'];return m&&known.includes(m[1])&&known.includes(m[2])&&m[1]!==m[2]?m[1]+'/'+m[2]+(/OTC\s*\)?$/.test(t)?' (OTC)':''):t.replace(/\s+/g,' ');};
  const asset421=v=>{const n=pairCanonical(String(v||'').normalize('NFKC').trim().toUpperCase());return n==='LATMAN'?'LATAM':['BIX','BINIDX'].includes(n)?'BIN IDX':n;};
  // Names/IDs are learned only from the site's native asset catalog. Do not
  // guess a currency's asset ID by its text or by chart position.
  const catalog=new Map(),watchlist=new Set([...ALLOWED421]),knownIdNames=new Map([['109','BIN IDX'],['50','LATAM'],['343','ASIA'],['99','ASIA']]);
  let preferredSymbol='',desiredSymbol='',catalogAt=0,catalogSource='',catalogMessages=0,catalogConflicts=0;
  const VALID_SYMBOL=/^[A-Z0-9][A-Z0-9 ._+\/()＆&-]{1,35}$/;
  function trustedName(v){const n=asset421(displayNorm(v));return ALLOWED421.has(n)?n:'';}
  function registerCatalog(rows,source="BUBINGA_PAGE"){
    if(!Array.isArray(rows))return 0;let added=0;
    for(const row of rows.slice(0,240)){
      const id=String(row?.assetId??row?.id??'').trim(),name=trustedName(row?.name??row?.symbol??'');
      if(!/^\d{1,7}$/.test(id)||!name)continue;
      if(knownIdNames.has(id)&&knownIdNames.get(id)!==name){catalogConflicts++;continue;}
      if(catalog.has(name)&&catalog.get(name)!==id){catalogConflicts++;continue;}
      if(!catalog.has(name)){catalog.set(name,id);knownIdNames.set(id,name);if(watchlist.size<36)watchlist.add(name);added++;}
    }
    if(desiredSymbol&&catalog.has(desiredSymbol)){preferredSymbol=desiredSymbol;watchlist.add(desiredSymbol);}
    catalogAt=Date.now();catalogSource=String(source||'BUBINGA_PAGE').slice(0,32);catalogMessages++;
    if(added&&source!=='CACHE_RESTORE'){
      try{localStorage.setItem('bai-asset-catalog-417',JSON.stringify({at:catalogAt,rows:[...catalog].map(([name,assetId])=>({name,assetId})).slice(0,180)}));}catch(_){}
    }
    lastRows=trackedRows();publish(lastRows);return added;
  }
  const DEFAULT_IDS={'BIN IDX':['109'],'ASIA':['343','99'],'LATAM':['50']};
  const state=new Map(),latest=new Map(),tickSeries=new Map(),rawQuoteSeries=new Map(),lastQuote=new Map(),chartDiagnostics=new Map();let activeDetectedSymbol='',busy=false,lastCycle=0,seq=0,initialCycleDone=false,lastRows=[],lastTickPublish=0,tickPublishTimer=0;
  const cleanId=v=>String(v||'').replace(/\D/g,'');
  const displayNorm=s=>String(s||'').normalize('NFKC').replace(/\s+/g,' ').trim().toUpperCase().replace(/\s+OTC$/,' (OTC)');
  const norm=s=>pairCanonical(displayNorm(s)).replace(/\s*\(OTC\)\s*$/i,'');
  // Multiple charts and asset tabs may be visible simultaneously. Require
  // an explicit selected/active state when two different symbols are visible;
  // never take the first unrelated asset node in DOM order.
  let activeDetection='未判定',activeCandidates=[];
  function detectActiveSymbolFromPage(){
    if(!document.querySelectorAll)return activeDetectedSymbol;
    const selectors=['[aria-selected="true"]','[data-state="active"]','[aria-current="true"]',
      '[role="tab"]','[data-testid*="asset"]','[data-testid*="symbol"]','[data-testid*="pair"]',
      '[class*="asset-name"]','[class*="symbol-name"]','[class*="pair-name"]',
      '[class*="current-asset"]','[class*="instrument"]','[class*="ticker"]'];
    const candidates=new Map();
    const extract=text=>{
      const t=pairCanonical(displayNorm(text));if(t.length>46||!ALLOWED421.has(t))return '';
      if(catalog.has(t)||NAMES.includes(t)||t==='CRYPTO IDX'||/^[A-Z]{3}\s*\/\s*[A-Z]{3}(?: \(OTC\))?$/.test(t))return t;
      const m=t.match(/^(BIN\s*IDX|ASIA|LATAM|CRYPTO IDX)(?:\s+(?:[0-9.,]+|[▼▲]))?$/);
      return m?norm(m[1]):'';
    };
    for(const selector of selectors){
      let elements=[];try{elements=document.querySelectorAll(selector)||[];}catch(_){continue;}
      for(const el of elements){
        const rect=el.getBoundingClientRect?.();
        if(rect&&(rect.width<16||rect.height<10||rect.top<0||rect.top>(window.innerHeight||800)*.34))continue;
        const name=extract(el.textContent||el.getAttribute?.('aria-label')||'');if(!name)continue;
        const attr=x=>String(el.getAttribute?.(x)||'').toLowerCase();
        const classes=String(el.className?.baseVal||el.className||'');
        const explicit=attr('aria-selected')==='true'||attr('data-state')==='active'||
          attr('aria-current')==='true'||attr('aria-current')==='page'||
          /(?:^|[\s_-])(selected|active|current)(?=$|[\s_-])/i.test(classes);
        const score=(explicit?100:0)+(attr('role')==='tab'?10:0)+(rect&&rect.top<150?4:0);
        const old=candidates.get(name);
        if(!old||score>old.score)candidates.set(name,{name,score,explicit});
      }
    }
    activeCandidates=[...candidates.values()].sort((a,b)=>b.score-a.score).map(x=>x.name);
    const selected=[...candidates.values()].filter(x=>x.explicit).sort((a,b)=>b.score-a.score);
    const winner=(selected.length===1||selected.length>1&&selected[0].score>selected[1].score)?selected[0]
      :candidates.size===1?[...candidates.values()][0]:null;
    if(winner){activeDetectedSymbol=winner.name;activeDetection=winner.explicit?'選択中タブ':'単独表示';}
    else if(candidates.size>1){activeDetectedSymbol='';activeDetection='複数銘柄が表示中・選択状態が未確認';}
    else{activeDetectedSymbol='';activeDetection='画面の銘柄を検出できません';}
    return activeDetectedSymbol;
  }
  function trackedRows(){
    const names=[...new Set([preferredSymbol,activeDetectedSymbol,...ALLOWED421,...latest.keys(),...catalog.keys()].filter(x=>ALLOWED421.has(x)))].slice(0,8);
    return names.map(n=>latest.get(n)||state.get(n)||{ok:false,name:n,symbol:n,assetId:catalog.get(n)||'',bars:[],error:catalog.has(n)?'WAITING_FETCH':'NO_DATA'});
  }
  function oldScannerIds(name){
    const out=[];try{
      const st=JSON.parse(localStorage.getItem('bst-3currency-scanner-353')||'null');
      for(const s of st?.slots||[]){if(norm(s?.name)!==name)continue;for(const v of [s?.fetchAssetId,s?.assetId]){const id=cleanId(v);if(id&&!out.includes(id))out.push(id)}}
    }catch(_){}
    const learned=catalog.get(name);if(learned&&!out.includes(learned))out.unshift(learned);
    for(const id of DEFAULT_IDS[name]||[])if(id&&!out.includes(id))out.push(id);
    return out;
  }
  // Strict symbol canonicalization. TradingView often appends the timeframe:
  // "BIN IDX · 1", "BIN IDX:1", "ASIA / 1m". Never assign an unknown chart
  // to a slot by screen position or partial substring.
  function chartSymbol342(raw){
    let s=pairCanonical(displayNorm(raw));
    // Remove only genuine ticker prefixes, not 'ASIA:1' timeframes.
    if(/^[A-Z0-9_.-]+:(?:BIN\s*IDX|ASIA|LATAM)(?:[\s·:|/]|$)/.test(s))s=s.slice(s.indexOf(':')+1);
    s=s.replace(/\s*(?:[·•／\/|:－-]\s*)?(?:1\s*(?:M|MIN|MINUTE)?)$/,'').trim();s=pairCanonical(s);
    if(/^BIN\s*IDX$/.test(s)||s==='BINIDX'||s==='BIX')return 'BIN IDX';
    if(s==='ASIA'||s==='LATAM')return s;if(s==='LATMAN')return 'LATAM';
    // The real Kiwi recording exposes identifiers such as 109@UUID-0@TURBO.
    // Accept ONLY a complete asset-ID token followed by a known Bubinga
    // transport decoration; never fuzzy-match an arbitrary number in a ticker.
    const wrapped=s.match(/^(\d{1,7})(?:@UUID-[A-Z0-9_-]+)?(?:@(TURBO|BINARY|OTC))?$/);
    if(wrapped){
      const id=wrapped[1];
      return knownIdNames.get(id)||(id==='109'?'BIN IDX':id==='50'?'LATAM':id==='343'||id==='99'?'ASIA':'');
    }
    // Unknown names may be used for *verified chart bars*, but a fetch asset
    // ID is still required for a network request. Keep an explicit map.
    if(catalog.has(s)&&ALLOWED421.has(s))return s;
    if(ALLOWED421.has(s))return s;
    return '';
  }
  function rememberChartDiagnostics342(rows,meta={}){
    if(!Array.isArray(rows))return;
    for(const r of rows){
      const n=chartSymbol342(r?.symbol||'');
      if(!n)continue;
      chartDiagnostics.set(n,{ok:!!r?.ok,reason:String(r?.reason||meta.reason||''),
        count:Array.isArray(r?.bars)?r.bars.length:0,resolution:String(r?.resolution||''),
        source:String(r?.lane||''),at:Date.now()});
    }
  }
  function mergeChartBars342(oldBars,newBars){
    if(!Array.isArray(oldBars)||oldBars.length<5)return newBars;
    const oldLast=oldBars.at(-1),newLast=newBars.at(-1);
    if(!oldLast||!newLast||newLast.t<oldLast.t-60000)return oldBars;
    const a=new Map(oldBars.map(q=>[q.t,q]));
    for(const b of newBars){
      const prev=a.get(b.t);
      // Same candle must be in the same price coordinate system. Do not mix
      // separate sessions/assets or fabricated ticks into a valid history.
      if(prev){const ref=Math.abs(prev.c)||1;
        if(Math.abs(prev.c-b.c)>Math.max(ref*.04,Math.abs(prev.h-prev.l)*15))return oldBars;
      }
      a.set(b.t,b);
    }
    const merged=[...a.values()].sort((x,y)=>x.t-y.t).slice(-500);
    let run=1;for(let i=merged.length-1;i>=1&&merged[i].t-merged[i-1].t===60000;i--)run++;
    // Multiple recent chart fragments may overlap; preserve only a verified
    // trailing continuous segment when accumulated gaps would mislead analysis.
    return run>=Math.min(12,newBars.length)?merged.slice(-run):oldBars;
  }
  // Only verified, continuous one-minute historical OHLC may authorize a trade.
  // Raw price ticks can be shown, but cannot substitute for a broker's candle
  // high/low or provide a back-filled 50-candle history.
  function trailingCount343(bars){
    if(!Array.isArray(bars)||!bars.length)return 0;
    let n=1;for(let i=bars.length-1;i>0&&bars[i].t-bars[i-1].t===60000;i--)n++;
    return n;
  }
  function historical343(bars,quoteOnly=false){return !quoteOnly&&trailingCount343(bars)>=50;}
  function toMs(v){
    if(v==null)return NaN;if(typeof v==='string'&&!/^\s*-?\d+(?:\.\d+)?\s*$/.test(v)){const p=Date.parse(v);if(Number.isFinite(p))return p;}
    let n=Number(v);if(!Number.isFinite(n))return NaN;if(n<1e11)n*=1000;if(n>1e14)n/=1000;return n;
  }
  function num(v){const n=Number(typeof v==='string'?v.replace(/,/g,''):v);return Number.isFinite(n)?n:NaN}
  function rowCandle(row){
    try{
      if(row&&typeof row==='object'&&!Array.isArray(row)){
        const pick=(...ks)=>{for(const k of ks)if(row[k]!==undefined&&row[k]!==null)return row[k]};
        const o=num(pick('open','Open','o','openPrice','open_price')),h=num(pick('high','High','h','highPrice','high_price','max','maximum')),l=num(pick('low','Low','l','lowPrice','low_price','min','minimum')),c=num(pick('close','Close','c','closePrice','close_price','price')),t=toMs(pick('time','timestamp','ts','date','datetime','dateTime','start','startTime','start_time','startAt','start_at','createdAt','created_at','from','epoch','t')),v=num(pick('volume','Volume','vol','v','tickVolume','tick_volume'));
        if([o,h,l,c,t].every(Number.isFinite)&&o>0&&c>0&&h>=Math.max(o,c)&&l<=Math.min(o,c))return Number.isFinite(v)&&v>=0?{t,o,h,l,c,v}:{t,o,h,l,c};
      }
      if(Array.isArray(row)&&row.length>=5){
        const candidates=[
          {t:toMs(row[0]),o:num(row[1]),h:num(row[2]),l:num(row[3]),c:num(row[4])},
          {o:num(row[0]),h:num(row[1]),l:num(row[2]),c:num(row[3]),t:toMs(row[4])},
          {t:toMs(row[4]),o:num(row[0]),h:num(row[1]),l:num(row[2]),c:num(row[3])}
        ];
        for(const q of candidates)if([q.o,q.h,q.l,q.c,q.t].every(Number.isFinite)&&q.o>0&&q.c>0&&q.h>=Math.max(q.o,q.c)&&q.l<=Math.min(q.o,q.c))return q;
      }
    }catch(_){}return null;
  }
  function parseCandles(text){
    let root=null;try{root=JSON.parse(String(text||''))}catch(_){return []}
    const out=[],seen=new Set();
    const walk=(v,d=0)=>{if(v==null||d>12||out.length>4000||typeof v!=='object'||seen.has(v))return;seen.add(v);if(Array.isArray(v)){for(const x of v){const c=rowCandle(x);if(c)out.push(c);else walk(x,d+1)}return;}const c=rowCandle(v);if(c)out.push(c);for(const x of Object.values(v))walk(x,d+1)};
    walk(root);const m=new Map();for(const c of out){const t=Math.floor(c.t/60000)*60000;const old=m.get(t);if(!old)m.set(t,{...c,t});else{const ov=Number(old.v),cv=Number(c.v),v=(Number.isFinite(ov)?ov:0)+(Number.isFinite(cv)?cv:0);m.set(t,{t,o:old.o,h:Math.max(old.h,c.h),l:Math.min(old.l,c.l),c:c.c,...((Number.isFinite(ov)||Number.isFinite(cv))?{v}: {})})}}
    return [...m.values()].sort((a,b)=>a.t-b.t).slice(-500);
  }
  function request(id){return new Promise(resolve=>{let done=false;const fin=r=>{if(done)return;done=true;clearTimeout(tm);resolve(r)};const tm=setTimeout(()=>fin({ok:false,status:0,error:'REQUEST_TIMEOUT',assetId:String(id||'')}),19000);try{chrome.runtime.sendMessage({__BST322_CANDLE_FETCH:true,assetId:id},r=>{const err=chrome.runtime.lastError;fin(err?{ok:false,status:0,error:String(err.message||err)}:(r||{ok:false,status:0,error:'NO_RESPONSE'}))})}catch(e){fin({ok:false,status:0,error:String(e&&e.message||e)})}})}
  async function fetchName(name){
    const ids=oldScannerIds(name),tried=[];let best=null;
    const attemptAt=Date.now();
    for(const id of ids){
      const r=await request(id);
      const diag={id,status:Number(r?.status||0),via:r?.via||'',error:r?.error||'',contentType:r?.contentType||'',retryInMs:Number(r?.retryInMs||r?.retryAfterMs||0)};
      tried.push(diag);
      if(!r?.ok){best={status:diag.status,error:diag.error,contentType:diag.contentType,retryInMs:diag.retryInMs};continue;}
      const bars=parseCandles(r.text);
      if(bars.length<5){diag.error='PARSE_EMPTY';best={status:diag.status,error:'PARSE_EMPTY',contentType:diag.contentType};continue;}
      const joined=recentJoined334(name,id,bars),merged=joined.bars;
      const lastCandleAt=Number(merged[merged.length-1]?.t)||0;
      const ageMs=Math.max(0,Date.now()-lastCandleAt),stale=ageMs>150000;
      const historyCount=trailingCount343(bars),ready=historyCount>=50;
      const row={ok:true,name,symbol:name,assetId:id,resolution:'1m',lane:joined.joined?'BUBINGA-API+SITE-WS':'BUBINGA-API',bars:merged,apiBars:bars,lastQuote:joined.quote?.price||0,lastQuoteAt:joined.quote?.receivedAt||0,at:Date.now(),lastSuccessAt:Date.now(),lastAttemptAt:attemptAt,lastCandleAt,ageMs,stale,error:stale?'STALE_CANDLES':ready?'':'PARTIAL_HISTORY',via:r.via||'BUBINGA',status:Number(r.status)||200,contentType:r.contentType||'',tried,quoteOnly:false,historyReady:ready,historyCount,historyMissing:Math.max(0,50-historyCount)};
      const prior=state.get(name);
      const priorLast=prior?.bars?.at(-1),incomingLast=row.bars?.at(-1);
      const mismatch=!!(priorLast&&incomingLast&&Math.abs(Number(priorLast.t)-Number(incomingLast.t))<=120000&&
        Math.abs(Number(priorLast.c)-Number(incomingLast.c))>Math.max(0.00000001,Math.abs(Number(priorLast.c))*.08));
      if(prior?.historyReady&&!prior?.stale&&Date.now()-Number(prior.lastCandleAt||0)<150000&&
        (!row.historyReady||mismatch)){
        const kept={...prior,apiError:mismatch?'API_ASSET_PRICE_MISMATCH':'API_SHORT_HISTORY',tried,lastAttemptAt:attemptAt};
        state.set(name,kept);latest.set(name,kept);return kept;
      }
      if(mismatch&&prior?.ok&&!prior.stale){
        // Even a full-length response is not trusted if it is incompatible
        // with fresh prices already attributed to the same asset ID.
        const kept={...prior,apiError:'API_ASSET_PRICE_MISMATCH',tried,lastAttemptAt:attemptAt};
        state.set(name,kept);latest.set(name,kept);return kept;
      }
      const promotesVerifiedHistory=!!(row.historyReady&&!row.stale&&(prior?.quoteOnly||prior?.historyReady===false)&&Number(row.lastCandleAt)>=Number(prior.lastCandleAt||0)-120000);
      if(!promotesVerifiedHistory&&prior?.ok&&!prior.stale&&Date.now()-Number(prior.lastCandleAt||0)<150000&&
         (row.stale||Number(row.lastCandleAt)+60000<Number(prior.lastCandleAt))){
        // A pending API reply must not roll back a newer chart / WS snapshot.
        const kept={...prior,apiError:row.stale?'STALE_API_HISTORY':'OLDER_API_RESPONSE',tried,lastAttemptAt:attemptAt};
        state.set(name,kept);latest.set(name,kept);return kept;
      }
      state.set(name,row);latest.set(name,row);return row;
    }
    const old=state.get(name);
    if(old?.lane?.startsWith('BUBINGA-SITE-TV-BARS')&&Date.now()-Number(old.lastCandleAt||0)<150000){
      const kept={...old,apiError:best?.error||'REFRESH_FAILED',tried,lastAttemptAt:attemptAt};latest.set(name,kept);return kept;
    }
    const live=ids.find(id=>Date.now()-Number(lastQuote.get(id)?.receivedAt||0)<15000);
    if(live)return liveName334(name,live);
    const failure=old?{...old,stale:true,tried,lastAttemptAt:attemptAt,error:best?.error||'REFRESH_FAILED',status:best?.status||0,contentType:best?.contentType||'',retryInMs:best?.retryInMs||0,ageMs:old.lastCandleAt?Math.max(0,Date.now()-old.lastCandleAt):0}:
      {ok:false,name,symbol:name,assetId:ids[0]||'',resolution:'1m',lane:'BUBINGA-API',bars:[],at:attemptAt,lastAttemptAt:attemptAt,tried,error:best?.error||'BUBINGA_FETCH_FAILED',status:best?.status||0,contentType:best?.contentType||'',retryInMs:best?.retryInMs||0};
    latest.set(name,failure);return failure;
  }
  // Combine historical OHLC only with explicitly identified quote-channel ticks.
  // A disconnected historical series cannot manufacture 50 continuous candles.
  function recentJoined334(name,id,historical=[]){
    const rawTicks=tickSeries.get(id)||[],q=lastQuote.get(id),tailBar=historical[historical.length-1];
    const ticks=tailBar?rawTicks.filter(v=>v.t>=tailBar.t&&v.t<=Date.now()+60000):rawTicks.slice(-5);
    if(!ticks.length)return {bars:historical.slice(-500),quote:q||null,joined:false};
    const head=ticks[0],tail=historical[historical.length-1];
    const gap=tail?head.t-tail.t:Infinity;
    // Compare the exact asset's tick to the latest trusted candle. A 12% tolerance
    // allowed a wrong/incompatible quote to contaminate a valid 1-minute history.
    const reference=Math.abs(Number(tail?.c)||0);
    const recentWidths=historical.slice(-15).map(b=>Math.max(0,Number(b.h)-Number(b.l))).filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);
    const med=recentWidths.length?recentWidths[Math.floor(recentWidths.length/2)]:0;
    const allowed=Math.min(reference*.03,Math.max(reference*.005,med*10));
    const plausible=!!(tail&&reference>0&&Math.abs(Number(tail.c)-Number(head.o))<=allowed);
    // Never discard valid history when a quote is unjoinable. Keep it separate
    // and report the mismatch rather than fabricating a mixed-price series.
    const canJoin=!!(tail&&plausible&&gap>=-120000&&gap<=300000);
    if(!canJoin)return {bars:historical.length?historical.slice(-500):ticks.slice(-500),quote:q||null,joined:false,historyUsed:historical.length>0,joinError:tail?(plausible?'HISTORY_GAP':'WS_ASSET_PRICE_MISMATCH'):'HISTORY_MISSING'};
    const merged=new Map(historical.map(b=>[b.t,{...b}]));
    for(const t of ticks){
      const old=merged.get(t.t);
      merged.set(t.t,old?{t:t.t,o:old.o,h:Math.max(old.h,t.h),l:Math.min(old.l,t.l),c:t.c,...(old.v!=null?{v:old.v}:{})}:t);
    }
    return {bars:[...merged.values()].sort((a,b)=>a.t-b.t).slice(-500),quote:q||null,joined:true};
  }
  function liveName334(name,id){
    const prev=state.get(name),q=lastQuote.get(id);
    const base=prev?.apiBars||[];
    const joined=recentJoined334(name,id,base);
    let bars=joined.bars;
    let retainedChart=false;
    if(!joined.joined&&prev?.lane?.startsWith('BUBINGA-SITE-TV-BARS')&&Array.isArray(prev.bars)&&historical343(prev.bars,prev.quoteOnly)){
      const chartLast=Number(prev.bars.at(-1)?.t)||0;
      if(Date.now()-chartLast<150000){bars=prev.bars;retainedChart=true;}
    }
    const lastCandleAt=Number(bars.at(-1)?.t)||0;
    const ageMs=Math.max(0,Date.now()-lastCandleAt);
    const wsFresh=Date.now()-Number(q?.receivedAt||0)<=15000;
    const hasHistory=!!(retainedChart||joined.historyUsed||joined.joined);
    const quoteOnly=!hasHistory;
    const historyCount=hasHistory?trailingCount343(bars):0;
    const historyReady=hasHistory&&historyCount>=50;
    // A fresh socket packet is NOT evidence that incompatible old candles are fresh.
    const stale=ageMs>150000||(!hasHistory&&!wsFresh);
    const lane=retainedChart?'BUBINGA-SITE-TV-BARS':joined.joined?(prev?.lane?.startsWith('BUBINGA-SITE-TV-BARS')?'BUBINGA-SITE-TV-BARS+SITE-WS':'BUBINGA-API+SITE-WS'):hasHistory?(prev?.lane?.startsWith('BUBINGA-SITE-TV-BARS')?'BUBINGA-SITE-TV-BARS':'BUBINGA-API'):'SITE-WS-QUOTES';
    const row={ok:bars.length>=5,name,symbol:name,assetId:id,resolution:'1m',lane,bars,
      apiBars:base,lastCandleAt,at:Date.now(),lastSuccessAt:prev?.lastSuccessAt||0,lastAttemptAt:prev?.lastAttemptAt||0,
      stale,lastQuote:q?.price||0,lastQuoteAt:q?.receivedAt||0,lastQuoteTime:q?.t||0,
      ageMs,tried:prev?.tried||[],historyReady,historyCount,historyMissing:Math.max(0,50-historyCount),
      error:stale?'STALE_CANDLES':bars.length<5?'WAIT_HISTORY_OR_TICKS':!historyReady?'PARTIAL_HISTORY':joined.joinError||'',
      via:hasHistory?(prev?.via||'site-native-chart-datafeed'):'site-websocket-quotes',status:prev?.status||0,quoteOnly,joinError:joined.joinError||''};
    state.set(name,row);latest.set(name,row);return row;
  }
  function tick334(data){
    const id=cleanId(data?.assetId),price=Number(data?.price),now=Date.now();
    let t=Number(data?.t);
    if(Number.isFinite(t)){
      if(t>0&&t<1e11)t*=1000;
      else if(t>1e14&&t<1e17)t=Math.floor(t/1000);
      else if(t>=1e17)t=Math.floor(t/1e6);
    }
    if(!id||!(price>0)||!Number.isFinite(t)||t>now+15000||now-t>300000)return false;
    // Out-of-order packets for the same minute must not overwrite the newest
    // price or make a closed candle appear to move backwards in time.
    const seen=lastQuote.get(id);if(seen&&t<Number(seen.t))return false;
    const names=NAMES.filter(n=>(DEFAULT_IDS[n]||[]).includes(id)||String(state.get(n)?.assetId||'')===id);
    const mapped=knownIdNames.get(id);if(mapped&&!names.includes(mapped))names.push(mapped);
    // Non-default ticker quotes may be joined only after a verified TV OHLC
    // row establishes the exact symbol↔assetId association.
    for(const [name,row] of state)if(!NAMES.includes(name)&&row?.ok&&row.historyReady&&!row.quoteOnly&&String(row.assetId)===id&&!names.includes(name))names.push(name);
    if(!names.length)return false;
    // Keep the original timestamped quote observations separately from the
    // legacy 1-minute quote OHLC. Sub-minute candles must use real ticks only.
    const raw=rawQuoteSeries.get(id)||[];
    if(raw.length&&t<raw[raw.length-1].t)return false;
    if(!raw.length||t>raw[raw.length-1].t||price!==raw[raw.length-1].price)raw.push({t,price});
    const cutoff=now-1800000; // retain up to 30 minutes for 10s candle warm-up
    while(raw.length&&raw[0].t<cutoff)raw.shift();
    if(raw.length>12000)raw.splice(0,raw.length-12000);
    rawQuoteSeries.set(id,raw);
    const minute=Math.floor(t/60000)*60000;
    const arr=tickSeries.get(id)||[],last=arr[arr.length-1];
    if(last&&minute<last.t)return false;
    if(last&&minute===last.t){last.h=Math.max(last.h,price);last.l=Math.min(last.l,price);last.c=price;}
    else{arr.push({t:minute,o:price,h:price,l:price,c:price});if(arr.length>500)arr.shift();}
    tickSeries.set(id,arr);lastQuote.set(id,{price,t,receivedAt:now});
    for(const name of names)liveName334(name,id);
    if(!tickPublishTimer){tickPublishTimer=setTimeout(()=>{tickPublishTimer=0;lastTickPublish=Date.now();lastRows=trackedRows();publish(lastRows,true);},800);}
    return true;
  }
  // Native on-screen Bubinga chart bars, accepted only when symbol is exact and
  // 1-minute OHLC/time quality is strong. Never associate by screen position.
  function chartBars334(rows){
    if(!Array.isArray(rows))return 0;
    rememberChartDiagnostics342(rows);
    let accepted=0;
    for(const row of rows.slice(0,12)){
      const name=chartSymbol342(row?.symbol||'');
      if(!name||!row?.ok||!Array.isArray(row.bars)||row.bars.length<12)continue;
      if(!['1','1m','1min','1minute'].includes(String(row.resolution||'').toLowerCase())){
        chartDiagnostics.set(name,{ok:false,reason:'NOT_1M',resolution:String(row.resolution||''),at:Date.now()});continue;
      }
      const bars=parseCandles(JSON.stringify(row.bars));
      if(bars.length<12)continue;
      const now=Date.now(),last=bars.at(-1);
      if(Math.abs(now-last.t)>150000){chartDiagnostics.set(name,{ok:false,reason:'OLD_CHART_BARS',count:bars.length,at:now});continue;}
      let consecutive=1;
      for(let i=bars.length-1;i>=1&&bars[i].t-bars[i-1].t===60000;i--)consecutive++;
      if(consecutive<12){chartDiagnostics.set(name,{ok:false,reason:'CHART_GAPS',count:consecutive,at:now});continue;}
      const prev=state.get(name);
      // Accept a short native snapshot as a partial feed, but never overwrite
      // a longer fresh API/chart history with it.
      if(prev?.lane?.includes('BUBINGA-API')&&!prev.stale&&historical343(prev.bars,prev.quoteOnly)&&Number(prev.lastCandleAt)>=Number(last.t)-60000)continue;
      const id=String(prev?.assetId||cleanId(row.assetId)||oldScannerIds(name)[0]||'');
      const current=bars.slice(-consecutive);
      const oldBars=prev?.lane?.startsWith('BUBINGA-SITE-TV-BARS')?prev.bars:[];
      const combined=mergeChartBars342(oldBars,current);
      const joined=recentJoined334(name,id,combined);
      const merged=joined.joined?joined.bars:combined;
      // Preserve fresh longer history on same instrument if a mobile frame
      // temporarily exposes fewer bars or a delayed snapshot.
      if(historical343(prev?.bars,prev?.quoteOnly)&&!historical343(merged)&&Date.now()-Number(prev.lastCandleAt||0)<150000)continue;
      const lastAt=Number(merged.at(-1)?.t)||0;
      const historyCount=trailingCount343(merged),historyReady=historyCount>=50;
      const next={ok:true,name,symbol:name,assetId:id,resolution:'1m',lane:'BUBINGA-SITE-TV-BARS',bars:merged,apiBars:combined,
        lastCandleAt:lastAt,at:now,lastSuccessAt:now,lastAttemptAt:now,ageMs:now-lastAt,
        stale:now-lastAt>150000,error:historyReady?'':'PARTIAL_HISTORY',via:'site-native-chart-datafeed',quoteOnly:false,
        historyReady,historyCount,historyMissing:Math.max(0,50-historyCount),lastQuote:joined.quote?.price||0,lastQuoteAt:joined.quote?.receivedAt||0,
        tried:prev?.tried||[],dataSourceNote:'表示中チャートの実ローソク足を利用（50本未満は判定保留）'};
      state.set(name,next);latest.set(name,next);accepted++;
      chartDiagnostics.set(name,{ok:true,reason:next.error,count:merged.length,at:now,source:'SITE-TV'});
    }
    if(accepted){lastRows=trackedRows();publish(lastRows);}
    return accepted;
  }
  const sentSeries=new Map(),lastFullAt=new Map(),lastFullMinute=new Map();
  function publish(rows,quoteUpdate=false){
    // Mobile load guard: publish full OHLC only when changed. Quote-only updates
    // still publish metadata, but do not clone 20 histories every 800 ms.
    const slim=rows.map(row=>{
      if(!row)return row;
      const bars=Array.isArray(row.bars)?row.bars:[],last=bars.at(-1),prev=bars.at(-2),mid=bars[Math.floor(bars.length/2)];
      const fingerprint=JSON.stringify([row.assetId,row.name,bars.length,bars[0]?.t,mid?.c,
        prev?.t,prev?.o,prev?.h,prev?.l,prev?.c,last?.t,last?.o,last?.h,last?.l,last?.c]);
      const key=String(row.name||'')+':'+String(row.assetId||'');
      const changed=sentSeries.get(key)!==fingerprint;
      const full=changed&&(!quoteUpdate||Date.now()-Number(lastFullAt.get(key)||0)>=5000||lastFullMinute.get(key)!==last?.t);
      // Do NOT update sentSeries for a suppressed quote snapshot. Otherwise
      // the newest OHLC is forever considered sent and the chart freezes.
      if(full){sentSeries.set(key,fingerprint);lastFullAt.set(key,Date.now());lastFullMinute.set(key,last?.t);}
      return {...row,bars:full?bars:[],apiBars:undefined};
    });
    if(sentSeries.size>180)sentSeries.clear();
    const payload={ok:rows.some(x=>x?.ok),at:Date.now(),seq:++seq,source:'BUBINGA',activeSymbol:detectActiveSymbolFromPage(),rows:slim};
    try{window.postMessage({__BST322:true,kind:'BUBINGA_BARS',data:payload},'*')}catch(_){}
    try{document.documentElement.setAttribute('data-bst322-bubinga-bars',JSON.stringify({...payload,rows:slim.map(x=>({...x,bars:(x.bars||[]).slice(-140)}))}));document.dispatchEvent(new CustomEvent('bst322-bubinga-bars',{detail:payload}))}catch(_){}
  }
  let rotation=0,requestedPriority='',priorityTimer=0;
  function requestSelected(name){
    const n=trustedName(name);
    if(!n||!(oldScannerIds(n).length))return false;
    preferredSymbol=n;watchlist.add(n);requestedPriority=n;
    if(!priorityTimer)priorityTimer=setTimeout(()=>{priorityTimer=0;if(!busy)void cycle(true);},80);
    return true;
  }
  async function cycle(force=false){
    if(busy||document.hidden)return;if(!force&&globalThis.__BST334_HISTORY_SYNC_ACTIVE)return;busy=true;lastCycle=Date.now();
    try{
      const all=[...new Set([...NAMES,...watchlist].filter(n=>ALLOWED421.has(n)))];
      // Two requests per cycle at most, and the active/panel-selected asset
      // always has priority. Avoid hammering an unknown catalog of 100 pairs.
      const active=detectActiveSymbolFromPage(),priority=(requestedPriority&&all.includes(requestedPriority)?requestedPriority:preferredSymbol&&all.includes(preferredSymbol)?preferredSymbol:active&&all.includes(active)?active:NAMES[0]);
      requestedPriority='';
      const rest=all.filter(n=>n!==priority),other=rest.length?rest[(rotation++)%rest.length]:'';
      const targets=[...new Set([priority||NAMES[0],other].filter(Boolean))].slice(0,2);
      const rows=await Promise.all(targets.map(async n=>{
        const row=await fetchName(n);
        // Publish each resolved asset immediately; a slow sibling must not
        // consume the entire 10-second entry window for healthy assets.
        lastRows=trackedRows().map(row=>row?.ok?row:{...row,error:'FETCH_PENDING'});
        publish(lastRows);
        return row;
      }));
      // Quote or chart events can arrive while the HTTP requests are in flight.
      // Publish the latest state, not an outdated Promise.all snapshot.
      lastRows=targets.map((n,i)=>{
        const current=latest.get(n),pending=rows[i];
        if(!current)return pending;
        if(!pending)return current;
        const ca=Number(current.lastCandleAt||0),pa=Number(pending.lastCandleAt||0);
        const cq=Number(current.lastQuoteAt||0),pq=Number(pending.lastQuoteAt||0);
        const promoted=!!(pending.historyReady&&!pending.stale&&(current.quoteOnly||current.historyReady===false)&&pa>=ca-120000);
        return promoted?pending:ca>pa||cq>pq?current:pending;
      });
      lastRows=trackedRows();
      initialCycleDone=true;publish(lastRows);
    }finally{busy=false;
      if(requestedPriority&&!priorityTimer){priorityTimer=setTimeout(()=>{priorityTimer=0;void cycle(true);},160);}
    }
  }
  window.addEventListener?.('message',e=>{try{
    const data=e?.data,origin=String(e.origin||'');
    if(e.source!==window&&origin!=='null'&&!/^https?:\/\/(?:[^/]+\.)?(?:bubinga\.com|bubinga-[a-z0-9-]+\.com|livtex\.me)(?::\d+)?$/i.test(origin))return;
    if(data?.__BAI_ASSET_DISCOVERY===true){
      // Passive page-observed response. A name alone is not sufficient: numeric
      // ID is required, followed by verified continuous OHLC before signals.
      const added=registerCatalog(data.rows, 'OBSERVED_'+String(data.source||'PAGE'));
      if(added&&desiredSymbol)requestSelected(desiredSymbol);
      return;
    }
    if(!data?.__BST334_FEED_QUOTE&&data?.type!=='BAI_LIVE_QUOTE')return;
    tick334(data.__BST334_FEED_QUOTE?data.quote:data);
  }catch(_){}},false);
  globalThis.BST322_BUBINGA_FEED={parseCandles,refresh:()=>cycle(true),ingestQuote:tick334,ingestChartBars:chartBars334,chartSymbol:chartSymbol342,recordChartDiagnostics:rememberChartDiagnostics342,getActiveSymbol:detectActiveSymbolFromPage,registerCatalog,setPreferredSymbol:v=>{const name=trustedName(v);if(name){desiredSymbol=name;requestSelected(name);}},requestSelected,
    getSubMinuteBars:(assetId,intervalSeconds,now=Date.now())=>{
      const id=cleanId(assetId),tf=globalThis.BST_TIMEFRAME_CORE;
      if(!id||!tf||typeof tf.buildTickBars!=='function')return {ok:false,reason:'TIMEFRAME_CORE_UNAVAILABLE',bars:[]};
      const ticks=rawQuoteSeries.get(id)||[];
      return tf.buildTickBars(ticks,intervalSeconds,{now,minTicks:2});
    },
    // Unified, non-fabricating interval accessor. Returned timestamps are
    // milliseconds to match the existing AI and chart bridge interfaces.
    getTimeframeBars:(assetId,intervalSeconds,now=Date.now())=>{
      const id=cleanId(assetId),seconds=Number(intervalSeconds),tf=globalThis.BST_TIMEFRAME_CORE;
      if(!id||!Number.isFinite(seconds)||seconds<=0||!tf)return {ok:false,reason:'INVALID_REQUEST',bars:[]};
      const row=[...state.values()].find(x=>String(x?.assetId||'')===id&&x?.ok);
      const nowSec=Math.floor(Number(now)/1000);
      let result;
      if(seconds<60){
        result=tf.buildTickBars(rawQuoteSeries.get(id)||[],seconds,{now,minTicks:2});
      }else{
        // Merge the long API history with the site's richer candle values.
        // The API may return flat OHLC for an otherwise moving index; prefer
        // the site's candle at the same timestamp when its range is at least
        // as informative, while retaining older API rows not present on-site.
        const apiRows=Array.isArray(row?.apiBars)?row.apiBars:[];
        const siteRows=Array.isArray(row?.bars)?row.bars:[];
        const byTime=new Map();
        for(const b of apiRows){const t=Number(b?.t);if(Number.isFinite(t))byTime.set(t,b);}
        for(const b of siteRows){
          const t=Number(b?.t);if(!Number.isFinite(t))continue;
          const prior=byTime.get(t);
          const range=x=>Math.max(0,Number(x?.h)-Number(x?.l));
          if(!prior||range(b)>=range(prior))byTime.set(t,b);
        }
        const source=[...byTime.values()].sort((a,b)=>Number(a.t)-Number(b.t));
        const base=tf.normalizeBars(source.map(b=>({...b,t:Number(b.t)/1000})),60);
        if(seconds===60){
          result={ok:base.length>0,sourceSeconds:60,intervalSeconds:60,bars:base.map(b=>({...b,complete:nowSec>=b.t+60}))};
        }else{
          result=tf.aggregateOHLC(base,'60s',seconds);
          if(result.ok)result.bars=result.bars.map(b=>({...b,complete:b.complete&&nowSec>=b.t+seconds}));
        }
      }
      if(!result?.ok)return result||{ok:false,reason:'NO_VALID_BARS',bars:[]};
      return {...result,assetId:id,symbol:row?.name||'',source:seconds<60?'LIVE_TICKS':seconds===60?'VERIFIED_1M_OHLC':'AGGREGATED_VERIFIED_1M',barSelection:seconds>=60?'API_PLUS_RICHER_SITE_OHLC':'LIVE_TICKS',bars:result.bars.map(b=>({...b,t:b.t*1000}))};
    },
    status:()=>({catalog:[...catalog].map(([name,assetId])=>({name,assetId})),catalogAt,catalogSource,catalogMessages,catalogConflicts,preferredSymbol,busy,lastCycle,initialCycleDone,activeSymbol:detectActiveSymbolFromPage(),activeDetection,activeCandidates,chartDiagnostics:Object.fromEntries(chartDiagnostics),lastRows,quotes:[...lastQuote].map(([id,q])=>({assetId:id,...q,rawTickCount:(rawQuoteSeries.get(id)||[]).length})),rows:trackedRows()})};
  // Previously discovered name/ID pairs are remembered for 24 hours only.
  // The cached pairs remain unverified until fresh broker OHLC is fetched.
  try{
    const saved=JSON.parse(localStorage.getItem('bai-asset-catalog-417')||'null');
    if(saved&&Number.isFinite(saved.at)&&Date.now()-saved.at>=0&&Date.now()-saved.at<86400000&&Array.isArray(saved.rows)){
      registerCatalog(saved.rows,'CACHE_RESTORE');
    }
  }catch(_){}
  setTimeout(()=>cycle(true),500);setInterval(()=>cycle(false),5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>cycle(true),300)},{passive:true});
})();
