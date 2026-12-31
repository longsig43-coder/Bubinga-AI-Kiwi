/* v4.1.6 — display-only forex watchlist, trade timing and chart mark anchoring. No orders. */
(function(root){
'use strict';
const STEP=60000;
const PAIR_PRESETS=['GBP/JPY','USD/JPY','EUR/USD','EUR/JPY','AUD/JPY'];
const WATCHLIST_421=[
 {id:'GBP/JPY',label:'GBP/JPY'},
 {id:'USD/JPY',label:'USD/JPY'},
 {id:'EUR/USD',label:'EUR/USD'},
 {id:'EUR/JPY',label:'EUR/JPY'},
 {id:'AUD/JPY',label:'AUD/JPY'},
 {id:'LATAM',label:'Latman'},
 {id:'BIN IDX',label:'Bix'},
 {id:'ASIA',label:'Asia'}
];
function canonicalAsset421(value){
 const raw=String(value??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' ');
 const base=raw.replace(/(?:\s*\(OTC\)|\s+OTC)$/i,'').trim();
 if(/^(?:LATMAN|LATAM)$/.test(base))return 'LATAM';
 if(/^(?:BIX|BIN ?IDX|BINIDX)$/.test(base))return 'BIN IDX';
 if(base==='ASIA')return 'ASIA';
 const m=base.match(/^([A-Z]{3})\s*[\/_ -]?\s*([A-Z]{3})$/);
 const pair=m?m[1]+'/'+m[2]:'';
 return PAIR_PRESETS.includes(pair)&&base===raw?pair:'';
}
const ALLOWED_421=new Set(WATCHLIST_421.map(x=>x.id));
const isAllowed421=v=>ALLOWED_421.has(canonicalAsset421(v));
const label421=v=>WATCHLIST_421.find(x=>x.id===canonicalAsset421(v))?.label||String(v??'');
function canonicalPair(value){
 let s=String(value??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' ');
 const otc=/\s*(?:\(OTC\)|OTC)$/i.test(s);s=s.replace(/\s*(?:\(OTC\)|OTC)$/i,'').trim();
 const m=s.match(/^([A-Z]{3})\s*[\/_\- ]?\s*([A-Z]{3})$/);
 const codes=new Set(['USD','JPY','EUR','GBP','AUD','NZD','CAD','CHF','SGD','HKD','CNH','SEK','NOK','MXN','ZAR']);
 return m&&codes.has(m[1])&&codes.has(m[2])&&m[1]!==m[2]?m[1]+'/'+m[2]+(otc?' (OTC)':''):String(value??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' ');
}
function timing(now,h,entryAt,expiryAt,signal,offline=false,dataReady=false){
 const minute=Math.floor(now/STEP)*STEP,offset=now-minute,windowOpen=offset<=10000;
 const valid=['HIGH','LOW'].includes(signal)&&windowOpen&&entryAt===minute&&!offline&&dataReady;
 const next=minute+STEP;
 let phase=offline?'OFFLINE':!dataReady?'DATA':valid?'READY':windowOpen?'WAIT':'CLOSED';
 const label={OFFLINE:'過去データ専用・取引受付なし',DATA:'データ確認待ち・取引しない',READY:signal==='HIGH'?'▲ HIGH｜条件成立':'▼ LOW｜条件成立',WAIT:'見送り｜条件未成立',CLOSED:'受付終了｜次の1分足まで待機'}[phase];
 return {phase,label,canTradeCandidate:valid,secondsToClose:Math.max(0,Math.ceil((10000-offset)/1000)),secondsToNext:Math.ceil((STEP-offset)/1000),entryAt:minute,expiryAt:minute+Number(h)*STEP,nextAt:next,nextExpiryAt:next+Number(h)*STEP,
  symbolDirection:valid?signal:'WAIT'};
}
function markerAnchors(records,bars,width=720,height=345){
 const index=new Map(bars.map((b,i)=>[Number(b.t),i]));
 const step=(width-40)/Math.max(bars.length,1),radius=Math.max(5,Math.min(12,step*.46));
 const x=i=>20+(i+.5)*step;const output=[];
 for(const r of records||[]){
  const entry=Number(r.entryAt),expiry=Number(r.expiry),a=index.get(entry),b=index.get(expiry-STEP);
  if(a===undefined&&b===undefined)continue;
  if(a!==undefined)output.push({kind:'signal',x:x(a),y:61,radius,label:r.dir==='HIGH'?'▲':'▼',source:r.source||'past',dir:r.dir,time:entry});
  if(b!==undefined&&['○','×'].includes(r.result))output.push({kind:'result',x:x(b),y:height-52,radius,label:r.result,source:r.source||'past',dir:r.dir,time:expiry-STEP});
 }
 return output;
}
function feedQuality(name,row,now=Date.now()){
 const assetId=String(row?.assetId||'').trim();
 const idOk=/^\d{1,7}$/.test(assetId);
 const bars=Array.isArray(row?.bars)?row.bars:[];
 const lastBar=bars.at(-1);
 const age=Number.isFinite(Number(lastBar?.t))?now-Number(lastBar.t):Infinity;
 const history=!!(idOk&&row?.ok&&row?.historyReady&&!row?.quoteOnly&&bars.length>=50);
 const freshHistory=history&&row?.stale!==true&&age>=-60000&&age<=150000;
 const quoteAt=Number(row?.lastQuoteAt||0),quoteAge=quoteAt>0?now-quoteAt:Infinity;
 const quoteFresh=quoteAge>=-10000&&quoteAge<=15000;
 const quote=Number(row?.lastQuote);
 // The quote must belong to the SAME verified asset ID, and not be wildly
 // outside its 1-minute OHLC scale. No cross-symbol fallback is permitted.
 const close=Number(lastBar?.c);
 const quoteAgree=quoteFresh&&Number.isFinite(quote)&&quote>0&&Number.isFinite(close)&&close>0&&
   Math.abs(quote-close)<=Math.max(close*.03,Number(row?.lastRange||0)*10);
 const liveReady=!!(freshHistory&&quoteFresh&&quoteAgree);
 const stage=!idOk?'ID未確認':!history?'履歴未検証':!freshHistory?'履歴が古い':!quoteFresh?'ライブ価格未受信':!quoteAgree?'価格差を確認':'ライブ確認済み';
 return {idOk,history,freshHistory,quoteFresh,quoteAgree,liveReady,stage,historyAgeSec:Number.isFinite(age)?Math.floor(age/1000):null,quoteAgeSec:Number.isFinite(quoteAge)?Math.floor(quoteAge/1000):null};
}
const exported={PAIR_PRESETS,WATCHLIST_421,canonicalAsset421,isAllowed421,label421,canonicalPair,timing,markerAnchors,feedQuality};root.BAI_UI_HELPERS=exported;
if(typeof module!=='undefined'&&module.exports)module.exports=exported;
})(typeof globalThis!=='undefined'?globalThis:window);
