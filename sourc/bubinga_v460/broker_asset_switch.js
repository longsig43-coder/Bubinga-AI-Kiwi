/* Bubinga AI 4.3.2: retain v4.2.9 broker observation; selection delegates only to the transparent currency service. */
(function (root) {
  'use strict';
  if (root.BAI_BROKER_SWITCH_429) return;
  const ALLOWED = new Set(['GBP/JPY','USD/JPY','EUR/USD','EUR/JPY','AUD/JPY','LATAM','BIN IDX','ASIA']);
  // OTC instruments are distinct observable broker tabs. Only the explicit
  // service option may select one as a fallback for a requested normal pair.
  const OBSERVABLE = new Set([...ALLOWED,...[...ALLOWED].filter(x=>x.includes('/')).map(x=>x+' OTC')]);
  const OTC_BASES = new Set([...ALLOWED].filter(x=>x.includes('/')));
  const normalize = x => {
    const v = String(x ?? '').normalize('NFKC').toUpperCase().trim().replace(/\s*\/\s*/g, '/').replace(/\s+/g,' ').replace(/\s*\(OTC\)\s*$/,' OTC');
    if (v === 'LATMAN') return 'LATAM';
    if (v === 'BIX' || v === 'BINIDX' || v === 'BIN INDEX') return 'BIN IDX';
    return v;
  };
  // A broker tab includes payout / mode: "ASIA 5秒以上 1.85 ▼".
  // Matching the entire text to "ASIA" was the v4.2.3 failure.
  const SYMBOL_PREFIX = /^(GBP\s*\/\s*JPY|USD\s*\/\s*JPY|EUR\s*\/\s*USD|EUR\s*\/\s*JPY|AUD\s*\/\s*JPY|BIN\s*IDX|BINIDX|BIX|LATMAN|LATAM|ASIA)(?=$|[\s▾▼⌄⌃∨:|()・])/i;
  function ticker(text) {
    const s = String(text ?? '').normalize('NFKC').replace(/\s+/g,' ').trim();
    const m = s.match(SYMBOL_PREFIX);
    if (!m) return '';
    const v = normalize(m[1]);
    if (/^\s*(?:\(OTC\)|OTC\b)/i.test(s.slice(m[0].length))) return v + ' OTC';
    return v;
  }
  // Broker labels may contain icons or small payout chips before the symbol.
  // Accept a single recognizable name in a compact header control, never a
  // large widget containing several symbols or any OTC mismatch.
  // Real Bubinga menu rows often start with two flag emoji and contain an OTC
  // suffix, e.g. "🇬🇧 🇯🇵 GBP/JPY (OTC) 1.88". One row, one instrument.
  const NAME_PATTERN=/(?:^|[^A-Z0-9\/])(GBP\s*\/\s*JPY|USD\s*\/\s*JPY|EUR\s*\/\s*USD|EUR\s*\/\s*JPY|AUD\s*\/\s*JPY|BIN\s*IDX|BINIDX|BIX|LATMAN|LATAM|ASIA)(?=$|[^A-Z0-9\/])/gi;
  function tickerInside(text){
    const s=String(text||'').normalize('NFKC').replace(/\s+/g,' ').trim();
    if(!s||s.length>175)return '';
    const matches=[...s.matchAll(NAME_PATTERN)];
    if(matches.length!==1)return '';
    const m=matches[0],v=normalize(m[1]);
    const suffix=s.slice(m.index+m[0].length);
    if(/\bOTC\b|\(OTC\)/i.test(suffix))return v+' OTC';
    return v;
  }
  function named(el){
    if(!el)return '';
    const raw=[el.getAttribute?.('data-symbol'),el.getAttribute?.('aria-label'),el.innerText,el.textContent].filter(x=>typeof x==='string');
    for(const item of raw){const v=ticker(item)||tickerInside(item);if(v)return v;}
    return '';
  }
  const vis = el => {try {const r=el.getBoundingClientRect(),st=getComputedStyle(el);return r.width>8&&r.height>7&&r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0&&st.display!=='none'&&st.visibility!=='hidden'&&!el.closest('[hidden],[aria-hidden="true"]');}catch(_){return false;}};
  // Parent classes often contain "trade" or "order" even on the safe asset tabs.
  // Filter dangerous *controls*, not arbitrary ancestors with a trading-related class.
  const bad = el => {
    const label=[el?.getAttribute?.('aria-label'),el?.getAttribute?.('title'),el?.getAttribute?.('data-testid'),el?.id].filter(Boolean).join(' ');
    const own=String(el?.innerText||'').trim();
    return /(?:deposit|withdraw|trade[-_ ]?(?:button|submit|confirm)|order[-_ ]?(?:button|submit)|(?:買|売)注文|入金|出金)/i.test(label)||
      /^(?:HIGH|LOW|UP|DOWN|CALL|PUT|BUY|SELL|入金|出金|購入|売る|買う)$/i.test(own);
  };
  const candidates=(sel,max=2500)=>{try{return Array.from(document.querySelectorAll(sel)).slice(0,max);}catch(_){return [];}};
  const info=el=>[el?.getAttribute?.('data-symbol'),el?.getAttribute?.('aria-label'),el?.innerText,el?.textContent].filter(x=>typeof x==='string');
  const idOf=el=>{for(const k of ['data-asset-id','data-assetid','data-instrument-id','data-symbol-id']){const v=String(el?.getAttribute?.(k)||'');if(/^\d{1,7}$/.test(v))return v;}return '';};
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const MENU_SEL='[role="listbox"],[role="menu"],[role="dialog"],[data-testid*="asset-menu"],[data-testid*="instrument-menu"],[class*="asset-list"],[class*="asset-menu"],[class*="asset-dropdown"],[class*="instrument-list"],[class*="pair-list"],[class*="currency-list"],[class*="dropdown-menu"],[class*="select-menu"],[class*="popover"],[class*="popup"],[class*="asset-picker"],[class*="instrument-picker"],[class*="asset-modal"]';
  // Use the *actual* asset-search field as an anchor. On the user's Kiwi
  // recording the placeholder is "資産を検索", not "銘柄検索". The previous build
  // took the input's immediate wrapper and missed the sibling asset rows.
  const SEARCH_SEL='input[type="search"],input[type="text"],input:not([type]),input[placeholder*="資産"],input[placeholder*="検索"],input[placeholder*="銘柄"],input[placeholder*="通貨"]';
  function assetSearchFields(){
    return candidates(SEARCH_SEL,350).filter(input=>{
      if(!vis(input)||bad(input))return false;
      const label=[input.placeholder,input.getAttribute?.('aria-label'),input.getAttribute?.('data-testid')].join(' ');
      const r=input.getBoundingClientRect();
      return /資産|検索|銘柄|通貨|search|asset|instrument|symbol|pair/i.test(label)&&r.left<innerWidth*.8&&r.top>70&&r.top<innerHeight*.8;
    });
  }
  function contexts() {
    const roots=[];
    for(const input of assetSearchFields()){
      let fallback=null,best=null;
      for(let p=input.parentElement,depth=0;p&&depth<9;p=p.parentElement,depth++){
        const r=p.getBoundingClientRect();
        if(!vis(p)||r.width<140||r.width>Math.min(innerWidth*.92,840)||r.height>innerHeight*.95)continue;
        if(r.height>=input.getBoundingClientRect().height+10&&!fallback)fallback=p;
        // At least two distinct asset rows => the menu, not just its search box.
        const names=new Set();
        for(const x of Array.from(p.querySelectorAll('button,[role="option"],li,span,strong,b,div')).slice(0,750)){
          const n=named(x);if(n&&x!==p)names.add(n);if(names.size>=2)break;
        }
        if(names.size>=2){best=p;break;}
      }
      if(best||fallback)roots.push(best||fallback);
    }
    // Compatibility with menus that have proper ARIA or semantic class names.
    for(const el of candidates(MENU_SEL,850)){
      if(!vis(el)||bad(el))continue;
      const r=el.getBoundingClientRect();
      if(r.width>Math.min(innerWidth*.92,840)||r.height>innerHeight*.97)continue;
      if(el.querySelector(SEARCH_SEL)||el.matches('[role="listbox"],[role="menu"]')||(/asset|instrument|currency|pair/i.test(String(el.className||''))&&Array.from(el.querySelectorAll('button,[role="option"],li')).some(x=>named(x))))roots.push(el);
    }
    return [...new Set(roots)].filter(el=>vis(el)&&!bad(el));
  }
  function topTabCandidates() {
    const out=[];
    // There can be 3+ independently selected broker charts. Find the *first*
    // visible header tab; do not inspect overlays or the AI panels.
    for(const el of candidates('header *,nav *,[role="tablist"] *,[class*="header"] *,[class*="topbar"] *,[class*="toolbar"] *,body button,body span,body strong,body div',5500)){
      if(!vis(el)||el.closest(MENU_SEL))continue;
      const r=el.getBoundingClientRect();
      if(r.top<0||r.top>165||r.width<17||r.width>285||r.height>95)continue;
      const txt=el.getAttribute?.('data-symbol')||el.innerText||el.textContent||'';
      if(String(txt).length>85)continue;
      const name=ticker(txt)||tickerInside(txt);if(!OBSERVABLE.has(name)||bad(el))continue;
      // Avoid a large container that includes two different chart tabs.
      const seen=Array.from(el.querySelectorAll?.('button,span,strong,[data-symbol]')||[]).filter(x=>x!==el).map(x=>ticker(x.textContent||''));
      if(new Set(seen.filter(x=>OBSERVABLE.has(x))).size>1)continue;
      let clickable=el;
      for(let p=el,hops=0;p&&hops<5;p=p.parentElement,hops++){
        const pr=p.getBoundingClientRect();
        if(p!==el&&(pr.width>320||pr.height>100||pr.top>195||bad(p)))break;
        const cls=String(p.className||'');
        if(p.matches?.('button,[role="button"],[aria-haspopup],[data-testid*="asset-select"],[data-testid*="instrument-select"]')||/asset|instrument|symbol|pair|currency|dropdown|tab-item|tab-button/i.test(cls)){
          clickable=p;break;
        }
        if(hops===1&&pr.width>=r.width&&pr.width<270&&pr.height<93)clickable=p;
      }
      if(!vis(clickable)||bad(clickable))continue;
      const cr=clickable.getBoundingClientRect();
      out.push({name,el:clickable,x:cr.left,y:cr.top,w:cr.width,label:String(txt).slice(0,70)});
    }
    out.sort((a,b)=>a.x-b.x||a.y-b.y||a.w-b.w);
    const uniq=[];
    for(const item of out){
      if(uniq.some(x=>Math.abs(item.x-x.x)<13&&item.name===x.name))continue;
      uniq.push(item);
    }
    return uniq;
  }
  function firstTab() {return topTabCandidates()[0]||null;}
  function findOpener(){
    // Prefer the *leftmost trading-chart tab*, not an arbitrary symbol elsewhere.
    const tab=firstTab();if(tab)return tab.el;
    for(const el of candidates('[data-testid*="asset-select"],[data-testid*="asset-switch"],[data-testid*="instrument-select"],[aria-label*="銘柄"],[aria-label*="通貨"],[aria-label*="Select asset"],[aria-label*="Select instrument"],[class*="asset-selector"],[class*="asset-switcher"]',900)){
      if(!vis(el)||bad(el))continue;const r=el.getBoundingClientRect();if(r.top>=0&&r.top<195&&r.height<105&&r.width<400)return el;
    }
    return null;
  }
  // Strictly select a named instrument row. OTC rows must never satisfy a regular pair.
  function validRow(row,name) {
    if(!vis(row)||bad(row))return false;
    if(!row.matches?.(ROW_SEL)&&row.querySelector?.(ROW_SEL))return false;
    const r=row.getBoundingClientRect();
    if(r.height>122||r.width>670||r.top<70||r.bottom>innerHeight+5)return false;
    const raw=[row.getAttribute?.('data-symbol'),row.getAttribute?.('aria-label'),row.innerText,row.textContent].filter(Boolean);
    if(!raw.some(v=>ticker(v)===name||tickerInside(v)===name))return false;
    // Prevent a header or wide menu/container with multiple currencies from
    // being interpreted as a clickable asset row.
    const other=Array.from(row.querySelectorAll?.('[data-symbol],button,li,strong,span')||[])
      .map(x=>named(x)).filter(x=>x&&x!==name);
    if(other.length)return false;
    return !(!name.endsWith(' OTC')&&/\bOTC\b|\(OTC\)/i.test(String(row.innerText||row.textContent||'')));
  }
  const ROW_SEL='button,[role="option"],[role="menuitem"],li,[data-asset-id],[data-instrument-id],[class*="asset-row"],[class*="asset-item"],[class*="instrument-row"],[class*="instrument-item"]';
  function chooseRow(leaf,menu,name){
    // Prefer an actionable row. Generic div-based asset lists (as in the
    // recording) require the entire compact row rather than its text span.
    let best=null;
    for(let p=leaf;p&&p!==menu;p=p.parentElement){
      if(!validRow(p,name))continue;
      const r=p.getBoundingClientRect();
      if(p.matches?.(ROW_SEL))return p;
      if(r.width>=115&&r.height>=21&&r.height<=95)best=p;
      else if(!best)best=p;
    }
    return best;
  }
  function visibleRows(name,assetId){
    const hits=[],seen=new Set(),menus=contexts();
    for(const menu of menus){
      for(const leaf of Array.from(menu.querySelectorAll('button,[role="option"],li,[data-symbol],[data-asset-id],span,strong,b,label,div')).slice(0,2400)){
        if(!vis(leaf)||named(leaf)!==name)continue;
        const row=chooseRow(leaf,menu,name);
        if(!row||seen.has(row))continue;
        seen.add(row);hits.push({row,id:idOf(row)||idOf(leaf),menu});
      }
    }
    // Remove nested duplicate clicks when the same row is discovered by a
    // semantic-menu root and by its search-anchored parent.
    const unique=[];
    for(const h of hits){
      if(unique.some(x=>x.row===h.row||x.row.contains(h.row)))continue;
      for(let j=unique.length-1;j>=0;j--)if(h.row.contains(unique[j].row))unique.splice(j,1);
      unique.push(h);
    }
    const exactId=assetId?unique.filter(x=>x.id===assetId):[];
    return {hits:exactId.length?exactId:unique,idFallback:!!assetId&&!exactId.length&&!!unique.length};
  }
  function searchInput(){
    for(const input of assetSearchFields()){
      if(contexts().some(menu=>menu.contains(input)))return input;
    }
    return null;
  }
  function otcOnly(name){
    if(name.endsWith(' OTC'))return false;
    for(const menu of contexts()){
      for(const x of Array.from(menu.querySelectorAll('button,[role="option"],li,span,strong,div')).slice(0,1700)){
        if(vis(x)&&named(x)===name+' OTC')return true;
      }
    }
    return false;
  }
  function enterSearch(input,name){
    input.focus();
    if(input.isContentEditable){input.textContent=name;input.dispatchEvent(new InputEvent('input',{bubbles:true,data:name,inputType:'insertText'}));return;}
    const proto=Object.getPrototypeOf(input),d=Object.getOwnPropertyDescriptor(proto,'value')||Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
    if(d?.set)d.set.call(input,name);else input.value=name;
    input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  // Broker can change the header while its TradingView pane still shows the
  // previous symbol (seen in the Nov 25 recording). Header == chart is NOT a
  // safe assumption. Evidence is only reported when a visible chart title is
  // found; otherwise the chart remains explicitly unverified.
  function chartProof(name){
    const titles=[];
    for(const el of candidates('div,span,strong,[class*="chart-title"],[class*="symbol-title"]',6500)){
      if(!vis(el)||el.closest(MENU_SEL))continue;
      const r=el.getBoundingClientRect();
      if(r.top<175||r.top>Math.min(innerHeight*.64,650)||r.width>300||r.height>65||r.left>innerWidth*.72)continue;
      const t=String(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();
      if(t.length>54||!/(?:[·・]\s*(?:1|3|5|15)\b|\b(?:1m|3m|5m)\b)/i.test(t))continue;
      const n=ticker(t)||tickerInside(t);
      if(!n||!OBSERVABLE.has(n))continue;
      if(titles.some(q=>q.name===n&&Math.abs(q.x-r.left)<8&&Math.abs(q.y-r.top)<8))continue;
      titles.push({name:n,x:r.left,y:r.top});
    }
    titles.sort((a,b)=>a.x-b.x||a.y-b.y);
    const shown=titles[0]?.name||'';
    return {observed:shown||null,matches:shown?shown===name:null};
  }
  async function confirmFirstSlot(name,deadline=1500){
    const end=Date.now()+deadline;do{const tab=firstTab();if(tab?.name===name)return true;await pause(140);}while(Date.now()<end);return false;
  }
  async function scanFor(name,assetId,timeout=1600){
    const end=Date.now()+timeout;
    let found;
    do{
      found=visibleRows(name,assetId);
      if(found.hits.length||Date.now()>=end)break;
      await pause(120);
    }while(true);
    return found;
  }
  function failMissing(name,opened,phase){
    const menuCount=contexts().length;
    return {ok:false,reason:otcOnly(name)?'ONLY_OTC_AVAILABLE':(!menuCount?'BROKER_MENU_NOT_DETECTED':'BROKER_TARGET_NOT_LISTED'),
      phase,opened,menuCount,searchFound:!!searchInput(),tabs:topTabCandidates().map(x=>x.name)};
  }
  // v4.3.2: all selection belongs to the transparent currency service. The
  // supplied catalog ID is deliberately not forwarded: normal/OTC IDs and
  // actual CANVAS verification are owned by that single locked service.
  async function request(name,assetId='',opts={}){
    name=normalize(name);assetId=String(assetId||'').trim();
    const allowOtc=opts?.allowOtc===true;
    if(!ALLOWED.has(name)||assetId&&!/^\d{1,7}$/.test(assetId))return {ok:false,reason:'SYMBOL_NOT_ALLOWED'};
    if(window.top!==window)return {ok:false,reason:'CURRENCY_SERVICE_TOP_ONLY',requestedName:name};
    const service=root.BAI_CURRENCY_SWITCHER;
    if(typeof service?.switchTo!=='function')return {ok:false,reason:'CURRENCY_SERVICE_UNAVAILABLE',requestedName:name};
    let result;
    try{result=await service.switchTo(name,{allowOtc});}
    catch(error){return {ok:false,reason:'CURRENCY_SERVICE_ERROR',detail:String(error?.message||error).slice(0,160),requestedName:name};}
    const current=result?.current||null;
    const actualName=normalize(result?.actualName||current?.p||'');
    const otcSubstitute=actualName===name+' OTC';
    const verified=result?.ok===true&&!!current&&/^\d{1,12}$/.test(String(current.id||''))&&
      current.mode==='TURBO'&&actualName===normalize(current.p)&&
      (actualName===name||allowOtc&&OTC_BASES.has(name)&&otcSubstitute&&result?.otcSubstitute===true);
    return {...(result&&typeof result==='object'?result:{}),ok:verified,
      reason:result?.ok===true&&!verified?'CURRENCY_SERVICE_RESULT_MISMATCH':String(result?.reason||(!result?'CURRENCY_SERVICE_EMPTY_RESULT':'')),
      method:'TRANSPARENT_CURRENCY_SERVICE_54',requestedName:name,actualName:actualName||null,
      otcSubstitute,verified,headerVerified:verified,chartVerified:verified,
      slot:current?.slot??null,assetId:current?.id||null,
      chartProof:{observed:actualName||null,matches:verified?true:null,source:'STABLE_CANVAS_AND_ACTIVE_TAB'}};
  }
  // An authenticated broker can render the selector in an iframe, a CSS
  // portal or a React-generated tree whose classes change after deployment.
  // The legacy paired-name reader remains compatible with diagnostics, but
  // armPair below cannot register a delayed selection action in this build.
  let paired=null, arm=null;
  function pairedName(){
    if(!paired)return '';
    const text=paired.el?.isConnected ? [paired.el.innerText,paired.el.textContent].join(' ') : '';
    const direct=ticker(text)||tickerInside(text);
    if(OBSERVABLE.has(direct))return direct;
    const {x,y}=paired;
    const at=document.elementFromPoint?.(x,y);
    for(let el=at,hops=0;el&&hops<6;el=el.parentElement,hops++){
      if(!vis(el))continue;
      const r=el.getBoundingClientRect();if(r.top>155||r.width>335||r.height>100)break;
      const found=ticker(el.innerText||el.textContent||'')||tickerInside(el.innerText||el.textContent||'');
      if(OBSERVABLE.has(found))return found;
    }
    return '';
  }
  function plausibleBrokerTab(el,x,y){
    if(!el||!vis(el)||bad(el)||y>165||y<0||x>innerWidth*.75)return false;
    const r=el.getBoundingClientRect();
    if(r.width<8||r.width>340||r.height>103||r.top>165)return false;
    const own=[el.getAttribute?.('aria-label'),el.getAttribute?.('title'),el.innerText,el.textContent].filter(Boolean).join(' ');
    if(OBSERVABLE.has(ticker(own))||OBSERVABLE.has(tickerInside(own)))return true;
    // An explicitly tapped asset dropdown is safe to learn even if its label
    // is provided by an icon, provided it is in the broker header strip.
    if(el.matches?.('button,[role="button"],[aria-haspopup]')){
      return /asset|instrument|symbol|通貨|銘柄|pair|▾|▼|⌄/i.test([own,String(el.className||'')].join(' '));
    }
    return false;
  }
  // The previous pairing handler selected a row after a delayed human tap.
  // It cannot coexist with the currency service's lock/mask/cleanup. Keep the
  // public entry point as an explicit terminal rejection, never arm that path.
  function armPair(){
    arm=null;
    return {ok:false,armed:false,reason:'PAIR_REPLACED_BY_CURRENCY_SERVICE',method:'TRANSPARENT_CURRENCY_SERVICE_54'};
  }
  function cancelPair(){arm=null;}

  // v4.2.8: Read-only snapshot of the *actual broker* selection.
  // This never treats a successful click or a previous confirmation as proof
  // of the present chart. A normal instrument and its OTC variant are distinct.
  function observe(target='') {
    const requested=normalize(target);
    const header=firstTab()?.name||'';
    const chart=chartProof(requested);
    const same=!!header&&header===requested;
    const otcConflict=!!requested&&!requested.endsWith(' OTC')&&header===requested+' OTC';
    let state='UNVERIFIED';
    if(otcConflict)state='OTC_MISMATCH';
    else if(header&&!same)state='DIFFERENT_HEADER';
    else if(same&&chart.matches===false)state='CHART_MISMATCH';
    else if(same&&chart.matches===true)state='HEADER_AND_CHART_MATCH';
    else if(same)state='HEADER_ONLY';
    return {at:Date.now(),requested,header:header||null,chart:chart.observed||null,
      headerMatches:header?same:null,chartMatches:chart.matches,state,otcConflict};
  }
  const api={request,observe,armPair,cancelPair,pairedName,normalize,ticker,diagnose:()=>({menus:contexts().length,opener:!!findOpener(),paired:!!paired,pairedTicker:pairedName(),chart:chartProof(''),tabs:topTabCandidates().map(x=>({name:x.name,label:x.label.slice(0,60)})),observedBrokerTab:firstTab()?.name||null,otcHeader:!!firstTab()?.name?.endsWith(' OTC')})};
  root.BAI_BROKER_SWITCH_423=api;
  root.BAI_BROKER_SWITCH_424=api;
  root.BAI_BROKER_SWITCH_425=api;
  root.BAI_BROKER_SWITCH_426=api;
  root.BAI_BROKER_SWITCH_427=api;
  root.BAI_BROKER_SWITCH_428=api;
  root.BAI_BROKER_SWITCH_429=api;
})(typeof globalThis!=='undefined'?globalThis:window);
