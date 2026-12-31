(()=>{
  'use strict';
  if(globalThis.__BST31_TV_FRAME_AGENT__)return;globalThis.__BST31_TV_FRAME_AGENT__=true;
  const FRAME='bst322_'+Math.random().toString(36).slice(2,9);let bridgeLoaded=false;
  // Native script injection may fail while an iframe is mounting or when an
  // extension resource is temporarily blocked. Remove failed script tags and
  // retry on the *same* frame. Older versions left a dead tag behind, so every
  // subsequent request failed as NO_BRIDGE even after the chart recovered.
  let injectionPromise=null,bridgeLastError='';
  function inject(){
    if(bridgeLoaded&&document.documentElement?.getAttribute?.('data-bst-native-ready-344')==='1')return Promise.resolve(true);
    if(injectionPromise)return injectionPromise;
    injectionPromise=(async()=>{
      for(let attempt=0;attempt<3;attempt++){
        if(!document.documentElement&&!document.head){
          bridgeLastError='DOCUMENT_NOT_READY';
          await new Promise(r=>setTimeout(r,120*(attempt+1)));
          continue;
        }
        const ok=await new Promise(resolve=>{
          let finished=false,timer=0,script=null;
          const done=(yes,reason)=>{
            if(finished)return;finished=true;clearTimeout(timer);
            if(!yes){bridgeLastError=reason;try{script?.remove()}catch(_){}}
            else{bridgeLoaded=true;bridgeLastError='';try{script?.remove()}catch(_){}}
            resolve(yes);
          };
          try{
            // Remove stale nodes left by the previous loader, not live scripts
            // created by a concurrent request (deduplicated by injectionPromise).
            document.getElementById('bst31-native-bridge')?.remove();
            script=document.createElement('script');script.id='bst31-native-bridge';
            script.src=chrome.runtime.getURL('native_bridge_v31.js');script.async=false;
            script.onload=()=>done(document.documentElement?.getAttribute?.('data-bst-native-ready-344')==='1','BRIDGE_SCRIPT_NOT_EXECUTED');
            script.onerror=()=>done(false,'SCRIPT_LOAD_ERROR_OR_CSP');
            timer=setTimeout(()=>done(false,'SCRIPT_LOAD_TIMEOUT'),2500);
            (document.documentElement||document.head).appendChild(script);
          }catch(e){done(false,String(e?.message||e).slice(0,100))}
        });
        if(ok)return true;
        if(attempt<2)await new Promise(r=>setTimeout(r,180*(attempt+1)));
      }
      return false;
    })().finally(()=>{injectionPromise=null});
    return injectionPromise;
  }
  const post=(kind,data)=>{try{window.top.postMessage({__BST31:true,kind,frame:FRAME,href:String(location.href||'').slice(0,180),at:Date.now(),data:data||{}},'*')}catch(_){}};
  // The document attribute and result event are shared by all symbols in a frame.
  // Serializing each request category prevents responses from crossing over.
  const requestQueues=new Map(),latestJobs=new Map(),latestBusy=new Set(),studyPending=new Map();let requestSeq=0,studyBusy=false;
  function enqueueRequest(kind,fn){
    const prev=requestQueues.get(kind)||Promise.resolve();
    const next=prev.catch(()=>undefined).then(fn);
    requestQueues.set(kind,next);
    const release=()=>{if(requestQueues.get(kind)===next)requestQueues.delete(kind)};next.then(release,release);
    return next;
  }
  // Refresh loops can arrive faster than mobile chart export completes. Keep only
  // the newest pending payload instead of building a queue of stale line/signal jobs.
  function enqueueLatest(kind,fn){
    latestJobs.set(kind,fn);
    if(latestBusy.has(kind))return;
    latestBusy.add(kind);
    const drain=async()=>{
      while(latestJobs.has(kind)){
        const job=latestJobs.get(kind);latestJobs.delete(kind);
        try{await job()}catch(_){}
      }
      latestBusy.delete(kind);
      if(latestJobs.has(kind))enqueueLatest(kind,latestJobs.get(kind));
    };
    void drain();
  }
  // MA and BB share one document attribute/result event, so keep them sequential
  // while collapsing duplicate retries of the same action.
  function enqueueStudy(action,target,hostVerification){
    const key=String(action||'ma');studyPending.set(key,{action:key,target:String(target||''),hostVerification:hostVerification&&typeof hostVerification==='object'?hostVerification:null});
    if(studyBusy)return;
    studyBusy=true;
    const drain=async()=>{
      while(studyPending.size){
        const [key,job]=studyPending.entries().next().value;studyPending.delete(key);
        try{await applyStudy(job.action,job.target,job.hostVerification)}catch(_){}
      }
      studyBusy=false;
      if(studyPending.size){const [key,job]=studyPending.entries().next().value;enqueueStudy(job.action,job.target)}
    };
    void drain();
  }
  function requestEvent(event,resultAttr,resultEvent,attrs={},timeout=6000,accept=()=>true){
    return new Promise(async resolve=>{
      const ok=await inject();if(!ok){resolve({ok:false,reason:'NO_BRIDGE',detail:bridgeLastError});return;}
      let done=false,t=0;
      const finish=r=>{if(done)return;done=true;clearTimeout(t);document.removeEventListener(resultEvent,on);resolve(r||{ok:false,reason:'EMPTY'})};
      const on=()=>{
        let r;
        try{r=JSON.parse(document.documentElement.getAttribute(resultAttr)||'{}')}catch(_){return;}
        if(!accept(r))return;
        finish(r);
      };
      try{
        for(const[k,v]of Object.entries(attrs))document.documentElement.setAttribute(k,typeof v==='string'?v:JSON.stringify(v));
        document.addEventListener(resultEvent,on);
        t=setTimeout(()=>finish({ok:false,reason:'TIMEOUT'}),timeout);
        document.dispatchEvent(new Event(event));
      }catch(e){finish({ok:false,reason:String(e&&e.message||e)})}
    });
  }
  async function applyStudy(action,target='',hostVerification=null){const r=await requestEvent('bst-native-request-204','data-bst-native-result-204','bst-native-result-204',{'data-bst-native-action-203':String(action||'ma'),'data-bst-native-target-664':String(target||''),'data-bst-native-host-verification-664':JSON.stringify(hostVerification||{})},10000);post('STUDY_STATUS',{action,target:String(target||''),hostVerification:hostVerification||null,result:r})}
  async function applyLines(payload){const r=await requestEvent('bst31-tv-lines-request','data-bst31-tv-lines-result','bst31-tv-lines-result',{'data-bst31-tv-lines':payload},10000);post('LINES_STATUS',{target:payload?.target,result:r})}
  async function applySignal(payload){
    const requestId=FRAME+':SIGNAL:'+Date.now()+':'+(++requestSeq);
    const req={...payload,__requestId:requestId};
    const r=await requestEvent('bst31-tv-signal-request','data-bst31-tv-signal-result','bst31-tv-signal-result',{'data-bst31-tv-signal':req},11000,x=>x?.requestId===requestId);
    post('SIGNAL_STATUS',{target:payload?.target,result:r});
  }
  let chartMarks407=[],chartTarget407='';
  async function applyTvCandles334(){const r=await requestEvent('bst31-tv-multibars-request','data-bst31-tv-multibars-result','bst31-tv-multibars-result',{'data-bai-chart-marks':chartMarks407,'data-bai-chart-target':chartTarget407},9000);post('TV_CANDLES',{result:r})}
  // v4.5.40: only a document that actually owns the visible Lightweight
  // Charts plot may execute or report the overlay request. Bubinga has several
  // nested frames; the host page has no chart root and used to report
  // LIGHTWEIGHT_ROOT_NOT_FOUND after the real chart frame, overwriting the
  // successful result in the shared panel.
  function hasVisibleLightweightRoot532(){
    try{return [...document.querySelectorAll('.tv-lightweight-charts')].some(root=>{
      const r=root.getBoundingClientRect(),cs=getComputedStyle(root);
      return r.width>120&&r.height>100&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity||1)>.05;
    });}catch(_){return false;}
  }
  let lastLightweightAt540=0,lastLightweightKey540='';
  async function applyLightweightOverlay527(payload){
    if(!hasVisibleLightweightRoot532())return null;
    const tail=(Array.isArray(payload?.sourceBars)?payload.sourceBars.slice(-3):[])
      .map(b=>[b?.t,b?.o,b?.h,b?.l,b?.c].join(':')).join('|');
    const live=String(payload?.liveQuote??'');
    const marks=(Array.isArray(payload?.marks)?payload.marks.slice(-6):[])
      .map(m=>[m?.entry,m?.dir,m?.result,m?.prob].join(':')).join('|');
    const video=JSON.stringify(payload?.videoSeries?.latest||{});
    const key=[payload?.target,payload?.indicatorsEnabled,payload?.nativeStudiesPresent?.ma,
      payload?.nativeStudiesPresent?.bb,payload?.sourceInterval,tail,live,marks,video].join('|');
    // Coalesce unchanged candles but refresh a changed live candle at ~1 Hz.
    // ResizeObserver and chart gesture handlers remain the immediate layout path.
    const now=Date.now();
    if(key===lastLightweightKey540||now-lastLightweightAt540<650)return null;
    lastLightweightKey540=key;lastLightweightAt540=now;
    const r=await requestEvent('bst31-lightweight-overlay-request','data-bst31-lightweight-overlay-result','bst31-lightweight-overlay-result',{'data-bst31-lightweight-overlay':payload},10000);
    if(r?.reason==='LIGHTWEIGHT_ROOT_NOT_FOUND')return null;
    post('LIGHTWEIGHT_OVERLAY_STATUS',{target:payload?.target,result:r});
    return r;
  }
  // A chart extraction may take up to 9 seconds. Coalesce periodic requests
  // instead of growing an unbounded queue behind a slow frame.
  let chartPollPending=false;
  function pollChart(){
    if(chartPollPending)return;
    chartPollPending=true;
    void enqueueRequest('TV_CANDLES',()=>applyTvCandles334()).catch(()=>{}).finally(()=>{chartPollPending=false;});
  }
  let lastCatalogAt=0;
  async function assetCatalog(){
    // Only the host terminal owns the asset menu: scanning every chart iframe
    // freezes low-power mobile devices and would duplicate stale catalogs.
    if(window.top!==window)return;
    // A React-tree scan is expensive on mobile: only on explicit request and
    // never more than once in 45 seconds in the same frame.
    if(Date.now()-lastCatalogAt<15000)return;
    lastCatalogAt=Date.now();
    const r=await requestEvent('bst-native-asset-direct-request-351',
      'data-bst-native-asset-direct-result-351','bst-native-asset-direct-result-351',
      {'data-bst-native-asset-direct-351':{action:'CATALOG'}},8500);
    post('ASSET_CATALOG',{catalog:Array.isArray(r?.catalog)?r.catalog:[],count:r?.count||0,scanned:r?.scanned||0,reason:r?.ok?(r?.catalog?.length?'':'CATALOG_EMPTY'):(r?.reason||'CATALOG_UNAVAILABLE'),at:Date.now()});
  }
  // Broker tabs may live in the terminal's embedded frame. Only permit a
  // read-only probe when its visible header also contains a broker payout/mode
  // label. Currency actions are never delegated to another frame here.
  const originAllowed425=o=>o===location.origin||/^https:\/\/(?:[^/]+\.)?(?:bubinga\.com|livtex\.me)$/.test(o);
  // v4.3.2: a single top-frame service owns every currency action. Preserve
  // the broker observer and all chart requests; never fall through to another
  // DOM, child-frame, or React selection after a service failure.
  async function switchAsset421(payload){
    if(window.top!==window)return;
    const requestId=String(payload?.requestId||'').slice(0,90);
    const assetId=String(payload?.assetId||'').trim(),name=String(payload?.name||'').trim();
    if(!requestId||!/^(?:\d{1,7})?$/.test(assetId)||!name||name.length>30){
      post('ASSET_SWITCH_STATUS',{requestId,result:{ok:false,reason:'INVALID_ASSET_SWITCH_REQUEST'}});return;
    }
    post('ASSET_SWITCH_PROGRESS',{requestId,phase:'RECEIVED',method:'TRANSPARENT_CURRENCY_SERVICE_54'});
    let result={ok:false,reason:'CURRENCY_SERVICE_ADAPTER_UNAVAILABLE'};
    try{
      const helper=globalThis.BAI_BROKER_SWITCH_429;
      if(typeof helper?.request==='function')result=await helper.request(name,assetId,{allowOtc:payload?.allowOtc===true});
    }catch(error){result={ok:false,reason:'CURRENCY_SERVICE_ERROR',detail:String(error?.message||error).slice(0,160)};}
    post('ASSET_SWITCH_STATUS',{requestId,target:name,assetId:result?.current?.id||'',result});
  }
  function pairAsset425(payload){
    const requestId=String(payload?.requestId||'').slice(0,90);
    if(!requestId)return;
    globalThis.BAI_BROKER_SWITCH_429?.cancelPair?.();
    post('ASSET_SWITCH_STATUS',{requestId,result:{ok:false,armed:false,reason:'PAIR_REPLACED_BY_CURRENCY_SERVICE'}});
  }
  async function applyResults(payload){const r=await requestEvent('bst31-tv-results-request','data-bst31-tv-results-result','bst31-tv-results-result',{'data-bst31-tv-results':payload},9000);post('RESULTS_STATUS',{target:payload?.target,result:r})}
  async function applyLowerZoom(payload){const r=await requestEvent('bst31-tv-lowerzoom-request','data-bst31-tv-lowerzoom-result','bst31-tv-lowerzoom-result',{'data-bst31-tv-lowerzoom':payload},7000);post('LOWER_ZOOM_STATUS',{frame:FRAME,result:r})}
  window.addEventListener('message',e=>{try{const m=e.data;if(!m||m.__BST31_CMD!==true)return;
    if(m.cmd==='ASSET_SWITCH_PROBE'){
      if(window.top!==window&&e.source===window.parent&&originAllowed425(e.origin)){
        const diag=globalThis.BAI_BROKER_SWITCH_427?.diagnose?.()||{};
        const brokerHeader=Array.isArray(diag.tabs)&&diag.tabs.some(t=>/秒以上|payout|\b1\.[0-9]{2}\b/i.test(t.label||''));
        post('ASSET_SWITCH_PROBE',{requestId:String(m.payload?.requestId||''),opener:!!diag.opener,brokerHeader,tabs:diag.tabs?.length||0});
        for(let i=0;i<window.frames.length;i++)try{window.frames[i].postMessage(m,'*')}catch(_){}
      }return;
    }
    if(m.cmd==='ASSET_SWITCH_CHILD'){
      if(window.top!==window&&e.source===window.parent&&originAllowed425(e.origin)&&m.payload?.frame===FRAME)
        post('ASSET_SWITCH_CHILD_RESULT',{requestId:String(m.payload?.requestId||''),result:{ok:false,reason:'CURRENCY_SERVICE_TOP_ONLY'}});
      return;
    }
    if(m.cmd==='ASSET_PAIR'){
      if((window.top===window&&e.source===window&&e.origin===location.origin)||
          (window.top!==window&&e.source===window.parent&&originAllowed425(e.origin)))pairAsset425(m.payload||{});
      return;
    }
    // Do not queue stale currency actions behind a running one. The currency
    // service itself rejects concurrent requests and owns their whole cleanup.
    if(m.cmd==='ASSET_SWITCH'){
      if(window.top===window&&e.source===window&&e.origin===location.origin)void switchAsset421(m.payload||{});
      return;
    }
    // Forward to child frames first. Only the document that actually owns
    // the visible Bubinga Lightweight Charts root may execute chart commands.
    // Empty nested frames must not emit NO_CHART_SURFACE over the real result.
    for(let i=0;i<window.frames.length;i++){try{if(window.frames[i]!==e.source && (!m.physicalSlot || e.source===window.parent))window.frames[i].postMessage(m,'*')}catch(_){}}
    const cmd=String(m.cmd||''),chartOwner=hasVisibleLightweightRoot532();
    if(cmd==='STUDY'){if(chartOwner)enqueueStudy(m.action,m.target,m.hostVerification);return;}
    if(cmd==='LINES'){if(chartOwner)enqueueLatest('LINES',()=>applyLines(m.payload||{}));return;}
    if(cmd==='SIGNAL'){if(chartOwner)enqueueLatest('SIGNAL',()=>applySignal(m.payload||{}));return;}
    if(cmd==='RESULTS'){if(chartOwner)enqueueLatest('RESULTS',()=>applyResults(m.payload||{}));return;}
    if(cmd==='ASSET_CATALOG'){if(window.top===window)void enqueueRequest('ASSET_CATALOG',assetCatalog);return;}
    if(cmd==='TV_CANDLES'){if(chartOwner){chartMarks407=Array.isArray(m.marks)?m.marks.slice(-600):[];chartTarget407=String(m.target||'').slice(0,40);pollChart();}return;}
    if(cmd==='LIGHTWEIGHT_OVERLAY'){if(chartOwner)void enqueueLatest('LIGHTWEIGHT_OVERLAY',()=>applyLightweightOverlay527(m.payload||{}));return;}
    if(cmd==='LOWER_ZOOM'){if(chartOwner)void enqueueRequest('LOWER_ZOOM',()=>applyLowerZoom({enabled:!!m.enabled,targetBars:Number(m.targetBars)||28,minSpacing:Number(m.minSpacing)||5.5,maxSpacing:Number(m.maxSpacing)||14,rightOffset:Number(m.rightOffset)||5,priceMultiplier:Number(m.priceMultiplier)||2.0,physicalSlot:String(m.physicalSlot||''),profiles:(m.profiles&&typeof m.profiles==='object')?m.profiles:{}}));return;}}catch(_){}},false);
  post('FRAME_READY',{href:String(location.href).slice(0,180),source:'BUBINGA-DATA/TV-DRAW',bridge:'LAZY_LOAD'});
})();
