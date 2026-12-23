/* v4.1.7 — passive Bubinga asset discovery, main-world, read-only. No orders.
 * Only records ID/name pairs actually present in broker responses or visible DOM.
 * Does not generate guessed IDs, subscribe to new channels, or scrape account data.
 */
(function(root){
 'use strict';
 if(root.__BAI_ASSET_DISCOVERY_417__)return;
 root.__BAI_ASSET_DISCOVERY_417__=true;
 const PAIRS=/^(?:[A-Z]{3}\s*[\/_ -]?\s*[A-Z]{3}|BIN\s*IDX|ASIA|LATAM|CRYPTO\s*IDX)(?:\s*\(OTC\)|\s+OTC)?$/i;
 const currencies=new Set(['USD','JPY','EUR','GBP','AUD','NZD','CAD','CHF','SGD','HKD','CNH','SEK','NOK','MXN','ZAR','TRY','PLN','BRL']);
 const canonical=v=>{
   let s=String(v??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' ');
   const otc=/(?:\s*\(OTC\)|\s+OTC)$/i.test(s);s=s.replace(/(?:\s*\(OTC\)|\s+OTC)$/i,'').trim();
   const m=s.match(/^([A-Z]{3})\s*[\/_ -]?\s*([A-Z]{3})$/);
   if(m&&currencies.has(m[1])&&currencies.has(m[2])&&m[1]!==m[2])return m[1]+'/'+m[2]+(otc?' (OTC)':'');
   if(/^(BIN\s*IDX|ASIA|LATAM|CRYPTO\s*IDX)$/.test(s))return s.replace(/\s+/g,' ')+(otc?' (OTC)':'');
   return '';
 };
 const id=v=>{const s=String(v??'').trim();return /^\d{1,7}$/.test(s)&&Number(s)>0?s:'';};
 function extract(obj,limit=160){
  const found=new Map(),seen=new Set(),stack=[{v:obj,d:0,hint:''}];let inspected=0;
  while(stack.length&&inspected<8000&&found.size<limit){
   const {v,d,hint}=stack.pop();if(!v||typeof v!=='object'||seen.has(v)||d>9)continue;seen.add(v);inspected++;
   if(!Array.isArray(v)){
    const name=canonical(v.symbol??v.name??v.ticker??v.assetName??v.asset_name??v.displayName??v.display_name??v.shortName??v.short_name??v.pair??v.instrument?.name??v.asset?.name??v.title??v.label);
    const assetId=id(v.assetId??v.asset_id??v.instrumentId??v.instrument_id??v.underlyingId??v.underlying_id??v.asset?.id??v.instrument?.id??v.id??hint);
    if(name&&assetId){const key=name+'|'+assetId;found.set(key,{name,assetId});}
   }
   let children=[];
   if(Array.isArray(v))children=v.slice(0,500);
   else{try{const ks=Object.keys(v).slice(0,90);for(const k of ks){if(['password','token','account','profile','user','payment','session'].includes(k.toLowerCase()))continue;const x=v[k];
       if(x&&typeof x==='object')children.push({x,key:k});
       else if(typeof x==='string'&&x.length<200000&&/^(?:\s*\{|\s*\[)/.test(x)&&/asset|instrument|symbol|name/i.test(x)){
         try{children.push({x:JSON.parse(x),key:k});}catch(_){}
       }
      }}catch(_){}}
   for(const item of children){const x=Array.isArray(v)?item:item.x;
     stack.push({v:x,d:d+1,hint:Array.isArray(v)?'':(id(item.key)||'')});
   }
  }
  return [...found.values()];
 }
 const pending=new Map();let flushTimer=0,lastParse=0;
 function publish(rows,source){
  if(!rows?.length)return;
  for(const item of rows.slice(0,180)){
   const name=canonical(item.name),assetId=id(item.assetId);
   if(name&&assetId)pending.set(name+'|'+assetId,{name,assetId});
  }
  if(flushTimer)return;
  flushTimer=setTimeout(()=>{
   flushTimer=0;const data=[...pending.values()].slice(0,240);pending.clear();
   if(!data.length)return;
   try{root.top.postMessage({__BAI_ASSET_DISCOVERY:true,source,rows:data,at:Date.now()},'*');}catch(_){ }
  },220);
 }
 function tryCapture(value,source){
  try{
   if(typeof value==='string'){
    if(value.length>900000||value.length<10||!/\b(?:asset|symbol|instrument|ticker|pair|name)\b|[A-Z]{3}\/\s*[A-Z]{3}/i.test(value))return;
    value=JSON.parse(value);
   }
   publish(extract(value),source);
  }catch(_){ }
 }
 function scanDOM(){
  try{
   const selectors='[data-asset-id],[data-assetid],[data-instrument-id],[data-symbol-id],option[value],[data-asset],[data-instrument],[data-symbol]';
   const result=[];let n=0;
   for(const el of document.querySelectorAll(selectors)){
    if(++n>1800)break;
    const val=el.getAttribute('data-asset-id')||el.getAttribute('data-assetid')||el.getAttribute('data-instrument-id')||el.getAttribute('data-symbol-id')||el.getAttribute('data-asset')||el.getAttribute('data-instrument')||(el.tagName==='OPTION'?el.value:'');
    const aid=id(val);if(!aid)continue;
    const s=canonical(el.getAttribute('data-symbol')||el.getAttribute('aria-label')||el.textContent);
    if(s)result.push({assetId:aid,name:s});
   }
   publish(result,'VISIBLE_DOM');
  }catch(_){ }
 }
 // Fetch/XHR observers do not issue any requests; they read bounded clones of
 // responses that the broker site already requested.
 try{
  const original=root.fetch;
  if(typeof original==='function')root.fetch=function(...args){
   const request=original.apply(this,args);
   try{
    const url=String(args[0]?.url||args[0]||'');
    if(/asset|instrument|symbol|pair|market|terminal|config/i.test(url)){
     Promise.resolve(request).then(resp=>{
      try{
       const ct=String(resp?.headers?.get('content-type')||'');
       const len=Number(resp?.headers?.get('content-length')||0);
       if(resp?.ok&&(!len||len<900000)&&/json|text\/plain/i.test(ct))resp.clone().text().then(t=>tryCapture(t,'SITE_FETCH')).catch(()=>{});
      }catch(_){ }
     }).catch(()=>{});
    }
   }catch(_){ }
   return request;
  };
 }catch(_){ }
 try{
  const proto=root.XMLHttpRequest?.prototype;
  if(proto?.open&&proto?.send){const open=proto.open,send=proto.send;
   proto.open=function(method,url,...rest){try{this.__baiAssetUrl=String(url||'')}catch(_){}return open.call(this,method,url,...rest)};
   proto.send=function(...args){
    try{if(/asset|instrument|symbol|pair|market|terminal|config/i.test(String(this.__baiAssetUrl||''))){
     this.addEventListener('load',()=>{try{const ct=this.getResponseHeader('content-type')||'';if(!/json|text\/plain/i.test(ct))return;
      if(this.responseType==='json')tryCapture(this.response,'SITE_XHR');
      else if(!this.responseType||this.responseType==='text'){const t=this.responseText;if(t?.length<900000)tryCapture(t,'SITE_XHR')}
     }catch(_){}},{once:true});
    }}catch(_){}return send.apply(this,args);
   };
  }
 }catch(_){ }
 try{
  const Native=root.WebSocket;
  if(typeof Native==='function'){
   const wrapped=new Proxy(Native,{construct(target,args,ctor){
    const socket=Reflect.construct(target,args,ctor);
    try{if(/(?:^|\.)bubinga\.com|livtex\.me/i.test(String(socket.url||''))){
     socket.addEventListener('message',ev=>{
      try{
       if(Date.now()-lastParse<600)return;const data=ev.data;
       if(typeof data==='string'){
        if(data.length>750000||!/asset|instrument|symbol|pair|market/i.test(data))return;
        lastParse=Date.now();for(const line of data.split('\n').slice(0,5))tryCapture(line,'SITE_WS');
       }else if(typeof Blob!=='undefined'&&data instanceof Blob&&data.size<750000){
        lastParse=Date.now();data.text().then(t=>{if(/asset|instrument|symbol|pair|market/i.test(t))tryCapture(t,'SITE_WS_BLOB')}).catch(()=>{});
       }else if(typeof ArrayBuffer!=='undefined'&&data instanceof ArrayBuffer&&data.byteLength<750000){
        lastParse=Date.now();const t=new TextDecoder().decode(data);if(/asset|instrument|symbol|pair|market/i.test(t))tryCapture(t,'SITE_WS_BINARY');
       }
      }catch(_){}
     });
    }}catch(_){}return socket;
   }});
   root.WebSocket=wrapped;
  }
 }catch(_){ }
 root.addEventListener?.('message',e=>{
  if(e.source!==root||e.data?.__BAI_CATALOG_RESCAN!==true)return;
  scanDOM();
 });
 if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scanDOM,{once:true});
  else setTimeout(scanDOM,700);
  // Modern instrument menus are mounted on demand. Debounce mutation-driven
  // rescans rather than inspecting a large React terminal continuously.
  try{
   let menuTimer=0,lastMenuScan=0;
   const mo=new MutationObserver(changes=>{
    if(document.hidden||menuTimer||Date.now()-lastMenuScan<2500)return;
    const relevant=changes.some(c=>Array.from(c.addedNodes||[]).slice(0,12).some(n=>{
      if(n.nodeType!==1)return false;
      try{return n.matches?.('[role=option],option,[data-asset-id],[data-instrument-id],[data-symbol]')||
       !!n.querySelector?.('[role=option],option,[data-asset-id],[data-instrument-id],[data-symbol]');}catch(_){return false;}
    }));
    if(relevant)menuTimer=setTimeout(()=>{menuTimer=0;lastMenuScan=Date.now();scanDOM();},400);
   });
   mo.observe(document.documentElement||document,{subtree:true,childList:true});
  }catch(_){ }

 }
 if(typeof module!=='undefined'&&module.exports)module.exports={extract,canonical,id};
})(typeof globalThis!=='undefined'?globalThis:window);
