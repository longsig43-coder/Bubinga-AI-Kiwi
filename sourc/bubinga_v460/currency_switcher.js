/* Bubinga AI headless currency service 5.4.6; deep Kiwi chart-container diagnostics. */
(()=>{'use strict';if(top!==self||globalThis.BAI_CURRENCY_SWITCHER||document.getElementById('bai-currency-service'))return;
const pairs=['GBP/JPY','USD/JPY','EUR/USD','EUR/JPY','AUD/JPY','AUD/USD','GBP/USD','USD/CAD','USD/CHF','NZD/USD','LATAM','BINIDX','ASIA'];
const referenceIds=Object.freeze({'LATAM':'50','EUR/USD':'1','USD/JPY':'2','EUR/JPY':'5','GBP/JPY':'13','AUD/JPY':'17','USD/CHF':'11'}); // 過去の実機ログ・動画由来。今回確認済みとは区別し、切替には使用しない。
const verifiedLogIds=Object.freeze({'USD/JPY':'2','EUR/JPY':'5','AUD/JPY':'17','USD/CHF':'11','EUR/USD':'1','GBP/JPY':'13','GBP/USD':'8','LATAM':'50'}); // 利用者提供 v3.0〜3.7 実機ログ。明示操作でのみ復元。
const norm=s=>String(s||'').toUpperCase().replace(/[\s\u200b-\u200f\u2060\ufeff]/g,'').replace(/^([A-Z]{3}\/[A-Z]{3})(?:OTC|\(OTC\))$/, '$1(OTC)');const isPair=s=>pairs.includes(s)||/^[A-Z]{3}\/[A-Z]{3}(\(OTC\))?$/.test(s);const sleep=t=>new Promise(r=>setTimeout(r,t));
const host=document.createElement('div');host.id='bai-currency-service';host.hidden=true;host.setAttribute('aria-hidden','true');host.style.setProperty('display','none','important');document.documentElement.append(host);const r=host.attachShadow({mode:'open'});r.innerHTML='<small id="status">起動中</small>';
// OTC observations are session-only and never enter the normal asset ID stores.
const otcVerified={};
const isOtc=p=>typeof p==='string'&&p.endsWith('(OTC)')&&pairs.includes(p.slice(0,-5));
function idOwners(id,except){return [...pairs,...Object.keys(otcVerified)].filter(p=>p!==except&&(uniqueId(p)===id||(candidateBook[p]?.ids||[]).includes(id)))}
const subscribers=new Set();let servicePhase='idle',publicQueued=false,lastPublished='';
const $=s=>r.querySelector(s),status=s=>{$('#status').textContent=String(s);queuePublicState()};let clicked=false, catalogAt=null, batchResult=null;let busy=false,selected=null,logs=[],stats={},network=[],internalInfo={},transportInfo={},frameInfo=[],learned={},lastSnap=null,scheduled=false, observation=null, settled=null, manualMethod=null, diagOpen=false, cancelled=false, batch=false, availability={}, progress="", loading=true, catalogComplete=false, catalogInfo="未調査",catalogRows=[],scanTrace=[],headerTrace=null,autoFailed=false;
let traceEnabled=false;let routeMode="stealth",lastRoute="未実行";const tabSeen=new WeakMap();let recentResults=[],resultCount=0,pairChecked={},extensionReady=false;let stealthActive=null,lastStealthResult=null,lastPickerScope=null;
let lastTargetSearch=null,activeSearch=null;let searchHistory=[];
const diagKey='bubinga-id-v29-session';let leftState={},positions={},prevRun=null,diagLast='';
const idKey='bubinga-panel-ids-v30', extKey='b23learned';let storageState={extension:'読込中',local:'未確認',session:'未確認'},writeSeq=0;
function validMap(raw){let out={};if(!raw||typeof raw!=='object')return out;for(const p of pairs){let v=raw[p];if(v&&Array.isArray(v.ids)&&v.ids.length===1&&typeof v.ids[0]==='string'&&/^\d{1,12}$/.test(v.ids[0]))out[p]={ids:[v.ids[0]],sources:Array.isArray(v.sources)?v.sources.filter(x=>typeof x==='string').slice(0,20):[]}}return out}
function mergeMap(raw,source){let conflicts=[];for(const [p,v] of Object.entries(validMap(raw))){let id=v.ids[0];if((learned[p]&&learned[p].ids[0]!==id)||Object.entries(learned).some(([q,w])=>q!==p&&w.ids.includes(id))||Object.entries(otcVerified).some(([q,w])=>q!==p&&w.id===id)){conflicts.push(p);continue}learned[p]={ids:[id],sources:[...new Set([...(learned[p]?.sources||[]),...v.sources,source])].slice(0,20)}}return conflicts}
function readMirror(kind){try{let store=window[kind+'Storage'];let raw=JSON.parse(store.getItem(idKey)||'null');storageState[kind]='読込OK';return validMap(raw)}catch(e){storageState[kind]='読込不可';return {}}}
function writeMirror(kind,data){try{let store=window[kind+'Storage'],str=JSON.stringify(data);store.setItem(idKey,str);if(store.getItem(idKey)!==str)throw Error('readback');storageState[kind]='保存確認済'}catch(e){storageState[kind]='保存不可'}}
function storeIds(){let seq=++writeSeq,data=validMap(learned);writeMirror('local',data);writeMirror('session',data);if(!extensionReady){storageState.extension='読込未確認・上書き保留';return}storageState.extension='書込確認中';try{chrome.storage.local.set({[extKey]:data},()=>{if(seq!==writeSeq)return;let err=chrome.runtime.lastError;if(err){storageState.extension='保存失敗';return}try{chrome.storage.local.get([extKey],x=>{if(seq!==writeSeq)return;let err=chrome.runtime.lastError;storageState.extension=!err&&JSON.stringify(validMap(x?.[extKey]))===JSON.stringify(data)?'保存確認済':'保存照合失敗'})}catch{storageState.extension='照合不可'}})}catch{storageState.extension='保存不可'}}
function storageSummary(st){let n=Object.values(st).filter(x=>x==='保存確認済').length;return n+'/3 保存確認'+(n===3?'済':n?'（一部未確認）':'なし')}
function durableCount(){return pairs.filter(p=>uniqueId(p)).length}
// Communication candidates are stored separately; used only for validation, never to select or click.
const suppliedIds=Object.freeze({'EUR/USD':'1','USD/JPY':'2','AUD/USD':'3','USD/CAD':'4','EUR/JPY':'5','GBP/USD':'8','NZD/USD':'10','USD/CHF':'11','GBP/JPY':'13','AUD/JPY':'17'});
const candidateKey='bubinga-candidates-v35';let candidateBook={},liveIds={},topLiveIds={},domIds={},candidateStorage={extension:'未確認',local:'未確認',session:'未確認'},candidateSeq=0,candidateTimer=null;
const candidateSources=['DOM属性候補','過去実機CANVASログ','最上位受信通信候補','v3.4利用者提供通信ログ','同サイトiframe通信候補','端末候補バックアップ','タブ候補バックアップ','拡張候補バックアップ','手動候補バックアップ'];
function cleanCandidates(raw){let out={};for(const p of pairs){let o=raw?.[p];if(!o||typeof o!=='object')continue;let ids=Array.isArray(o.ids)?[...new Set(o.ids.filter(x=>typeof x==='string'&&/^\d{1,12}$/.test(x)))].sort().slice(0,24):[];if(!ids.length)continue;out[p]={ids,sources:Array.isArray(o.sources)?candidateSources.filter(x=>o.sources.includes(x)):[]}}return out}
function joinCandidates(raw,source){let before=JSON.stringify(cleanCandidates(candidateBook));for(const [p,v] of Object.entries(cleanCandidates(raw))){let old=candidateBook[p]||{ids:[],sources:[]};candidateBook[p]={ids:[...new Set([...old.ids,...v.ids])].sort().slice(0,24),sources:[...new Set([...old.sources,...v.sources,source].filter(x=>candidateSources.includes(x)))]}}candidateBook=cleanCandidates(candidateBook);return before!==JSON.stringify(candidateBook)}
function liveMap(records,source='同サイトiframe'){let out={};for(const x of Array.isArray(records)?records:[]){if(!pairs.includes(x?.p)||(source==='同サイトiframe'?x.source!=='同サイトiframe':!['XHR','fetch','WS'].includes(x.source))||typeof x.id!=='string'||!/^\d{1,12}$/.test(x.id))continue;let o=out[x.p]||{ids:[],sources:[]};o.ids.push(x.id);out[x.p]=o}return cleanCandidates(out)}
function candidateConflicts(p){let ids=candidateBook[p]?.ids||[],known=uniqueId(p);return ids.length>1||ids.some(id=>(known&&known!==id)||idOwners(id,p).length>0)||(!!known&&idOwners(known,p).length>0)}
function candidateId(p){return candidateBook[p]?.ids.length===1&&!candidateConflicts(p)?candidateBook[p].ids[0]:null}
function candidateCount(){return pairs.filter(p=>candidateId(p)).length}
function liveCount(){return pairs.filter(p=>{let a=[...new Set([...(liveIds[p]?.ids||[]),...(topLiveIds[p]?.ids||[])])];return a.length===1&&a[0]===candidateId(p)}).length}
function candidateRead(kind){try{return cleanCandidates(JSON.parse(window[kind+'Storage'].getItem(candidateKey)||'null'))}catch{return {}}}
function persistCandidates(){if(loading)return;let data=cleanCandidates(candidateBook),str=JSON.stringify(data),seq=++candidateSeq;for(const k of ['local','session'])try{let st=window[k+'Storage'];st.setItem(candidateKey,str);candidateStorage[k]=st.getItem(candidateKey)===str?'保存確認済':'照合失敗'}catch{candidateStorage[k]='保存不可'}if(!extensionReady){candidateStorage.extension='読込未確認・上書き保留';return}candidateStorage.extension='書込確認中';try{chrome.storage.local.set({[candidateKey]:data},()=>{if(seq!==candidateSeq)return;if(chrome.runtime.lastError){candidateStorage.extension='保存失敗';return}try{chrome.storage.local.get([candidateKey],x=>{if(seq!==candidateSeq)return;candidateStorage.extension=!chrome.runtime.lastError&&JSON.stringify(cleanCandidates(x?.[candidateKey]))===str?'保存確認済':'照合失敗'})}catch{candidateStorage.extension='照合不可'}})}catch{candidateStorage.extension='保存不可'}}
function explicitDomMap(records){let out={};for(let x of Array.isArray(records)?records:[]){if(!pairs.includes(x?.p)||x.source!=='DOM attribute'||!/^data-(?:asset|instrument|symbol|currency|ticker|market)-?id$/i.test(x.key)||!/^\d{1,12}$/.test(x.id))continue;let o=out[x.p]||{ids:[],sources:[]};o.ids.push(x.id);out[x.p]=o}return cleanCandidates(out)}
function updateCandidates(records){domIds=explicitDomMap(records);liveIds=liveMap(records);topLiveIds=liveMap(records,'top');let changed=joinCandidates(liveIds,'同サイトiframe通信候補');changed=joinCandidates(topLiveIds,'最上位受信通信候補')||changed;changed=joinCandidates(domIds,'DOM属性候補')||changed;if(changed&&!loading){clearTimeout(candidateTimer);candidateTimer=setTimeout(()=>{persistCandidates();note('通信ID候補保存 '+candidateCount()+'/13（確定登録と別）')},150)}}
function loadCandidates(x){joinCandidates({'LATAM':{ids:['50'],sources:[]},'ASIA':{ids:['99'],sources:[]},'BINIDX':{ids:['109'],sources:[]}},'過去実機CANVASログ');joinCandidates(Object.fromEntries(Object.entries(suppliedIds).map(([p,id])=>[p,{ids:[id],sources:[]}])),'v3.4利用者提供通信ログ');joinCandidates(candidateRead('local'),'端末候補バックアップ');joinCandidates(candidateRead('session'),'タブ候補バックアップ');joinCandidates(x?.[candidateKey],'拡張候補バックアップ');joinCandidates(liveIds,'同サイトiframe通信候補');joinCandidates(topLiveIds,'最上位受信通信候補');joinCandidates(domIds,'DOM属性候補');persistCandidates()}


try{prevRun=JSON.parse(sessionStorage.getItem(diagKey+'-operation')||sessionStorage.getItem(diagKey)||sessionStorage.getItem('bubinga-id-v29-session-operation')||sessionStorage.getItem('bubinga-id-v28-session-operation')||'null')}catch{}
function persist(){try{let d={at:new Date().toISOString(),busy,progress,catalogAt,batchResult,ids:validMap(learned),storage:storageState,logs:logs.slice(-35),catalogInfo,catalogRows,availability,leftState,scanTrace:scanTrace.slice(-100),headerTrace,current:lastSnap?single(lastSnap):null,status:$('#status').textContent};let k=JSON.stringify({...d,at:''});if(k!==diagLast){sessionStorage.setItem(diagKey,JSON.stringify(d));if(logs.some(x=>/click |一括|一覧走査|対象走査/.test(x)))sessionStorage.setItem(diagKey+'-operation',JSON.stringify(d));diagLast=k}}catch{}}
function note(s){logs.push(String(s).slice(0,500));if(logs.length>35)logs.shift();persist()}
function roots(){let a=[document],seen=new Set(a);for(let i=0;i<a.length;i++)for(const e of a[i].querySelectorAll('*')){if(e===host||e.id==='bai-shadow-host'||e.id==='bai-currency-panel-host'||e.id==='bs-id-panel')continue;let x=e.shadowRoot;if(e.tagName==='IFRAME')try{x=e.contentDocument}catch{}if(x&&!seen.has(x)){a.push(x);seen.add(x)}}return a}
function all(sel,rs=roots()){return rs.flatMap(x=>Array.from(x.querySelectorAll(sel)))}
function visible(e){if(!e?.isConnected)return false;let d=e.ownerDocument;while(d&&d!==document){let f;try{f=d.defaultView.frameElement}catch{return false}if(!f||!visible(f))return false;d=f.ownerDocument;}let b=e.getBoundingClientRect();if(!(b.width&&b.height))return false;for(let a=e;a&&a.nodeType===1;a=a.parentElement||a.getRootNode?.().host||null){let s=a.ownerDocument.defaultView.getComputedStyle(a);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||a.hidden)return false}return true}
function tabName(e){return norm(e.querySelector('.chart-tab-asset')?.textContent)}
function composedClosest(el,selector){for(let a=el;a;){if(a.matches?.(selector))return a;a=a.parentElement||a.getRootNode?.().host||null}return null}
function canvasMeta(e){let values=[e.textContent,e.getAttribute('aria-label'),e.getAttribute('title'),e.id,e.getAttribute('data-chart-id'),e.getAttribute('data-chart'),e.getAttribute('data-id'),e.getAttribute('data-name')].filter(Boolean), found=new Map();for(let text of values){for(let m of String(text).matchAll(/(?:^|\D)(\d+)@UUID-(\d+)@([A-Z]+)(?=$|\W)/ig)){let v={id:m[1],slot:m[2],mode:m[3].toUpperCase()};found.set([v.id,v.slot,v.mode].join('|'),v)}}let id=e.getAttribute('data-asset-id'),slot=e.getAttribute('data-chart-slot')||e.getAttribute('data-slot'),mode=e.getAttribute('data-mode');if(/^\d+$/.test(id||'')&&/^\d+$/.test(slot||'')&&/^(TURBO|BINARY)$/i.test(mode||'')){let v={id,slot,mode:mode.toUpperCase()};found.set([v.id,v.slot,v.mode].join('|'),v)}return {matches:[...found.values()]}}
function snapshot(){let rs=roots(),groups=all('.chart-tabs',rs).filter(visible),tabs=all('.chart-tab-item',rs).filter(visible).map(e=>({e,group:groups.indexOf(composedClosest(e,'.chart-tabs')),p:tabName(e),active:e.classList.contains('--active')||e.getAttribute('aria-selected')==='true'})).filter(x=>x.p);let raw=all('canvas',rs),canvasStats={total:raw.length,visible:0,unlabelledVisible:0,ambiguousVisible:0,docs:rs.filter(x=>x.nodeType===9).length,samples:[]},canvases=[];for(let e of raw){let vis=visible(e);if(vis)canvasStats.visible++;let m=canvasMeta(e).matches;if(!m.length&&vis)canvasStats.unlabelledVisible++;if(m.length>1&&vis)canvasStats.ambiguousVisible++;if(vis&&canvasStats.samples.length<20){let d=e.ownerDocument,ri=rs.indexOf(d),b=e.getBoundingClientRect(),chain=[];for(let a=e.parentElement,n=0;a&&n<12;a=a.parentElement,n++){let b2=a.getBoundingClientRect?.();chain.push({level:n+1,tag:a.tagName,id:a.id||'',class:String(a.className?.baseVal||a.className||'').slice(0,160),role:a.getAttribute?.('role')||'',text:String(a.innerText||a.textContent||'').replace(/\s+/g,' ').trim().slice(0,140),childCount:a.children?.length||0,rect:b2?{x:Math.round(b2.x),y:Math.round(b2.y),w:Math.round(b2.width),h:Math.round(b2.height)}:null,attrs:Array.from(a.attributes||[]).filter(v=>/^(data-|aria-|role$)/i.test(v.name)).slice(0,16).map(v=>[v.name,v.value])});}canvasStats.samples.push({doc:ri,url:(()=>{try{return d.location.href}catch{return 'cross-origin'}})(),tag:e.tagName,id:e.id||'',class:String(e.className?.baseVal||e.className||'').slice(0,160),width:e.width,height:e.height,rect:{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)},attrs:Array.from(e.attributes||[]).map(v=>[v.name,v.value]).slice(0,24),chain})}for(let v of m)canvases.push({e,...v,visible:vis,ambiguous:m.length>1})}canvasStats.chartRoots=all('.tv-lightweight-charts',rs).filter(visible).slice(0,12).map((e,i)=>{let b=e.getBoundingClientRect(),d=e.ownerDocument;return {index:i,doc:rs.indexOf(d),class:labelClass(e).slice(0,160),text:String(e.innerText||e.textContent||'').replace(/\s+/g,' ').trim().slice(0,180),rect:{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)},canvasCount:e.querySelectorAll('canvas').length,parents:(()=>{let a=e.parentElement,o=[];for(let n=0;a&&n<8;a=a.parentElement,n++)o.push({tag:a.tagName,id:a.id||'',class:labelClass(a).slice(0,160),text:String(a.innerText||a.textContent||'').replace(/\s+/g,' ').trim().slice(0,120),children:a.children?.length||0,attrs:Array.from(a.attributes||[]).filter(v=>/^(data-|aria-|role$)/i.test(v.name)).slice(0,12).map(v=>[v.name,v.value])});return o})()}});let chartRoots=all('.tv-lightweight-charts',rs).filter(visible).map(e=>({e,doc:e.ownerDocument,wrap:composedClosest(e,'.mwc-chart-wrapper')||e.parentElement}));return {rs,groups,tabs,canvases,chartRoots,canvasStats}}
function isChildDoc(doc,parent){for(let d=doc;d&&d!==parent;){let f;try{f=d.defaultView?.frameElement}catch{return false}if(!f)return false;d=f.ownerDocument;if(d===parent)return true}return false}
function chartCheck(s){
 let t=s.tabs.filter(x=>x.active),c=s.canvases.filter(x=>x.visible),diag={groups:s.groups.length,activeTabs:t.map(x=>({p:x.p,group:x.group,tag:x.e.tagName,id:x.e.id||'',class:String(x.e.className?.baseVal||x.e.className||'').slice(0,160),attrs:['data-id','data-chart-id','data-asset-id','data-slot','data-mode','aria-label'].map(k=>[k,x.e.getAttribute?.(k)]).filter(v=>v[1]),parent:(()=>{let a=x.e.parentElement,o=[];for(let n=0;a&&n<8;a=a.parentElement,n++)o.push({level:n+1,tag:a.tagName,id:a.id||'',class:String(a.className?.baseVal||a.className||'').slice(0,160),text:String(a.innerText||a.textContent||'').replace(/\s+/g,' ').trim().slice(0,160),children:a.children?.length||0,attrs:Array.from(a.attributes||[]).filter(v=>/^(data-|aria-|role$)/i.test(v.name)).slice(0,16).map(v=>[v.name,v.value])});return o})()})),canvasStats:s.canvasStats,visibleIds:c.map(x=>({id:x.id,slot:x.slot,mode:x.mode,doc:s.rs.indexOf(x.e.ownerDocument),ambiguous:x.ambiguous})),reason:'',scope:null,logicalCount:0,duplicateLayers:0,inferred:false};
 let fail=reason=>({value:null,diag:{...diag,reason}});
 if(s.groups.length!==1)return fail('チャートグループ '+s.groups.length+'件（1件必要）');
 if(t.length!==1)return fail('選択中タブ '+t.length+'件（1件必要）');
 if(t[0].group!==0)return fail('タブとチャートグループの所属が不一致');
 if(!isPair(t[0].p))return fail('対象銘柄名を認識できません');
 if(!c.length){
  // Kiwi/Bubinga's current Lightweight Charts build exposes seven anonymous
  // canvas layers. Associate the sole visible chart root with the sole active
  // tab by its wrapper text; use only a previously display-verified ID.
  const roots=(s.chartRoots||[]).filter(x=>x.doc===t[0].e.ownerDocument);
  const expected=uniqueId(t[0].p);
  const matches=roots.filter(x=>{
   const text=norm(x.wrap?.innerText||x.wrap?.textContent||'');
   return text.includes(norm(t[0].p));
  });
  let tabText='';for(let a=t[0].e;a&&a!==t[0].e.ownerDocument.body;a=a.parentElement){tabText+=' '+(a.innerText||a.textContent||'');if(a.classList?.contains('chart-tabs-content'))break;}
  const turbo=/5\s*秒以上|TURBO/i.test(tabText);
  if(roots.length!==1)return fail('匿名CANVAS：表示チャート領域が一意でない（'+roots.length+'件）');
  if(matches.length!==1)return fail('匿名CANVAS：選択タブとチャート表示名が一致しない');
  if(!expected)return fail('匿名CANVAS：表示確認済みIDが未登録 '+t[0].p);
  if(!turbo)return fail('匿名CANVAS：TURBO（5秒以上）の表示を確認できない');
  diag.scope='単一.chart-root＋選択タブ＋wrapper表示名';diag.logicalCount=1;diag.duplicateLayers=Math.max(0,s.canvasStats.visible-1);diag.inferred=true;
  diag.reason='認識成功（匿名CANVAS・単一チャート照合／保存済みID）';
  return {value:{p:t[0].p,id:expected,slot:'0',mode:'TURBO',inferred:true},diag};
 }
 let doc=t[0].e.ownerDocument,local=c.filter(x=>x.e.ownerDocument===doc);
 if(local.length){diag.scope='同一文書'}
 else{
  local=c.filter(x=>isChildDoc(x.e.ownerDocument,doc));diag.scope='子iframe';
  if(!local.length)return fail('タブとCANVASが別文書');
  if(new Set(local.map(x=>x.e.ownerDocument)).size!==1)return fail('複数子iframeにCANVASが存在');
  if(candidateConflicts(t[0].p))return fail('子iframeの銘柄ID候補が競合');
  let expected=uniqueId(t[0].p)||candidateId(t[0].p);
  if(expected&&local.some(x=>x.id!==expected))return fail('子iframeのIDを保存情報と照合できない');
  if(!expected){
   let ids=[...new Set(local.map(x=>x.id))];
   if(ids.length!==1)return fail('未登録銘柄の子iframe IDが一意でない');
   let id=ids[0],owners=idOwners(id,t[0].p);
   if(owners.length)return fail('子iframe IDが他銘柄候補と競合：'+owners.join(','));
   diag.inferred=true;diag.scope='子iframe（未登録ID・単一チャート照合）';
  }
 }
 if(local.some(x=>x.ambiguous))return fail('CANVAS内のID表記が競合');
 let logical=new Map(local.map(x=>[[x.id,x.slot,x.mode].join('|'),x]));diag.logicalCount=logical.size;diag.duplicateLayers=local.length-logical.size;
 if(logical.size!==1)return fail('同一範囲に異なるCANVAS ID/モード/スロット '+logical.size+'組');
 let v=[...logical.values()][0];
 let owners=idOwners(v.id,t[0].p);
 if(owners.length)return fail('表示CANVAS IDが他銘柄候補と競合：'+owners.join(','));
 if(c.some(x=>!local.includes(x)&&(x.ambiguous||x.id!==v.id||x.slot!==v.slot||x.mode!==v.mode)))return fail('別文書にも異なる表示CANVASが存在');
 diag.reason=diag.inferred?'認識成功（未登録ID・単一子iframe）':'認識成功';
 return {value:{p:t[0].p,id:v.id,slot:v.slot,mode:v.mode,inferred:diag.inferred},diag};
}
function chartReason(s=snapshot()){return chartCheck(s).diag.reason}
function pairings(s){let out=[];for(let t of s.tabs.filter(t=>t.active&&isPair(t.p))){let hits=[];for(let a=t.e;a&&a!==t.e.ownerDocument.body;a=a.parentElement){let ts=s.tabs.filter(x=>x.active&&a.contains(x.e)),cs=s.canvases.filter(x=>x.visible&&a.contains(x.e));if(ts.length===1&&cs.length===1){hits=cs;break}if(ts.length>1||cs.length>1)break}if(hits.length===1)out.push({p:t.p,id:hits[0].id,slot:hits[0].slot,source:'同一親要素'})}return out}
function saveOtc(p,id,source){
 if(loading||!isOtc(p)||!/^\d{1,12}$/.test(id)||idOwners(id,p).length)return false;
 const prior=otcVerified[p];if(prior&&prior.id!==id)return false;
 otcVerified[p]={id,sources:[...new Set([...(prior?.sources||[]),source])].slice(0,10)};return true;
}
function save(p,id,source){if(isOtc(p))return saveOtc(p,id,source);if(loading)return false;if(!pairs.includes(p)||!/^\d+$/.test(id))return false;let expected=uniqueId(p)||candidateId(p);if(expected&&expected!==id){note('通信/保存ID不一致 '+p+' 期待 #'+expected+' 表示 #'+id);return false}if(!uniqueId(p)&&candidateConflicts(p)){note('通信ID競合のため自動登録保留 '+p);return false}let x=learned[p]||{ids:[],sources:[]};if(x.ids.length&&!x.ids.includes(id)){note('既存ID不一致 '+p+' #'+id);return false}if(idOwners(id,p).length){note('ID競合 '+p+' #'+id);return false}let changed=false;if(!x.ids.includes(id)){x.ids.push(id);changed=true;note('ID対応 '+p+'='+id+' ('+source+')')}if(!x.sources.includes(source)){x.sources.push(source);changed=true}learned[p]=x;if(changed)storeIds();return true}
function single(s){return chartCheck(s).value}
function learn(s){if(loading||autoFailed)return;let x=single(s);if(!x||x.mode!=='TURBO'){observation=null;return}let key=x.p+'|'+x.id+'|'+x.slot+'|'+x.mode,now=Date.now();if(!observation||observation.key!==key){observation={key,at:now};return}if(now-observation.at<2500||busy)return;if(learned[x.p]?.ids.length&& !learned[x.p].ids.includes(x.id))return;if(settled&&settled.p!==x.p&&settled.id===x.id)return;if(settled&&settled.p===x.p&&settled.id!==x.id)return;if(Object.entries(learned).some(([p,v])=>p!==x.p&&v.ids.includes(x.id))){return}if(pairs.includes(x.p)&&!save(x.p,x.id,'単一チャート安定観測'))return;settled=x}

function activeIn(s,g){let a=s.tabs.filter(x=>x.group===g&&x.active);return a.length===1?a[0]:null}
function assetLabel(row){let el=row.querySelector('.asset-name');if(!el)return '';let t=norm(el.innerText||el.textContent);if(isPair(t))return t;let names=[...new Set(Array.from(el.querySelectorAll('span')).map(x=>norm(x.innerText||x.textContent)).filter(isPair))];if(names.length===1){if(/OTC/i.test(t)&&!names[0].endsWith('(OTC)'))return names[0]+'(OTC)';return names[0]}return t}
function rows(rs=roots()){const picker=globalThis.BAI_CURRENCY_PICKER||window.BAI_CURRENCY_PICKER;return all('.am-assets-body .am-asset',rs).filter(e=>(picker?.layoutVisible?picker.layoutVisible(e):visible(e))).map(e=>({e,p:assetLabel(e)})).filter(x=>x.p)}
function render(){
 let s=snapshot();lastSnap=s;selected=s.groups.length===1?0:null;bindManual(s.rs);learn(s);persist();queuePublicState();return s;
}
function choose(s){if(selected===null)throw Error('ブビンガ本体をTURBOの1チャート表示にしてください');let t=activeIn(s,selected);if(!t)throw Error('本体チャートの選択中タブを一意に確認できません');return t}
function siteHit(doc,x,y){
 if(document.getElementById('bs-id-panel'))throw Error('旧通貨切替拡張が同時起動しています');
 const first=doc.elementFromPoint(x,y),extension=el=>!!el&&(el.id==='bai-shadow-host'||el.id==='bai-currency-service'||el.id==='bai-currency-panel-host');
 if(!extension(first)||typeof doc.elementsFromPoint!=='function')return first;
 const next=Array.from(doc.elementsFromPoint(x,y)).find(el=>!extension(el));
 if(stealthActive)stealthActive.extensionOcclusion=true;return next||null;
}
function dispatchFullClick(el,coords=null){
 if(!el?.isConnected)throw Error('クリック対象が消失');
 const d=el.ownerDocument,win=d.defaultView,rect=el.getBoundingClientRect();
 const x=coords&&Number.isFinite(coords.x)?coords.x:(rect.left+rect.right)/2;
 const y=coords&&Number.isFinite(coords.y)?coords.y:(rect.top+rect.bottom)/2;
 const baseInit={bubbles:true,cancelable:true,composed:true,view:win,clientX:x,clientY:y,button:0};
 const fire=(Type,name,extra)=>{
  if(typeof Type!=='function')return;
  el.dispatchEvent(new Type(name,{...baseInit,...extra}));
 };
 fire(win.PointerEvent,'pointerdown',{pointerId:1,pointerType:'mouse',isPrimary:true,buttons:1,detail:1});
 fire(win.MouseEvent,'mousedown',{buttons:1,detail:1});
 fire(win.PointerEvent,'pointerup',{pointerId:1,pointerType:'mouse',isPrimary:true,buttons:0,detail:1});
 fire(win.MouseEvent,'mouseup',{buttons:0,detail:1});
 fire(win.MouseEvent,'click',{buttons:0,detail:1});
}
function clickOnce(el){if(!visible(el))throw Error('クリック対象が消失');dispatchFullClick(el)}
function labelClass(e){return typeof e?.className==='string'?e.className:(e?.getAttribute?.('class')||'')}
function textRects(el,expected){let d=el.ownerDocument,w=d.createTreeWalker(el,4),n,rs=[];while(n=w.nextNode()){if(norm(n.nodeValue)!==norm(expected))continue;let range=d.createRange();range.selectNodeContents(n);rs.push(...range.getClientRects())}return rs}
function textTarget(row,el,p,expected,kind){
 if(!visible(el)||!row.contains(el)||assetLabel(row)!==p)throw Error('対象銘柄の再確認失敗');
 const d=el.ownerDocument,rects=textRects(el,expected);
 // Mobile layouts sometimes split the instrument label across nested spans.
 // Only the already-verified .asset-name box may be used as a bounded fallback;
 // trade controls, SVGs, favourites and other row cells remain excluded.
 if(!rects.length&&kind==='name'){
  const b=el.getBoundingClientRect();if(b.width>0&&b.height>0)rects.push(b);
 }
 for(const b of rects){
  if(!b.width||!b.height)continue;
  const ratios=kind==='name'?[.5,.35,.65,.2,.8]:[.5];
  for(const ratio of ratios){
   const x=b.left+b.width*ratio,y=(b.top+b.bottom)/2,hit=siteHit(d,x,y);
   if(!hit||!el.contains(hit)||hit.closest('.am-asset')!==row||hit.closest('svg,button[disabled],[aria-disabled="true"],input,.am-assets-favorite'))continue;
   if(kind==='name'&&!hit.closest('.asset-name'))continue;
   if(kind==='profit'&&!hit.closest('.am-assets-profit'))continue;
   return {hit,x,y,kind};
  }
 }
 throw Error('安全な文字クリック位置なし '+p+' '+kind);
}
function exactHit(row,p,target){if(stealthActive){assertListScope(stealthActive.root);stealthActive.guard.assertTarget(row)}let {hit,x,y,kind}=target,d=row.ownerDocument;if(!row.isConnected||!visible(row)||siteHit(d,x,y)!==hit||hit.closest('.am-asset')!==row||assetLabel(row)!==p)throw Error('クリック直前の銘柄不一致');note('click '+p+' '+kind+' '+hit.tagName+' '+labelClass(hit).slice(0,60)+' ('+Math.round(x)+','+Math.round(y)+')');if(autoCurrent){autoCurrent.click=Date.now();autoCurrent.clickRoute={kind,tag:hit.tagName,ancestors:routeClasses(hit,row),document: d===document?'top':'iframe',leftOnly:kind==='profit'}}dispatchFullClick(hit,{x,y})}
function profitCells(row){let out=[];for(let wrap of row.querySelectorAll('.am-assets-profit')){let d=wrap.ownerDocument,w=d.createTreeWalker(wrap,4),n;while(n=w.nextNode()){let value=n.nodeValue.trim();if(!/^(?:\d+(?:[.,]\d+)?%?|[—–−-]|停止|休止|取引停止|取引時間外|利用不可|取引不可|CLOSED)$/.test(value))continue;let el=n.parentElement;if(el.closest('svg')||!visible(el))continue;let range=d.createRange();range.selectNodeContents(n);let box=range.getBoundingClientRect();if(!box.width||!box.height)continue;out.push({el,value,x:(box.left+box.right)/2,y:(box.top+box.bottom)/2})}}return out.sort((a,b)=>a.x-b.x)}
function leftInfo(row){let cells=profitCells(row);if(cells.length!==2||cells[1].x-cells[0].x<8||Math.abs(cells[0].y-cells[1].y)>15)return {state:'左右未確認',cells};let left=cells[0];return {state:/^\d+(?:[.,]\d+)?%?$/.test(left.value)&&!left.el.closest('[disabled],[aria-disabled="true"],.disabled,.--disabled')?'利用可':'左列無効',cells}}
function chooseTarget(row,p,base){
 if(stealthActive)stealthActive.guard.assertTarget(row);
 if(base?.mode!=='TURBO')throw Error('5秒以上（TURBO）の1チャートで実行してください');
 const {state,cells}=leftInfo(row);
 if(state==='利用可'){
  const left=cells[0];
  headerTrace={method:'left-fixed',pair:p,leftX:Math.round(left.x),rightX:Math.round(cells[1].x),leftValue:left.value,rightValue:cells[1].value};
  try{return textTarget(row,left.el,p,left.value,'profit')}
  catch(e){note('左列の文字領域を取得できないため銘柄名を使用 '+p+' '+String(e?.message||e).slice(0,70))}
 }else{
  headerTrace={method:'instrument-name',pair:p,leftState:state,cells:cells.length};
  note('倍率欄を使わず銘柄名で選択 '+p+' / '+state);
 }
 const nameEl=row.querySelector('.asset-name');
 if(!nameEl)throw Error('倍率欄が利用できず、銘柄名の選択領域もありません');
 return textTarget(row,nameEl,p,assetLabel(row),'name');
}
async function waitFor(fn,ms=4500,abort=false){let end=Date.now()+ms;while(Date.now()<end){if(abort&&cancelled)throw Error('中止しました');let x=fn();if(x)return x;await sleep(150)}return null}
function uniqueRows(p,rs){return rows(rs).filter(x=>x.p===p)}
function assertTransparentRows(rs){
 if(!stealthActive)throw Error('透明一覧の準備を確認できません');
 assertListScope(stealthActive.root);stealthActive.guard.refresh();const found=rows(rs);
 if(found.length)stealthActive.guard.assertTarget(found[0].e);
 return found;
}
async function openList(t){
 const root=t.e.getRootNode(),rs=[root];if(!stealthActive||root!==stealthActive.root)throw Error('透明一覧の所属文書を確認できません');
 const bodies=assertListScope(root);
 if(rows(rs).length){stealthActive.openRequested=true;stealthActive.pendingOpen=false;stealthActive.listObserved=true;stealthActive.guard.refresh();assertTransparentRows(rs);return rs}
 if(bodies.length){stealthActive.openRequested=true;stealthActive.pendingOpen=false;stealthActive.listObserved=true;if(await waitFor(()=>rows(rs).length,3500,true)){assertTransparentRows(rs);return rs}throw Error('開いている一覧の銘柄行を取得できません')}
 const el=t.e.querySelector('.chart-tab-asset, [class*="chart-tab-asset"], [class*="asset-select"], [class*="pair-select"], button');if(!el)throw Error('銘柄一覧ボタンがない');
 stealthActive.openRequested=true;stealthActive.pendingOpen=true;stealthActive.openDeadline=Date.now()+3500;stealthActive.opener=el;clickOnce(el);stealthActive.guard.refresh();
 if(!await waitFor(()=>{assertListScope(root);const found=rows(rs).length;if(found){stealthActive.pendingOpen=false;stealthActive.listObserved=true;assertTransparentRows(rs)}return found},3500,true))throw Error('銘柄一覧を開けない');
 return rs;
}
function inventory(names,complete){catalogAt=Date.now();catalogComplete=complete;catalogRows=[...names].sort();for(let p of pairs){availability[p]=names.has(p)?'掲載':'未確認';pairChecked[p]=catalogAt;if(!names.has(p))delete leftState[p]}note('一覧走査 '+catalogInfo+' 通常銘柄 '+pairs.filter(p=>names.has(p)).join(','))}
function scrollRoots(rs,found=rows(rs)){let out=new Set();for(let {e} of found){for(let a=e.parentElement;a&&a!==e.ownerDocument.body;a=a.parentElement){let st=a.ownerDocument.defaultView.getComputedStyle(a);if(/auto|scroll|overlay/.test(st.overflowY)&&a.clientHeight>20&&a.scrollHeight>a.clientHeight+3){out.add(a);break}}}return [...out]}
function rowSignature(rs){return rows(rs).map(x=>x.p).join('|')}
// The same identity/ID/content-position evidence protects OTC absence and
// permits wider overlapping scan windows only for a densely rendered list.
// A failure is latched for this search; no later snapshot restores that proof.
function trackOtcAbsence(rs){
 const initialRoots=scrollRoots(rs),scrollBox=initialRoots.length===1?initialRoots[0]:null;
 let reason=initialRoots.length>1?'multiple-scroll-roots':'',samples=0,initial=null,latest=null,initialRange=null;
 const idAttribute=/^(?:id|data-(?:asset|instrument|symbol|market|currency|ticker)-?id|data-id)$/i;
 function describe(found){
  const origins=new Map();
  return found.map(({e,p})=>{
   const container=scrollBox||e.closest('.am-assets-body'),rect=e.getBoundingClientRect();
   if(container&&!origins.has(container))origins.set(container,container.getBoundingClientRect());
   const origin=origins.get(container);
   const ids=[e,...e.querySelectorAll('*')].map((node,index)=>[index,Array.from(node.attributes||[]).filter(a=>idAttribute.test(a.name)).map(a=>[a.name,a.value]).sort((a,b)=>a[0].localeCompare(b[0]))]).filter(([,attrs])=>attrs.length);
   return {e,p,container,ids:JSON.stringify(ids),top:origin?rect.top-origin.top+(Number(container.scrollTop)||0):NaN,left:origin?rect.left-origin.left+(Number(container.scrollLeft)||0):NaN,height:rect.height,width:rect.width};
  });
 }
 function sample(found=rows(rs)){
  samples++;if(reason)return;
  const currentRoots=scrollRoots(rs,found);
  if(currentRoots.length!==initialRoots.length||currentRoots.some((box,i)=>box!==initialRoots[i])){reason='scroll-root-changed';return}
  const current=describe(found),range=scrollBox?{height:Number(scrollBox.scrollHeight),client:Number(scrollBox.clientHeight)}:null;
  if(current.some(x=>![x.top,x.left,x.height,x.width].every(Number.isFinite))){reason='row-position-unavailable';return}
  if(!initial){initial=current;latest=current;initialRange=range;return}
  if(range&&initialRange&&(Math.abs(range.height-initialRange.height)>3||Math.abs(range.client-initialRange.client)>3)){reason='scroll-range-changed';return}
  if(current.length!==initial.length){reason='row-count-changed';return}
  for(let i=0;i<current.length;i++){
   const a=initial[i],b=current[i];
   if(a.e!==b.e||a.container!==b.container){reason='row-identity-changed';break}
   if(a.p!==b.p){reason='row-name-changed';break}
   if(a.ids!==b.ids){reason='row-id-changed';break}
   if(Math.abs(a.top-b.top)>3||Math.abs(a.left-b.left)>3){reason='row-list-position-changed';break}
   if(Math.abs(a.height-b.height)>3||Math.abs(a.width-b.width)>3){reason='row-size-changed';break}
  }
  if(!reason)latest=current;
 }
 const diagnostic=()=>({stable:!reason,reason:reason||'stable-rendered-row-set',samples,rowCount:initial?.length||0});
 function coverage(box){
  const fail=why=>({eligible:false,reason:why});
  if(reason)return fail(reason);
  if(!box||box!==scrollBox||initialRoots.length!==1)return fail('single-scroll-root-required');
  if(samples<2||!latest?.length)return fail('initial-row-stability-unconfirmed');
  const body=latest[0].e.closest('.am-assets-body'),parent=latest[0].e.parentElement;
  if(!body||latest.some(x=>x.e.closest('.am-assets-body')!==body||x.e.parentElement!==parent||!box.contains(x.e)))return fail('single-row-stack-required');
  const raw=Array.from(body.querySelectorAll('.am-asset'));
  if(raw.length!==latest.length||raw.some((row,i)=>row!==latest[i].e))return fail('raw-row-set-incomplete');
  // Filters, hidden rows, spacer gaps, multiple columns and unknown geometry
  // never justify a larger step. The existing conservative search still works.
  const filters=all('[data-b51-stealth-mask] input,[data-b51-stealth-mask] textarea',rs);
  if(filters.some(el=>visible(el)&&!['checkbox','radio','button','submit','hidden'].includes(String(el.getAttribute('type')||'text').toLowerCase())&&String(el.value||'').trim()))return fail('active-picker-filter');
  const view=box.ownerDocument.defaultView,css=view.getComputedStyle(box),rowCss=view.getComputedStyle(parent);
  const px=value=>typeof value==='string'&&/^(?:\d+(?:\.\d+)?|\.\d+)(?:px)?$/.test(value.trim())?Number.parseFloat(value):NaN;
  const paddingTop=px(css.paddingTop),paddingBottom=px(css.paddingBottom),paddingLeft=px(css.paddingLeft),paddingRight=px(css.paddingRight),borderBottom=px(css.borderBottomWidth);
  const rowGap=rowCss.rowGap==='normal'?0:px(rowCss.rowGap);
  const clientTop=Number(box.clientTop),clientLeft=Number(box.clientLeft),clientHeight=Number(box.clientHeight),clientWidth=Number(box.clientWidth),scrollHeight=Number(box.scrollHeight),scrollWidth=Number(box.scrollWidth),rect=box.getBoundingClientRect();
  if(![paddingTop,paddingBottom,paddingLeft,paddingRight,borderBottom,rowGap,clientTop,clientLeft,clientHeight,clientWidth,scrollHeight,scrollWidth].every(Number.isFinite))return fail('padding-or-client-geometry-unknown');
  if(clientHeight<=20||clientWidth<=0||scrollHeight<=clientHeight||scrollWidth>clientWidth+3||Math.abs(rect.height-clientHeight-clientTop-borderBottom)>3)return fail('unsupported-scroll-geometry');
  const expectedWidth=clientWidth-paddingLeft-paddingRight,tolerance=3;
  let bottom=paddingTop,maxRowHeight=0;
  for(let i=0;i<latest.length;i++){
   const row=latest[i],top=row.top-clientTop,left=row.left-clientLeft;
   if(!(row.height>0&&row.width>0))return fail('nonpositive-row-geometry');
   if(Math.abs(left-paddingLeft)>tolerance||Math.abs(row.width-expectedWidth)>tolerance)return fail('row-column-or-width-mismatch');
   const gap=top-bottom,allowedGap=i?rowGap:0;
   if(gap < -tolerance||Math.abs(gap-allowedGap)>tolerance)return fail(i?'row-coverage-gap-or-overlap':'row-start-not-covered');
   bottom=top+row.height;maxRowHeight=Math.max(maxRowHeight,row.height);
  }
  if(Math.abs(bottom+paddingBottom-scrollHeight)>tolerance)return fail('row-end-not-covered');
  const conservative=Math.max(20,Math.floor(clientHeight*.48));
  const step=Math.min(Math.floor(clientHeight*.85),Math.floor(clientHeight-maxRowHeight-12));
  if(step<=conservative)return fail('insufficient-row-overlap');
  return {eligible:true,reason:'dense-dom-content-coverage',rows:latest.length,step,overlap:clientHeight-step,maxRowHeight,
   paddingTop,paddingBottom,rowGap,clientHeight,scrollHeight,coveredStart:paddingTop,coveredEnd:bottom};
 }
 sample();
 return {sample,diagnostic,coverage,assert(p,absence){
  sample();const state=diagnostic();if(absence)absence.rowSet=state;
  if(reason){if(absence){absence.complete=false;absence.reason='unstable-rendered-row-set'}throw Error(p+'：一覧の行構成・ID・位置が変化したためOTCの一意性を確認できません（'+reason+'）')}
 }};
}
async function scrollSettle(rs,proof=null){
 let prev='',same=0;
 for(let i=0;i<16;i++){
  if(cancelled)throw Error('中止しました');await sleep(180);
  // One synchronous row snapshot feeds both checks; no cross-tick cache.
  const found=rows(rs);proof?.sample(found);const sig=found.map(x=>x.p).join('|');
  if(sig&&sig===prev){if(++same>=3&&i>=4)return true}else{same=0;prev=sig}
 }
 return false;
}
async function walkList(rs,target=null,forceFull=false,absenceProof=null){
 const started=Date.now(),names=new Set(),trace=[];
 const observation={target,complete:false,rangeComplete:false,endReached:false,reason:'searching',steps:0,scans:0,settles:0,fastSteps:0,conservativeSteps:0,rewinds:0,stepMode:'unproven',stepReason:'initial-stability-pending',elapsed:0,coverage:null,initialRange:null,finalRange:null,checkpoints:[]};
 if(target)lastTargetSearch=observation;activeSearch=observation;
 const proof=absenceProof||trackOtcAbsence(rs);
 let found=[],hits=[],box=null,complete=true,ended=false,fastAllowed=true;
 const label=target?aiName(target):'通貨一覧';
 const collect=()=>{
  found=assertTransparentRows(rs);proof.sample(found);
  for(const item of found){
   names.add(item.p);
   if(pairs.includes(item.p)){
    availability[item.p]='掲載';leftState[item.p]=leftInfo(item.e).state;pairChecked[item.p]=Date.now();
    if(box){const row=item.e.getBoundingClientRect(),view=box.getBoundingClientRect();if(row.top>=view.top&&row.bottom<=view.bottom)positions[item.p]=Math.round(box.scrollTop)}
   }
  }
  observation.scans++;
  const position=box?Math.round(box.scrollTop):null;
  trace.push({pos:position,n:found.length,normal:found.filter(x=>pairs.includes(x.p)).map(x=>x.p),first:found[0]?.p,last:found.at(-1)?.p});
  if(observation.checkpoints.length<110)observation.checkpoints.push(position);
  hits=target?found.filter(x=>x.p===target):[];return hits;
 };
 const settle=async()=>{observation.settles++;return scrollSettle(rs,proof)};
 const range=()=>({scrollHeight:Number(box.scrollHeight),clientHeight:Number(box.clientHeight),max:Math.max(0,Number(box.scrollHeight)-Number(box.clientHeight))});
 const updatePlan=()=>{
  const evidence=proof.coverage(box);observation.coverage=evidence;
  if(!fastAllowed||!evidence.eligible){observation.stepMode=observation.rewinds?'conservative-after-proof-change':'conservative';observation.stepReason=evidence.reason;return {fast:false,step:Math.max(20,Math.floor(box.clientHeight*.48))}}
  observation.stepMode='dense-dom-overlap';observation.stepReason=evidence.reason;return {fast:true,step:evidence.step};
 };
 const positionStop=Symbol('unconfirmed-scroll-position');
 function requireScrollPosition(from,requested,phase){
  if(cancelled)throw Error('中止しました');
  const actual=Number(box.scrollTop),actualFinite=Number.isFinite(actual),requestedFinite=Number.isFinite(requested);
  if(actualFinite&&requestedFinite&&Math.abs(actual-requested)<=3)return actual;
  // A snap/undershoot cannot count as a visited interval. Keep the requested
  // coordinate from before the wait; a changed range must not redefine it.
  complete=false;observation.complete=false;observation.rangeComplete=false;
  observation.reason=phase==='forward'&&actualFinite&&Number.isFinite(from)&&actual<=from+1?'scroll-did-not-advance':'scroll-position-unconfirmed';
  observation.positionFailure={phase,from:Number.isFinite(from)?from:null,requested:requestedFinite?requested:null,actual:actualFinite?actual:null,tolerance:3,actualFinite};
  observation.finalRange=range();
  observation.error='一覧の指定位置への到達を確認できないため、全範囲確認を中止しました';
  note(observation.error+' '+JSON.stringify(observation.positionFailure));status(label+'：一覧の指定位置を確認できないため停止します');
  throw positionStop;
 }
 try{
  collect();if(target&&hits.length){observation.reason='target-found-in-rendered-rows';return hits}
  const rootsNow=scrollRoots(rs,found);
  if(rootsNow.length!==1){
   observation.rangeComplete=rootsNow.length===0&&found.length>0;observation.complete=observation.rangeComplete&&proof.diagnostic().stable;observation.reason=rootsNow.length===0?'all-rendered-rows':'multiple-scroll-roots';
   catalogInfo='スクロール領域 '+rootsNow.length+' / '+observation.scans+'地点';
   if(!target){scanTrace=trace;inventory(names,false)}return [];
  }
  box=rootsNow[0];observation.initialRange=range();
  if(!target&&!forceFull){
   const initial=found.map(x=>x.p).join('|'),max=range().max;let stable=!!initial;
   for(const pos of [0,Math.floor(max/2),max]){
    const from=Number(box.scrollTop);box.scrollTop=pos;stable=(await settle())&&stable;requireScrollPosition(from,pos,'inspection-sample');collect();
    if(found.map(x=>x.p).join('|')!==initial||Math.abs(box.scrollTop-pos)>3||Math.abs(range().max-max)>3){stable=false;break}
   }
   if(stable){
    observation.reason='sampled-three-positions';observation.stepMode='inspection-sample';observation.stepReason='full-range-not-claimed';
    catalogInfo=observation.scans+'地点 / 同一一覧の簡易確認 / 異なる銘柄 '+names.size+' / 全範囲未保証';scanTrace=trace;inventory(names,false);
    const from=Number(box.scrollTop);box.scrollTop=0;await settle();requireScrollPosition(from,0,'inspection-return-to-head');return [];
   }
   note('一覧変化を検出：全範囲走査に切替');
  }
  // Requested currencies always continue through the full range. A three-point
  // miss cannot establish absence, including when OTC permission is OFF.
  status(label+'：現在の一覧を先頭から確認中');
  const headFrom=Number(box.scrollTop);box.scrollTop=0;complete=await settle();requireScrollPosition(headFrom,0,'initial-head');
  for(let i=0;i<100;i++){
   if(cancelled)throw Error('中止しました');
   if(!box.isConnected||!visible(box)){complete=false;observation.reason='scroll-container-unavailable';break}
   collect();
   if(target&&hits.length){observation.reason='target-found-during-full-search';note('スクロール発見 '+target+' / '+observation.scans+'地点');return hits}
   const currentRoots=scrollRoots(rs,found);
   if(currentRoots.length!==1||currentRoots[0]!==box){complete=false;observation.reason='scroll-root-changed';break}
   const currentRange=range(),position=Number(box.scrollTop)||0;observation.finalRange=currentRange;
   if(position>=currentRange.max-3){ended=true;break}
   const plan=updatePlan(),next=Math.min(currentRange.max,position+plan.step);
   status(label+'：現在の一覧を確認中（'+Math.round(position/Math.max(1,currentRange.max)*100)+'%）');
   box.scrollTop=next;observation.steps++;if(plan.fast)observation.fastSteps++;else observation.conservativeSteps++;
   const settledNow=await settle();if(!settledNow)complete=false;
   requireScrollPosition(position,next,'forward');
   if(box.scrollTop<=position+1){complete=false;observation.reason='scroll-did-not-advance';break}
   // A failed dense-DOM proof must not leave the just-crossed interval skipped.
   // Return to the last confirmed position and replay it with the old overlap.
   if(plan.fast){
    const after=proof.coverage(box),now=range();
    if(!settledNow||!after.eligible||Math.abs(now.max-currentRange.max)>3||Math.abs(now.clientHeight-currentRange.clientHeight)>3){
     fastAllowed=false;observation.rewinds++;observation.stepMode='conservative-after-proof-change';observation.stepReason=after.reason||'scroll-stability-changed';
     note('一覧の連続配置の証明が変化：直前位置から通常幅で再確認 '+observation.stepReason);
     status(label+'：一覧の変化を検出したため直前位置から再確認中');
     const rewindFrom=Number(box.scrollTop),rewindTo=Math.min(range().max,position);
     box.scrollTop=rewindTo;if(!await settle())complete=false;requireScrollPosition(rewindFrom,rewindTo,'rewind');
    }
   }
  }
  observation.endReached=ended;observation.rangeComplete=complete&&ended;
  // Reaching the end after a row replacement does not prove that an already
  // visited prefix is still the same list. Report that distinction even when
  // OTC is OFF; a requested normal row may still be selected when observed.
  observation.complete=observation.rangeComplete&&proof.diagnostic().stable;
  observation.reason=observation.complete?'stable-end-reached':observation.rangeComplete?'unstable-rendered-row-set':observation.reason==='searching'?'incomplete-scroll':observation.reason;
  if(box)observation.finalRange=range();
  catalogInfo=observation.scans+'地点 / '+(ended?'末端到達':'部分走査')+' / 異なる銘柄 '+names.size+' / 現在の一覧の観測';
  if(!target){
   scanTrace=trace;
   if(visible(box)){
    const from=Number(box.scrollTop);box.scrollTop=0;if(!await settle()){observation.complete=false;observation.reason='return-to-head-not-stable'}
    requireScrollPosition(from,0,'inspection-return-to-head');
   }
   if(!proof.diagnostic().stable){observation.complete=false;observation.reason='unstable-rendered-row-set'}
   inventory(names,observation.complete);
  }
  else{for(const p of pairs)if(names.has(p))availability[p]='掲載';note('対象走査 '+target+' '+catalogInfo)}
  return hits;
 }catch(error){
  if(error===positionStop){
   // Return an explicitly incomplete search so normal switches and the OTC
   // fallback use their existing failure path. Inspections retain partial data.
   if(!target){scanTrace=trace;catalogInfo=observation.scans+'地点 / 指定位置未確認 / 部分走査';inventory(names,false)}
   return [];
  }
  observation.complete=false;observation.reason=cancelled?'cancelled':'search-error';observation.error=String(error?.message||error).slice(0,160);throw error;
 }
 finally{
  observation.elapsed=Date.now()-started;observation.rowSet=proof.diagnostic();
  searchHistory.push(observation);searchHistory=searchHistory.slice(-12);
  if(stealthActive){stealthActive.searches=stealthActive.searches||[];stealthActive.searches.push(observation);if(stealthActive.searches.length>30)stealthActive.searches.shift()}
  if(activeSearch===observation)activeSearch=null;
 }
}
// A filtered list cannot prove that a regular asset is unavailable.
function assertOtcFallbackUnfiltered(rs,p){
 const hiddenNormal=all('.am-assets-body .am-asset',rs).some(row=>assetLabel(row)===p&&!visible(row));
 if(hiddenNormal)throw Error(p+'：非表示の通常通貨行があるためOTCに代用しません');
 const filters=all('[data-b51-stealth-mask] input,[data-b51-stealth-mask] textarea',rs);
 if(filters.some(el=>visible(el)&&!['checkbox','radio','button','submit','hidden'].includes(String(el.getAttribute('type')||'text').toLowerCase())&&String(el.value||'').trim()))throw Error(p+'：一覧の検索条件が残っているためOTCに代用しません。検索を解除してから再実行してください');
}
// Only explicit asset/instrument attributes may constrain a new OTC ID.
// Generic row IDs/data-id values are structural and are never promoted.
function explicitOtcRowId(row,p){
 const attrs=['data-asset-id','data-assetid','data-instrument-id','data-symbol-id','data-market-id','data-currency-id','data-ticker-id'];
 const ids=new Set(),nodes=[row,...row.querySelectorAll(attrs.map(k=>'['+k+']').join(','))];
 for(const node of nodes)for(const key of attrs){const value=node.getAttribute(key);if(/^\d{1,12}$/.test(value||''))ids.add(value)}
 if(ids.size>1)throw Error(aiName(p)+'：銘柄行の明示IDが競合しています');
 const id=[...ids][0]||null;
 if(id&&idOwners(id,p).length)throw Error(aiName(p)+'：銘柄行のIDが通常通貨または別銘柄と競合しています');
 return id;
}
function sameChart(a,b){return !!a&&!!b&&a.p===b.p&&a.id===b.id&&a.slot===b.slot&&a.mode===b.mode}
async function settleTarget(rs,p,absenceProof=null){let last='',n=0;for(let i=0;i<14;i++){if(cancelled)throw Error('中止しました');await sleep(150);absenceProof?.sample();let a=uniqueRows(p,rs);if(a.length!==1){last='';n=0;continue}let b=a[0].e.getBoundingClientRect(),c=leftInfo(a[0].e);let sig=JSON.stringify([Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height),c.state,c.cells.map(x=>[Math.round(x.x),Math.round(x.y)])]);if(sig===last){if(++n>=2)return true}else{last=sig;n=0}}return false}
function uniqueId(p){if(isOtc(p))return otcVerified[p]?.id||null;let ids=learned[p]?.ids;return ids?.length===1?ids[0]:null}
function validationId(p){return candidateConflicts(p)?null:(uniqueId(p)||candidateId(p))}
function idSummary(){return {candidateIds:candidateCount(),displayVerified:durableCount(),usableForValidation:pairs.filter(p=>validationId(p)).length,missing:pairs.filter(p=>!validationId(p)),candidatesMissing:pairs.filter(p=>!candidateId(p)),conflicts:pairs.filter(candidateConflicts)}}
function targetCategoryKind(p){
 return ['LATAM','BINIDX','ASIA'].includes(p)?'IDX':'FX';
}
function pickerControlsRoot(rs){
 // On the current mobile Bubinga picker, the search row is a sibling of the
 // 固定 and 取引できる資産 sections, not a descendant of either section.
 // Use only the common popup envelope already proven by currency_picker.js.
 const envelope=stealthActive?.root===rs?.[0]?stealthActive.pickerEnvelope:null;
 return envelope?.isConnected&&visible(envelope)?[envelope]:rs;
}
function findCategoryTab(rs,kind){
 const wanted=kind==='IDX'?/^(?:IDX|INDICES|INDEX|インデックス)$/i:/^(?:FX|FOREX|CURRENCIES|CURRENCY|通貨|通貨ペア)$/i;
 const scopes=pickerControlsRoot(rs),selector=scopes.length===1&&scopes[0]===stealthActive?.pickerEnvelope?
  '[role="tab"],button,.am-tab,[class*="tab"]':'.am-assets-section [role="tab"], .am-assets-section button, .am-assets-section .am-tab, .am-assets-section [class*="tab"]';
 const tabs=all(selector,scopes).filter(el=>visible(el)&&!el.closest('.am-asset,.chart-tabs,[data-b51-stealth-protect]'));
 const label=el=>norm(el.innerText||el.textContent||el.getAttribute?.('aria-label')||'');
 const exact=tabs.filter(el=>wanted.test(label(el)));
 if(exact.length===1)return exact[0];
 if(exact.length>1)return null;
 // Current Kiwi/Bubinga mobile picker uses a two-tab header: 固定 and NFX.
 // NFX is the full instrument catalogue (not an FX-only or index-only tab),
 // so it is the safe fallback for both target families when the target is not
 // already present in the currently rendered rows.
 const nfx=tabs.filter(el=>/^NFX(?:ASSETS|MARKETS)?$/i.test(label(el)));
 return nfx.length===1?nfx[0]:null;
}
function findPickerSearchInput(rs){
 const scopes=pickerControlsRoot(rs),verified=scopes.length===1&&scopes[0]===stealthActive?.pickerEnvelope;
 const selector=verified?'input[type="search"],input[type="text"],input:not([type])':'.am-assets-section .am-search input, .am-assets-section input[type="search"], .am-assets-section input[type="text"], .am-assets-section input:not([type])';
 const inputs=all(selector,scopes).filter(visible);
 return inputs.find(el=>{
  if(el.disabled||el.readOnly||el.closest('[data-b51-stealth-protect]'))return false;
  const hint=[el.placeholder,el.getAttribute?.('aria-label'),el.getAttribute?.('data-testid')].filter(Boolean).join(' ');
  return !verified||/資産|検索|銘柄|通貨|asset|instrument|symbol|pair|search/i.test(hint);
 })||null;
}
function setNativeInputValue(input,val){
 const d=input.ownerDocument,win=d.defaultView;
 const setter=Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value')?.set;
 if(setter)setter.call(input,val);else input.value=val;
 input.dispatchEvent(new win.Event('input',{bubbles:true,composed:true}));
 input.dispatchEvent(new win.Event('change',{bubbles:true,composed:true}));
}
async function switchToOriginal(p,options={}){
 clicked=false;if(cancelled)throw Error('中止しました');
 const before=render(),t=choose(before),g=selected,base=single(before);
 let actual=p,known=uniqueId(p),expected=known||candidateId(p);
 if(!base)throw Error('チャート認識停止：'+chartReason(before));
 if(base.mode!=='TURBO')throw Error('TURBOの1チャートで実行してください');
 if(candidateConflicts(p))throw Error(p+'：通信ID競合のため切替保留');
 if(t.p===p){
  if(expected&&expected!==base.id)throw Error('現在のIDが保存済みIDと不一致');
  if(settled?.p===p&&settled.id===base.id)save(p,base.id,'現在表示');
  status(aiName(p)+' 選択済み');return base;
 }
 status(aiName(p)+'：一覧を透明化して切替中');
 const rs=await openList(t),allowOtc=options.allowOtc===true&&/^[A-Z]{3}\/[A-Z]{3}$/.test(p);
 const absenceProof=allowOtc?trackOtcAbsence(rs):null;let absence=null;
 let activeSearchInput=null,prevSearchValue='';
 const clearPickerSearch=()=>{
  if(activeSearchInput&&activeSearchInput.isConnected){
   try{setNativeInputValue(activeSearchInput,prevSearchValue)}catch{}
  }
  activeSearchInput=null;prevSearchValue='';
 };
 // Keep a search-filtered row mounted until it has actually been selected and
 // the chart transition has been verified. Restoring the query immediately
 // after searching causes React to remove the target row before the click.
 try{
  let a=await walkList(rs,p,allowOtc,absenceProof);
  if(a.length===0){
   const kind=targetCategoryKind(p),catTab=findCategoryTab(rs,kind);
   if(catTab){
    note('カテゴリータブ切替 '+p+' → '+norm(catTab.innerText||catTab.textContent||'NFX'));
    dispatchFullClick(catTab);
    await scrollSettle(rs,absenceProof);
    a=await walkList(rs,p,allowOtc,absenceProof);
   }
  }
  if(a.length===0){
   const searchInput=findPickerSearchInput(rs);
   if(searchInput){
    activeSearchInput=searchInput;
    prevSearchValue=String(searchInput.value||'');
    const queryText=aiName(p);
    note('検索ボックス入力 '+p+' → '+queryText);
    setNativeInputValue(searchInput,queryText);
    await scrollSettle(rs,absenceProof);
    a=await walkList(rs,p,allowOtc,absenceProof);
    if(a.length===0&&queryText!==p){
     setNativeInputValue(searchInput,p);
     await scrollSettle(rs,absenceProof);
     a=await walkList(rs,p,allowOtc,absenceProof);
    }
   }
  }
  if(a.length===0&&allowOtc){
   assertOtcFallbackUnfiltered(rs,p);
   absence=lastTargetSearch;
   if(stealthActive)stealthActive.otcFallback={requested:p,actual:p+'(OTC)',allowed:true,normalSearch:absence};
   absenceProof.assert(p,absence);
   if(!absence||absence.target!==p||!absence.complete)throw Error(p+'：通常通貨の探索が未完了のためOTCに代用しません');
   status(p+'：現在の一覧に通常通貨なし。許可されたOTCを確認中');
   actual=p+'(OTC)';known=uniqueId(actual);expected=known;
   a=await walkList(rs,actual,true,absenceProof);absenceProof.assert(p,absence);
   if(a.length!==1)throw Error(p+' 通常銘柄 0 件 / '+aiName(actual)+' '+a.length+' 件');
  }else if(a.length!==1){
   availability[p]=a.length?'掲載':'未確認';delete leftState[p];pairChecked[p]=Date.now();
   if(a.length===0){
    if(!lastTargetSearch?.complete)throw Error(p+'：現在の一覧の全範囲確認が未完了です。通常通貨の不在は確定していません');
    const checked=lastTargetSearch.reason==='all-rendered-rows'?'現在の表示行を確認':'現在の一覧を末端まで確認';
    const otcNote=/^[A-Z]{3}\/[A-Z]{3}$/.test(p)?'OTC許可はOFFです':'この銘柄はOTC代替の対象外です';
    throw Error(p+'：'+checked+'しましたが、通常通貨は未検出です（通常銘柄 0 件）。'+otcNote);
   }
   throw Error(p+' 通常銘柄 '+a.length+' 件（OTC代用なし）');
  }
  if(actual!==p){
   const rowId=explicitOtcRowId(a[0].e,actual);
   if(rowId&&expected&&rowId!==expected)throw Error(aiName(actual)+'：銘柄行の明示IDと確認済みIDが不一致です');
   if(rowId)expected=rowId;
  }
  // A currently selected OTC never suppresses the regular-asset search above.
  if(actual===base.p){
   if(expected&&expected!==base.id)throw Error('現在のOTC IDが当セッションの確認IDと不一致');
   await stableCurrent(base,'選択済みOTCの安定CANVAS');
   assertOtcFallbackUnfiltered(rs,p);absenceProof.assert(p,absence);
   status(aiName(actual)+' 選択済み');return base;
  }
  a[0].e.scrollIntoView({block:'nearest',inline:'nearest'});
  if(!await settleTarget(rs,actual,actual!==p?absenceProof:null))throw Error('対象銘柄行が安定しません');
  if(cancelled)throw Error('中止しました');
  a=uniqueRows(actual,rs);if(a.length!==1)throw Error('銘柄行の再確認失敗');
  const row=a[0].e;
  if(assetLabel(row)!==actual)throw Error('銘柄不一致');
  if(actual!==p){assertOtcFallbackUnfiltered(rs,p);absenceProof.assert(p,absence);if(uniqueRows(p,rs).length)throw Error('通常通貨が再出現したためOTC代用を停止しました');}
  if(actual===p){availability[p]='掲載';leftState[p]=leftInfo(row).state;pairChecked[p]=Date.now();}
  if(!sameChart(base,single(snapshot())))throw Error('探索中に本体チャートが変更されたため停止');
  note('左列状態='+leftInfo(row).state+' mode='+base.mode+' 倍率='+profitCells(row).map(x=>x.value).join(','));
  const target=chooseTarget(row,actual,base);
  if(cancelled||!sameChart(base,single(snapshot())))throw Error('クリック直前にチャート変更または中止を検出');
  const recheck=chooseTarget(row,actual,base);
  if(target.hit!==recheck.hit||target.kind!==recheck.kind)throw Error('クリック対象が変化したため停止');
  if(actual!==p){assertOtcFallbackUnfiltered(rs,p);absenceProof.assert(p,absence);if(uniqueRows(p,rs).length)throw Error('クリック直前に通常通貨が再出現したため停止');}
  exactHit(row,actual,recheck);clicked=true;
  // Some builds accept only the instrument-name target. Retry it once only
  // after a verified non-name click left the original chart unchanged.
  await sleep(1900);
  const firstState=snapshot(),firstChart=single(firstState),firstName=activeIn(firstState,g)?.p||'';
  if(target.kind!=='name'&&sameChart(base,firstChart)&&firstName===base.p){
   const retryRows=uniqueRows(actual,rs);
   if(retryRows.length===1){
    const retryRow=retryRows[0].e,nameEl=retryRow.querySelector('.asset-name');
    try{
     const nameTarget=textTarget(retryRow,nameEl,actual,actual,'name');
     if(!cancelled&&sameChart(base,single(snapshot()))&&activeIn(snapshot(),g)?.p===base.p){
      note('代替クリック '+actual+' name '+labelClass(nameTarget.hit).slice(0,60));
      if(autoCurrent)autoCurrent.clickRoute2={kind:'name',tag:nameTarget.hit.tagName,document:nameEl.ownerDocument===document?'top':'iframe'};
      exactHit(retryRow,actual,nameTarget);clicked=true;
     }
    }catch(e){note('代替クリックを見送り '+actual+' '+String(e?.message||e).slice(0,90));}
   }
  }
  status(aiName(actual)+'：チャート描画待ち');let stableAt=0,last='';
  const after=await waitFor(()=>{
   const s=snapshot(),cur=activeIn(s,g)?.p||'',c=single(s),key=cur+'|'+(c?.id||'')+'|'+(c?.mode||'')+'|'+(c?.slot||'');
   if(key!==last){
    note('対象チャート '+(g+1)+' → '+key);last=key;stableAt=Date.now();
    if(autoCurrent&&autoCurrent.transitions.length<32)autoCurrent.transitions.push({ms:stableAt-autoCurrent.start,p:cur,id:c?.id||null,mode:c?.mode||null,slot:c?.slot||null});
   }
   const matching=cur===actual&&c&&c.p===actual&&c.id!==base.id&&c.mode===base.mode&&c.slot===base.slot&&(!expected||expected===c.id);
   if(cur===actual&&c&&Date.now()-stableAt>=5000&&(c.mode!==base.mode||c.slot!==base.slot||expected&&c.id!==expected))throw Error(aiName(actual)+'：表示ID/モード/スロット不一致が5秒継続（期待ID '+(expected||'未確認')+' / 表示ID '+c.id+'）');
   return matching&&Date.now()-stableAt>=(known?1200:2500)?s:null;
  },40000,true);
  if(!after){
   const late=snapshot(),c=single(late),cur=activeIn(late,g)?.p||'不明';
   throw Error(cur===actual?aiName(actual)+'：通貨表示一致・ID安定未確認（ID '+(c?.id||'なし')+' / mode '+(c?.mode||'不明')+'）':aiName(actual)+'：変更未確認（現在 '+cur+'）');
  }
  const c=single(after);
  if(!c||c.mode!==base.mode||c.slot!==base.slot)throw Error('判定モードまたはスロットが変更されました。ID保存を停止');
  if(!save(actual,c.id,isOtc(actual)?'透明OTC切替の安定CANVAS':'切替前後の安定CANVAS'))throw Error('表示一致・ID登録拒否（競合） '+aiName(actual)+' #'+c.id);
  settled=c;autoFailed=false;
  status(aiName(actual)+' 表示確認 / ID '+c.id);note('成功 '+aiName(actual));return c;
 }finally{
  clearPickerSearch();
 }
}
// The public API owns the operation lock. Management actions use the same
// transparent scope as normal switches, including an already-open picker.
let lastIdRead=null;
async function stableCurrent(base,source='現在表示の安定確認'){
 if(!base||base.mode!=='TURBO'||(!pairs.includes(base.p)&&!isOtc(base.p)))throw Error('TURBOの対応通貨を1チャートで表示してください');
 let since=0;
 const result=await waitFor(()=>{
  const current=single(snapshot());
  if(!sameChart(base,current))throw Error('確認中にチャートが変化したため停止しました');
  if(!since)since=Date.now();
  return Date.now()-since>=2500?current:null;
 },7000,true);
 if(!result)throw Error('現在のチャートIDの安定を確認できません');
 if(!save(result.p,result.id,source))throw Error('表示IDの登録が競合したため停止しました');
 settled=result;autoFailed=false;return result;
}
function readExplicitIds(rs=roots()){
 const map={},attrs=['data-asset-id','data-assetid','data-instrument-id','data-symbol-id','data-market-id','data-currency-id','data-ticker-id'];
 for(const row of all('.am-asset,.chart-tab-item',rs).slice(0,600)){
  const p=row.matches('.chart-tab-item')?tabName(row):assetLabel(row);if(!pairs.includes(p))continue;
  const nodes=[row,...Array.from(row.querySelectorAll(attrs.map(k=>'['+k+']').join(','))).slice(0,100)];
  for(const el of nodes)for(const k of attrs){const id=el.getAttribute(k);if(/^\d{1,12}$/.test(id||'')){const entry=map[p]||(map[p]={ids:[],sources:[]});entry.ids.push(id)}}
 }
 domIds=cleanCandidates(map);if(joinCandidates(domIds,'DOM属性候補'))persistCandidates();return domIds;
}
async function collectIds(){
 const before=single(snapshot()),start=Date.now();status('保存IDと現在表示を確認中');readExplicitIds();
 let currentConfirmed=false;
 if(before&&before.mode==='TURBO'&&pairs.includes(before.p)){
  await stableCurrent(before,'保存ID読取時の安定CANVAS');currentConfirmed=true;
 }
 persistCandidates();storeIds();
 lastIdRead={at:new Date().toISOString(),before,after:single(snapshot()),...idSummary(),dom:Object.keys(domIds),currentConfirmed,source:'保存ID・現在CANVAS・明示属性',elapsed:Date.now()-start};
 status('ID確認：表示確認 '+durableCount()+'/13、照合可能 '+idSummary().usableForValidation+'/13'+(currentConfirmed?'':'（現在のチャートは未確認）'));
 return lastIdRead;
}
async function inspectList(forceFull=false){
 return withTransparentList('inspect',async()=>{
  const base=single(snapshot());leftState={};positions={};progress='一覧を透明化して確認中';status(progress);
  const rs=await openList(choose(render()));readExplicitIds(rs);await walkList(rs,null,forceFull);readExplicitIds(rs);
  if(!sameChart(base,single(snapshot())))throw Error('一覧確認中にチャートが変化したため停止しました');
  status('透明一覧の確認完了：通常 '+pairs.filter(p=>availability[p]==='掲載').length+'/13、左列利用可 '+pairs.filter(p=>leftState[p]==='利用可').length+'件');
  return {catalog:catalogRows.slice(),complete:catalogComplete};
 },{requireUnchanged:true});
}
async function scanBatch(){
 batch=true;batchResult=null;
 return withTransparentList('initialize',async(_ctx,base)=>{
  if(!pairs.includes(base.p))throw Error('初回ID登録は通常通貨を表示してから実行してください（OTCへ代用しません）');
  await stableCurrent(base,'初回ID登録の開始時');
  const original=base.p,initialIds=pairs.filter(p=>uniqueId(p)),errors=[],skipped=[];
  const rs=await openList(choose(render()));leftState={};positions={};
  progress='初回ID登録：一覧を透明化して対象を確認中';status(progress);readExplicitIds(rs);await walkList(rs);readExplicitIds(rs);
  const todo=pairs.filter(p=>availability[p]==='掲載'&&!uniqueId(p)&&leftState[p]!=='左列無効');
  skipped.push(...pairs.filter(p=>availability[p]==='掲載'&&!uniqueId(p)&&leftState[p]==='左列無効'));
  for(let i=0;i<todo.length;i++){
   if(cancelled)break;const p=todo[i];progress='初回ID登録 '+(i+1)+'/'+todo.length+' '+p;status(progress);render();
   try{await switchTo(p)}catch(e){
    if(cancelled)break;
    if(!clicked&&/左側の倍率欄が利用できません|左右の倍率欄を一意に確認できません|通常銘柄 0 件|簡易探索で未検出/.test(e.message)){skipped.push(p);note('未操作スキップ '+p);continue}
    autoFailed=!!clicked;errors.push(e.message);note('一括停止 '+e.message);break;
   }
  }
  if(!cancelled&&!errors.length&&single(snapshot())?.p!==original){
   progress='初回ID登録：元の通貨へ戻しています';status(progress);
   try{await switchTo(original)}catch(e){errors.push('元通貨への復帰失敗 '+e.message)}
  }
  batchResult={at:new Date().toISOString(),saved:durableCount(),newlySaved:pairs.filter(p=>uniqueId(p)&&!initialIds.includes(p)).length,retained:initialIds.filter(p=>uniqueId(p)).length,newPairs:pairs.filter(p=>uniqueId(p)&&!initialIds.includes(p)),skipped:[...new Set(skipped)],notDetected:pairs.filter(p=>availability[p]!=='掲載'),errors,cancelled,returnedToOriginal:sameChart(base,single(snapshot()))};
  if(cancelled)throw Error('初回ID登録を中止しました。現在の通貨を維持します');
  if(errors.length)throw Error(errors.join(' / '));
  if(!batchResult.returnedToOriginal)throw Error('初回ID登録後の元通貨への復帰を確認できません');
  status('初回ID登録完了：表示確認 '+durableCount()+'/13（新規 '+batchResult.newlySaved+'件）'+(skipped.length?' / 左列無効等 '+[...new Set(skipped)].join(','):''));
  return batchResult;
 },{requireUnchanged:true,timeout:300000});
}
// Trace hooks are not installed in the integrated service.
const autoCurrent=null;
// The user has authorized a transparent list. Keep the established left-column
// selection path and verify the actual CANVAS; no guessed internal API or replay.
async function closeStealthList(ctx){
 const guard=ctx.guard;
 let scopedBodies;
 try{scopedBodies=assertListScope(ctx.root)}catch(e){note(String(e.message||e));return false}
 if(!ctx.openRequested)return !guard.hasOpenList();
 // Cancellation can arrive while the app is still creating its popup. Keep the
 // mask until the existing opening deadline instead of exposing a delayed popup.
 if(ctx.pendingOpen&&!guard.hasOpenList()&&ctx.openDeadline>Date.now())
  await waitFor(()=>guard.hasOpenList(),ctx.openDeadline-Date.now(),false);
 if(await waitFor(()=>!guard.hasOpenList(),400,false))return true;
 try{scopedBodies=assertListScope(ctx.root)}catch(e){note(String(e.message||e));return false}
 // Use a member of the accepted logical picker, not the first raw body in the
 // document. Its known section is still an eligible Escape target when rows
 // have already been removed during closing.
 const picker=globalThis.BAI_CURRENCY_PICKER||window.BAI_CURRENCY_PICKER;
 let body=scopedBodies.find(visible)||null;
 if(!body&&ctx.pickerEnvelope&&!picker.unsafeEnvelope(ctx.pickerEnvelope,ctx.root,host)&&visible(ctx.pickerEnvelope))body=ctx.pickerEnvelope;
 if(body?.isConnected){
  ctx.cleanupActions.push('Escape');
  body.dispatchEvent(new body.ownerDocument.defaultView.KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
  if(await waitFor(()=>!guard.hasOpenList(),650,false))return true;
 }
 // Only the known chart-list opener may be used to close the list. Never click
 // page coordinates, the document body, a trade control, or a guessed close icon.
 const sn=snapshot(),tabs=sn.tabs.filter(t=>t.active&&t.group===0&&t.e.getRootNode()===ctx.root);
 if(tabs.length===1){
  const opener=tabs[0].e.querySelector('.chart-tab-asset');
  // A generic empty wrapper is not proof that the opener is expanded. The
  // observed section, however, may legitimately keep its empty auxiliary body
  // after row removal. Require that same safe section and confirmed outer mask
  // before treating it as an open picker for this one closing toggle.
  const scope=picker.inspect(ctx.root,{host}),group=scope.activeGroups.length===1&&!scope.ambiguous?scope.activeGroups[0]:null;
  const knownOpenSection=!!(group?.safe&&group.knownSection&&group.envelope===ctx.pickerEnvelope&&visible(group.envelope)&&guard.diagnostics().outerFrameCovered);
  const visiblyExpanded=rows([ctx.root]).length>0||opener?.getAttribute?.('aria-expanded')==='true'||knownOpenSection;
  if(opener&&visible(opener)&&!host.contains(opener)&&guard.hasOpenList()&&visiblyExpanded){
   try{assertListScope(ctx.root)}catch(e){note(String(e.message||e));return false}
   ctx.cleanupActions.push('chart-list-toggle');
   clickOnce(opener);
   if(await waitFor(()=>!guard.hasOpenList(),1200,false))return true;
  }
 }
 return !guard.hasOpenList();
}
function inspectPickerScopes(root,s=snapshot()){
 const picker=globalThis.BAI_CURRENCY_PICKER||window.BAI_CURRENCY_PICKER;
 if(typeof picker?.inspect!=='function')throw Error('一覧の共通判定を読み込めません。ページを再読み込みしてください');
 // The asset picker is opened by the selected chart-tab inside `root`. Bubinga
 // also mounts separate asset dialogs inside TradingView iframes/shadow roots;
 // counting those sibling documents as additional pickers falsely blocked a
 // perfectly valid top-level menu (mobile reports showed 2 logical lists / 4
 // bodies). Only the chart-tab's own DOM root may own this selection. We still
 // collect read-only summaries of sibling roots for diagnostics, but never
 // let them veto or become a click target for this transaction.
 const selectedRoot=root||s.rs[0]||document;
 const selectedScope=picker.inspect(selectedRoot,{host});
 const active=selectedScope.activeGroups.map(group=>({root:selectedRoot,group}));
 const diagnosticScopes=[];
 for(const localRoot of s.rs){
  if(localRoot===selectedRoot){diagnosticScopes.push({root:localRoot,scope:selectedScope});continue;}
  try{diagnosticScopes.push({root:localRoot,scope:picker.inspect(localRoot,{host})});}
  catch(_){diagnosticScopes.push({root:localRoot,scope:{diagnostics:{rootKind:localRoot.nodeType===9?'document':'shadow-root',rawBodies:0,visibleBodies:0,nonemptyBodies:0,visibleNonemptyBodies:0,logicalPickers:0,totalLogicalPickers:0,ambiguous:false,inspectionError:true},activeGroups:[],ambiguous:false}});}
 }
 const count=key=>diagnosticScopes.reduce((sum,item)=>sum+(Number(item.scope.diagnostics[key])||0),0);
 const ambiguous=selectedScope.ambiguous||active.length>1;
 lastPickerScope={at:new Date().toISOString(),selectedRoot:s.rs.indexOf(selectedRoot),rootCount:s.rs.length,
  rawBodies:count('rawBodies'),visibleBodies:count('visibleBodies'),nonemptyBodies:count('nonemptyBodies'),visibleNonemptyBodies:count('visibleNonemptyBodies'),
  logicalPickers:active.length,totalLogicalPickers:count('totalLogicalPickers'),ambiguous,differentRoot:false,
  selectedRootDiagnostics:selectedScope.diagnostics,
  siblingActivePickers:diagnosticScopes.filter(item=>item.root!==selectedRoot).reduce((sum,item)=>sum+(item.scope.activeGroups?.length||0),0),
  scopes:diagnosticScopes.map((item,index)=>({rootIndex:index,selected:item.root===selectedRoot,...item.scope.diagnostics}))};
 return {active,ambiguous};
}
function openListBodies(s=snapshot()){return inspectPickerScopes(null,s).active.flatMap(item=>item.group.visibleBodies)}
function assertListScope(root){
 if(document.getElementById('bs-id-panel'))throw Error('旧通貨切替拡張が同時起動しています。旧版をOFFにして再読み込みしてください');
 const {active,ambiguous}=inspectPickerScopes(root);
 if(ambiguous||active.some(item=>item.root!==root)){
  const detail=active.filter(item=>!item.group.safe).map(item=>item.group.reason).filter(Boolean).join(',');
  const d=lastPickerScope.selectedRootDiagnostics||{};
  throw Error('選択中チャート内の通貨一覧を一意に確認できないため停止しました（この領域：論理一覧 '+active.length+'件 / body '+(Number(d.rawBodies)||0)+'件、別フレームの一覧 '+(Number(lastPickerScope.siblingActivePickers)||0)+'件'+(detail?' / '+detail:'')+'）。一覧を閉じて再試行してください');
 }
 const group=active[0]?.group;
 if(group&&stealthActive?.root===root){
  if(group.envelope)stealthActive.pickerEnvelope=group.envelope;
  // Preserve an accepted open-state sample. The live scope naturally becomes
  // zero after cleanup; retaining the fullest observed scope lets an exported
  // log show that two raw bodies were handled as one logical picker.
  if(!stealthActive.observedPickerScope||lastPickerScope.rawBodies>stealthActive.observedPickerScope.rawBodies)
   stealthActive.observedPickerScope=plain(lastPickerScope);
 }
 // Multiple body elements inside this single verified section are deliberate.
 // Put the unique populated body first; callers use this array for presence,
 // while actual row selection still receives the shared mask assertion.
 return group?[...(group.primaryBody?[group.primaryBody]:[]),...group.bodies.filter(body=>body!==group.primaryBody)]:[];
}
async function withTransparentList(operation,work,{target=null,requireUnchanged=false,timeout=90000}={}){
 if(stealthActive)throw Error('透明一覧の処理が重複しています');
 lastRoute='透明一覧・'+operation;lastStealthResult=null;
 const before=render(),base=single(before),tab=choose(before);
 if(!base)throw Error('チャート認識停止：'+chartReason(before));
 if(base.mode!=='TURBO'||selected!==0)throw Error('TURBOの1チャートで実行してください');
 if(typeof window.__b51Stealth?.begin!=='function')throw Error('透明化の準備ができていません。ページを再読み込みしてください');
 const root=tab.e.getRootNode(),existing=assertListScope(root),started=Date.now();
 const guard=window.__b51Stealth.begin({root,host,onAbort:()=>{cancelled=true;status('透明一覧への手動操作を検出したため中止します')}});
 // Once the transparent mask is installed, every subsequent setup step must
 // be guarded. If picker diagnostics throw here, the old code skipped the
 // later finally block and left the terminal covered indefinitely.
 let ctx=null;
 try{
  let activePicker=null;
  try{activePicker=(globalThis.BAI_CURRENCY_PICKER||window.BAI_CURRENCY_PICKER).inspect(root,{host}).activeGroups[0]||null;}
  catch(e){note('一覧補助診断を省略：'+String(e?.message||e).slice(0,120));}
  ctx={root,guard,started,openRequested:existing.length>0,pendingOpen:false,openDeadline:0,listObserved:existing.length>0,adoptedOpenList:existing.length>0,cleanupActions:[],extensionOcclusion:false,pickerEnvelope:activePicker?.envelope||existing[0]?.closest('.am-assets-section')||null,observedPickerScope:existing.length?plain(lastPickerScope):null,opener:tab.e.querySelector('.chart-tab-asset')};
  stealthActive=ctx;
 }catch(e){
  try{guard.dispose()}catch(cleanupError){note('透明化の緊急解除に失敗：'+String(cleanupError?.message||cleanupError).slice(0,120));}
  throw e;
 }
 let failure=null,closed=true,maskAtFailure=null,maskBeforeCleanup=null,maskAfterCleanup=null,verifiedChart=null,value,completionStatus='';
 // Evidence must be copied before any cleanup refresh can clear coverage or
 // the site can remove its rows. Reading diagnostics never refreshes the mask.
 const captureMask=stage=>{try{return {stage,at:new Date().toISOString(),value:plain(guard.diagnostics())}}catch{return null}};
 const deadline=setInterval(()=>{if(Date.now()-started>timeout){cancelled=true;status('透明一覧の処理が時間制限に達しました。後始末中です')}},500);
 try{if(existing.length&&rows([root]).length)assertTransparentRows([root]);value=await work(ctx,base);verifiedChart=single(snapshot());completionStatus=$('#status').textContent}
 catch(e){failure=e;maskAtFailure=captureMask('failure')}
 finally{
  maskBeforeCleanup=maskAtFailure||captureMask(cancelled?'cancelled-before-cleanup':'before-cleanup');
  clearInterval(deadline);servicePhase='cleanup';queuePublicState();
  try{if(guard.hasOpenList())status('透明一覧の後始末中');closed=await closeStealthList(ctx)}catch(e){closed=false;note('一覧の後始末：'+String(e?.message||e).slice(0,160))}
  try{guard.dispose()}catch(e){closed=false;note('透明化解除：'+String(e?.message||e).slice(0,160))}
  maskAfterCleanup=captureMask('after-cleanup');
  const maskSnapshot=maskAtFailure||((!closed||cancelled)&&maskBeforeCleanup)||maskAfterCleanup||maskBeforeCleanup;
  stealthActive=null;
  lastStealthResult={at:new Date().toISOString(),operation,target,actualTarget:ctx.confirmedTarget||target,otcFallback:ctx.otcFallback||null,before:base,after:single(snapshot()),listObserved:ctx.listObserved,adoptedOpenList:ctx.adoptedOpenList,closed,cleanupActions:ctx.cleanupActions,mask:maskSnapshot?.value||null,maskSnapshotStage:maskSnapshot?.stage||'unavailable',maskSnapshotAt:maskSnapshot?.at||null,maskAfterCleanup:maskAfterCleanup?.value||null,pickerScope:lastPickerScope,observedPickerScope:ctx.observedPickerScope,searches:ctx.searches||[],extensionOcclusion:ctx.extensionOcclusion,cancelled,elapsed:Date.now()-started,error:failure?String(failure.message||failure).slice(0,200):null};
 }
 if(!closed){const msg='一覧を閉じられなかったため透明化を解除しました。表示された一覧を手動で閉じてください';lastStealthResult.error=(lastStealthResult.error?lastStealthResult.error+' / ':'')+msg;throw Error((failure?String(failure.message||failure)+' / ':'')+msg)}
 if(failure)throw failure;
 if(cancelled){lastStealthResult.error='中止しました（透明一覧の後始末完了）';throw Error(lastStealthResult.error)}
 const finalChart=single(snapshot()),confirmedTarget=ctx.confirmedTarget||target;
 const expectedFinalId=confirmedTarget?validationId(confirmedTarget):null;
  if(!verifiedChart||!sameChart(verifiedChart,finalChart)||(requireUnchanged&&!sameChart(base,finalChart))||(confirmedTarget&&(finalChart.p!==confirmedTarget||(expectedFinalId&&finalChart.id!==expectedFinalId)||finalChart.mode!==base.mode||finalChart.slot!==base.slot))){
  lastStealthResult.error='透明一覧の後始末中にチャートが変化したため停止しました';throw Error(lastStealthResult.error);
 }
 if(completionStatus)status(completionStatus);lastRoute='透明一覧成功';return value;
}
async function switchStealth(p,options={}){
 if(candidateConflicts(p))throw Error(p+'：ID候補が競合しています');
 return withTransparentList('switch',async(ctx,base)=>{
  if(base.p===p)await stableCurrent(base,'選択済み通貨の安定CANVAS');
  await switchToOriginal(p,options);const finalChart=single(snapshot());
  if(!finalChart||(finalChart.p!==p&&!(options.allowOtc===true&&finalChart.p===p+'(OTC)')))throw Error('要求した通貨の表示確認に失敗しました');
  ctx.confirmedTarget=finalChart.p;
  status(aiName(finalChart.p)+' 表示確認 / ID '+finalChart.id+'（透明一覧）');return finalChart;
 },{target:p});
}
async function routeSwitch(p,options={}){
 if(stealthActive){if(!batch)throw Error('通貨切替の処理が重複しています');lastRoute='透明一覧・初回ID登録';return switchToOriginal(p)}
 return switchStealth(p,options);
}
async function switchTo(p,options={}){
 clicked=false;const start=Date.now(),before=single(snapshot());let result='表示確認成功',reason='';
 try{await switchWithTrace(p,options);if(before?.p===p)result='選択済み'}
 catch(e){result=clicked?'クリック後未確認':'クリック前停止';reason=String(e?.message||e).slice(0,200);throw e}
 finally{
  const after=single(snapshot()),actual=after?.p===p+'(OTC)'&&options.allowOtc===true?after.p:p;
  recentResults.push({at:new Date().toISOString(),target:p,actualName:aiName(actual),otcSubstitute:actual!==p,allowOtc:options.allowOtc===true,route:lastRoute,before,after,expectedId:validationId(actual),result,reason,duration:Date.now()-start});
  recentResults=recentResults.slice(-10);resultCount++;
 }
}
async function switchWithTrace(p,options={}){return routeSwitch(p,options)}

let manual=null,manualDocs=new WeakSet();function bindManual(rs){for(let d of rs){if(d.nodeType!==9||manualDocs.has(d))continue;manualDocs.add(d);d.addEventListener('click',manualClick,true)}}function manualClick(e){if(!e.isTrusted)return;let row=e.target.closest?.('.am-asset');if(!row)return;if(busy){cancelled=true;note('手動操作のため自動処理中止');return;}let p=assetLabel(row);if(!pairs.includes(p))return;let hit=e.target,profits=profitCells(row),idx=profits.findIndex(x=>x.el===hit||x.el.contains(hit));let b=snapshot(),base=single(b);let method=idx>=0?{kind:'profit',index:idx,mode:base?.mode}:row.querySelector('.asset-name')?.contains(hit)&&!hit.closest('svg')?{kind:'name'}:null;note('手動 '+p+' '+hit.tagName+' '+String(hit.className).slice(0,60)+' '+JSON.stringify(method));if(!base||!method)return;let token=manual={};(async()=>{let last='',since=0;let result=await waitFor(()=>{if(manual!==token||busy)return null;let a=single(snapshot()),key=a?.p+'|'+a?.id;if(last!==key){last=key;since=Date.now()}return a?.p===p&&a.id!==base.id&&a.mode===base.mode&&Date.now()-since>=2500?a:null},15000);if(!result||manual!==token||busy)return;if(learned[p]?.ids.length&&!learned[p].ids.includes(result.id)){note('手動ID不一致 '+p);return}autoFailed=false;manualMethod=method;try{chrome.storage.local.set({b23method:method})}catch{}save(p,result.id,'手動選択の安定CANVAS');settled=result;note('手動操作学習成功 '+p);render()})()};
function plain(value){return JSON.parse(JSON.stringify(value))}
function normalizedSymbol(value){
 const s=norm(value);if(/OTC/.test(s))return null;if(pairs.includes(s))return s;
 if(/^[A-Z]{6}$/.test(s)){const p=s.slice(0,3)+'/'+s.slice(3);return pairs.includes(p)?p:null}return null;
}
function aiName(p){return p==='BINIDX'?'BIN IDX':isOtc(p)?p.slice(0,-5)+' OTC':p}
function publicState(){
 let s;try{s=snapshot()}catch{s=lastSnap}const c=s?single(s):null,conflict=!!document.getElementById('bs-id-panel');
 return plain({ready:!loading&&!conflict,busy,phase:servicePhase,status:conflict?'旧通貨切替拡張が同時起動しています。旧版をOFFにして再読み込みしてください':$('#status').textContent,current:c?{p:c.p,id:c.id,slot:c.slot,mode:c.mode}:null,ids:idSummary(),verified:pairs.filter(p=>uniqueId(p)&&!candidateConflicts(p)).map(p=>({name:aiName(p),assetId:uniqueId(p)})),verifiedOtc:Object.entries(otcVerified).filter(([p])=>!candidateConflicts(p)).map(([p,v])=>({name:aiName(p),assetId:v.id})),lastResult:recentResults.at(-1)||null,lastTransparentResult:lastStealthResult});
}
function queuePublicState(){
 if(publicQueued)return;publicQueued=true;
 Promise.resolve().then(()=>{publicQueued=false;let state;try{state=publicState()}catch{return}const key=JSON.stringify(state);if(key===lastPublished)return;lastPublished=key;for(const fn of subscribers)try{fn(plain(state))}catch{}});
}
async function executeOperation(phase,fn){
 if(busy)return {ok:false,reason:'別の通貨操作が実行中です',result:null,started:false};
 if(loading)return {ok:false,reason:'保存IDを読み込み中です',result:null,started:false};
 if(document.getElementById('bs-id-panel'))return {ok:false,reason:'旧通貨切替拡張が同時起動しています。旧版をOFFにして再読み込みしてください',result:null,started:false};
 busy=true;cancelled=false;clicked=false;servicePhase=phase;render();let result=null,reason='',ok=false;
 try{result=await fn();if(cancelled)throw Error('中止しました');ok=true}
 catch(e){reason=String(e?.message||e).slice(0,500);if(clicked)autoFailed=true;note(reason);status(reason)}
 finally{busy=false;batch=false;progress='';servicePhase='idle';render()}
 return {ok,reason,result,started:true};
}
function cancelOperation(){if(busy){cancelled=true;servicePhase='cancelling';status('中止処理中：透明一覧の後始末を行います')}return publicState()}
function backup(){return JSON.stringify({format:'bubinga-id-backup-1',ids:validMap(learned),candidates:cleanCandidates(candidateBook)})}
function restore(text){
 if(busy||loading)return {ok:false,reason:busy?'通貨操作の終了後に復元してください':'保存IDを読み込み中です'};
 if(document.getElementById('bs-id-panel'))return {ok:false,reason:'旧通貨切替拡張をOFFにして再読み込みしてください'};
 try{const d=JSON.parse(String(text));if(d.format!=='bubinga-id-backup-1'||(!Object.keys(validMap(d.ids)).length&&!Object.keys(cleanCandidates(d.candidates)).length))throw Error('IDバックアップ形式が正しくありません');
  const conflicts=mergeMap(d.ids,'バックアップ復元');joinCandidates(d.candidates,'手動候補バックアップ');persistCandidates();storeIds();status('ID復元：表示確認 '+durableCount()+'/13'+(conflicts.length?' / 競合除外 '+conflicts.join(','):''));render();return {ok:true,reason:'',conflicts,saved:durableCount()};
 }catch(e){return {ok:false,reason:String(e?.message||e)}}
}
function diagnostics(){return plain({version:'5.4.6',state:publicState(),records:recentResults,transparent:lastStealthResult,pickerScope:lastPickerScope,activeSearch,searches:searchHistory,lastTargetSearch,initialization:batchResult,lastIdRead,catalogInfo,catalogComplete,catalogRows,availability,leftState,scanTrace:scanTrace.slice(-30),displayIds:validMap(learned),otcDisplayIds:otcVerified,otcIdPersistence:'session-only; separate from normal IDs',candidateIds:cleanCandidates(candidateBook),storage:storageState,candidateStorage,recognition:chartCheck(snapshot()).diag,logs:logs.slice(-35)})}
globalThis.BAI_CURRENCY_SWITCHER=Object.freeze({
 version:'5.4.6',
 async switchTo(symbol,options={}){
  const p=normalizedSymbol(symbol);
  if(!p)return {ok:false,reason:'unsupported：通常13銘柄を指定してください。OTC代用は明示許可時のみ対応します',current:publicState().current,record:null,actualName:null,otcSubstitute:false};
  const allowOtc=options?.allowOtc===true,countBefore=resultCount,out=await executeOperation('switch',()=>switchTo(p,{allowOtc})),current=publicState().current;
  return {ok:out.ok,reason:out.reason,current,record:out.started&&resultCount>countBefore?recentResults.at(-1):null,actualName:current?aiName(current.p):null,otcSubstitute:out.ok&&allowOtc&&current?.p===p+'(OTC)'};
 },
 async initialize(){const out=await executeOperation('initialize',scanBatch);return {ok:out.ok,reason:out.reason,result:out.started?(batchResult||out.result):null}},
 async inspect(full=false){const out=await executeOperation('inspect',()=>inspectList(full===true));return {ok:out.ok,reason:out.reason,result:out.ok&&out.started?out.result:null}},
 readIds(){return executeOperation('readIds',collectIds)},
 cancel:cancelOperation,getState:publicState,
 subscribe(fn){if(typeof fn!=='function')return ()=>{};subscribers.add(fn);try{fn(publicState())}catch{};return ()=>subscribers.delete(fn)},
 backup,restore,diagnostics
});
function acceptedSiteOrigin(origin){try{const u=new URL(origin);return u.protocol==='https:'&&['bubinga.com','livtex.me'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d))}catch{return false}}
window.addEventListener('message',event=>{
 try{
  const d=event.data;if(!d||d.__BAI_ASSET_DISCOVERY!==true||!acceptedSiteOrigin(event.origin))return;
  if(event.source!==window&&!all('iframe').some(el=>el.contentWindow===event.source))return;
  if(event.source===window&&event.origin!==location.origin)return;
  if(!['SITE_FETCH','SITE_XHR','SITE_WS','SITE_WS_BLOB','SITE_WS_BINARY','VISIBLE_DOM'].includes(d.source)||!Array.isArray(d.rows))return;
  const source=d.source==='VISIBLE_DOM'?'DOM属性候補':event.source===window?'最上位受信通信候補':'同サイトiframe通信候補',map={};
  for(const row of d.rows.slice(0,240)){const p=normalizedSymbol(row?.name),id=String(row?.assetId||'');if(!p||!/^\d{1,12}$/.test(id))continue;const entry=map[p]||(map[p]={ids:[],sources:[]});entry.ids.push(id)}
  if(source==='DOM属性候補')domIds=cleanCandidates(map);else if(event.source===window)topLiveIds=cleanCandidates(map);else liveIds=cleanCandidates(map);
  if(joinCandidates(map,source)){if(!loading)persistCandidates();queuePublicState()}
 }catch{}
});
let started=false;function finishLoad(x,err){if(started){if(!err&&!extensionReady){extensionReady=true;let c=mergeMap(x?.b23learned,'遅延拡張保存');joinCandidates(x?.[candidateKey],'拡張候補バックアップ');if(c.length)note('遅延保存元の競合 '+c.join(','));storeIds();persistCandidates();render()}return}started=true;extensionReady=!err;storageState.extension=err?'読込失敗':'読込OK';let conflicts=[];conflicts.push(...mergeMap(readMirror('local'),'端末バックアップ'),...mergeMap(readMirror('session'),'タブバックアップ'),...mergeMap(x?.b23learned,'旧版/拡張保存'));manualMethod=x?.b23method||null;loading=false;loadCandidates(x);if(durableCount())storeIds();if(conflicts.length)note('保存元間のID競合（上書きせず） '+[...new Set(conflicts)].join(','));note('起動時ID復元 '+durableCount()+'件');render()}try{chrome.storage.local.get(['b23learned','b23method',candidateKey],x=>finishLoad(x,!!chrome.runtime.lastError))}catch{finishLoad({},true)}setTimeout(()=>finishLoad({},true),2500);render();status(prevRun?.busy?'前回の通貨操作は再読み込みで中断しました。現在のチャートを確認してください':'通貨切替：初回ID登録・一覧確認も透明化して実行します');persist();setInterval(()=>render(),1000);
})();
