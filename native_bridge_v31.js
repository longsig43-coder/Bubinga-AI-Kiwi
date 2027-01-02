(function(){
  if(window.__BST_NATIVE_BRIDGE_242)return; window.__BST_NATIVE_BRIDGE_242=true;
  const send=(obj)=>{try{document.documentElement.setAttribute('data-bst-native-result-204',JSON.stringify(obj));document.dispatchEvent(new Event('bst-native-result-204'));}catch(_){}};
  function safe(v,k){try{return v[k]}catch(_){return undefined}}
  function frames(win,out,seen){
    if(!win||seen.has(win))return; seen.add(win); out.push(win);
    try{for(let i=0;i<win.frames.length;i++){try{frames(win.frames[i],out,seen)}catch(_){}}}catch(_){ }
  }
  function findCharts(){
    const wins=[];frames(window,wins,new Set());const found=[],seen=new Set();
    const add=(c,owner,label)=>{try{if(!c||seen.has(c)||typeof c.createStudy!=='function')return;seen.add(c);found.push({c,owner,label});}catch(_){}};
    for(const w of wins){
      let keys=[];try{keys=Object.getOwnPropertyNames(w)}catch(_){continue}
      const pri=['tvWidget','widget','chartWidget','tradingViewWidget','TradingViewWidget'];
      keys=[...pri,...keys.filter(k=>!pri.includes(k))].slice(0,1800);
      for(const k of keys){
        let v=safe(w,k);if(!v)continue;
        try{if(typeof v.activeChart==='function')add(v.activeChart(),v,k+'.activeChart()')}catch(_){ }
        try{if(typeof v.chart==='function')add(v.chart(),v,k+'.chart()')}catch(_){ }
        try{if(typeof v.createStudy==='function' && (typeof v.getAllStudies==='function'||typeof v.removeEntity==='function'))add(v,v,k)}catch(_){ }
        if(typeof v==='object'||typeof v==='function'){
          for(const sub of ['widget','chartWidget','activeChart','chart']){
            let q=safe(v,sub);if(!q)continue;
            try{if(typeof q==='function'&&sub==='activeChart')add(q.call(v),v,k+'.'+sub+'()');else if(typeof q==='function'&&sub==='chart')add(q.call(v),v,k+'.'+sub+'()');else if(typeof q.activeChart==='function')add(q.activeChart(),q,k+'.'+sub+'.activeChart()')}catch(_){ }
          }
        }
      }
    }
    found.sort((a,b)=>{
      const sc=x=>{let n=0;try{if(typeof x.c.createShape==='function'||typeof x.c.createMultipointShape==='function')n+=50;if(typeof x.c.getAllStudies==='function')n+=20;if(typeof x.c.getPanes==='function')n+=10;if(/activeChart\(\)/i.test(String(x.label||'')))n+=30;if(/tvWidget|chartWidget|widget/i.test(String(x.label||'')))n+=12;}catch(_){}return n};
      return sc(b)-sc(a);
    });
    return found;
  }

  // v2.10.244 FAST STUDY DISCOVERY.  MA SET should not enumerate ~1800
  // properties in every frame on every tap. Probe only the known TradingView
  // entry points first; the exhaustive findCharts() remains a fallback.
  let lastStudyChart242=null,lastStudyOwner242=null,lastStudyLabel242='';
  function findChartsQuick242(){
    const wins=[];frames(window,wins,new Set());const found=[],seen=new Set();
    const add=(c,owner,label)=>{try{if(!c||seen.has(c)||typeof c.createStudy!=='function')return;seen.add(c);found.push({c,owner,label});}catch(_){}};
    if(lastStudyChart242)add(lastStudyChart242,lastStudyOwner242,lastStudyLabel242||'CACHE');
    if(lastVisibleChart209)add(lastVisibleChart209,lastVisibleOwner209,lastVisibleLabel209||'VISIBLE');
    const keys=['tradingViewApi','tvWidget','widget','chartWidget','tradingViewWidget','TradingViewWidget','TradingView','tv','chart'];
    for(const w of wins){
      for(const k of keys){
        const v=safe(w,k);if(!v)continue;
        try{if(typeof v.activeChart==='function')add(v.activeChart(),v,k+'.activeChart()')}catch(_){}
        try{if(typeof v.chart==='function')add(v.chart(),v,k+'.chart()')}catch(_){}
        add(v,w,k);
        for(const sub of ['widget','chartWidget','api','chartApi']){
          const q=safe(v,sub);if(!q)continue;
          try{if(typeof q.activeChart==='function')add(q.activeChart(),q,k+'.'+sub+'.activeChart()')}catch(_){}
          try{if(typeof q.chart==='function')add(q.chart(),q,k+'.'+sub+'.chart()')}catch(_){}
          add(q,v,k+'.'+sub);
        }
      }
    }
    return found;
  }

  // v2.10.186: drawing API discovery is intentionally separate from study API
  // discovery. Some Bubinga/TradingView builds expose createStudy on one wrapper
  // and createShape/createMultipointShape on another chart facade.
  function findDrawingCharts186(){
    const wins=[];frames(window,wins,new Set());const found=[],seen=new Set();
    const add=(c,owner,label)=>{try{
      if(!c||seen.has(c))return;
      if(typeof c.createShape!=='function'&&typeof c.createMultipointShape!=='function'&&typeof c.createExecutionShape!=='function'&&typeof c.createAnchoredShape!=='function')return;
      seen.add(c);found.push({c,owner,label});
    }catch(_){}};
    for(const w of wins){
      let keys=[];try{keys=Object.getOwnPropertyNames(w)}catch(_){continue}
      const pri=['tvWidget','widget','chartWidget','tradingViewWidget','TradingViewWidget'];
      keys=[...pri,...keys.filter(k=>!pri.includes(k))].slice(0,2200);
      for(const k of keys){
        let v=safe(w,k);if(!v)continue;
        try{if(typeof v.activeChart==='function')add(v.activeChart(),v,k+'.activeChart()')}catch(_){}
        try{if(typeof v.chart==='function')add(v.chart(),v,k+'.chart()')}catch(_){}
        add(v,w,k);
        if(typeof v==='object'||typeof v==='function'){
          for(const sub of ['widget','chartWidget','activeChart','chart']){
            let q=safe(v,sub);if(!q)continue;
            try{
              if(typeof q==='function'&&(sub==='activeChart'||sub==='chart'))add(q.call(v),v,k+'.'+sub+'()');
              else add(q,v,k+'.'+sub);
              if(typeof q.activeChart==='function')add(q.activeChart(),q,k+'.'+sub+'.activeChart()');
              if(typeof q.chart==='function')add(q.chart(),q,k+'.'+sub+'.chart()');
            }catch(_){}
          }
        }
      }
    }
    found.sort((a,b)=>{
      const sc=x=>{let n=0;try{if(typeof x.c.createStudy==='function')n+=45;if(typeof x.c.getAllStudies==='function')n+=15;if(/activeChart\(\)/i.test(String(x.label||'')))n+=30;if(/tvWidget|chartWidget|widget/i.test(String(x.label||'')))n+=12;}catch(_){}return n};
      return sc(b)-sc(a);
    });
    return found;
  }
  // v2.10.282 SIGNAL DRAW FIX: first search only around the chart/owner that
  // successfully created the visible studies. Bubinga can hide the drawing API
  // a few wrappers below that object while a full-window scan is both slow and
  // unreliable on Kiwi. Cache the focused result and use the expensive global
  // discovery only when this narrow search finds nothing.
  let focusedDrawingCache282=[], focusedDrawingAt282=0;
  function findFocusedDrawingCharts282(force=false){
    try{
      const now=Date.now();
      if(!force&&focusedDrawingCache282.length&&now-focusedDrawingAt282<15000)return focusedDrawingCache282.slice();
      const out=[],seen=new Set(),queued=new Set(),queue=[];
      const push=(v,label,depth=0)=>{try{if(!v||(typeof v!=='object'&&typeof v!=='function')||queued.has(v)||depth>4)return;queued.add(v);queue.push({v,label,depth});}catch(_){}};
      const add=(c,owner,label)=>{try{if(!c||seen.has(c))return;if(typeof c.createShape!=='function'&&typeof c.createMultipointShape!=='function'&&typeof c.createExecutionShape!=='function'&&typeof c.createAnchoredShape!=='function')return;seen.add(c);out.push({c,owner,label});}catch(_){}};
      push(lastVisibleChart209,'LAST-VISIBLE',0);push(lastVisibleOwner209,'LAST-OWNER',0);
      push(lastStudyChart242,'LAST-STUDY',0);push(lastStudyOwner242,'LAST-STUDY-OWNER',0);
      if(activeSignalChart217)push(activeSignalChart217,'ACTIVE-SIGNAL',0);
      const hot=['activeChart','chart','widget','chartWidget','api','chartApi','model','chartModel','mainSeries','pane','drawingApi','drawingTools'];
      let scanned=0;
      while(queue.length&&scanned<260){
        const {v,label,depth}=queue.shift();scanned++;
        add(v,null,label);
        try{if(typeof v.activeChart==='function'){const q=v.activeChart();add(q,v,label+'.activeChart()');push(q,label+'.activeChart()',depth+1)}}catch(_){ }
        try{if(typeof v.chart==='function'){const q=v.chart();add(q,v,label+'.chart()');push(q,label+'.chart()',depth+1)}}catch(_){ }
        if(depth>=4)continue;
        const keys=[];
        for(const k of hot)keys.push(k);
        try{for(const k of Object.getOwnPropertyNames(v).slice(0,90))if(!keys.includes(k))keys.push(k)}catch(_){ }
        for(const k of keys.slice(0,110)){
          let q;try{q=v[k]}catch(_){continue}
          if(!q||(typeof q!=='object'&&typeof q!=='function'))continue;
          add(q,v,label+'.'+k);push(q,label+'.'+k,depth+1);
        }
      }
      focusedDrawingCache282=out.slice(0,24);focusedDrawingAt282=now;
      return focusedDrawingCache282.slice();
    }catch(_){return []}
  }

  async function applyStyle164(chart,id,overrides){
    let applied=false,err='';
    try{
      const study=chart.getStudyById?.(id);
      if(study){
        if(typeof study.applyOverrides==='function'){
          try{let r=study.applyOverrides(overrides||{});if(r&&typeof r.then==='function')await r;applied=true}catch(e){err=String(e&&e.message||e)}
        }
        if(!applied&&typeof study.setProperties==='function'){
          try{let r=study.setProperties(overrides||{});if(r&&typeof r.then==='function')await r;applied=true}catch(e){err=String(e&&e.message||e)}
        }
      }
    }catch(e){err=String(e&&e.message||e)}
    try{
      if(typeof chart.applyStudiesOverrides==='function'){
        let r=chart.applyStudiesOverrides(overrides||{});if(r&&typeof r.then==='function')await r;applied=true;
      }
    }catch(e){if(!err)err=String(e&&e.message||e)}
    return {applied,error:err};
  }
  async function createOne(chart,name,inputs,overrides,forceOverlay=false){
    // Current Advanced Charts API uses a named input object (for example
    // {length:26} for Moving Average Exponential). Try that documented form
    // first; retain positional-array compatibility only as a last resort.
    const candidates=[];
    if(inputs&&typeof inputs==='object'&&!Array.isArray(inputs))candidates.push(inputs);
    if(Array.isArray(inputs)){
      for(const item of inputs)if(item&&typeof item==='object'&&!Array.isArray(item))candidates.push(item);
    }
    const attempts=[];
    for(const candidate of candidates){
      attempts.push(()=>chart.createStudy(name,!!forceOverlay,false,candidate,overrides||{}));
      attempts.push(()=>chart.createStudy(name,!!forceOverlay,false,candidate));
    }
    let err='';
    for(const fn of attempts){
      try{
        let r=fn();if(r&&typeof r.then==='function')r=await r;
        if(r!=null){
          const id=r;
          const sty=await applyStyle164(chart,id,overrides||{});
          return {ok:true,id:String(id),styleApplied:!!sty.applied,styleError:sty.error||'',inputMode:'named-object'};
        }
      }catch(e){err=String(e&&e.message||e)}
    }
    return {ok:false,error:err||'createStudy returned null'};
  }
  async function removeKinds(chart,action){
    let removed=0,matched=0;
    try{
      const all=await Promise.resolve(chart.getAllStudies?.()||[]);
      for(const st of all||[]){
        let blob='';
        try{blob=JSON.stringify(st,(_k,v)=>typeof v==='function'?undefined:v)||'';}catch(_){blob='';}
        const txt=[st?.name,st?.title,st?.description,st?.shortDescription,st?.studyType,st?.type,st?.metaInfo?.name,st?.metaInfo?.description,st?.metaInfo?.shortDescription,blob].filter(Boolean).join(' ');
        const isMA=/\bEMA\b|Exponential Moving Average|Moving Average Exponential|Simple Moving Average|\bMoving Average\b|指数移動平均|moving_average_exponential|MovingAverageExponential|EMA@/i.test(txt);
        const isBB=/Bollinger Bands|ボリンジャー|\bBB\b|bollinger_bands|BollingerBands|BB@/i.test(txt);
        const isRSI=/Relative Strength Index|\bRSI\b|相対力指数|relative_strength_index/i.test(txt);
        const isStoch=/Stochastic|ストキャス|stochastic/i.test(txt);
        const hit=(action==='ma'&&isMA)||(action==='bb'&&isBB)||(action==='rsi'&&isRSI)||(action==='stoch'&&isStoch)||(action==='all'&&(isMA||isBB||isRSI||isStoch));
        if(!hit)continue;matched++;
        const ids=[st?.id,st?.entityId,st?.studyId,st?.sourceId,st?.entity_id].filter(v=>v!=null);
        let ok=false;
        for(const id of ids){try{if(typeof chart.removeEntity==='function'){await Promise.resolve(chart.removeEntity(id));ok=true;break;}}catch(_){}}
        if(!ok){try{if(typeof chart.removeStudy==='function'){const id=ids[0];if(id!=null){await Promise.resolve(chart.removeStudy(id));ok=true;}}}catch(_){}}
        if(ok)removed++;
      }
    }catch(_){ }
    try{chart.__bstLastRemoveKinds666={action,removed,matched,at:Date.now()};}catch(_){}
    return removed;
  }
  async function countKinds666(chart,action){
    let n=0;
    try{const all=await Promise.resolve(chart.getAllStudies?.()||[]);for(const st of all||[]){let blob='';try{blob=JSON.stringify(st,(_k,v)=>typeof v==='function'?undefined:v)||'';}catch(_){blob='';}const txt=[st?.name,st?.title,st?.description,st?.shortDescription,st?.studyType,st?.type,st?.metaInfo?.name,st?.metaInfo?.description,st?.metaInfo?.shortDescription,blob].filter(Boolean).join(' ');const isMA=/\bEMA\b|Exponential Moving Average|Moving Average Exponential|Simple Moving Average|\bMoving Average\b|指数移動平均|moving_average_exponential|MovingAverageExponential|EMA@/i.test(txt),isBB=/Bollinger Bands|ボリンジャー|\bBB\b|bollinger_bands|BollingerBands|BB@/i.test(txt),isRSI=/Relative Strength Index|\bRSI\b|相対力指数|relative_strength_index/i.test(txt),isStoch=/Stochastic|ストキャス|stochastic/i.test(txt);if((action==='ma'&&isMA)||(action==='bb'&&isBB)||(action==='rsi'&&isRSI)||(action==='stoch'&&isStoch)||(action==='all'&&(isMA||isBB||isRSI||isStoch)))n++;}}catch(_){}return n;
  }
  // v2.10.35: verify and correct the actual period stored by TradingView.
  async function inspectMAInput278(chart,st){
    const id=st?.id||st?.entityId||st?.studyId||st?.sourceId||'';
    if(!id||typeof chart.getStudyById!=='function')return {readable:false,len:null};
    try{
      const api=chart.getStudyById(id);
      if(!api||typeof api.getInputValues!=='function')return {readable:false,len:null};
      const values=await Promise.resolve(api.getInputValues()||[]);
      let info=[];try{info=await Promise.resolve(api.getInputsInfo?.()||[])}catch(_){}
      const byId=new Map((Array.isArray(values)?values:[]).map(x=>[String(x?.id||''),x?.value]));
      let value=null;
      for(const x of (Array.isArray(info)?info:[])){
        if(/length|period|window/i.test(String(x?.name||'')+' '+String(x?.localizedName||''))){
          const v=byId.get(String(x?.id||''));if(Number.isFinite(Number(v))){value=Number(v);break;}
        }
      }
      if(value==null){
        const nums=(Array.isArray(values)?values:[]).map(x=>Number(x?.value)).filter(Number.isFinite);
        const hit=nums.find(n=>[9,20,100,200].includes(n));if(hit!=null)value=hit;
      }
      return {readable:true,len:Number.isFinite(value)?value:null,api};
    }catch(_){return {readable:false,len:null}}
  }
  async function setMAInputPeriod278(chart,id,len){
    try{
      const api=chart.getStudyById?.(id);
      if(!api||typeof api.getInputValues!=='function')return {verified:false,reason:'NO_INPUT_API'};
      const info=await Promise.resolve(api.getInputsInfo?.()||[]);
      const values=await Promise.resolve(api.getInputValues()||[]);
      const byId=new Map((Array.isArray(values)?values:[]).map(x=>[String(x?.id||''),x?.value]));
      let target=(Array.isArray(info)?info:[]).find(x=>/length|period|window/i.test(String(x?.name||'')+' '+String(x?.localizedName||'')));
      if(!target)target=(Array.isArray(info)?info:[]).find(x=>Number.isFinite(Number(byId.get(String(x?.id||''))))&&[9,20,100,200].includes(Number(byId.get(String(x?.id||'')))));
      if(!target?.id||typeof api.setInputValues!=='function')return {verified:false,reason:'PERIOD_INPUT_NOT_FOUND'};
      await Promise.resolve(api.setInputValues([{id:target.id,value:len}]));
      const after=await Promise.resolve(api.getInputValues()||[]);
      const actual=(Array.isArray(after)?after:[]).find(x=>String(x?.id||'')===String(target.id));
      return {verified:Number(actual?.value)===len,expected:len,actual:actual?.value??null,inputId:target.id};
    }catch(e){return {verified:false,reason:String(e?.message||e).slice(0,100)}}
  }
  async function createMA(chart){
    const out=[];
    const specs=[[9,'#ffd400','ema'],[20,'#00d9ff','ema'],[100,'#ff9f43','sma'],[200,'#b58cff','sma']];
    for(const [len,color,kind] of specs){
      let result={ok:false},lastName='';
      const overrides={
        'plot.color':color,'plot.linewidth':2,'plot.lineWidth':2,
        'Plot.color':color,'Plot.linewidth':2,'Plot.lineWidth':2,
        'MA.color':color,'MA.linewidth':2,'MA.lineWidth':2,
        'EMA.color':color,'EMA.linewidth':2,'EMA.lineWidth':2,
        'plot_0.color':color,'plot_0.linewidth':2,'plot_0.lineWidth':2
      };
      const names=kind==='sma'?['Moving Average','Simple Moving Average']:['Moving Average Exponential','Exponential Moving Average','EMA'];
      for(const name of names){
        lastName=name;
        const candidates=[];
        try{
          if(typeof chart.getStudyInputs==='function'){
            const raw=await Promise.resolve(chart.getStudyInputs(name));
            const mapped=namedStudyInputs278(raw),entries=Object.entries(mapped);
            let periodKey=entries.find(([k,v])=>/length|period|window/i.test(k)&&Number.isFinite(Number(v)))?.[0];
            if(!periodKey)periodKey=entries.find(([k,v])=>/^(in_?0|0)$/i.test(k)&&Number.isFinite(Number(v)))?.[0];
            if(!periodKey)periodKey=entries.find(([k,v])=>Number.isFinite(Number(v))&&typeof v!=='boolean')?.[0];
            if(periodKey){mapped[periodKey]=len;candidates.push(mapped);}
          }
        }catch(_){}
        candidates.push({length:len});
        if(kind==='sma')candidates.push({symbol:'',length:len},{in_0:len});
        result=await createOne(chart,name,candidates,overrides,true);
        if(result.ok){
          const periodCheck=await setMAInputPeriod278(chart,result.id,len);
          result={...result,periodVerified:!!periodCheck.verified,periodCheck};
          break;
        }
      }
      out.push({kind,len,name:lastName,...result});
    }
    return out;
  }
  function studyInputValue278(v){
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      for(const k of ['value','defaultValue','default_value','defval','default','val'])if(v[k]!==undefined)return v[k];
    }
    return v;
  }
  function namedStudyInputs278(raw){
    if(!raw)return {};
    if(Array.isArray(raw)){
      const out={};
      raw.forEach((item,i)=>{
        if(item&&typeof item==='object'&&!Array.isArray(item)){
          const key=String(item.id||item.key||item.name||item.title||('in_'+i));
          out[key]=studyInputValue278(item);
        }else out['in_'+i]=item;
      });
      return out;
    }
    if(typeof raw==='object'){
      const src=raw.inputs&&typeof raw.inputs==='object'?raw.inputs:raw;
      return Object.fromEntries(Object.entries(src).map(([k,v])=>[k,studyInputValue278(v)]));
    }
    return {};
  }
  function tuneBollingerInputs278(raw){
    const out=namedStudyInputs278(raw);
    const entries=Object.entries(out);
    let lengthKey=entries.find(([k,v])=>/length|period|window/i.test(k)&&Number.isFinite(Number(v)))?.[0];
    let multKey=entries.find(([k,v])=>/mult|deviation|stdev|standard/i.test(k)&&Number.isFinite(Number(v)))?.[0];
    let sourceKey=entries.find(([k,v])=>/source|src/i.test(k))?.[0];
    if(!lengthKey){
      const firstNumeric=entries.find(([k,v])=>/^in_?0$|^0$/.test(k)||Number.isFinite(Number(v)));
      if(firstNumeric)lengthKey=firstNumeric[0];
    }
    if(!sourceKey){
      const stringEntry=entries.find(([k,v])=>typeof v==='string'&&/close|open|hl2|hlc3/i.test(v));
      if(stringEntry)sourceKey=stringEntry[0];
    }
    if(!multKey){
      const numeric=entries.filter(([k,v])=>Number.isFinite(Number(v))&&k!==lengthKey);
      if(numeric.length)multKey=numeric.at(-1)[0];
    }
    if(lengthKey)out[lengthKey]=20;else out.length=20;
    if(sourceKey)out[sourceKey]='close';else out.source='close';
    if(multKey)out[multKey]=2;else out.mult=2;
    return out;
  }
  async function getBollingerInputs278(chart,host){
    for(const obj of [host,chart]){
      try{
        if(typeof obj?.getStudyInputs!=='function')continue;
        const raw=await Promise.resolve(obj.getStudyInputs('Bollinger Bands'));
        const mapped=tuneBollingerInputs278(raw);
        if(Object.keys(mapped).length)return {inputs:mapped,source:'getStudyInputs'};
      }catch(_){}
    }
    return {inputs:{length:20,source:'close',mult:2},source:'named-default'};
  }
  async function createBB(chart,studyHost=null){
    let b={ok:false},usedInputs=null,inputSource='fallback';
    const bov={
      'basis.color':'#2388ff','basis.linewidth':1,'basis.lineWidth':1,
      'median.color':'#2388ff','median.linewidth':1,'median.lineWidth':1,
      'upper.color':'#2388ff','upper.linewidth':1,'upper.lineWidth':1,
      'lower.color':'#2388ff','lower.linewidth':1,'lower.lineWidth':1,
      'Basis.color':'#2388ff','Basis.linewidth':1,'Median.color':'#2388ff','Median.linewidth':1,
      'Upper.color':'#2388ff','Upper.linewidth':1,'Lower.color':'#2388ff','Lower.linewidth':1,
      'plot_0.color':'#2388ff','plot_0.linewidth':1,'plot_1.color':'#2388ff','plot_1.linewidth':1,
      'plot_2.color':'#2388ff','plot_2.linewidth':1
    };
    const dynamic=await getBollingerInputs278(chart,studyHost);
    const inputs=[dynamic.inputs,{length:20,source:'close',mult:2},{in_0:20,in_1:'close',in_2:2},{in_0:20,in_1:2,in_2:'close'},{in_0:20,in_1:2}];
    for(const inp of inputs){
      for(const nm of ['Bollinger Bands','BB']){
        b=await createOne(chart,nm,inp,bov);
        if(b.ok){usedInputs=inp;inputSource=dynamic.source;break;}
      }
      if(b.ok)break;
    }
    return [{kind:'bb',len:20,mult:2,...b,inputSource,inputKeys:usedInputs?Object.keys(usedInputs):[]}];
  }
  async function compactOscillatorPanes174(chart){
    try{
      if(typeof chart.getPanes!=='function')return false;
      let panes=await Promise.resolve(chart.getPanes()||[]);
      panes=Array.isArray(panes)?panes:[];
      if(panes.length<=1)return false;
      // Keep the main price pane large. Every secondary oscillator pane is
      // compact on mobile so RSI + Stoch do not consume half the chart.
      const target=(window.innerWidth||600)<=900?82:105;
      let changed=false;
      for(let i=1;i<panes.length;i++){
        const pane=panes[i];
        try{
          if(pane&&typeof pane.setHeight==='function'){
            let r=pane.setHeight(target);if(r&&typeof r.then==='function')await r;changed=true;
          }
        }catch(_){ }
      }
      return changed;
    }catch(_){return false}
  }
  async function createRSI(chart){
    let r={ok:false};
    const ov={
      'plot.color':'#ffb74d','plot.linewidth':2,'plot.lineWidth':2,
      'RSI.color':'#ffb74d','RSI.linewidth':2,'RSI.lineWidth':2,
      'plot_0.color':'#ffb74d','plot_0.linewidth':2,'plot_0.lineWidth':2
    };
    const inputs=[{length:14,source:'close'},{period:14,source:'close'},{Length:14},{in_0:14},{length:14}];
    for(const nm of ['Relative Strength Index','RSI','Relative Strength Index@tv-basicstudies','RSI@tv-basicstudies']){
      for(const inp of inputs){r=await createOne(chart,nm,inp,ov);if(r.ok)break;}
      if(r.ok)break;
    }
    if(r.ok){try{await new Promise(q=>setTimeout(q,120));await compactOscillatorPanes174(chart)}catch(_){ }}
    return [{kind:'rsi',len:14,...r}];
  }
  async function createStoch(chart){
    let r={ok:false};
    const ov={
      '%K.color':'#2388ff','%K.linewidth':2,'%K.lineWidth':2,
      '%D.color':'#ff3b30','%D.linewidth':2,'%D.lineWidth':2,
      'K.color':'#2388ff','K.linewidth':2,'K.lineWidth':2,
      'D.color':'#ff3b30','D.linewidth':2,'D.lineWidth':2,
      'plot_0.color':'#2388ff','plot_0.linewidth':2,'plot_1.color':'#ff3b30','plot_1.linewidth':2
    };
    const inputs=[
      {length:14,smoothK:5,smoothD:3},
      {k:14,d:3,smoothK:5},
      {K:14,D:3,smooth:5},
      {periodK:14,periodD:3,smoothK:5},
      {in_0:14,in_1:5,in_2:3},
      {length:14,smoothK:5,smoothD:3,source:'close'}
    ];
    for(const nm of ['Stochastic','Stochastic Oscillator','Stoch','Stochastic@tv-basicstudies']){
      for(const inp of inputs){r=await createOne(chart,nm,inp,ov);if(r.ok)break;}
      if(r.ok)break;
    }
    if(r.ok){try{await new Promise(q=>setTimeout(q,120));await compactOscillatorPanes174(chart)}catch(_){ }}
    return [{kind:'stoch',len:14,smoothK:5,smoothD:3,...r}];
  }
  // v2.10.278 SMART ENSURE: do not delete/recreate healthy TradingView studies.
  // On Kiwi, removing six studies and adding them again is the main source of the
  // 15-20 second SET stall.  First inspect the active chart and only create the
  // groups that are actually missing.
  function studyText278(st){
    let blob='';
    try{blob=JSON.stringify(st,(_k,v)=>typeof v==='function'?undefined:v)||'';}catch(_){}
    return [st?.name,st?.title,st?.description,st?.shortDescription,st?.studyType,st?.type,st?.metaInfo?.name,st?.metaInfo?.description,st?.metaInfo?.shortDescription,blob].filter(Boolean).join(' ');
  }
  async function ensureStudyVisible278(chart,id){
    if(id==null||id==='')return false;
    try{
      const st=chart.getStudyById?.(id); if(!st)return false;
      for(const fn of ['setVisible','show']){try{if(typeof st[fn]==='function'){let r=st[fn](true);if(r&&typeof r.then==='function')await r;return true;}}catch(_){}}
      if(typeof st.setProperties==='function'){for(const props of [{visible:true},{isVisible:true}]){try{let r=st.setProperties(props);if(r&&typeof r.then==='function')await r;return true;}catch(_){}}}
      if(typeof st.applyOverrides==='function'){for(const props of [{visible:true},{visibility:true},{isVisible:true}]){try{let r=st.applyOverrides(props);if(r&&typeof r.then==='function')await r;return true;}catch(_){}}}
    }catch(_){}
    return false;
  }
  async function ensureGroupVisible278(chart,arr){
    try{for(const it of (Array.isArray(arr)?arr:[]))await ensureStudyVisible278(chart,it?.id||it?.entityId||it?.studyId||it?.sourceId);}catch(_){}
  }
  async function existingKinds278(chart){
    const found={ma:[],bb:[],rsi:[],stoch:[],maInputsReadable:false};
    try{
      if(typeof chart.getAllStudies!=='function')return found;
      const all=await Promise.resolve(chart.getAllStudies()||[]);
      for(const st of (Array.isArray(all)?all:[])){
        const txt=studyText278(st);
        const id=st?.id||st?.entityId||st?.studyId||st?.sourceId||'';
        if(/\\bEMA\\b|Exponential Moving Average|Moving Average Exponential|Simple Moving Average|\\bMoving Average\\b|指数移動平均|MovingAverageExponential|EMA@/i.test(txt)){
          const p=await inspectMAInput278(chart,st);
          if(p.readable)found.maInputsReadable=true;
          if(!p.readable||[9,20,100,200].includes(p.len))found.ma.push({kind:'ma',ok:true,existing:true,id:String(id),len:p.len,periodReadable:p.readable});
        }else if(/Bollinger Bands|ボリンジャー|\\bBB\\b|bollinger_bands|BollingerBands|BB@/i.test(txt))found.bb.push({kind:'bb',ok:true,existing:true,id:String(id)});
        else if(/Relative Strength Index|\\bRSI\\b|相対力指数|relative_strength_index/i.test(txt))found.rsi.push({kind:'rsi',ok:true,existing:true,id:String(id)});
        else if(/Stochastic|ストキャス|\\bStoch\\b|stochastic/i.test(txt))found.stoch.push({kind:'stoch',ok:true,existing:true,id:String(id)});
      }
    }catch(_){}
    return found;
  }
  async function dedupeStudies409(chart){
    try{
      const ex=await existingKinds278(chart),limits={ma:4,bb:1,rsi:1,stoch:1};let removed=0;
      for(const g of Object.keys(limits)){const arr=Array.isArray(ex[g])?ex[g]:[];for(const it of arr.slice(limits[g])){const id=it?.id;if(id!=null&&id!==''){try{await Promise.resolve(chart.removeEntity?.(id));removed++;}catch(_){}}}}
      return removed;
    }catch(_){return 0;}
  }

  async function ensureGroup278(chart,group,existing,studyHost=null){
    const need=group==='ma'?4:group==='bb'?1:group==='rsi'?1:1;
    const current=Array.isArray(existing[group])?existing[group].slice(0,need):[];
    if(group==='ma'&&existing.maInputsReadable){
      const periods=new Set(current.map(x=>Number(x?.len)).filter(Number.isFinite));
      if([9,20,100,200].every(n=>periods.has(n))){await ensureGroupVisible278(chart,current);return current;}
    }else if(current.length>=need){await ensureGroupVisible278(chart,current);return current;}
    await removeKinds(chart,group);
    let made=group==='ma'?await createMA(chart):group==='bb'?await createBB(chart,studyHost):group==='rsi'?await createRSI(chart):await createStoch(chart);
    await new Promise(r=>setTimeout(r,350));
    let verify=await existingKinds278(chart);
    let got=Array.isArray(verify[group])?verify[group].slice(0,need):[];
    if(got.length<need){
      await new Promise(r=>setTimeout(r,800));
      verify=await existingKinds278(chart); got=Array.isArray(verify[group])?verify[group].slice(0,need):[];
    }
    if(got.length<need){
      await removeKinds(chart,group);
      made=group==='ma'?await createMA(chart):group==='bb'?await createBB(chart,studyHost):group==='rsi'?await createRSI(chart):await createStoch(chart);
      await new Promise(r=>setTimeout(r,400));
      verify=await existingKinds278(chart); got=Array.isArray(verify[group])?verify[group].slice(0,need):[];
    }
    if(got.length)await ensureGroupVisible278(chart,got);
    return got.length?got:made;
  }
  async function preset(chart,action='all',studyHost=null){
    const raw=String(action||'all').toLowerCase();
    const force=raw.startsWith('force-');
    action=force?raw.slice(6):raw;
    action=['ma','bb','rsi','stoch'].includes(action)?action:'all';
    const out=[];
    const groups=action==='all'?['ma','bb']:[action];
    if(force){
      for(const g of groups){
        await removeKinds(chart,g);
        if(g==='ma')out.push(...await createMA(chart));
        else if(g==='bb')out.push(...await createBB(chart,studyHost));
        else if(g==='rsi')out.push(...await createRSI(chart));
        else out.push(...await createStoch(chart));
      }
    }else{
      await dedupeStudies409(chart);
      const existing=await existingKinds278(chart);
      for(const g of groups)out.push(...await ensureGroup278(chart,g,existing,studyHost));
    }
    if(action==='rsi'||action==='stoch'||action==='all'){try{await new Promise(q=>setTimeout(q,80));await compactOscillatorPanes174(chart)}catch(_){ }}
    return out;
  }

  // v2.10.204: oscillator creation is not considered complete merely because
  // createStudy returned an id.  Kiwi can return before a secondary pane is
  // attached.  Poll the returned Study API / study list / pane count so RSI and
  // Stoch are applied strictly one after another.
  async function verifyCreated203(chart,action,result,beforePaneCount,timeout=4800){
    const ids=(Array.isArray(result)?result:[]).filter(x=>x&&x.ok&&x.id!=null).map(x=>x.id);
    const expected=action==='ma'?{ma:4}:action==='bb'?{bb:1}:action==='rsi'?{rsi:1}:action==='stoch'?{stoch:1}:{ma:4,bb:1};
    const total=Object.values(expected).reduce((a,b)=>a+b,0);
    const until=Date.now()+Math.max(1200,timeout|0);
    let inspectable=false,lastCounts=null;
    while(Date.now()<until){
      try{
        if(typeof chart.getStudyById==='function'&&ids.length>=total){
          inspectable=true;
          let found=0;
          for(const id of ids){try{if(chart.getStudyById(id))found++;}catch(_){}}
          if(found>=total)return {ok:true,how:'study-id',found,total};
        }
      }catch(_){}
      try{
        if(typeof chart.getAllStudies==='function'){
          inspectable=true;
          const all=await Promise.resolve(chart.getAllStudies()||[]);
          if(Array.isArray(all)){
            const kinds=await existingKinds278(chart);
            lastCounts=Object.fromEntries(Object.entries(expected).map(([k,n])=>[k,Number(kinds[k]?.length||0)]));
            if(Object.entries(expected).every(([k,n])=>lastCounts[k]>=n))
              return {ok:true,how:'study-list',counts:lastCounts};
          }
        }
      }catch(_){}
      if(action==='rsi'||action==='stoch'||action==='all'){
        try{
          if(typeof chart.getPanes==='function'){
            inspectable=true;
            const panes=await Promise.resolve(chart.getPanes()||[]);
            if(Array.isArray(panes)&&Number.isFinite(beforePaneCount)&&panes.length>beforePaneCount&&action!=='all')
              return {ok:true,how:'pane'};
          }
        }catch(_){}
      }
      await new Promise(q=>setTimeout(q,240));
    }
    // If the chart exposes no read-back methods, a non-null native study ID
    // returned for every requested study is the strongest available proof.
    if(!inspectable&&ids.length>=total)return {ok:true,how:'entity-id',count:ids.length,total};
    return {ok:false,how:'VERIFY_TIMEOUT',ids:ids.length,total,counts:lastCounts};
  }
  // v2.10.214: remember the exact TradingView chart facade that successfully
  // created the visible native indicators. BUY/SELL signals are now rendered by
  // TradingView itself so pan, zoom and pane resize are handled by the chart.
  let lastVisibleChart209=null, lastVisibleOwner209=null, lastVisibleLabel209='';

  // v2.10.217: keep native primitives by a stable signal key. A resync now
  // performs a DIFF instead of deleting every arrow and creating all of them again.
  // This is critical on Kiwi because some TradingView facades can display an entity
  // before their remove API is fully ready, which made old versions accumulate arrows.
  // Map<chart, Map<signalKey,{...entity, sig}>>
  const signalEntities214=new Map();
  let activeSignalChart217=null;
  async function removeSignalEntity217(chart,it){
    try{
      if(it?.labelId!=null){
        try{const la=chart.getShapeById?.(it.labelId);la?.remove?.()}catch(_){}
        try{await Promise.resolve(chart.removeEntity?.(it.labelId))}catch(_){}
        try{await Promise.resolve(chart.removeShape?.(it.labelId))}catch(_){}
      }
      if(it&&it.kind==='execution'&&it.adapter&&typeof it.adapter.remove==='function'){
        try{it.adapter.remove()}catch(_){}
        return;
      }
      if(it&&it.id!=null){
        try{const api=chart.getShapeById?.(it.id);api?.remove?.()}catch(_){}
        try{await Promise.resolve(chart.removeEntity?.(it.id))}catch(_){}
        try{await Promise.resolve(chart.removeShape?.(it.id))}catch(_){}
        try{await Promise.resolve(chart.removeEntityById?.(it.id))}catch(_){}
      }
    }catch(_){}
  }
  function entityMap217(chart){
    const old=signalEntities214.get(chart);
    if(old instanceof Map)return old;
    const m=new Map();
    if(Array.isArray(old)){for(let i=0;i<old.length;i++)m.set('legacy:'+i,old[i]);}
    signalEntities214.set(chart,m);return m;
  }
  async function clearSignalShapes185(chart){
    const m=entityMap217(chart),items=[...m.values()];
    m.clear();
    for(const it of items)await removeSignalEntity217(chart,it);
    if(activeSignalChart217===chart)activeSignalChart217=null;
  }
  // v2.10.308: persistent TradingView-native support/resistance shapes.
  // Map<chart, Map<'R'|'S',{id,price,sig}>>. These are chart entities, not
  // browser overlays, so TradingView automatically reprojects them on pan/zoom.
  const srEntities308=new Map();
  let activeSrChart308=null;
  function srMap308(chart){const old=srEntities308.get(chart);if(old instanceof Map)return old;const m=new Map();srEntities308.set(chart,m);return m;}
  async function clearSrShapes308(chart){const m=srMap308(chart),items=[...m.values()];m.clear();for(const it of items)await removeSignalEntity217(chart,it);if(activeSrChart308===chart)activeSrChart308=null;}
  // v2.10.316: robust orphan cleanup for extension-managed TradingView drawings.
  // TradingView exposes drawing IDs via getAllShapes(), and getShapeById(id)
  // exposes properties/points. Older builds only inspected the shallow EntityInfo,
  // so stale countdown text and old R/S horizontal lines could survive an update.
  function shapeId311(x){try{return x?.id??x?.entityId??x?.shapeId??x?._id??null}catch(_){return null}}
  async function shapeMeta312(chart,q){
    const id=shapeId311(q); if(id==null)return null;
    let api=null,props={},pts=[];
    try{api=chart.getShapeById?.(id)||null}catch(_){}
    try{const r=api?.getProperties?.();props=(r&&typeof r.then==='function')?await r:(r||{})}catch(_){}
    try{const r=api?.getPoints?.();pts=(r&&typeof r.then==='function')?await r:(Array.isArray(r)?r:[])}catch(_){}
    let txt='';try{txt=[JSON.stringify(q),JSON.stringify(props)].join(' ')}catch(_){txt=String(q||'')}
    const name=String(q?.name||props?.shape||props?.toolname||props?.name||'').toLowerCase();
    let t=0,p=NaN;try{const z=Array.isArray(pts)&&pts.length?pts[0]:null;t=canonSec214(z?.time);p=Number(z?.price)}catch(_){}
    return {id,api,props,pts,txt,name,t,p};
  }
  async function removeMeta312(chart,m){
    if(!m||m.id==null)return;
    try{m.api?.remove?.()}catch(_){}
    try{await Promise.resolve(chart.removeEntity?.(m.id))}catch(_){}
    try{await Promise.resolve(chart.removeShape?.(m.id))}catch(_){}
    try{await Promise.resolve(chart.removeEntityById?.(m.id))}catch(_){}
  }
  function ownedIds312(chart,kind){
    const keep=new Set();
    try{if(kind!=='SR')for(const it of entityMap217(chart).values()){if(it?.id!=null)keep.add(String(it.id));if(it?.labelId!=null)keep.add(String(it.labelId));}}catch(_){}
    try{if(kind!=='SIGNAL')for(const it of srMap308(chart).values()){if(it?.id!=null)keep.add(String(it.id));if(it?.labelId!=null)keep.add(String(it.labelId));}}catch(_){}
    return keep;
  }
  function looksWhite312(x){const z=String(x||'').toLowerCase();return /#fff(?:fff)?\b|rgba?\(\s*255\s*,\s*255\s*,\s*255|\bwhite\b/.test(z)}
  async function cleanupSignalOrphans312(chart,currentT=0){
    try{
      if(!chart||typeof chart.getAllShapes!=='function')return 0;
      const keep=ownedIds312(chart,'SIGNAL');
      let all=[];try{all=await Promise.resolve(chart.getAllShapes()||[])}catch(_){return 0}
      if(!Array.isArray(all))return 0;
      let n=0;
      for(const q of all){
        const id=shapeId311(q);if(id==null||keep.has(String(id)))continue;
        const m=await shapeMeta312(chart,q);if(!m)continue;
        const entryText=/トレードまであと|予測対象足|次回エントリー待ち|ENTRY NOW|[▲▼]\s*(?:BUY|SELL)/i.test(m.txt);
        const arrow=/arrow[_ -]?(?:up|down)|arrowup|arrowdown/i.test(m.name+' '+m.txt);
        const near=currentT>0&&m.t>0&&Math.abs(m.t-currentT)<=180;
        // Old live markers used white arrow/text styles and sit on/near the current bar.
        const oldWhite=near&&arrow&&looksWhite312(m.txt);
        if(!entryText&&!oldWhite)continue;
        await removeMeta312(chart,m);n++;
      }
      return n;
    }catch(_){return 0}
  }
  async function cleanupSrOrphans312(chart,levels){
    try{
      if(!chart||typeof chart.getAllShapes!=='function')return 0;
      const keep=ownedIds312(chart,'SR');
      const prices=(Array.isArray(levels)?levels:[]).map(z=>Number(z?.price)).filter(Number.isFinite);
      let all=[];try{all=await Promise.resolve(chart.getAllShapes()||[])}catch(_){return 0}
      if(!Array.isArray(all))return 0;
      let n=0;
      for(const q of all){
        const id=shapeId311(q);if(id==null||keep.has(String(id)))continue;
        const m=await shapeMeta312(chart,q);if(!m)continue;
        const srText=/(?:^|[^A-Z0-9])[RS]\s*(?:5m|15m|5m\+15m|HTF)(?:[^A-Z0-9]|$)|\b(?:R|S)(?:5m|15m)\b|STRONG/i.test(m.txt);
        const hline=/horizontal[_ -]?line|horzline|hline/i.test(m.name+' '+m.txt);
        const ourColor=/#ff8a3d\b|#3ee873\b/i.test(m.txt);
        const nearPrice=Number.isFinite(m.p)&&prices.some(x=>Math.abs(x-m.p)<=Math.max(1e-10,Math.abs(x)*2e-7));
        if(!srText&&!(hline&&ourColor&&nearPrice))continue;
        await removeMeta312(chart,m);n++;
      }
      return n;
    }catch(_){return 0}
  }
  // Backward-compatible wrapper used by older call sites in this file.
  async function cleanupManagedOrphans311(chart){return cleanupSignalOrphans312(chart,0)}
  async function createSrShape308(chart,z){
    const type=String(z?.type||'').toUpperCase()==='R'?'R':'S',price=Number(z?.price),t=canonSec214(z?.t)||Math.floor(Date.now()/1000);
    if(!Number.isFinite(price)||price<=0)return null;
    const color=type==='R'?'#ff8a3d':'#3ee873',label=type+' '+String(z?.tf||'HTF')+(z?.strong?' STRONG':'');
    const overrides={linecolor:color,lineColor:color,color,linewidth:z?.strong?3:2,lineWidth:z?.strong?3:2,linestyle:2,lineStyle:2,showPrice:true,showLabel:true,textcolor:color,textColor:color,fontsize:11,fontSize:11};
    const opts=[
      {shape:'horizontal_line',text:label,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides},
      {shape:'horizontal_line',text:label,lock:true,disableSelection:true,disableSave:true,disableUndo:true,overrides},
      {shape:'horizontal_line',lock:true,disableSelection:true,disableSave:true,disableUndo:true,overrides}
    ];
    if(typeof chart.createShape==='function'){
      for(const opt of opts){try{let id=chart.createShape({time:t,price},opt);if(id&&typeof id.then==='function')id=await id;if(id!=null){try{const api=chart.getShapeById?.(id);api?.setProperties?.({text:label,...overrides});api?.setSelectionEnabled?.(false);api?.setSavingEnabled?.(false);api?.setShowInObjectsTreeEnabled?.(false);api?.bringToFront?.();}catch(_){}return {kind:'shape',id,how:'HLINE'};}}catch(_){} }
    }
    // Fallback stays TradingView-native: a trend line with both-side extension.
    if(typeof chart.createMultipointShape==='function'){
      const p1={time:t-3600,price},p2={time:t+3600,price};
      const opt={shape:'trend_line',text:label,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:{...overrides,extendLeft:true,extendRight:true,showPrice:true}};
      try{let id=chart.createMultipointShape([p1,p2],opt);if(id&&typeof id.then==='function')id=await id;if(id!=null)return {kind:'shape',id,how:'TREND-EXT'};}catch(_){}
    }
    return null;
  }
  async function syncSrShapes308(chart,levels){
    const desired=(Array.isArray(levels)?levels:[]).filter(z=>/^[RS]$/.test(String(z?.type||'').toUpperCase())&&Number.isFinite(Number(z?.price)));
    const m=srMap308(chart),types=new Set(desired.map(z=>String(z.type).toUpperCase())),methods=[];
    for(const [k,it] of [...m.entries()]){if(!types.has(k)){m.delete(k);await removeSignalEntity217(chart,it);}}
    let rendered=0;
    for(const z0 of desired){
      const z={...z0,type:String(z0.type).toUpperCase()},k=z.type,price=Number(z.price),sig=[k,price.toPrecision(12),String(z.tf||''),z.strong?'1':'0'].join('|');
      let it=m.get(k);
      if(it&&it.sig!==sig){
        let updated=false;
        try{
          const api=it.id!=null?chart.getShapeById?.(it.id):null;
          if(api){
            const t=canonSec214(z?.t)||Math.floor(Date.now()/1000),type=k==='R'?'R':'S',color=type==='R'?'#ff8a3d':'#3ee873',label=type+' '+String(z?.tf||'HTF')+(z?.strong?' STRONG':'');
            const props={text:label,linecolor:color,lineColor:color,color,linewidth:z?.strong?3:2,lineWidth:z?.strong?3:2,linestyle:2,lineStyle:2,showPrice:true,showLabel:true,textcolor:color,textColor:color};
            if(typeof api.setPoints==='function'){api.setPoints([{time:t,price}]);updated=true;}
            else if(typeof api.setPoint==='function'){api.setPoint(0,{time:t,price});updated=true;}
            try{api.setProperties?.(props)}catch(_){}
            try{api.bringToFront?.()}catch(_){}
          }
        }catch(_){}
        if(updated){it.sig=sig;it.price=price;methods.push('UPDATE');}
        else{m.delete(k);await removeSignalEntity217(chart,it);it=null;methods.push('REMAKE');}
      }
      if(!it){const made=await createSrShape308(chart,z);if(made){it={...made,sig,price};m.set(k,it);methods.push(String(made.how||'NEW'));}}
      else if(it.sig===sig&&!methods.length)methods.push('KEEP');
      if(it)rendered++;
    }
    srEntities308.set(chart,m);return {rendered,entities:m.size,methods};
  }

  // v2.10.316: persistent TradingView-native 5m / 15m trend lines.
  const trendEntities316=new Map();
  let activeTrendChart316=null;
  function trendMap316(chart){const old=trendEntities316.get(chart);if(old instanceof Map)return old;const m=new Map();trendEntities316.set(chart,m);return m;}
  async function clearTrendShapes316(chart){const m=trendMap316(chart),items=[...m.values()];m.clear();for(const it of items)await removeSignalEntity217(chart,it);if(activeTrendChart316===chart)activeTrendChart316=null;}
  async function cleanupTrendOrphans316(chart){
    try{
      if(!chart||typeof chart.getAllShapes!=='function')return 0;
      const keep=new Set();for(const it of trendMap316(chart).values()){if(it?.id!=null)keep.add(String(it.id));}
      let all=[];try{all=await Promise.resolve(chart.getAllShapes()||[])}catch(_){return 0}
      let n=0;for(const q of (Array.isArray(all)?all:[])){const id=shapeId311(q);if(id==null||keep.has(String(id)))continue;const m=await shapeMeta312(chart,q);if(!m)continue;if(!/TL\s+(?:5m|15m)\s+(?:UP|DOWN)/i.test(m.txt))continue;await removeMeta312(chart,m);n++;}return n;
    }catch(_){return 0;}
  }
  async function createTrendShape316(chart,z){
    try{
      if(typeof chart.createMultipointShape!=='function')return null;
      const tf=String(z?.tf||''),dir=String(z?.dir||'').toUpperCase(),p1=z?.p1||{},p2=z?.p2||{};
      const t1=canonSec214(p1.time),t2=canonSec214(p2.time),v1=Number(p1.price),v2=Number(p2.price);
      if(!t1||!t2||!(t2>t1)||![v1,v2].every(Number.isFinite))return null;
      const color=tf==='15m'?'#b388ff':'#00d2ff',label='TL '+tf+' '+dir;
      const overrides={linecolor:color,lineColor:color,color,linewidth:tf==='15m'?3:2,lineWidth:tf==='15m'?3:2,linestyle:dir==='UP'?0:2,lineStyle:dir==='UP'?0:2,extendLeft:false,extendRight:true,showPrice:false,showLabel:true,textcolor:color,textColor:color,fontsize:11,fontSize:11};
      const opt={shape:'trend_line',text:label,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides};
      let id=chart.createMultipointShape([{time:t1,price:v1},{time:t2,price:v2}],opt);if(id&&typeof id.then==='function')id=await id;
      if(id==null)return null;
      try{const api=chart.getShapeById?.(id);api?.setProperties?.({text:label,...overrides});api?.setSelectionEnabled?.(false);api?.setSavingEnabled?.(false);api?.setShowInObjectsTreeEnabled?.(false);api?.bringToFront?.();}catch(_){}
      return {kind:'shape',id,how:'TREND_LINE'};
    }catch(_){return null;}
  }
  async function syncTrendShapes316(chart,lines){
    const desired=(Array.isArray(lines)?lines:[]).filter(z=>/^(5m|15m)$/.test(String(z?.tf||''))&&/^(UP|DOWN)$/.test(String(z?.dir||'').toUpperCase()));
    const m=trendMap316(chart),keys=new Set(desired.map(z=>String(z.tf))),methods=[];
    for(const [k,it] of [...m.entries()]){if(!keys.has(k)){m.delete(k);await removeSignalEntity217(chart,it);}}
    let rendered=0;
    for(const z0 of desired){const z={...z0,dir:String(z0.dir).toUpperCase()},k=String(z.tf),sig=JSON.stringify([k,z.dir,z.p1?.time,Number(z.p1?.price).toPrecision(12),z.p2?.time,Number(z.p2?.price).toPrecision(12)]);let it=m.get(k);
      if(it&&it.sig!==sig){let updated=false;try{const api=it.id!=null?chart.getShapeById?.(it.id):null;if(api&&typeof api.setPoints==='function'){api.setPoints([{time:canonSec214(z.p1.time),price:Number(z.p1.price)},{time:canonSec214(z.p2.time),price:Number(z.p2.price)}]);const color=k==='15m'?'#b388ff':'#00d2ff',label='TL '+k+' '+z.dir;api.setProperties?.({text:label,linecolor:color,lineColor:color,color,linewidth:k==='15m'?3:2,lineWidth:k==='15m'?3:2,linestyle:z.dir==='UP'?0:2,lineStyle:z.dir==='UP'?0:2,extendLeft:false,extendRight:true});api.bringToFront?.();updated=true;}}catch(_){}
        if(updated){it.sig=sig;methods.push('UPDATE');}else{m.delete(k);await removeSignalEntity217(chart,it);it=null;methods.push('REMAKE');}}
      if(!it){const made=await createTrendShape316(chart,z);if(made){it={...made,sig};m.set(k,it);methods.push('NEW');}}
      if(it)rendered++;
    }
    trendEntities316.set(chart,m);return {rendered,entities:m.size,methods};
  }

  // v2.10.317: persistent TradingView-native Smart Money Concepts.
  const smcEntities317=new Map();
  let activeSmcChart317=null;
  function smcMap317(chart){const old=smcEntities317.get(chart);if(old instanceof Map)return old;const m=new Map();smcEntities317.set(chart,m);return m;}
  async function removeSmcEntity317(chart,it){
    try{if(Array.isArray(it?.ids)){for(const id of it.ids){await removeSignalEntity217(chart,{kind:'shape',id});}return;}}catch(_){}
    await removeSignalEntity217(chart,it);
  }
  async function clearSmcShapes317(chart){const m=smcMap317(chart),items=[...m.values()];m.clear();for(const it of items)await removeSmcEntity317(chart,it);if(activeSmcChart317===chart)activeSmcChart317=null;}
  // v2.10.335: remove stale/duplicate extension-managed SMC drawings that may
  // survive a Bubinga symbol switch even when TradingView replaces its chart facade.
  // Only shapes matching both our SMC labels and our palette are removed.
  async function cleanupSmcOrphans335(chart){
    try{
      if(!chart||typeof chart.getAllShapes!=='function')return 0;
      const keep=new Set();
      try{for(const it of smcMap317(chart).values()){if(it?.id!=null)keep.add(String(it.id));if(Array.isArray(it?.ids))for(const id of it.ids)keep.add(String(id));}}catch(_){}
      let all=[];try{all=await Promise.resolve(chart.getAllShapes()||[])}catch(_){return 0}
      if(!Array.isArray(all))return 0;
      let n=0;
      for(const q of all){
        const id=shapeId311(q);if(id==null||keep.has(String(id)))continue;
        const m=await shapeMeta312(chart,q);if(!m)continue;
        const txt=String(m.txt||'');
        const smcText=/(?:FVG\s*[↑↓]?|BULL\s+OB|BEAR\s+OB|CHoCH\s*[↑↓]?|BOS\s*[↑↓]?|(?:BSL|SSL)(?:\s+SWEEP)?)/i.test(txt);
        const ourColor=/#00c896|#ff5b6e|#ffd166|#38d9ff|#b58cff/i.test(txt);
        if(!smcText||!ourColor)continue;
        await removeMeta312(chart,m);n++;
      }
      return n;
    }catch(_){return 0}
  }
  function smcSpec317(z){
    const kind=String(z?.kind||'').toUpperCase(),dir=String(z?.dir||'').toUpperCase(),side=String(z?.side||'').toUpperCase();
    const green='#00c896',red='#ff5b6e',gold='#ffd166',cyan='#38d9ff',violet='#b58cff';
    const t=canonSec214(z?.t),t1=canonSec214(z?.t1),t2=canonSec214(z?.t2),price=Number(z?.price),low=Number(z?.low),high=Number(z?.high);
    if(kind==='STRUCT'&&t1&&t2&&Number.isFinite(price)){
      const choch=String(z?.sub||'').toUpperCase()==='CHOCH',color=choch?violet:(dir==='BUY'?green:red),label=(choch?'CHoCH':'BOS')+(dir==='BUY'?' ↑':' ↓');
      return {shape:'trend_line',points:[{time:t1,price},{time:t2,price}],text:label,overrides:{linecolor:color,lineColor:color,color,linewidth:choch?3:2,lineWidth:choch?3:2,linestyle:choch?0:2,lineStyle:choch?0:2,extendLeft:false,extendRight:false,showPrice:false,showLabel:true,textcolor:color,textColor:color,fontsize:10,fontSize:10}};
    }
    if((kind==='FVG'||kind==='OB')&&t1&&t2&&t2>t1&&Number.isFinite(low)&&Number.isFinite(high)&&high>low){
      const color=kind==='FVG'?cyan:(dir==='BUY'?green:red),label=kind==='FVG'?(dir==='BUY'?'FVG ↑':'FVG ↓'):(dir==='BUY'?'BULL OB':'BEAR OB');
      return {shape:'rectangle',points:[{time:t1,price:low},{time:t2,price:high}],text:label,overrides:{linecolor:color,lineColor:color,color,linewidth:1,lineWidth:1,linestyle:kind==='FVG'?2:0,lineStyle:kind==='FVG'?2:0,backgroundcolor:color,backgroundColor:color,transparency:88,backgroundTransparency:88,showLabel:true,textcolor:color,textColor:color,fontsize:10,fontSize:10}};
    }
    if(kind==='LIQ'&&t1&&t2&&Number.isFinite(price)){
      const color=gold,label=side==='SSL'?'SSL':'BSL';
      return {shape:'trend_line',points:[{time:t1,price},{time:t2,price}],text:label,overrides:{linecolor:color,lineColor:color,color,linewidth:1,lineWidth:1,linestyle:3,lineStyle:3,extendLeft:false,extendRight:true,showPrice:false,showLabel:true,textcolor:color,textColor:color,fontsize:9,fontSize:9}};
    }
    if(kind==='SWEEP'&&t&&Number.isFinite(price)){
      const color=dir==='BUY'?green:red,label=String(z?.label||'SWEEP');
      return {single:true,shape:dir==='BUY'?'arrow_up':'arrow_down',point:{time:t,price},text:label,overrides:{color,linecolor:color,lineColor:color,textcolor:color,textColor:color,fontsize:9,fontSize:9}};
    }
    return null;
  }
  async function createSmcShape317(chart,z){
    const sp=smcSpec317(z);if(!sp)return null;
    const base={text:sp.text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:sp.overrides};
    if(sp.single&&typeof chart.createShape==='function'){
      try{let id=chart.createShape(sp.point,{shape:sp.shape,...base});if(id&&typeof id.then==='function')id=await id;if(id!=null){try{const api=chart.getShapeById?.(id);api?.setProperties?.({text:sp.text,...sp.overrides});api?.setSelectionEnabled?.(false);api?.setSavingEnabled?.(false);api?.setShowInObjectsTreeEnabled?.(false);api?.bringToFront?.();}catch(_){}return {kind:'shape',id,how:'SINGLE'};}}catch(_){}
      return null;
    }
    if(typeof chart.createMultipointShape!=='function')return null;
    try{let id=chart.createMultipointShape(sp.points,{shape:sp.shape,...base});if(id&&typeof id.then==='function')id=await id;if(id!=null){try{const api=chart.getShapeById?.(id);api?.setProperties?.({text:sp.text,...sp.overrides});api?.setSelectionEnabled?.(false);api?.setSavingEnabled?.(false);api?.setShowInObjectsTreeEnabled?.(false);api?.bringToFront?.();}catch(_){}return {kind:'shape',id,how:sp.shape.toUpperCase()};}}catch(_){}
    // Some embedded TradingView builds disable rectangle. Keep the zone native
    // by falling back to a center trend-line rather than a browser overlay.
    if((String(z?.kind||'').toUpperCase()==='FVG'||String(z?.kind||'').toUpperCase()==='OB')&&Array.isArray(sp.points)){
      try{const mid=(Number(z.low)+Number(z.high))/2;let id=chart.createMultipointShape([{time:canonSec214(z.t1),price:mid},{time:canonSec214(z.t2),price:mid}],{shape:'trend_line',...base,overrides:{...sp.overrides,extendRight:true}});if(id&&typeof id.then==='function')id=await id;if(id!=null)return {kind:'shape',id,how:'ZONE-LINE'};}catch(_){}
    }
    return null;
  }
  async function syncSmcShapes317(chart,items){
    const desired=(Array.isArray(items)?items:[]).filter(z=>z&&String(z.key||'')&&/^(STRUCT|FVG|OB|LIQ|SWEEP)$/.test(String(z.kind||'').toUpperCase())).slice(-14);
    const m=smcMap317(chart),keys=new Set(desired.map(z=>String(z.key))),methods=[];
    for(const [k,it] of [...m.entries()]){if(!keys.has(k)){m.delete(k);await removeSmcEntity317(chart,it);}}
    let rendered=0;
    for(const z of desired){const k=String(z.key),sig=JSON.stringify([z.kind,z.sub,z.dir,z.side,z.t,z.t1,z.t2,Number(z.price).toPrecision?.(12)||'',Number(z.low).toPrecision?.(12)||'',Number(z.high).toPrecision?.(12)||'']);let it=m.get(k);
      if(it&&it.sig!==sig){let updated=false;try{const sp=smcSpec317(z),api=it.id!=null?chart.getShapeById?.(it.id):null;if(api&&sp){if(sp.single&&typeof api.setPoints==='function'){api.setPoints([sp.point]);updated=true;}else if(!sp.single&&typeof api.setPoints==='function'){api.setPoints(sp.points);updated=true;}if(updated){api.setProperties?.({text:sp.text,...sp.overrides});api.bringToFront?.();}}}catch(_){}
        if(updated){it.sig=sig;methods.push('UPDATE');}else{m.delete(k);await removeSmcEntity317(chart,it);it=null;methods.push('REMAKE');}}
      if(!it){const made=await createSmcShape317(chart,z);if(made){it={...made,sig};m.set(k,it);methods.push('NEW');}}
      if(it)rendered++;
    }
    smcEntities317.set(chart,m);return {rendered,entities:m.size,methods};
  }

  function signalKey217(s){
    // v2.10.316: the live/white forecast has ONE stable slot per TradingView chart.
    // A changing minute or BUY/SELL direction must replace that slot instead of
    // leaving another white label behind. Historical arrows keep their own keys.
    if(s?.current===true||String(s?.result||'').toUpperCase()==='PENDING')return '__BST_ACTIVE_ENTRY_311__';
    const k=String(s?.key||'').trim();
    if(k)return k;
    return String(canonSec214(s?.t))+'|'+String(s?.dir||'').toUpperCase();
  }
  function signalSig217(s){
    // v2.10.316: current price changes update in place, but a direction change
    // must rebuild the native arrow (arrow_up <-> arrow_down).
    if(s?.current)return signalKey217(s)+'|C|'+(String(s?.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY');
    const p=Number(s?.p),ps=Number.isFinite(p)?p.toPrecision(12):'x';
    return signalKey217(s)+'|'+ps+'|H';
  }
  function canonSec214(v){const n=Number(v||0);if(!Number.isFinite(n)||n<=0)return 0;return n>1e11?Math.floor(n/1000):Math.floor(n);}
  async function getVisibleBars214(chart){
    try{if(typeof chart.getVisibleBarsRange==='function'){const r=await Promise.resolve(chart.getVisibleBarsRange());if(r&&Number.isFinite(Number(r.from))&&Number.isFinite(Number(r.to)))return {from:Number(r.from),to:Number(r.to),how:'bars'};}}catch(_){}
    try{if(typeof chart.getVisibleRange==='function'){const r=await Promise.resolve(chart.getVisibleRange());if(r&&Number.isFinite(Number(r.from))&&Number.isFinite(Number(r.to)))return {from:Number(r.from),to:Number(r.to),how:'range'};}}catch(_){}
    return null;
  }
  async function normalizeSignals214(chart,signals){
    // v2.10.219: NEVER rewrite a signal timestamp from the visible-range edge.
    // In Bubinga the TradingView visible range can extend into the future/right
    // margin (expiry area). Older builds used vr.to as the live candle time and
    // shifted every marker to the right. Native drawings already understand
    // candle timestamps, so feed the exact source bar time straight to TV.
    const arr=(Array.isArray(signals)?signals:[])
      .map(s=>({...s,t:canonSec214(s?.t),p:Number(s?.p)}))
      .filter(s=>s.t>0&&Number.isFinite(s.p));
    const vr=await getVisibleBars214(chart);
    return {signals:arr,range:vr,shift:0,timeMode:'EXACT_BAR_TIME'};
  }
  function signalText214(s){
    // v2.10.316: historical arrows stay text-free, but the ONE white live marker
    // shows the entry countdown directly on the TradingView chart. The text is
    // updated in-place by a lightweight timer, so pan/zoom remains native.
    if(!s?.current)return '';
    const at=Number(s?.entryAtMs||0),win=Math.max(0.5,Number(s?.entryWindowSec||1.5));
    if(!Number.isFinite(at)||at<=0)return '次回エントリー待ち';
    const d=at-Date.now();
    if(d>0)return 'トレードまであと '+Math.max(1,Math.ceil(d/1000))+'秒';
    if(d>=-win*1000)return 'ENTRY NOW';
    return '予測対象足';
  }
  function liveSignalLabel310(s){
    if(!s?.current)return '';
    const dir=String(s?.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY';
    const arrow=dir==='BUY'?'▲':'▼';
    return arrow+' '+dir+'  '+signalText214(s);
  }
  function liveSignalLabelPrice310(s){
    const p=Number(s?.p),lp=Number(s?.labelPrice);
    if(Number.isFinite(lp))return lp;
    if(!Number.isFinite(p))return p;
    const dir=String(s?.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY';
    const d=Math.max(Math.abs(p)*0.000025,1e-8);
    return dir==='BUY'?p-d:p+d;
  }
  // v2.10.281: historical arrows stay muted green/red; the ONE current
  // entry arrow is bright gold and larger so it cannot be confused with history.
  async function createExecution214(chart,s){
    if(typeof chart.createExecutionShape!=='function')return null;
    const dir=String(s?.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY';
    const color=s.current?'#FFFFFF':(dir==='BUY'?'#00a67d':'#d94a52'), text=s.current?'':signalText214(s), tip=s.current?liveSignalLabel310(s):text;
    try{
      let ex=chart.createExecutionShape(); if(ex&&typeof ex.then==='function')ex=await ex;
      if(!ex)return null;
      try{ex.setDirection?.(dir.toLowerCase())}catch(_){}
      try{ex.setTime?.(canonSec214(s.t))}catch(_){}
      try{ex.setPrice?.(Number(s.p))}catch(_){}
      try{ex.setText?.(text)}catch(_){}
      try{ex.setTooltip?.(tip)}catch(_){}
      try{ex.setArrowColor?.(color)}catch(_){}
      try{ex.setTextColor?.(color)}catch(_){}
      try{ex.setFont?.('bold 12px sans-serif')}catch(_){}
      try{ex.setArrowHeight?.(s.current?28:10)}catch(_){}
      // Verify adapter state where getters exist. A mismatched time/price means
      // the primitive did not accept our location and should not count as success.
      try{if(typeof ex.getTime==='function'&&Math.abs(Number(ex.getTime())-canonSec214(s.t))>2){ex.remove?.();return null;}}catch(_){}
      try{if(typeof ex.getPrice==='function'&&!Number.isFinite(Number(ex.getPrice()))){ex.remove?.();return null;}}catch(_){}
      return {kind:'execution',adapter:ex,how:'EXEC'};
    }catch(_){return null;}
  }
  async function verifyShape214(chart,id,t,p){
    if(id==null)return false;
    // Some bundled TradingView builds publish the entity id a frame before
    // getShapeById()/getAllShapes sees it. Retry briefly instead of deleting a
    // valid drawing immediately.
    for(let attempt=0;attempt<4;attempt++){
      try{
        if(typeof chart.getShapeById==='function'){
          const api=chart.getShapeById(id);
          if(api){
            try{api.bringToFront?.()}catch(_){}
            try{
              const pts=api.getPoints?.();
              if(Array.isArray(pts)&&pts.length){
                const q=pts[0]||{},qt=canonSec214(q.time),qp=Number(q.price);
                if(qt&&Math.abs(qt-canonSec214(t))>120)return false;
                if(Number.isFinite(qp)&&Number.isFinite(Number(p))&&Math.abs(qp-Number(p))>Math.max(1e-9,Math.abs(Number(p))*0.05))return false;
              }
            }catch(_){}
            return true;
          }
        }
      }catch(_){}
      try{
        if(typeof chart.getAllShapes==='function'){
          const all=await Promise.resolve(chart.getAllShapes()||[]);
          if(Array.isArray(all)&&all.some(x=>String(x?.id??x?.entityId??'')===String(id)))return true;
        }
      }catch(_){}
      if(attempt<3)await new Promise(q=>setTimeout(q,45+attempt*35));
    }
    // If the build exposes no verification APIs, the returned entity id is the
    // strongest available acknowledgement. If it DOES expose them and the id
    // never appeared, treat it as a failed/stale facade.
    const inspectable=typeof chart.getShapeById==='function'||typeof chart.getAllShapes==='function';
    return !inspectable;
  }
  async function createPointShape214(chart,s){
    if(typeof chart.createShape!=='function'&&typeof chart.createMultipointShape!=='function')return null;
    const dir=String(s?.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY';
    const shape=dir==='BUY'?'arrow_up':'arrow_down',point={time:canonSec214(s.t),price:Number(s.p)};
    // v2.10.219: use TradingView native arrow marks at the EXACT bar time/price. The
    // chart owns all coordinate conversion, just like its MA studies. Current forecast
    // is larger + bold; historical arrows are smaller and muted. No text is drawn.
    const current=!!s?.current;
    const color=current?'#FFFFFF':(dir==='BUY'?'#00a67d':'#d94a52');
    const text='';
    const style={arrowColor:color,color,textcolor:color,textColor:color,fontsize:13,fontSize:13,bold:current,italic:false,showLabel:false,showText:false,linewidth:current?4:2,lineWidth:current?4:2};
    const opt={shape,text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:style};
    if(typeof chart.createShape==='function'){
      try{
        let id=chart.createShape(point,opt);
        if(id&&typeof id.then==='function')id=await id;
        if(id!=null){
          try{
            const api=chart.getShapeById?.(id);
            if(api){
              try{api.setProperties?.({...style,text})}catch(_){}
              try{api.setSelectionEnabled?.(false)}catch(_){}
              try{api.setSavingEnabled?.(false)}catch(_){}
              try{api.setShowInObjectsTreeEnabled?.(false)}catch(_){}
              try{api.bringToFront?.()}catch(_){}
            }
          }catch(_){}
          const verified=await verifyShape214(chart,id,s.t,s.p);
          if(verified)return {kind:'shape',id,how:'SHAPE'};
          try{await removeSignalEntity217(chart,{kind:'shape',id})}catch(_){}
        }
      }catch(_){}
    }
    if(typeof chart.createMultipointShape==='function'){
      try{
        let id=chart.createMultipointShape([point],opt);
        if(id&&typeof id.then==='function')id=await id;
        if(id!=null){
          try{const api=chart.getShapeById?.(id);api?.setProperties?.({...style,text});api?.bringToFront?.();}catch(_){}
          const verified=await verifyShape214(chart,id,s.t,s.p);
          if(verified)return {kind:'shape',id,how:'MULTI'};
          try{await removeSignalEntity217(chart,{kind:'shape',id})}catch(_){}
        }
      }catch(_){}
    }
    return null;
  }
  async function createAnchoredCurrent214(chart,s){
    if(!s?.current||typeof chart.createAnchoredShape!=='function')return null;
    const dir=String(s?.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY';
    const text=dir==='BUY'?'▲':'▼', color='#FFFFFF';
    const pos={x:0.58,y:0.10};
    const variants=[
      {shape:'anchored_text',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top'},
      {shape:'anchored_text',text}
    ];
    for(const opt of variants){
      try{
        let id=chart.createAnchoredShape(pos,opt); if(id&&typeof id.then==='function')id=await id;
        if(id!=null){
          try{
            const api=chart.getShapeById?.(id); if(api){
              try{api.setProperties?.({color,textColor:color,fontsize:20,fontSize:20,bold:true})}catch(_){}
              try{api.setSelectionEnabled?.(false)}catch(_){}
              try{api.setSavingEnabled?.(false)}catch(_){}
              try{api.setShowInObjectsTreeEnabled?.(false)}catch(_){}
              try{api.bringToFront?.()}catch(_){}
            }
          }catch(_){}
          return {kind:'shape',id,how:'ANCHOR'};
        }
      }catch(_){}
    }
    return null;
  }
  async function createCountdownText309(chart,s){
    if(!s?.current||typeof chart.createShape!=='function')return null;
    const t=canonSec214(s.t),p=Number(s.p),lp=liveSignalLabelPrice310(s),text=liveSignalLabel310(s);
    if(!t||!Number.isFinite(p)||!Number.isFinite(lp)||!text)return null;
    const dir=String(s.dir||'BUY').toUpperCase()==='SELL'?'SELL':'BUY';
    const style={color:'#FFFFFF',textcolor:'#FFFFFF',textColor:'#FFFFFF',fontsize:11,fontSize:11,bold:true,italic:false,showLabel:true,showText:true,backgroundColor:'#07101acc',borderColor:dir==='BUY'?'#18e08a':'#ff4d67'};
    const opts=[
      {shape:'text',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:style},
      {shape:'text',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,overrides:style}
    ];
    for(const opt of opts){
      try{let id=chart.createShape({time:t,price:lp},opt);if(id&&typeof id.then==='function')id=await id;if(id!=null){try{const api=chart.getShapeById?.(id);api?.setProperties?.({...style,text});api?.setSelectionEnabled?.(false);api?.setSavingEnabled?.(false);api?.bringToFront?.();}catch(_){}return id;}}catch(_){}
    }
    return null;
  }

  async function createSignalNative214(chart,s){
    const created=[];
    // v2.10.221: history stays as exact TradingView point drawings, while the ONE live
    // forecast uses TradingView's live execution primitive first. ExecutionShape accepts
    // setTime/setPrice updates in place, so the current marker can follow the live candle
    // high/low without delete/recreate or browser-coordinate drift. No text is drawn.
    let primary=null;
    if(s?.current){
      // v2.10.239: Kiwi/Bubinga visibly rendered createShape() arrows in the
      // validated v215-v219 builds, while some createExecutionShape adapters
      // acknowledge setTime/setPrice without painting anything. Prefer the
      // exact-bar TradingView shape for the live ENTRY marker as well.
      primary=await createPointShape214(chart,s);
      if(!primary)primary=await createExecution214(chart,s);
      if(!primary)primary=await createAnchoredCurrent214(chart,s);
    }else{
      primary=await createPointShape214(chart,s);
      if(!primary)primary=await createExecution214(chart,s);
    }
    if(primary){
      if(s?.current){try{primary.labelId=await createCountdownText309(chart,s)}catch(_){}}
      created.push(primary);
    }
    return created;
  }
  async function updateLiveEntity220(chart,it,s){
    if(!it||!s?.current)return false;
    const t=canonSec214(s.t),p=Number(s.p),labelP=liveSignalLabelPrice310(s),text=liveSignalLabel310(s);
    if(!t||!Number.isFinite(p))return false;
    try{
      it.entryAtMs=Number(s.entryAtMs||it.entryAtMs||0);
      it.entryWindowSec=Number(s.entryWindowSec||it.entryWindowSec||1.5);
      it.dir=String(s.dir||it.dir||'BUY').toUpperCase();
      if(it.kind==='execution'&&it.adapter){
        try{it.adapter.setTime?.(t)}catch(_){}
        try{it.adapter.setPrice?.(p)}catch(_){}
        try{it.adapter.setDirection?.(String(s.dir||'BUY').toLowerCase())}catch(_){}
        try{it.adapter.setText?.('')}catch(_){}
        try{it.adapter.setTooltip?.(text)}catch(_){}
        if(it.labelId!=null){try{const la=chart.getShapeById?.(it.labelId);if(la){if(typeof la.setPoints==='function')la.setPoints([{time:t,price:labelP}]);else if(typeof la.setPoint==='function')la.setPoint(0,{time:t,price:labelP});la.setProperties?.({text,showLabel:true,showText:true,textcolor:'#FFFFFF',textColor:'#FFFFFF',bold:true});la.bringToFront?.();}}catch(_){}}
        it.lastCountdownText=text;
        return true;
      }
      if(it.id!=null&&typeof chart.getShapeById==='function'){
        const api=chart.getShapeById(it.id);
        if(api){
          let moved=false;
          if(typeof api.setPoints==='function'){api.setPoints([{time:t,price:p}]);moved=true;}
          else if(typeof api.setPoint==='function'){api.setPoint(0,{time:t,price:p});moved=true;}
          try{api.setProperties?.({text:'',showLabel:false,showText:false,textcolor:'#FFFFFF',textColor:'#FFFFFF',bold:true})}catch(_){}
          try{api.bringToFront?.()}catch(_){}
          if(it.labelId!=null){try{const la=chart.getShapeById?.(it.labelId);if(la){if(typeof la.setPoints==='function')la.setPoints([{time:t,price:labelP}]);else if(typeof la.setPoint==='function')la.setPoint(0,{time:t,price:labelP});la.setProperties?.({text,showLabel:true,showText:true,textcolor:'#FFFFFF',textColor:'#FFFFFF',bold:true});la.bringToFront?.();}}catch(_){}}
          it.lastCountdownText=text;
          return moved||true;
        }
      }
    }catch(_){}
    return false;
  }

  // v2.10.316: update only the ONE live label text locally in page context. This avoids
  // re-running indicator discovery or rebuilding the TradingView shape every second.
  let liveCountdownTimer309=null;
  function startLiveCountdown309(){
    if(liveCountdownTimer309)return;
    liveCountdownTimer309=setInterval(()=>{
      try{
        for(const [chart,m] of signalEntities214.entries()){
          if(!(m instanceof Map))continue;
          for(const it of m.values()){
            if(!it?.current)continue;
            const pseudo={current:true,entryAtMs:it.entryAtMs,entryWindowSec:it.entryWindowSec,dir:it.dir||'BUY'};
            const text=liveSignalLabel310(pseudo);
            if(text===it.lastCountdownText)continue;
            if(it.kind==='execution'&&it.adapter){try{it.adapter.setText?.('');it.adapter.setTooltip?.(text);}catch(_){}}
            if(it.labelId!=null&&typeof chart.getShapeById==='function'){try{const la=chart.getShapeById(it.labelId);la?.setProperties?.({text,showLabel:true,showText:true,textcolor:'#FFFFFF',textColor:'#FFFFFF',bold:true});la?.bringToFront?.();it.lastCountdownText=text;}catch(_){}}
          }
        }
      }catch(_){}
    },500);
  }
  startLiveCountdown309();

  async function syncSignalShapes185(chart,signals){
    const norm=await normalizeSignals214(chart,signals);
    // Deduplicate after timestamp normalization as a second safety net. Current
    // forecast wins if a payload accidentally contains the same key twice.
    const dedup=new Map();
    for(const s of norm.signals){const k=signalKey217(s);const prev=dedup.get(k);if(!prev||s.current)dedup.set(k,s);}
    const unique=[...dedup.values()];
    const current=[...unique].reverse().find(s=>s.current===true||String(s.result||'').toUpperCase()==='PENDING')||null;
    const desired=[...unique.filter(s=>!(s.current===true||String(s.result||'').toUpperCase()==='PENDING')).slice(-10),...(current?[current]:[])];
    const desiredKeys=new Set(desired.map(signalKey217));
    const owned=entityMap217(chart),methods=[];

    // v2.10.316 hard guard: there may never be two current/white BST entities
    // in one chart. This also clears a legacy current key created before 2.10.316.
    const activeKey=current?signalKey217(current):'';
    for(const [k,it] of [...owned.entries()]){
      if(it?.current&&k!==activeKey){owned.delete(k);await removeSignalEntity217(chart,it);methods.push('DROP-OLD-ACTIVE');}
    }

    // Remove only stale/changed entities. Unchanged arrows stay owned by
    // TradingView and therefore keep perfect pan/zoom/resize tracking.
    for(const [k,it] of [...owned.entries()]){
      const s=desired.find(q=>signalKey217(q)===k);
      if(!desiredKeys.has(k)||!s||String(it?.sig||'')!==signalSig217(s)){
        owned.delete(k);await removeSignalEntity217(chart,it);
      }
    }

    let rendered=0,currentVisible=false;
    for(const s of desired){
      const k=signalKey217(s),sig=signalSig217(s);
      let it=owned.get(k);
      if(it&&s.current){
        const p=Number(s.p),prev=Number(it.lastP);
        const changed=!Number.isFinite(prev)||Math.abs(prev-p)>Math.max(1e-12,Math.abs(p)*1e-12);
        const updated=await updateLiveEntity220(chart,it,s);
        if(updated){it.lastP=p;it.lastT=canonSec214(s.t);it.entryAtMs=Number(s.entryAtMs||it.entryAtMs||0);it.entryWindowSec=Number(s.entryWindowSec||it.entryWindowSec||1.5);it.dir=String(s.dir||it.dir||'BUY').toUpperCase();methods.push(changed?'UPDATE':'LABEL');}
        else if(changed){owned.delete(k);await removeSignalEntity217(chart,it);it=null;methods.push('REMAKE');}
        else methods.push('KEEP');
      }else if(it)methods.push('KEEP');
      if(!it){
        const made=await createSignalNative214(chart,s);
        if(made.length){
          // createSignalNative214 intentionally returns one primary primitive.
          it={...made[0],sig,key:k,current:!!s.current,lastP:Number(s.p),lastT:canonSec214(s.t),entryAtMs:Number(s.entryAtMs||0),entryWindowSec:Number(s.entryWindowSec||1.5),dir:String(s.dir||'').toUpperCase(),lastCountdownText:liveSignalLabel310(s)};owned.set(k,it);
          methods.push(String(it.how||'NEW'));
        }
      }
      if(it){
        rendered++;
        if(s.current&&(it.how==='EXEC'||it.how==='SHAPE'||it.how==='MULTI'||it.how==='ANCHOR'))currentVisible=true;
      }
    }
    signalEntities214.set(chart,owned);
    return {rendered,entities:owned.size,methods,range:norm.range,shift:norm.shift,currentVisible};
  }
  async function rankCandidates214(candidates,signals){
    const cur=[...(Array.isArray(signals)?signals:[])].reverse().find(s=>s?.current)||null;
    const out=[];
    for(const f of candidates){
      let score=0,diag={};
      if(f.c===lastVisibleChart209)score+=1000;
      if(/activeChart\(\)/i.test(f.label||''))score+=120;
      try{const r=await getVisibleBars214(f.c);if(r){diag.range=r;score+=80;if(cur){const t=canonSec214(cur.t);if(t>=r.from-36*3600&&t<=r.to+36*3600)score+=120;}}}catch(_){}
      try{const rr=String(f.c.resolution?.()||'');diag.resolution=rr;if(rr==='1'||rr==='1m'||rr==='1M')score+=80;}catch(_){}
      try{const sy=String(f.c.symbol?.()||'');diag.symbol=sy;if(sy)score+=30;}catch(_){}
      try{
        const st=await Promise.resolve(f.c.getAllStudies?.()||[]);
        const txt=JSON.stringify(st||[]);
        if(/Moving Average Exponential|Exponential Moving Average|Bollinger Bands|Relative Strength Index|Stochastic|EMA|RSI/i.test(txt))score+=260;
      }catch(_){}
      if(typeof f.c.createShape==='function')score+=100;
      if(typeof f.c.createExecutionShape==='function')score+=40;
      if(typeof f.c.createAnchoredShape==='function')score+=40;
      out.push({...f,score,diag});
    }
    out.sort((a,b)=>b.score-a.score);return out;
  }


  // v2.10.227: TradingView DATAFEED-first OHLC heartbeat.
  // The user's Kiwi build can expose createStudy/createShape while omitting or
  // rejecting exportData(). The chart still has to receive bars from a datafeed,
  // so discover the widget's datafeed object and call its standard getBars API
  // using the chart's own symbolExt()/resolution(). exportData remains fallback.
  const sendTvBars225=(obj)=>{try{document.documentElement.setAttribute('data-bst-tv-bars-result-227',JSON.stringify(obj));document.dispatchEvent(new Event('bst-tv-bars-result-227'));}catch(_){} };
  function normalizeTvTime226(t){
    t=Number(t);if(!Number.isFinite(t)||t<=0)return NaN;
    if(t>1e14)return Math.floor(t/1000);
    if(t>1e11)return Math.floor(t);
    if(t>1e9)return Math.floor(t*1000);
    return NaN;
  }
  function normalizeTvBar226(q){
    try{
      if(!q)return null;
      let t,o,h,l,c;
      if(Array.isArray(q)){[t,o,h,l,c]=q.map(Number)}
      else {t=Number(q.time??q.t??q.timestamp);o=Number(q.open??q.o);h=Number(q.high??q.h);l=Number(q.low??q.l);c=Number(q.close??q.c??q.price)}
      t=normalizeTvTime226(t);
      if(![t,o,h,l,c].every(Number.isFinite)||o<=0||h<=0||l<=0||c<=0)return null;
      if(h<l){const z=h;h=l;l=z} h=Math.max(h,o,c);l=Math.min(l,o,c);
      return {t,o,h,l,c};
    }catch(_){return null}
  }
  function exportedBars225(ed){
    try{
      const schema=Array.isArray(ed?.schema)?ed.schema:[], data=Array.isArray(ed?.data)?ed.data:[];
      if(!schema.length||data.length!==schema.length)return [];
      let ti=-1,oi=-1,hi=-1,li=-1,ci=-1;
      for(let i=0;i<schema.length;i++){
        const q=schema[i]||{},type=String(q.type||'').toLowerCase(),src=String(q.sourceType||'').toLowerCase(),plot=String(q.plotTitle||q.title||'').toLowerCase();
        if((type==='time'||plot==='time')&&ti<0){ti=i;continue;}
        if(src&&src!=='series')continue;
        if(plot==='open'&&oi<0)oi=i; else if(plot==='high'&&hi<0)hi=i; else if(plot==='low'&&li<0)li=i; else if(plot==='close'&&ci<0)ci=i;
      }
      if(ti<0||[oi,hi,li,ci].some(i=>i<0))return [];
      const cols=[ti,oi,hi,li,ci].map(i=>data[i]);
      const n=Math.min(...cols.map(a=>Number(a?.length)||0)); if(n<1)return [];
      const out=[];
      for(let r=Math.max(0,n-240);r<n;r++){
        const b=normalizeTvBar226({time:cols[0][r],open:cols[1][r],high:cols[2][r],low:cols[3][r],close:cols[4][r]});
        if(b)out.push(b);
      }
      return out;
    }catch(_){return []}
  }
  const likelyFeedKeys226=['datafeed','dataFeed','_datafeed','_dataFeed','feed','_feed','data_feed','_options','options','_config','config','chartWidget','widget','_widget','chartWidgetCollection','_chartWidgetCollection','chart','_chart','model','_model','chartModel','_chartModel','series','_series','mainSeries','_mainSeries','data','_data','source','_source','provider','_provider','api','_api'];
  function findDatafeeds226(chart,owner){
    const out=[],seen=new Set(),walkSeen=new Set();
    const add=(v,label)=>{try{if(!v||seen.has(v))return;if(typeof v.getBars==='function'||typeof v.subscribeBars==='function'){seen.add(v);out.push({df:v,label:String(label||'DATAFEED')});}}catch(_){} };
    const walk=(v,label,depth)=>{
      try{
        if(!v||(typeof v!=='object'&&typeof v!=='function')||walkSeen.has(v)||depth>4)return;walkSeen.add(v);add(v,label);
        const dyn=[];try{for(const k of Object.getOwnPropertyNames(v).slice(0,220)){if(/feed|data|series|model|chart|widget|source|provider|api/i.test(k)&&!likelyFeedKeys226.includes(k))dyn.push(k);if(dyn.length>=48)break;}}catch(_){} for(const k of [...likelyFeedKeys226,...dyn]){let q;try{q=v[k]}catch(_){continue}if(!q)continue;add(q,label+'.'+k);if(depth<4&&(/option|config|widget|feed|data|series|model|chart|source|provider|api/i.test(k)))walk(q,label+'.'+k,depth+1);}
      }catch(_){}
    };
    walk(owner,'OWNER',0);walk(chart,'CHART',0);
    const wins=[];frames(window,wins,new Set());
    for(const w of wins){
      let keys=[];try{keys=Object.getOwnPropertyNames(w)}catch(_){continue}
      const pri=['tvWidget','widget','chartWidget','tradingViewWidget','TradingViewWidget','datafeed','dataFeed'];
      keys=[...pri,...keys.filter(k=>/datafeed|feed|widget|chart|model|series|source|provider|api/i.test(k)&&!pri.includes(k))].slice(0,420);
      for(const k of keys){let v=safe(w,k);if(!v)continue;walk(v,'WIN.'+k,0);}
    }
    return out.slice(0,24);
  }

  // v2.10.227: last-resort page-world visual heartbeat. Some Kiwi/Bubinga
  // builds expose TradingView drawing/study APIs but hide datafeed/exportData.
  // The visible chart still paints the live price every tick. Capture that price
  // from TradingView's own canvas/DOM in PAGE WORLD, then use it for panel-only
  // current technical values. Forecast/history are never rewritten by this lane.
  const visualText227=[]; const visualRects227=[]; const visualTimes227=[]; let lastHeavyProbe227=0;
  function parseVisualPrice227(v){
    try{const m=String(v??'').replace(/\u00a0/g,' ').match(/(?:^|[^\d])((?:\d{1,3}(?:,\d{3})+|\d{2,7})\.\d{2,10})(?:[^\d]|$)/);if(!m)return NaN;const n=Number(m[1].replace(/,/g,''));return Number.isFinite(n)&&n>10&&n<1e8?n:NaN}catch(_){return NaN}
  }
  function colorScore227(st){
    try{const x=String(st||'').toLowerCase();let m=x.match(/rgba?\(([^)]+)\)/);let a=null;if(m)a=m[1].split(',').slice(0,3).map(Number);else if(/^#[0-9a-f]{6}$/i.test(x))a=[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)];if(!a||a.some(q=>!Number.isFinite(q)))return 0;const [r,g,b]=a;if(r>215&&g>215&&b>215)return 220;if((g>120&&g>r*1.25)||(r>150&&r>g*1.25)||(b>150&&b>r*1.15))return 85;if(r>120&&g>120&&b>120)return 25;return 0}catch(_){return 0}
  }
  function pruneVisual227(){const cut=Date.now()-4500;while(visualText227.length&&visualText227[0].t<cut)visualText227.shift();while(visualRects227.length&&visualRects227[0].t<cut)visualRects227.shift();while(visualTimes227.length&&visualTimes227[0].t<cut)visualTimes227.shift();if(visualText227.length>1600)visualText227.splice(0,visualText227.length-1600);if(visualRects227.length>500)visualRects227.splice(0,visualRects227.length-500);}
  function installVisualCanvas227(){
    try{
      const P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
      // v2.10.274: early_page_hook already samples study text from the real
      // PAGE-world prototype. Do not stack another fillText/fillRect/roundRect
      // wrapper on top of TradingView; that duplicate interception was a major
      // source of mobile chart lag. DOM/axis fallback remains available.
      if(!P||P.__bstVisual227||P.__bstEarlyStudy265||globalThis.__BST_EARLY_CANVAS_STUDY_265)return;
      Object.defineProperty(P,'__bstVisual227',{value:true,configurable:true});
      const fr=P.fillRect;if(typeof fr==='function')P.fillRect=function(x,y,w,h){try{const c=this.canvas,W=Number(c?.width)||0,H=Number(c?.height)||0,cs=colorScore227(this.fillStyle);if(W>150&&H>100&&cs>=80&&Number(x)>W*.45&&Number(w)>3&&Number(w)<260&&Number(h)>3&&Number(h)<100){visualRects227.push({c,x:Number(x),y:Number(y),w:Number(w),h:Number(h),t:Date.now(),cs});pruneVisual227();}}catch(_){}return fr.apply(this,arguments)};
      // v2.10.255: current-price labels are often rounded rectangles.
      const rr=P.roundRect;if(typeof rr==='function'&&!rr.__bst255)P.roundRect=function(x,y,w,h){try{const c=this.canvas,W=Number(c?.width)||0,H=Number(c?.height)||0,cs=colorScore227(this.fillStyle);if(W>150&&H>100&&cs>=80&&Number(x)>W*.45&&Number(w)>3&&Number(w)<260&&Number(h)>3&&Number(h)<100){visualRects227.push({c,x:Number(x),y:Number(y),w:Number(w),h:Number(h),t:Date.now(),cs});pruneVisual227();}}catch(_){}return rr.apply(this,arguments)};
      for(const name of ['fillText','strokeText']){const fn=P[name];if(typeof fn!=='function')continue;P[name]=function(text,x,y){try{const c=this.canvas,W=Number(c?.width)||0,H=Number(c?.height)||0,xx=Number(x)||0,yy=Number(y)||0,now=Date.now();if(W>120&&H>80&&/^\s*\d{1,2}:\d{2}\s*$/.test(String(text||''))){visualTimes227.push({c,x:xx,y:yy,t:now,raw:String(text).trim()});pruneVisual227();}const p=parseVisualPrice227(text);if(Number.isFinite(p)&&W>120&&H>80){let score=10+colorScore227(this.fillStyle||this.strokeStyle);if(xx>W*.52)score+=70;if(xx>W*.76)score+=80;for(let i=visualRects227.length-1;i>=0&&i>visualRects227.length-80;i--){const r=visualRects227[i];if(r.c!==c||now-r.t>900)continue;if(xx>=r.x-8&&xx<=r.x+r.w+8&&yy>=r.y-10&&yy<=r.y+r.h+12){score+=520+r.cs;break;}}visualText227.push({p,score,t:now,src:'CANVAS',raw:String(text).slice(0,50),x:xx,y:yy,W,H,c});pruneVisual227();}}catch(_){}return fn.apply(this,arguments)};}
    }catch(_){}
  }
  installVisualCanvas227();
  function domVisualCandidates227(){
    const out=[];try{
      const root=document.body||document.documentElement;if(!root)return out;const vw=Math.max(1,window.innerWidth||800),vh=Math.max(1,window.innerHeight||800);let all=[];try{all=[...root.querySelectorAll('span,div,[aria-label],[data-name],[class]')]}catch(_){}
      for(let i=0;i<Math.min(all.length,2600);i++){const el=all[i];let r;try{r=el.getBoundingClientRect()}catch(_){continue}if(!r||r.width<1||r.height<1||r.width>300||r.height>110||r.bottom<0||r.top>vh||r.right<0||r.left>vw)continue;let tx='';try{tx=String(el.innerText||el.textContent||el.getAttribute?.('aria-label')||'').trim()}catch(_){}if(!tx||tx.length>130)continue;const p=parseVisualPrice227(tx);if(!Number.isFinite(p))continue;let score=25;if(r.left>vw*.45)score+=60;if(r.left>vw*.7)score+=90;if(/\b\d{1,2}:\d{2}\b/.test(tx))score+=520;let meta='',badge=false;try{meta=[el.className,el.id,el.getAttribute?.('aria-label'),el.getAttribute?.('data-name')].filter(Boolean).join(' ');const st=getComputedStyle(el);const cs=Math.max(colorScore227(st.backgroundColor),colorScore227(st.borderColor));if(cs>=80&&r.width>=28&&r.width<=220&&r.height>=14&&r.height<=90){score+=260+cs;badge=true;}}catch(_){}if(/last|current|price|series|mark|label|value/i.test(String(meta)))score+=150;out.push({p,score,src:/\b\d{1,2}:\d{2}\b/.test(tx)?'DOM-LIVE':(badge?'DOM-BADGE':'DOM'),raw:tx.slice(0,70),x:r.left,y:r.top});}
      const txt=String(root.innerText||'').replace(/\u00a0/g,' ');const pats=[/(?:終値|Close|現在値|Last)\s*[:：]?\s*((?:\d{1,3}(?:,\d{3})+|\d{2,7})\.\d{2,10})/ig,/(?:価格|Price)\s*[:：]?\s*((?:\d{1,3}(?:,\d{3})+|\d{2,7})\.\d{2,10})/ig];for(const re of pats){let m,n=0;while((m=re.exec(txt))&&n++<8){const p=Number(String(m[1]).replace(/,/g,''));if(Number.isFinite(p)&&p>10)out.push({p,score:240,src:'LEGEND',raw:m[0].slice(0,70)});}}
    }catch(_){}return out;
  }
  function visualSnapshot227(){
    try{pruneVisual227();const ct=Date.now(),canvas=visualText227.slice(-500).map(q=>{let boost=0;for(let i=visualTimes227.length-1;i>=0&&i>visualTimes227.length-120;i--){const z=visualTimes227[i];if(z.c!==q.c||ct-z.t>1300)continue;if(Math.abs(Number(z.y)-Number(q.y))<=28&&Math.abs(Number(z.x)-Number(q.x))<=190){boost=500;break;}}return {...q,score:Number(q.score||0)+boost};});const a=[...canvas,...domVisualCandidates227()];a.sort((x,y)=>Number(y.score||0)-Number(x.score||0)||Number(y.t||0)-Number(x.t||0));const uniq=[];for(const q of a){if(!Number.isFinite(Number(q.p)))continue;if(uniq.some(z=>Math.abs(Number(z.p)-Number(q.p))<1e-10&&z.src===q.src))continue;uniq.push({p:Number(q.p),score:Number(q.score)||0,src:String(q.src||'VIS'),raw:String(q.raw||'').slice(0,70)});if(uniq.length>=28)break;}return {candidates:uniq,frameHref:String(location.href||'').slice(0,220),canvasSamples:visualText227.length};}catch(_){return {candidates:[],frameHref:String(location.href||'').slice(0,220),canvasSamples:0}}
  }

  // v2.10.227: deep internal-series fallback. TradingView wrappers sometimes
  // keep real OHLC arrays under model/mainSeries while omitting datafeed/export.
  function deepBars227(chart,owner){
    const seen=new Set();let best=[],bestLabel='';
    const inspect=(v,label,depth)=>{try{
      if(!v||(typeof v!=='object'&&typeof v!=='function')||seen.has(v)||depth>5)return;seen.add(v);
      const direct=barsFromCallback226(v);if(direct.length>best.length){best=direct;bestLabel=label;}
      const keys=[];try{for(const k of Object.getOwnPropertyNames(v).slice(0,260)){if(/bars?|rows?|data|series|model|points?|items?|ohlc|candles?|plot/i.test(k))keys.push(k);if(keys.length>=72)break;}}catch(_){}
      for(const k of keys){let q;try{q=v[k]}catch(_){continue}if(!q)continue;const b=barsFromCallback226(q);if(b.length>best.length){best=b;bestLabel=label+'.'+k;}if(depth<5)inspect(q,label+'.'+k,depth+1);}
      for(const k of ['data','bars','rows','items','points']){let fn;try{fn=v[k]}catch(_){continue}if(typeof fn==='function'&&fn.length===0){try{const q=fn.call(v);const b=barsFromCallback226(q);if(b.length>best.length){best=b;bestLabel=label+'.'+k+'()';}if(depth<4)inspect(q,label+'.'+k+'()',depth+1);}catch(_){}}}
    }catch(_){}};
    inspect(chart,'CHART',0);inspect(owner,'OWNER',0);return best.length?{ok:true,bars:best.slice(-240),label:'DEEP '+bestLabel,lane:'DEEP',resolution:'1'}:{ok:false,reason:'NO_DEEP_BARS'};
  }

  async function symbolInfo226(chart,df){
    let ext=null,name='';
    try{ext=chart?.symbolExt?.();if(ext&&typeof ext==='object')name=String(ext.ticker||ext.name||'')}catch(_){}
    try{if(!name)name=String(chart?.symbol?.()||'')}catch(_){}
    if(ext&&typeof ext==='object'&&(ext.name||ext.ticker))return {info:ext,name:name||String(ext.name||ext.ticker),how:'symbolExt'};
    if(!name)return {info:null,name:'',how:'NO_SYMBOL'};
    if(typeof df?.resolveSymbol!=='function')return {info:{ticker:name,name,session:'24x7',timezone:'Etc/UTC',minmov:1,pricescale:1000000,has_intraday:true,supported_resolutions:['1']},name,how:'synthetic'};
    return await Promise.race([
      new Promise(resolve=>{let done=false;const fin=x=>{if(done)return;done=true;resolve(x)};try{const ret=df.resolveSymbol(name,info=>fin({info,name,how:'resolveSymbol'}),err=>fin({info:null,name,how:'resolve-error:'+String(err).slice(0,60)}),{});if(ret&&typeof ret.then==='function')ret.then(info=>fin({info,name,how:'resolvePromise'})).catch(e=>fin({info:null,name,how:'resolve-reject:'+String(e).slice(0,60)}));}catch(e){fin({info:null,name,how:'resolve-throw:'+String(e).slice(0,60)})}}),
      new Promise(r=>setTimeout(()=>r({info:null,name,how:'resolve-timeout'}),1000))
    ]);
  }
  function barsFromCallback226(v){
    const a=Array.isArray(v)?v:(Array.isArray(v?.bars)?v.bars:[]),out=[];
    for(const q of a){const b=normalizeTvBar226(q);if(b)out.push(b)}
    out.sort((a,b)=>a.t-b.t);const uniq=[];for(const q of out){const p=uniq[uniq.length-1];if(p&&p.t===q.t)uniq[uniq.length-1]=q;else uniq.push(q)}
    return uniq.slice(-240);
  }
  let dfSub226={df:null,key:'',uid:'',bars:[],at:0,info:null,resolution:'1',label:''};
  function mergeSubBar226(bar){
    const b=normalizeTvBar226(bar);if(!b)return false;
    const a=Array.isArray(dfSub226.bars)?dfSub226.bars.slice(-239):[];
    const i=a.findIndex(q=>Number(q.t)===Number(b.t));if(i>=0)a[i]=b;else a.push(b);
    a.sort((x,y)=>x.t-y.t);dfSub226.bars=a.slice(-240);dfSub226.at=Date.now();return true;
  }
  function ensureDatafeedSub226(df,info,resolution,key,label,seed){
    try{
      if(Array.isArray(seed)&&seed.length){dfSub226.bars=barsFromCallback226(seed);}
      if(dfSub226.df===df&&dfSub226.key===key){return;}
      try{if(dfSub226.df&&dfSub226.uid&&typeof dfSub226.df.unsubscribeBars==='function')dfSub226.df.unsubscribeBars(dfSub226.uid)}catch(_){}
      dfSub226={df,key,uid:'bst226-'+Math.random().toString(36).slice(2),bars:Array.isArray(seed)?barsFromCallback226(seed):[],at:0,info,resolution,label};
      if(typeof df.subscribeBars!=='function')return;
      df.subscribeBars(info,resolution,bar=>{try{mergeSubBar226(bar)}catch(_){}},dfSub226.uid,()=>{try{dfSub226.bars=[];dfSub226.at=0}catch(_){}});
    }catch(_){}
  }
  async function getBarsDatafeed226(chart,owner,label){
    const dfs=findDatafeeds226(chart,owner);if(!dfs.length)return {ok:false,reason:'NO_DATAFEED',datafeeds:0};
    // Preserve the broker chart's actual interval. Falling back to 1m here
    // mislabels 5m/10s data and makes downstream alignment impossible.
    let resolution='1';try{resolution=String(chart?.resolution?.()||'1')}catch(_){}
    if(!resolution)resolution='1';
    let lastReason='';
    for(const f of dfs){
      try{
        const sy=await symbolInfo226(chart,f.df);if(!sy.info){lastReason=sy.how+' '+f.label;continue;}
        const key=String(sy.name||sy.info?.ticker||sy.info?.name||'')+'|'+resolution;
        // Standard TradingView realtime datafeed path. If the callback has
        // delivered a bar recently, return it without issuing another history call.
        if(typeof f.df.subscribeBars==='function'){
          ensureDatafeedSub226(f.df,sy.info,resolution,key,f.label,dfSub226.df===f.df&&dfSub226.key===key?dfSub226.bars:[]);
          if(dfSub226.df===f.df&&dfSub226.key===key&&dfSub226.at&&Date.now()-dfSub226.at<5200&&dfSub226.bars.length){
            return {ok:true,bars:dfSub226.bars.slice(-600),label:'DATAFEED-SUB '+f.label,symbol:sy.name,resolution,count:dfSub226.bars.length,lane:'DATAFEED-SUB',symbolHow:sy.how,datafeeds:dfs.length};
          }
        }
        if(typeof f.df.getBars!=='function'){
          // Give a newly attached realtime subscription a brief chance to emit.
          if(typeof f.df.subscribeBars==='function'){await new Promise(r=>setTimeout(r,220));if(dfSub226.at&&Date.now()-dfSub226.at<1000&&dfSub226.bars.length)return {ok:true,bars:dfSub226.bars.slice(-600),label:'DATAFEED-SUB '+f.label,symbol:sy.name,resolution,count:dfSub226.bars.length,lane:'DATAFEED-SUB',symbolHow:sy.how,datafeeds:dfs.length};}
          lastReason='NO_GETBARS '+f.label;continue;
        }
        const now=Math.floor(Date.now()/1000),from=now-8*3600,to=now+120;
        const r=await Promise.race([
          new Promise(resolve=>{let done=false;const fin=x=>{if(done)return;done=true;resolve(x)};try{
            const ret=f.df.getBars(sy.info,resolution,{from,to,countBack:520,firstDataRequest:false},(bars,meta)=>fin({bars,meta,via:'callback'}),err=>fin({error:String(err),via:'error'}));
            if(ret&&typeof ret.then==='function')ret.then(v=>{if(v!==undefined)fin({bars:Array.isArray(v)?v:v?.bars,meta:v?.meta,via:'promise'})}).catch(e=>fin({error:String(e),via:'promise-error'}));
          }catch(e){fin({error:String(e),via:'throw'})}}),
          new Promise(r=>setTimeout(()=>r({error:'GETBARS_TIMEOUT',via:'timeout'}),1900))
        ]);
        const bars=barsFromCallback226(r?.bars);
        if(bars.length){
          ensureDatafeedSub226(f.df,sy.info,resolution,key,f.label,bars);
          return {ok:true,bars,label:'DATAFEED '+f.label,symbol:sy.name,resolution,count:bars.length,lane:'DATAFEED',symbolHow:sy.how,datafeeds:dfs.length};
        }
        // Some feeds expose realtime only; allow subscription-only current bar.
        if(typeof f.df.subscribeBars==='function'){await new Promise(q=>setTimeout(q,220));if(dfSub226.at&&Date.now()-dfSub226.at<1000&&dfSub226.bars.length)return {ok:true,bars:dfSub226.bars.slice(-600),label:'DATAFEED-SUB '+f.label,symbol:sy.name,resolution,count:dfSub226.bars.length,lane:'DATAFEED-SUB',symbolHow:sy.how,datafeeds:dfs.length};}
        lastReason=(r?.error||'EMPTY')+' '+f.label;
      }catch(e){lastReason='DFERR '+String(e&&e.message||e).slice(0,80)}
    }
    return {ok:false,reason:lastReason||'DATAFEED_FAILED',datafeeds:dfs.length};
  }
  let lastTvExportChart225=null,lastTvExportOwner226=null,lastTvExportLabel225='',lastTvDiscovery225=0;
  async function exportFromChart225(chart,label){
    try{
      if(!chart||typeof chart.exportData!=='function')return {ok:false,reason:'NO_EXPORT',label:String(label||'TV')};
      try{if(typeof chart.dataReady==='function'){const dr=chart.dataReady();if(dr&&typeof dr.then==='function')await Promise.race([dr,new Promise(r=>setTimeout(()=>r(false),350))]);}}catch(_){}
      const now=Math.floor(Date.now()/1000);
      const ed=await Promise.race([Promise.resolve(chart.exportData({includeTime:true,includeSeries:true,includedStudies:[],from:now-6*3600,to:now+120})),new Promise((_,rej)=>setTimeout(()=>rej(new Error('EXPORT_TIMEOUT')),900))]);
      const bars=exportedBars225(ed);if(!bars.length)return {ok:false,reason:'EXPORT_EMPTY',label:String(label||'TV')};
      let symbol='',resolution='';try{symbol=String(chart.symbol?.()||'')}catch(_){}try{resolution=String(chart.resolution?.()||'')}catch(_){}
      return {ok:true,bars:bars.slice(-240),label:String(label||'TV'),symbol,resolution,count:bars.length,lane:'EXPORT'};
    }catch(e){return {ok:false,reason:String(e&&e.message||e).slice(0,120),label:String(label||'TV')}}
  }
  async function handleTvBars225(){
    try{
      // Once the PAGE-WORLD canvas/DOM heartbeat is proven, use it as a cheap
      // fast lane between periodic deep/API probes. This prevents a 2.6-second
      // recursive TradingView object walk from burdening Kiwi on every tick.
      const quickVisual227=visualSnapshot227();
      const strongVisual227=quickVisual227.candidates.some(q=>/^DOM-(?:LIVE|BADGE)|^LEGEND/i.test(String(q.src||''))||Number(q.score)>=300);
      if(strongVisual227 && Date.now()-lastHeavyProbe227<12000){sendTvBars225({ok:false,reason:'VISUAL_ONLY',diag:['VISUAL-FAST'],visual:quickVisual227});return;}
      lastHeavyProbe227=Date.now();
      const cands=[],seen=new Set();
      const add=(c,owner,label)=>{try{if(!c||seen.has(c))return;seen.add(c);cands.push({c,owner:owner||null,label:String(label||'TV')})}catch(_){} };
      add(lastVisibleChart209,lastVisibleOwner209,lastVisibleLabel209||'LAST-VISIBLE');
      add(lastTvExportChart225,lastTvExportOwner226,lastTvExportLabel225||'LAST-DATA');
      let discovered=false;
      const discover=()=>{discovered=true;lastTvDiscovery225=Date.now();for(const f of findCharts())add(f.c,f.owner,'STUDY:'+f.label);for(const f of findDrawingCharts186())add(f.c,f.owner,'DRAW:'+f.label)};
      if(!cands.length||Date.now()-lastTvDiscovery225>6500)discover();
      const tried=new Set();let diag=[];
      const tryCandidates=async()=>{
        let exportFallback=null;
        for(const f of cands){
          if(tried.has(f.c))continue;tried.add(f.c);
          const df=await getBarsDatafeed226(f.c,f.owner,f.label);diag.push('DF '+f.label+' '+(df.ok?'OK '+df.bars.length:df.reason));
          if(df.ok&&df.bars?.length){lastTvExportChart225=f.c;lastTvExportOwner226=f.owner;lastTvExportLabel225=f.label;return {...df,diag:diag.slice(-6),visual:visualSnapshot227()}}
          const ex=await exportFromChart225(f.c,f.label);diag.push('EX '+f.label+' '+(ex.ok?'OK '+ex.bars.length:ex.reason));
          if(ex.ok&&ex.bars?.length){const rr=String(ex.resolution||'').toLowerCase();if(['1','1m','1min','1minute'].includes(rr)||!rr){lastTvExportChart225=f.c;lastTvExportOwner226=f.owner;lastTvExportLabel225=f.label;return {...ex,diag:diag.slice(-6),visual:visualSnapshot227()}}if(!exportFallback)exportFallback={r:ex,f};}
          const dp=deepBars227(f.c,f.owner);diag.push('DEEP '+f.label+' '+(dp.ok?'OK '+dp.bars.length:dp.reason));
          if(dp.ok&&dp.bars?.length){lastTvExportChart225=f.c;lastTvExportOwner226=f.owner;lastTvExportLabel225=f.label;return {...dp,diag:diag.slice(-6),visual:visualSnapshot227()};}
        }
        if(exportFallback){lastTvExportChart225=exportFallback.f.c;lastTvExportOwner226=exportFallback.f.owner;lastTvExportLabel225=exportFallback.f.label;return {...exportFallback.r,non1m:true,diag:diag.slice(-6),visual:visualSnapshot227()}}
        return null;
      };
      let result=await tryCandidates();if(!result&&!discovered){discover();result=await tryCandidates();}
      if(result){sendTvBars225(result);return;}
      sendTvBars225({ok:false,reason:cands.length?'TV_DATA_FAILED':'NO_CHART_API',candidates:cands.length,diag:diag.slice(-8),visual:visualSnapshot227()});
    }catch(e){sendTvBars225({ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,160)})}
  }
  document.addEventListener('bst-tv-bars-request-227',handleTvBars225);

  // v2.10.601 MULTI-CHART STUDIES: when Bubinga shows three TradingView charts,
  // apply the requested preset to each distinct symbol instead of returning after
  // the first successful chart.  The old first-success behavior is why only the
  // lower-left chart retained EMA/BB in the 3-chart layout.
  async function bst601ChartSymbol(c,owner=null){
    const read=async obj=>{try{
      if(!obj)return '';
      for(const k of ['symbol','getSymbol','symbolExt','symbolInfo','getSymbolInfo']){
        try{
          const fn=obj?.[k];let v=typeof fn==='function'?fn.call(obj):fn;if(v&&typeof v.then==='function')v=await v;
          if(v&&typeof v==='object')v=v.name||v.full_name||v.fullName||v.ticker||v.symbol||v.pro_name||v.description||v.id||v.assetId||'';
          v=String(v||'').replace(/^[A-Z0-9_.-]+:/i,'').replace(/\s+/g,' ').trim().toUpperCase();
          if(v)return v;
        }catch(_){}
      }
    }catch(_){}return '';};
    let v=await read(c);if(v)return v;
    v=await read(owner);if(v)return v;
    try{for(const k of ['model','chartModel','mainSeries','series']){const q=owner?.[k]||c?.[k];v=await read(typeof q==='function'?q.call(owner||c):q);if(v)return v;}}catch(_){}
    return '';
  }
  function bst664CanonSymbol(v){
    return String(v||'').normalize('NFKC').toUpperCase().replace(/\s*\(OTC\)\s*$/i,'').replace(/^[A-Z0-9_.-]+:/i,'').replace(/[^A-Z0-9]+/g,'');
  }
  function bst664SymbolMatch(actual,want){
    let a=bst664CanonSymbol(actual),w=bst664CanonSymbol(want);if(!a||!w)return false;
    // Canonicalized real Bubinga IDs may contain UUID/TURBO wrappers.
    // Resolve known IDs only at the beginning of a recognized wrapper;
    // avoid matching a coincidental digit inside an unrelated symbol.
    const alias=x=>{
      const m=x.match(/^(109|343|99|50)(?:UUID[A-Z0-9]+)?(?:TURBO|BINARY|OTC)?$/);
      if(m)return m[1]==='109'?'BINIDX':m[1]==='50'?'LATAM':'ASIA';
      return x;
    };
    a=alias(a);w=alias(w);
    if(a===w||a.endsWith(w)||w.endsWith(a))return true;
    // v669: accept only harmless resolution/prefix decorations around the exact
    // asset token. This catches BINIDX1 / ASIA1 / LATAM1 and asset-id wrappers
    // without allowing a different asset to match by substring.
    const strip=x=>x.replace(/^(?:ASSET|SYMBOL|TICKER|IDX)+/,'').replace(/(?:M|MIN|MINUTE)?\d{1,3}$/,'');
    if(strip(a)===strip(w))return true;
    if(a.startsWith(w)&&/^\d{1,3}$/.test(a.slice(w.length)))return true;
    if(w.startsWith(a)&&/^\d{1,3}$/.test(w.slice(a.length)))return true;
    return false;
  }
  async function bst601StudyCandidates(){
    const a=[],seen=new Set();const add=f=>{try{if(!f?.c||seen.has(f.c))return;seen.add(f.c);a.push(f);}catch(_){}};
    try{for(const f of findChartsQuick242())add(f)}catch(_){}
    // Always include exhaustive discovery in 3-chart mode. Quick discovery usually
    // exposes only the active widget, which is insufficient for the other 2 panes.
    try{for(const f of findCharts())add(f)}catch(_){}
    const rows=[];for(const f of a){
      const symbol=await bst601ChartSymbol(f.c,f.owner);
      // Some Bubinga chart facades expose no symbol(), although the visible frame title is exact.
      // Keep that local evidence so ASIA/LATAM/BIN IDX studies can target their own chart.
      let localName='';try{localName=String(bstChartName661(f.c)||bstLocalName661()||'')}catch(_){}
      rows.push({...f,symbol,localName});
    }
    // Put one facade per distinct symbol first, then unknown/alternate facades.
    const out=[],sym=new Set();for(const f of rows){if(f.symbol&&!sym.has(f.symbol)){sym.add(f.symbol);out.push(f);}}
    for(const f of rows)if(!out.includes(f))out.push(f);
    return out;
  }
  // Bubinga's visible Indicators panel is the supported fallback when the
  // chart frame does not expose Advanced Charts createStudy(). This operates
  // only on the visible indicator menu and never clicks trade/order controls.
  const bstNativeMenuAdded778=new Map();
  const bstMenuNorm778=v=>String(v||'').normalize('NFKC').replace(/\\s+/g,' ').trim();
  function bstMenuVisible778(el){
    try{const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return r.width>=5&&r.height>=5&&r.bottom>0&&r.top<(innerHeight||800)&&r.right>0&&r.left<(innerWidth||600)&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>.05;
    }catch(_){return false;}
  }
  function bstMenuQueryAll778(root,selector){
    const out=[],seen=new Set(),queue=[root];
    while(queue.length){
      const base=queue.shift();if(!base||seen.has(base))continue;seen.add(base);
      try{for(const el of base.querySelectorAll(selector))out.push(el)}catch(_){}
      // Bubinga may render toolbar/menu controls in open component shadow roots.
      try{for(const el of base.querySelectorAll('*'))if(el.shadowRoot)queue.push(el.shadowRoot)}catch(_){}
    }
    return [...new Set(out)];
  }
  function bstMenuRoot778(){
    try{
      const candidates=bstMenuQueryAll778(document,'input,textarea,[contenteditable="true"]')
        .filter(bstMenuVisible778);
      let best=null;
      for(const input of candidates){
        const hint=bstMenuNorm778([
          input.getAttribute?.('placeholder'),input.getAttribute?.('aria-label'),
          input.getAttribute?.('title'),input.getAttribute?.('data-placeholder')
        ].filter(Boolean).join(' '));
        const hintSearch=/スクリプト名|検索|script name|indicator name|search/i.test(hint);
        let node=input,depth=0;
        while(node&&depth++<12){
          const txt=bstMenuNorm778(node.innerText||node.textContent||'');
          const r=node.getBoundingClientRect?.();
          if(r&&r.width>=Math.min(180,(innerWidth||600)*.45)&&r.height>=Math.max(260,(innerHeight||800)*.25)&&r.width*r.height>=Math.max(30000,(innerWidth||600)*(innerHeight||800)*.08)){
            const hasSearchText=/スクリプト名|indicator name|script name/i.test(txt);
            const hasHeader=/インジケーター|indicators?/i.test(txt);
            // "スクリプト名" is commonly an input placeholder, not innerText.
            // Accept its placeholder/ARIA label and choose the smallest large
            // visible ancestor that contains the search control and result list.
            if(hintSearch||hasSearchText||hasHeader){
              const area=r.width*r.height;
              if(!best||area<best.area)best={root:node,input,area,
                source:hintSearch?'INPUT_HINT':hasSearchText?'VISIBLE_LABEL':'PANEL_HEADING',
                hint};
            }
          }
          node=node.parentElement||node.getRootNode?.().host||null;
        }
      }
      return best;
    }catch(_){return null;}
  }
  async function bstMenuWait778(ms){return new Promise(r=>setTimeout(r,ms));}
  function bstMenuIndicatorElements778(){
    const found=[];
    try{
      const nodes=bstMenuQueryAll778(document,'button,[role="button"],[aria-label],[title],[data-tooltip],[data-name],a,[tabindex],div,span');
      for(const el of nodes){
        if(!bstMenuVisible778(el))continue;
        const r=el.getBoundingClientRect();
        if(r.top>Math.min(520,(innerHeight||800)*.48)||r.bottom<0)continue;
        if(r.width>300||r.height>110||r.width<8||r.height<8)continue;
        const parts=[el.innerText,el.textContent,el.getAttribute?.('aria-label'),el.getAttribute?.('title'),el.getAttribute?.('data-tooltip'),el.getAttribute?.('data-name')]
          .filter(Boolean).map(bstMenuNorm778);
        const exact=parts.find(t=>/^(?:インジケーター|indicators?|technical indicators?)$/i.test(t));
        if(!exact||parts.some(t=>/保存|レイアウト|layout|save|settings|設定/i.test(t)))continue;
        found.push({el,label:exact,rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},
          tag:el.tagName,role:el.getAttribute?.('role')||'',aria:el.getAttribute?.('aria-label')||'',title:el.getAttribute?.('title')||''});
      }
      // Nested span/div wrappers may repeat the same label. Keep the smallest
      // visible leaf and do not treat ancestors as separate toolbar buttons.
      found.sort((a,b)=>(a.rect.w*a.rect.h-b.rect.w*b.rect.h));
      const dedup=[];
      for(const x of found){
        if(dedup.some(y=>x.el.contains?.(y.el)||y.el.contains?.(x.el)))continue;
        dedup.push(x);
      }
      return {nodes:dedup,scanned:nodes.length};
    }catch(_){return {nodes:[],scanned:0};}
  }
  function bstMenuClickIndicator778(){
    const data=bstMenuIndicatorElements778();
    const diagnostics={scanned:data.scanned,candidates:data.nodes.slice(0,6).map(({el,...x})=>x),clicked:null};
    try{
      if(data.nodes.length!==1){
        try{document.documentElement.setAttribute('data-bst-indicator-button-diag-778',JSON.stringify({...diagnostics,reason:data.nodes.length?'AMBIGUOUS_INDICATOR_BUTTON':'INDICATOR_BUTTON_NOT_FOUND',at:Date.now()}))}catch(_){}
        return false;
      }
      const chosen=data.nodes[0];
      diagnostics.clicked={label:chosen.label,rect:chosen.rect,tag:chosen.tag,role:chosen.role};
      try{document.documentElement.setAttribute('data-bst-indicator-button-diag-778',JSON.stringify({...diagnostics,reason:'CLICKED_EXACT_INDICATOR_BUTTON',at:Date.now()}))}catch(_){}
      // Click the exact text-bearing control/leaf so bubbling reaches its own
      // React/Vue toolbar handler, without selecting a neighbouring parent.
      chosen.el.click();
      return true;
    }catch(e){
      try{document.documentElement.setAttribute('data-bst-indicator-button-diag-778',JSON.stringify({...diagnostics,reason:'INDICATOR_BUTTON_CLICK_ERROR',error:String(e?.message||e).slice(0,120),at:Date.now()}))}catch(_){}
      return false;
    }
  }
  function bstMenuConceal778(menu){
    try{
      if(!menu?.root)return;
      // Keep Bubinga's native menu mounted and measurable for its own
      // framework handlers, but make the menu visually transparent. A CSS
      // filter does not change computed opacity or element geometry, so the
      // existing native-row verification can still operate.
      menu.root.style.setProperty('filter','opacity(0)','important');
      menu.root.style.setProperty('pointer-events','none','important');
      try{menu.input?.blur()}catch(_){}
    }catch(_){}
  }
  async function bstMenuOpen778(){
    // API-only insertion: never open or focus the visible Bubinga picker.
    return null;
  }
  function bstMenuDismiss778(){
    // API-only chart studies never open the indicator picker. The former
    // emergency closer walked from a search input to large ancestors and set
    // display:none/visibility:hidden on the last matching node. On mobile this
    // could be the chart host or the entire terminal, blanking the whole page
    // after a currency switch. Never mutate visibility of Bubinga ancestors.
    return {ok:true,method:'NO_MENU_DOM_MUTATION'};
  }
  function bstMenuSetSearch778(input,value){
    try{
      if(input.isContentEditable){
        input.textContent=value;
        input.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:value}));
      }else{
        const win=input.ownerDocument?.defaultView||window;
        const proto=input.tagName==='TEXTAREA'?win.HTMLTextAreaElement?.prototype:win.HTMLInputElement?.prototype;
        const setter=proto&&Object.getOwnPropertyDescriptor(proto,'value')?.set;
        if(setter)setter.call(input,value);else input.value=value;
        try{input.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:value}))}
        catch(_){input.dispatchEvent(new Event('input',{bubbles:true}))}
      }
      input.dispatchEvent(new Event('change',{bubbles:true}));
      return true;
    }catch(_){return false;}
  }
  function bstMenuClickResult778(root,kind){
    const tests={
      ma:[/指数移動平均/i,/moving average exponential/i,/exponential moving average/i,/^ema(?:\s*\(?\d+\)?)?$/i],
      bb:[/ボリンジャー.*バンド|ボリンジャー/i,/bollinger bands/i],
      rsi:[/相対力指数/i,/relative strength index/i,/^rsi$/i],
      stoch:[/ストキャスティクス?/i,/stochastic(?: oscillator)?/i,/^stoch$/i]
    }[kind]||[];
    try{
      const nodes=bstMenuQueryAll778(root,'button,[role="option"],[role="menuitem"],li,div,span,p,strong,b').filter(el=>{
        if(!bstMenuVisible778(el))return false;
        const t=bstMenuNorm778(el.innerText||el.textContent||'');
        return t.length>1&&t.length<115&&tests.some(re=>re.test(t));
      }).sort((a,b)=>{
        const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
        const role=x=>/^(BUTTON)$/.test(x.tagName)||['option','menuitem'].includes(x.getAttribute?.('role'))?0:1;
        return role(a)-role(b)||ra.width*ra.height-rb.width*rb.height;
      });
      if(!nodes.length)return null;
      nodes[0].click();return bstMenuNorm778(nodes[0].innerText||nodes[0].textContent||'').slice(0,90);
    }catch(_){return null;}
  }
  async function bstNativeMenuAddOne778(target,kind,index){
    return {ok:false,reason:'NATIVE_API_ONLY_MENU_DISABLED',target,kind,index};
  }
  async function bstNativeMenuAdd778(target,action){
    // Never open Bubinga's indicator list in the foreground. The main handler
    // first tries the native chart API. If unavailable, fail closed without
    // clicking the toolbar or focusing the search field.
    bstMenuDismiss778();
    return {ok:false,method:'MENU_SUPPRESSED',reason:'NATIVE_API_UNAVAILABLE_MENU_SUPPRESSED',
      target,action,detail:'一覧を開かず、標準チャートAPIのみで追加します。'};
  }
  document.addEventListener('bst-native-request-204',async()=>{
    try{
      // Close any leftover indicator drawer from a previous extension build.
      bstMenuDismiss778();
      // On mobile Bubinga, content scripts run in several nested documents.
      // Only the frame that owns the chart root / large canvas should perform
      // the broad createStudy discovery. This prevents non-chart frames from
      // racing the real chart frame and returning misleading failures.
      if(window.top!==window){
        let roots=0,largeCanvases=0;
        try{roots=[...document.querySelectorAll('.tv-lightweight-charts')].filter(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>120&&r.height>100&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity||1)>.05}).length}catch(_){}
        try{largeCanvases=[...document.querySelectorAll('canvas')].filter(c=>c.width>300&&c.height>300&&c.getBoundingClientRect().width>120&&c.getBoundingClientRect().height>100).length}catch(_){}
        if(!roots&&!largeCanvases){send({ok:false,reason:'NO_CHART_SURFACE',frameSurface:{roots,largeCanvases}});return;}
      }
      const rawAction=String(document.documentElement.getAttribute('data-bst-native-action-203')||'all');
      const rawLowerEarly=rawAction.toLowerCase();
      const removingEarly=rawLowerEarly.startsWith('remove-');
      const actionEarly=removingEarly?rawLowerEarly.slice(7):(rawLowerEarly.startsWith('force-')?rawLowerEarly.slice(6):rawLowerEarly);
      const normalizedActionEarly=['ma','bb','rsi','stoch'].includes(actionEarly)?actionEarly:'all';
      const targetEarly=String(document.documentElement.getAttribute('data-bst-native-target-664')||'').trim();
      let charts=await bst601StudyCandidates();
      if(!charts.length){
        if(!removingEarly){
          const uiResult=await bstNativeMenuAdd778(targetEarly,normalizedActionEarly);
          send({...uiResult,ok:uiResult.ok,reason:uiResult.reason||'NO_CHART_API'});
        }else send({ok:false,reason:'NO_CHART_API',target:targetEarly});
        return;
      }
      const rawLower=rawAction.toLowerCase();
      const removing=rawLower.startsWith('remove-');
      const forced=rawLower.startsWith('force-');
      const action0=removing?rawLower.slice(7):(forced?rawLower.slice(6):rawLower);
      const action=['ma','bb','rsi','stoch'].includes(action0)?action0:'all';
      const target=String(document.documentElement.getAttribute('data-bst-native-target-664')||'').trim();
      if(target){
        let matched=charts.filter(f=>bst664SymbolMatch(f.symbol,target));
        let matchHow='SYMBOL';
        if(!matched.length){
          // Synthetic instruments often expose a chart facade with no symbol().
          // The host frame may nevertheless prove the active tab and exactly one
          // visible chart root. In that case, a single local study facade is safe.
          matched=charts.filter(f=>bst664SymbolMatch(f.localName||bstChartName661(f.c)||bstLocalName661(),target));
          matchHow='VISIBLE_FRAME_NAME';
        }
        if(!matched.length){
          let hv={};try{hv=JSON.parse(document.documentElement.getAttribute('data-bst-native-host-verification-664')||'{}')}catch(_){}
          const localRootCount=[...document.querySelectorAll('.tv-lightweight-charts')].filter(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>120&&r.height>100&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity||1)>.05}).length;
          const verified=hv?.verified===true&&Number(hv.rootCount)===1&&bst664SymbolMatch(hv.activeTab||target,target)&&localRootCount===1;
          if(verified&&charts.length===1){matched=charts.slice(0,1);matchHow='HOST_ACTIVE_TAB_SINGLE_CHART';}
        }
        if(!matched.length){
          if(!removing){
            const uiResult={ok:false,reason:'NATIVE_API_UNAVAILABLE_MENU_SUPPRESSED'};
            send({...uiResult,ok:uiResult.ok,target,matchHow,apiReason:'TARGET_NOT_FOUND'});
          }else send({ok:false,reason:'TARGET_NOT_FOUND',target,matchHow,symbols:charts.map(f=>String(f.symbol||f.localName||'')).filter(Boolean).slice(0,8)});
          return;
        }
        charts=matched.slice(0,1);
      }
      if(removing){
        let removed=0,remaining=0;const doneSymbols=new Set(),success=[];
        for(const f of charts){
          try{
            if(f.symbol&&doneSymbols.has(f.symbol))continue;
            let rem=0;
            if(action==='all'){
              for(const g of ['ma','bb','rsi','stoch'])removed+=await removeKinds(f.c,g);
              rem=await countKinds666(f.c,'all');
            }else{removed+=await removeKinds(f.c,action);rem=await countKinds666(f.c,action);}
            remaining+=Number(rem||0);
            if(f.symbol)doneSymbols.add(f.symbol);
            success.push({label:String(f.label||''),symbol:String(f.symbol||''),remaining:Number(rem||0)});
            if(target&&success.length>=1)break;
          }catch(_){}
        }
        send({ok:success.length>0&&remaining===0,removed,remaining,remove:true,action,target,chartsApplied:success.length,symbols:success.map(x=>x.symbol),success});return;
      }
      const failures=[],success=[],doneSymbols=new Set();
      for(const f of charts){
        try{
          if(f.symbol&&doneSymbols.has(f.symbol))continue;
          if(action==='ma'||action==='bb'||action==='all'){
            let rawResolution='';
            try{rawResolution=String(f.c?.resolution?.()||'')}catch(_){}
            if(!rawResolution){try{rawResolution=String(f.owner?.activeChart?.()?.resolution?.()||'')}catch(_){}}
            const resolutionText=rawResolution.trim();
            // TradingView uses uppercase M for months; only lowercase m means minutes.
            const oneMinute=['1','1m','1min','1minute'].includes(resolutionText)||/^60s(?:ec)?$/i.test(resolutionText);
            if(!oneMinute){
              // Keep native EMA/BB off every non-1m chart. Remove only the
              // matching studies; never clear unrelated user indicators.
              if(action==='ma'||action==='all')await removeKinds(f.c,'ma');
              if(action==='bb'||action==='all')await removeKinds(f.c,'bb');
              const intervalMatch=resolutionText.match(/^(\d+(?:\.\d+)?)(s|sec|m|min)?$/);
              const intervalSeconds=intervalMatch?(Number(intervalMatch[1])*(/^(?:s|sec)$/i.test(intervalMatch[2]||'')?1:60)):null;
              send({ok:true,oneMinuteOnly:true,skipped:true,reason:'MA_BB_ONE_MINUTE_ONLY',target,action,resolution:rawResolution||'UNKNOWN',intervalSeconds});
              return;
            }
          }
          let beforePaneCount=NaN;
          if((action==='rsi'||action==='stoch')&&typeof f.c.getPanes==='function'){
            try{const pp=await Promise.resolve(f.c.getPanes()||[]);beforePaneCount=Array.isArray(pp)?pp.length:NaN}catch(_){}
          }
          // Keep only EMA and Bollinger Bands in the default set. Remove
          // RSI and Stochastic studies left by earlier builds from this chart.
          if(action==='all'){
            try{await removeKinds(f.c,'rsi')}catch(_){}
            try{await removeKinds(f.c,'stoch')}catch(_){}
          }
          const result=await preset(f.c,rawAction,f.owner||null);
          const expected=action==='ma'?4:action==='bb'?1:action==='rsi'?1:action==='stoch'?1:5;
          const created=result.length===expected&&result.every(x=>x.ok);
          if(!created){failures.push(String(f.symbol||f.label)+':CREATE');continue;}
          const verify=await verifyCreated203(f.c,action,result,beforePaneCount,action==='rsi'?5600:4800);
          if(!verify.ok){failures.push(String(f.symbol||f.label)+':'+verify.how);continue;}
          if(action==='rsi'||action==='stoch'){
            try{await new Promise(q=>setTimeout(q,220));await compactOscillatorPanes174(f.c)}catch(_){}
          }
          if(f.symbol)doneSymbols.add(f.symbol);
          success.push({label:String(f.label||''),symbol:String(f.symbol||''),verified:verify.how,result});
          lastVisibleChart209=f.c; lastVisibleOwner209=f.owner||null; lastVisibleLabel209=String(f.label||'VISIBLE-CHART');
          lastStudyChart242=f.c; lastStudyOwner242=f.owner||null; lastStudyLabel242=String(f.label||'STUDY-CACHE');
          if(target&&success.length>=1)break;
          if(doneSymbols.size>=3)break;
          if(!f.symbol&&success.length>=6)break;
        }catch(e){failures.push(String(f.symbol||f.label)+':'+String(e&&e.message||e).slice(0,80));}
      }
      if(success.length){send({ok:true,label:success[0].label,result:success[0].result,verified:success[0].verified,fast:true,multi:!target,chartsApplied:success.length,target,symbols:[...doneSymbols],success:success.map(x=>({label:x.label,symbol:x.symbol,verified:x.verified})),failures:failures.slice(-8)});return;}
      if(!removing){
        const uiResult={ok:false,reason:'NATIVE_API_UNAVAILABLE_MENU_SUPPRESSED'};
        if(uiResult.ok){send({...uiResult,apiReason:'CREATE_OR_VERIFY_FAILED',failures:failures.slice(-8)});return;}
        send({ok:false,reason:uiResult.reason||'CREATE_OR_VERIFY_FAILED',target,charts:charts.length,failures:failures.slice(-8),uiFallback:uiResult});
      }else send({ok:false,reason:'CREATE_OR_VERIFY_FAILED',target,charts:charts.length,failures:failures.slice(-8),labels:charts.slice(0,8).map(x=>String(x.symbol||x.label))});
    }catch(e){send({ok:false,reason:'ERROR',error:String(e&&e.message||e)});}
  });

  document.addEventListener('bst-native-study-dedupe-409',async()=>{
    try{let charts=findChartsQuick242();if(!charts.length)charts=findCharts();let removed=0;for(const f of charts.slice(0,3))removed+=await dedupeStudies409(f.c);document.documentElement.setAttribute('data-bst-study-dedupe-409',JSON.stringify({at:Date.now(),removed,charts:charts.length}));}catch(_){}
  });

  async function handleNativeSignals209(){
    const done=(obj)=>{try{document.documentElement.setAttribute('data-bst-native-signal-result-185',JSON.stringify(obj));document.dispatchEvent(new Event('bst-native-signal-result-185'));}catch(_){} };
    try{
      let signals=[];
      try{signals=JSON.parse(document.documentElement.getAttribute('data-bst-native-signals-185')||'[]')}catch(_){}
      // v2.10.217: use the unique-key count as the expected count. Even if a caller
      // accidentally repeats one candle, the bridge must not create a duplicate or
      // report a false partial failure.
      const expectedSignals217=(()=>{const m=new Map();for(const s of (Array.isArray(signals)?signals:[])){const k=signalKey217(s);const prev=m.get(k);if(!prev||s?.current)m.set(k,s);}const u=[...m.values()];const c=[...u].reverse().find(s=>s?.current===true||String(s?.result||'').toUpperCase()==='PENDING')||null;return Math.min(10,u.filter(s=>!(s?.current===true||String(s?.result||'').toUpperCase()==='PENDING')).length)+(c?1:0);})();
      const candidates=[],seen=new Set();
      const add=(c,label)=>{try{if(!c||seen.has(c))return;if(typeof c.createShape!=='function'&&typeof c.createMultipointShape!=='function'&&typeof c.createExecutionShape!=='function'&&typeof c.createAnchoredShape!=='function')return;seen.add(c);candidates.push({c,label:String(label||'DRAW')});}catch(_){} };

      add(activeSignalChart217,'ACTIVE-SIGNAL');
      add(lastVisibleChart209,lastVisibleLabel209||'LAST-VISIBLE');
      try{if(lastVisibleOwner209&&typeof lastVisibleOwner209.activeChart==='function')add(lastVisibleOwner209.activeChart(),(lastVisibleLabel209||'LAST')+'.owner.activeChart()')}catch(_){}
      try{if(lastVisibleOwner209&&typeof lastVisibleOwner209.chart==='function')add(lastVisibleOwner209.chart(),(lastVisibleLabel209||'LAST')+'.owner.chart()')}catch(_){}
      for(const f of findFocusedDrawingCharts282(false))add(f.c,'FOCUS:'+f.label);
      // Global discovery is fallback-only. This keeps the successful fast path
      // cheap after the first drawing-capable facade has been found.
      if(!candidates.length){
        for(const f of findDrawingCharts186())add(f.c,'DRAW:'+f.label);
        if(!candidates.length)for(const f of findCharts())add(f.c,'STUDY:'+f.label);
      }

      if(!candidates.length){done({ok:false,reason:'NO_DRAW_API'});return;}
      // SIGNAL OFF: clear BST primitives from all discovered facades.
      if(!signals.length){for(const f of candidates){try{await clearSignalShapes185(f.c)}catch(_){}}done({ok:true,count:0,entities:0,expected:0,label:'CLEAR',preferred:true,currentVisible:false});return;}
      const ranked=await rankCandidates214(candidates,signals), failures=[];
      let currentFallback=null;
      for(const f of ranked){
        try{
          const curT312=canonSec214(([...signals].reverse().find(x=>x?.current===true||String(x?.result||'').toUpperCase()==='PENDING')||{}).t);
          await cleanupSignalOrphans312(f.c,curT312);
          const r=await syncSignalShapes185(f.c,signals);
          if(r.rendered===expectedSignals217){
            if(activeSignalChart217&&activeSignalChart217!==f.c){try{await clearSignalShapes185(activeSignalChart217)}catch(_){}}
            activeSignalChart217=f.c;
            lastVisibleChart209=f.c;lastVisibleLabel209=String(f.label||lastVisibleLabel209||'SIGNAL-CHART');
            try{await cleanupSignalOrphans312(f.c,curT312)}catch(_){}
            done({ok:true,count:r.rendered,entities:r.entities,expected:expectedSignals217,label:f.label,preferred:true,currentVisible:r.currentVisible,methods:r.methods.slice(-6),shift:r.shift,range:r.range,score:f.score,symbol:f.diag?.symbol||'',resolution:f.diag?.resolution||''});
            return;
          }
          if(r.currentVisible&&!currentFallback)currentFallback={f,r};
          if(r.entities){try{await clearSignalShapes185(f.c)}catch(_){} }
          failures.push(f.label+':PARTIAL '+r.rendered+'/'+expectedSignals217+' E'+r.entities);
        }catch(e){failures.push(f.label+':'+String(e&&e.message||e).slice(0,100));}
      }
      // Last resort remains TradingView-native: if historical drawings are not
      // supported but the current anchored forecast is supported, keep that one
      // visible instead of falling back to a browser-fixed badge.
      if(currentFallback){
        try{
          const f=currentFallback.f;const curT312=canonSec214(([...signals].reverse().find(x=>x?.current===true||String(x?.result||'').toUpperCase()==='PENDING')||{}).t);await cleanupSignalOrphans312(f.c,curT312);const r=await syncSignalShapes185(f.c,signals);
          if(r.currentVisible){
            if(activeSignalChart217&&activeSignalChart217!==f.c){try{await clearSignalShapes185(activeSignalChart217)}catch(_){}}
            activeSignalChart217=f.c;
            lastVisibleChart209=f.c;lastVisibleLabel209=String(f.label||lastVisibleLabel209||'SIGNAL-CHART');
            try{await cleanupSignalOrphans312(f.c,curT312)}catch(_){}
            done({ok:true,count:r.rendered,entities:r.entities,expected:expectedSignals217,label:f.label,preferred:true,currentVisible:true,currentOnly:true,methods:r.methods.slice(-6),shift:r.shift,range:r.range,score:f.score,symbol:f.diag?.symbol||'',resolution:f.diag?.resolution||'',failures:failures.slice(-5)});
            return;
          }
        }catch(_){}
      }
      done({ok:false,reason:'NATIVE_SIGNAL_FAILED',charts:ranked.length,failures:failures.slice(-8),labels:ranked.slice(0,5).map(x=>x.label+':'+x.score)});
    }catch(e){done({ok:false,reason:'ERROR',error:String(e&&e.message||e)});}
  }
  document.addEventListener('bst-native-signal-request-185',handleNativeSignals209);

  async function handleNativeSr308(){
    const done=(obj)=>{try{document.documentElement.setAttribute('data-bst-native-sr-result-308',JSON.stringify(obj));document.dispatchEvent(new Event('bst-native-sr-result-308'));}catch(_){} };
    try{
      let levels=[];try{levels=JSON.parse(document.documentElement.getAttribute('data-bst-native-sr-308')||'[]')}catch(_){}
      const desired=(Array.isArray(levels)?levels:[]).filter(z=>/^[RS]$/.test(String(z?.type||'').toUpperCase())&&Number.isFinite(Number(z?.price)));
      let candidates=[],seen=new Set();
      const add=(c,label)=>{try{if(!c||seen.has(c))return;if(typeof c.createShape!=='function'&&typeof c.createMultipointShape!=='function')return;seen.add(c);candidates.push({c,label:String(label||'DRAW')});}catch(_){} };
      add(activeSrChart308,'ACTIVE-SR');add(activeSignalChart217,'ACTIVE-SIGNAL');add(lastVisibleChart209,lastVisibleLabel209||'LAST-VISIBLE');
      for(const f of findFocusedDrawingCharts282(false))add(f.c,'FOCUS:'+f.label);
      if(!candidates.length){for(const f of findDrawingCharts186())add(f.c,'DRAW:'+f.label);if(!candidates.length)for(const f of findCharts())add(f.c,'STUDY:'+f.label);}
      if(!candidates.length){done({ok:false,reason:'NO_DRAW_API'});return;}
      const target664=String(document.documentElement.getAttribute('data-bst-native-sr-target-664')||'').trim();
      if(target664){
        const filt=[];for(const f of candidates){try{const sym=await bst601ChartSymbol(f.c);if(bst664SymbolMatch(sym,target664))filt.push({...f,symbol:sym});}catch(_){}}
        if(!filt.length){done({ok:false,reason:'TARGET_NOT_FOUND',target:target664});return;}candidates=filt;
      }
      if(!desired.length){for(const f of candidates){try{await clearSrShapes308(f.c)}catch(_){}}done({ok:true,count:0,entities:0,label:'CLEAR'});return;}
      // Prefer the same chart already proven for native arrows/studies.
      const ranked=await rankCandidates214(candidates,[]),failures=[];
      for(const f of ranked){
        try{await cleanupSrOrphans312(f.c,desired);const r=await syncSrShapes308(f.c,desired);if(r.rendered>=desired.length){if(activeSrChart308&&activeSrChart308!==f.c){try{await clearSrShapes308(activeSrChart308)}catch(_){}}activeSrChart308=f.c;lastVisibleChart209=f.c;lastVisibleLabel209=String(f.label||lastVisibleLabel209||'SR-CHART');try{await cleanupSrOrphans312(f.c,desired)}catch(_){}done({ok:true,count:r.rendered,entities:r.entities,label:f.label,methods:r.methods.slice(-4),score:f.score});return;}if(r.entities){try{await clearSrShapes308(f.c)}catch(_){}}failures.push(f.label+':PARTIAL '+r.rendered+'/'+desired.length);}catch(e){failures.push(f.label+':'+String(e&&e.message||e).slice(0,100));}
      }
      done({ok:false,reason:'NATIVE_SR_FAILED',charts:ranked.length,failures:failures.slice(-6)});
    }catch(e){done({ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,160)});}
  }
  document.addEventListener('bst-native-sr-request-308',handleNativeSr308);

  async function handleNativeTrend316(){
    const done=(obj)=>{try{document.documentElement.setAttribute('data-bst-native-trend-result-316',JSON.stringify(obj));document.dispatchEvent(new Event('bst-native-trend-result-316'));}catch(_){} };
    try{
      let lines=[];try{lines=JSON.parse(document.documentElement.getAttribute('data-bst-native-trend-316')||'[]')}catch(_){}
      const desired=(Array.isArray(lines)?lines:[]).filter(z=>/^(5m|15m)$/.test(String(z?.tf||''))&&/^(UP|DOWN)$/.test(String(z?.dir||'').toUpperCase()));
      const candidates=[],seen=new Set();const add=(c,label)=>{try{if(!c||seen.has(c)||typeof c.createMultipointShape!=='function')return;seen.add(c);candidates.push({c,label:String(label||'DRAW')});}catch(_){}};
      add(activeTrendChart316,'ACTIVE-TREND');add(activeSrChart308,'ACTIVE-SR');add(activeSignalChart217,'ACTIVE-SIGNAL');add(lastVisibleChart209,lastVisibleLabel209||'LAST-VISIBLE');
      for(const f of findFocusedDrawingCharts282(false))add(f.c,'FOCUS:'+f.label);
      if(!candidates.length){for(const f of findDrawingCharts186())add(f.c,'DRAW:'+f.label);if(!candidates.length)for(const f of findCharts())add(f.c,'STUDY:'+f.label);}
      if(!candidates.length){done({ok:false,reason:'NO_DRAW_API'});return;}
      if(!desired.length){for(const f of candidates){try{await clearTrendShapes316(f.c);await cleanupTrendOrphans316(f.c)}catch(_){}}done({ok:true,count:0,entities:0,label:'CLEAR'});return;}
      const ranked=await rankCandidates214(candidates,[]),failures=[];
      for(const f of ranked){try{await cleanupTrendOrphans316(f.c);const r=await syncTrendShapes316(f.c,desired);if(r.rendered>=desired.length){if(activeTrendChart316&&activeTrendChart316!==f.c){try{await clearTrendShapes316(activeTrendChart316)}catch(_){}}activeTrendChart316=f.c;lastVisibleChart209=f.c;lastVisibleLabel209=String(f.label||lastVisibleLabel209||'TREND-CHART');try{await cleanupTrendOrphans316(f.c)}catch(_){}done({ok:true,count:r.rendered,entities:r.entities,label:f.label,methods:r.methods.slice(-4),score:f.score});return;}if(r.entities){try{await clearTrendShapes316(f.c)}catch(_){}}failures.push(f.label+':PARTIAL '+r.rendered+'/'+desired.length);}catch(e){failures.push(f.label+':'+String(e&&e.message||e).slice(0,100));}}
      done({ok:false,reason:'NATIVE_TREND_FAILED',charts:ranked.length,failures:failures.slice(-6)});
    }catch(e){done({ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,160)});}
  }
  document.addEventListener('bst-native-trend-request-316',handleNativeTrend316);

  async function handleNativeSmc317(){
    const done=(obj)=>{try{document.documentElement.setAttribute('data-bst-native-smc-result-317',JSON.stringify(obj));document.dispatchEvent(new Event('bst-native-smc-result-317'));}catch(_){} };
    try{
      let items=[];try{items=JSON.parse(document.documentElement.getAttribute('data-bst-native-smc-317')||'[]')}catch(_){}
      const desired=(Array.isArray(items)?items:[]).filter(z=>z&&String(z.key||'')&&/^(STRUCT|FVG|OB|LIQ|SWEEP)$/.test(String(z.kind||'').toUpperCase())).slice(-14);
      const candidates=[],seen=new Set();const add=(c,label)=>{try{if(!c||seen.has(c)||(typeof c.createShape!=='function'&&typeof c.createMultipointShape!=='function'))return;seen.add(c);candidates.push({c,label:String(label||'DRAW')});}catch(_){}};
      add(activeSmcChart317,'ACTIVE-SMC');add(activeTrendChart316,'ACTIVE-TREND');add(activeSrChart308,'ACTIVE-SR');add(activeSignalChart217,'ACTIVE-SIGNAL');add(lastVisibleChart209,lastVisibleLabel209||'LAST-VISIBLE');
      for(const f of findFocusedDrawingCharts282(false))add(f.c,'FOCUS:'+f.label);
      if(!candidates.length){for(const f of findDrawingCharts186())add(f.c,'DRAW:'+f.label);if(!candidates.length)for(const f of findCharts())add(f.c,'STUDY:'+f.label);}
      if(!candidates.length){done({ok:false,reason:'NO_DRAW_API'});return;}
      if(!desired.length){for(const f of candidates){try{await clearSmcShapes317(f.c)}catch(_){}}done({ok:true,count:0,entities:0,label:'CLEAR'});return;}
      const ranked=await rankCandidates214(candidates,[]),failures=[];
      for(const f of ranked){try{await cleanupSmcOrphans335(f.c);const r=await syncSmcShapes317(f.c,desired);if(r.rendered>=desired.length){if(activeSmcChart317&&activeSmcChart317!==f.c){try{await clearSmcShapes317(activeSmcChart317);await cleanupSmcOrphans335(activeSmcChart317)}catch(_){}}activeSmcChart317=f.c;lastVisibleChart209=f.c;lastVisibleLabel209=String(f.label||lastVisibleLabel209||'SMC-CHART');try{await cleanupSmcOrphans335(f.c)}catch(_){}done({ok:true,count:r.rendered,entities:r.entities,label:f.label,methods:r.methods.slice(-6),score:f.score});return;}if(r.entities){try{await clearSmcShapes317(f.c);await cleanupSmcOrphans335(f.c)}catch(_){}}failures.push(f.label+':PARTIAL '+r.rendered+'/'+desired.length);}catch(e){failures.push(f.label+':'+String(e&&e.message||e).slice(0,100));}}
      done({ok:false,reason:'NATIVE_SMC_FAILED',charts:ranked.length,failures:failures.slice(-6)});
    }catch(e){done({ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,160)});}
  }
  document.addEventListener('bst-native-smc-request-317',handleNativeSmc317);

  // v2.10.335: atomic cleanup used on symbol switches. This prevents SMC/SR/trend
  // drawings from the previous instrument from remaining on the next chart.
  async function handleManagedVisualClear335(){
    const done=(obj)=>{try{document.documentElement.setAttribute('data-bst-native-managed-clear-result-335',JSON.stringify(obj));document.dispatchEvent(new Event('bst-native-managed-clear-result-335'));}catch(_){} };
    try{
      const candidates=[],seen=new Set();
      const add=(c,label)=>{try{if(!c||seen.has(c))return;seen.add(c);candidates.push({c,label:String(label||'DRAW')});}catch(_){} };
      add(activeSmcChart317,'ACTIVE-SMC');add(activeTrendChart316,'ACTIVE-TREND');add(activeSrChart308,'ACTIVE-SR');add(activeSignalChart217,'ACTIVE-SIGNAL');add(lastVisibleChart209,lastVisibleLabel209||'LAST-VISIBLE');
      for(const f of findFocusedDrawingCharts282(false))add(f.c,'FOCUS:'+f.label);
      for(const f of findDrawingCharts186())add(f.c,'DRAW:'+f.label);
      let cleared=0;
      for(const f of candidates){
        try{await clearSmcShapes317(f.c);cleared+=await cleanupSmcOrphans335(f.c);}catch(_){}
        try{await clearSrShapes308(f.c);await cleanupSrOrphans312(f.c,[]);}catch(_){}
        try{await clearTrendShapes316(f.c);await cleanupTrendOrphans316(f.c);}catch(_){}
        try{await clearSignalShapes185(f.c);await cleanupSignalOrphans312(f.c,0);}catch(_){}
      }
      // v409: a symbol switch can replace TradingView's chart facade. Never keep
      // drawing into the old facade; force fresh discovery on the next signal sync.
      activeSignalChart217=null;activeSrChart308=null;activeTrendChart316=null;activeSmcChart317=null;
      lastVisibleChart209=null;lastVisibleOwner209=null;lastVisibleLabel209='';focusedDrawingCache282=[];focusedDrawingAt282=0;
      done({ok:true,charts:candidates.length,orphans:cleared});
    }catch(e){done({ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,160)});}
  }
  document.addEventListener('bst-native-managed-clear-335',handleManagedVisualClear335);


  // v2.10.351 NO-SCROLL ASSET STORE BRIDGE.
  // Read Bubinga/React asset data in the PAGE world and try the app's own
  // selection callback. This never types into the search field and never
  // scrolls the asset list.
  const bst351Norm=s=>{
    const t=String(s||'').normalize('NFKC').replace(/\s+/g,' ').trim().toUpperCase().replace(/\s*\/\s*/g,'/').replace(/\s*\(OTC\)\s*$/i,' OTC');
    if(t==='LATMAN'||t==='LATAM')return 'LATAM';
    if(t==='BIX'||t==='BINIDX'||t==='BIN IDX')return 'BIN IDX';
    const m=t.match(/^([A-Z]{3})[ \/_-]?([A-Z]{3})( OTC)?$/);
    return m?m[1]+'/'+m[2]+(m[3]?' OTC':''):t;
  };
  const bst351Id=v=>{const s=String(v??'').trim();return /^\d{1,7}$/.test(s)?s:'';};
  function bst351AssetInfo(o){
    try{
      if(!o||typeof o!=='object')return null;
      let id='';for(const k of ['assetId','asset_id','instrumentId','instrument_id','underlyingId','underlying_id','id']){try{id=bst351Id(o[k]);if(id)break;}catch(_){}}
      let name='';for(const k of ['name','symbol','title','label','assetName','asset_name','ticker','displayName','display_name']){try{const v=o[k];if(typeof v==='string'&&/[A-Za-z]/.test(v)){name=bst351Norm(v);if(name.length>=2&&name.length<=80)break;name='';}}catch(_){}}
      if(!id||!name)return null;
      if(/^(?:BUY|SELL|WAIT|DEMO|AUTO|PRO|BUBINGA|SIGNAL TOOL|SCANNER)$/i.test(name))return null;
      return {assetId:id,name,obj:o};
    }catch(_){return null;}
  }
  function bst351ReactRoots(){
    const roots=[],seen=new Set();
    const add=(v,label)=>{try{if(!v||(typeof v!=='object'&&typeof v!=='function')||seen.has(v))return;seen.add(v);roots.push({v,label});}catch(_){}};
    try{
      let n=0;for(const el of document.querySelectorAll('body *')){if(++n>4200)break;let ks=[];try{ks=Object.keys(el)}catch(_){};for(const k of ks){if(/^__react(?:Props|Fiber|Container)/.test(k))add(el[k],'DOM:'+k);}}
    }catch(_){}
    try{
      const hot=/store|redux|asset|instrument|terminal|trading|market|app|root|state/i;let n=0;
      for(const k of Object.getOwnPropertyNames(window)){if(++n>2200)break;if(!hot.test(k))continue;let v;try{v=window[k]}catch(_){continue}add(v,'WIN:'+k);}
    }catch(_){}
    return roots;
  }
  function bst351Scan(targetId='',targetName=''){
    const wantId=bst351Id(targetId),wantName=bst351Norm(targetName);const catalog=new Map(),callbacks=[];let targetObj=null;
    const visited=new Set(),queue=bst351ReactRoots().map(x=>({v:x.v,parent:null,key:x.label,d:0}));let scanned=0;
    const cbRx=/^(?:(?:on|handle)?(?:select|change|choose|set)(?:Asset|Instrument|Symbol)|(?:asset|instrument|symbol)(?:Select|Change|Changed|Selected))$/i;
    while(queue.length&&scanned<12000){
      const q=queue.shift(),v=q.v;if(!v||(typeof v!=='object'&&typeof v!=='function')||visited.has(v)||q.d>6)continue;visited.add(v);scanned++;
      const ai=bst351AssetInfo(v);const isTargetObj=!!(ai&&(wantId?ai.assetId===wantId&&(!wantName||ai.name===wantName):wantName&&ai.name===wantName));if(ai){catalog.set(ai.assetId,{assetId:ai.assetId,name:ai.name});if(isTargetObj&&!targetObj)targetObj=v;}
      let keys=[];try{keys=Object.keys(v).slice(0,140)}catch(_){}
      for(const k of keys){let z;try{z=v[k]}catch(_){continue}
        if(typeof z==='function'&&cbRx.test(k))callbacks.push({fn:z,ctx:v,key:k,parent:q.parent,near:isTargetObj});
        if(z&&(typeof z==='object'||typeof z==='function')){
          if(Array.isArray(z)){
            let hasTarget=false;for(const item of z.slice(0,500)){const inf=bst351AssetInfo(item);if(inf){catalog.set(inf.assetId,{assetId:inf.assetId,name:inf.name});if(wantId?inf.assetId===wantId&&(!wantName||inf.name===wantName):wantName&&inf.name===wantName){targetObj=item;hasTarget=true;}}}
            if(hasTarget){for(const kk of keys){let f;try{f=v[kk]}catch(_){continue}if(typeof f==='function'&&cbRx.test(kk))callbacks.unshift({fn:f,ctx:v,key:kk,parent:q.parent,near:true});}}
          }
          if(!['return','child','sibling','stateNode','ownerDocument','parentNode'].includes(k))queue.push({v:z,parent:v,key:k,d:q.d+1});
        }
      }
    }
    return {catalog:[...catalog.values()].slice(0,500),targetObj,callbacks,scanned};
  }
  function bst351VisibleRowDirect(id,name){
    try{
      const want=bst351Norm(name),aid=bst351Id(id);let bestLeaf=null,n=0;
      for(const el of document.querySelectorAll('span,div,p,strong,b,label,button,li,a,[role="button"],[role="option"]')){
        if(++n>30000)break;const r=el.getBoundingClientRect?.();if(!r||r.width<12||r.height<7||r.bottom<0||r.top>innerHeight)continue;
        let text='';try{text=bst351Norm(el.innerText||el.textContent||'')}catch(_){};if(text!==want)continue;
        const area=Math.max(1,r.width*r.height);if(!bestLeaf||area<bestLeaf.area)bestLeaf={el,area};
      }
      const leaf=bestLeaf?.el;if(!leaf)return {ok:false,reason:'VISIBLE_NAME_NOT_FOUND'};
      const hs=[],seen=new Set();let x=leaf,depth=0;
      while(x&&depth++<10){let keys=[];try{keys=Object.keys(x)}catch(_){}
        for(const k of keys){let v;try{v=x[k]}catch(_){continue;}
          if(/^__reactProps/.test(k)&&v&&typeof v==='object')for(const hn of ['onClick','onPointerUp','onMouseUp','onPointerDown','onMouseDown']){const fn=v[hn];if(typeof fn==='function'&&!seen.has(fn)){seen.add(fn);hs.push({fn,ctx:v,kind:hn,el:x,depth});}}
          if(/^__reactFiber/.test(k)&&v&&typeof v==='object'){let f=v,fd=0;while(f&&fd++<10){const pr=f.memoizedProps||f.pendingProps;if(pr&&typeof pr==='object')for(const hn of ['onClick','onPointerUp','onMouseUp','onPointerDown','onMouseDown']){const fn=pr[hn];if(typeof fn==='function'&&!seen.has(fn)){seen.add(fn);hs.push({fn,ctx:pr,kind:hn,el:x,depth:depth+fd/10});}}f=f.return;}}
        }x=x.parentElement;
      }
      if(!hs.length)return {ok:false,reason:'VISIBLE_REACT_HANDLER_NOT_FOUND'};
      const score=h=>(h.kind==='onClick'?1000:/Up$/.test(h.kind)?700:350)-Number(h.depth||0)*10;
      hs.sort((a,b)=>score(b)-score(a));
      const fake=h=>({type:'click',target:leaf,currentTarget:h.el,nativeEvent:{type:'click',target:leaf},preventDefault(){},stopPropagation(){},stopImmediatePropagation(){},persist(){}});
      for(const h of hs.slice(0,8)){try{h.fn.call(h.ctx,fake(h));return {ok:true,method:'VISIBLE_REACT_'+h.kind.toUpperCase()+'_389',handlers:hs.length};}catch(_){try{h.fn.call(h.ctx);return {ok:true,method:'VISIBLE_REACT_'+h.kind.toUpperCase()+'_NOARG_389',handlers:hs.length};}catch(__){}}}
    }catch(_){}
    return {ok:false,reason:'VISIBLE_REACT_CALL_FAILED'};
  }
  // v4.2.2: DOM fallback when the broker React asset selector is not exposed.
  // It clicks *only* a matching symbol row inside a visible asset menu, never
  // the chart, trade controls, order controls or an arbitrary currency label.
  const bst422Visible=el=>{try{const r=el.getBoundingClientRect();return r.width>=8&&r.height>=8&&r.bottom>0&&r.top<(window.innerHeight||800)&&r.right>0;}catch(_){return false;}};
  function bst422MenuSwitch(id,name){
    const aid=bst351Id(id),want=bst351Norm(name);
    if(!/^(?:GBP\/JPY|USD\/JPY|EUR\/USD|EUR\/JPY|AUD\/JPY|LATAM|BIN IDX|ASIA)$/.test(want))return {ok:false,reason:'SYMBOL_NOT_ALLOWED'};
    const contexts=[];
    try{for(const el of document.querySelectorAll('[role="listbox"],[role="menu"],[role="dialog"],[data-testid*="asset-menu"],[data-testid*="instrument-menu"],[class*="asset-list"],[class*="instrument-list"],[class*="asset-menu"],[class*="asset-dropdown"],[class*="pair-list"]')){
      if(bst422Visible(el)&&!contexts.includes(el))contexts.push(el);
      if(contexts.length>=35)break;
    }}catch(_){}
    let matches=0;const matchedRows=new Set();let candidate=null;
    for(const menu of contexts){
      let nodes=[];try{nodes=menu.querySelectorAll('button,[role="option"],[role="menuitem"],li,[data-asset-id],[data-instrument-id],span,strong,b,label')||[];}catch(_){}
      for(const leaf of Array.from(nodes).slice(0,1000)){
        if(!bst422Visible(leaf))continue;
        let txt='';try{txt=bst351Norm(leaf.getAttribute?.('data-symbol')||leaf.getAttribute?.('aria-label')||leaf.innerText||leaf.textContent||'');}catch(_){}
        if(txt!==want)continue;
        const row=leaf.closest?.('button,[role="option"],[role="menuitem"],li,[data-asset-id],[data-instrument-id]')||leaf;
        if(!bst422Visible(row)||!menu.contains(row))continue;
        let rowId='';for(const node of [row,leaf])for(const k of ['data-asset-id','data-assetid','data-instrument-id','data-symbol-id']){
          const n=bst351Id(node.getAttribute?.(k));if(n){rowId=n;break;}
        }
        if(aid&&rowId&&rowId!==aid)continue;
        if(matchedRows.has(row))continue;matchedRows.add(row);
        const rowLabel=bst351Norm(row.getAttribute?.('data-symbol')||row.getAttribute?.('aria-label')||'');
        if(rowLabel&&rowLabel!==want)continue;
        matches++;
        // A broker menu may render the same leaf twice. Only click when the
        // match is unique; a second same-named OTC row is unsafe.
        if(matches>1)return {ok:false,reason:'AMBIGUOUS_MENU_ROWS'};
        // Save the candidate and complete the scan before clicking.
        candidate=row;
      }
    }
    const hit=candidate;
    if(matches!==1||!hit)return {ok:false,reason:contexts.length?'MENU_TARGET_NOT_FOUND':'ASSET_MENU_NOT_VISIBLE'};
    try{hit.click();return {ok:true,method:'VISIBLE_ASSET_MENU_422',requestedName:want};}
    catch(e){return {ok:false,reason:'MENU_CLICK_FAILED',detail:String(e?.message||e).slice(0,80)}}
  }
  async function bst422TryMenu(id,name){
    let attempt=bst422MenuSwitch(id,name);if(attempt.ok||attempt.reason==='AMBIGUOUS_MENU_ROWS')return attempt;
    // Find only a *known asset-selector control* in the upper broker toolbar.
    // Generic buttons, chart cells and green/red trading buttons are excluded.
    let opener=null;
    if(attempt.reason==='ASSET_MENU_NOT_VISIBLE')try{for(const el of document.querySelectorAll('[data-testid*="asset-select"],[data-testid*="asset-switch"],[data-testid*="instrument-select"],[aria-label*="銘柄"],[aria-label*="通貨"],[aria-label*="Select asset"],[aria-label*="Select instrument"],[class*="asset-selector"],[class*="asset-switcher"],[class*="instrument-selector"]')){
      if(!bst422Visible(el))continue;const r=el.getBoundingClientRect();if(r.top>Math.min(230,(window.innerHeight||800)*.28))continue;
      const role=String(el.getAttribute?.('role')||'');
      if(el.tagName==='BUTTON'||role==='button'||typeof el.click==='function'){opener=el;break;}
    }}catch(_){}
    if(attempt.reason==='ASSET_MENU_NOT_VISIBLE'){
      if(!opener)return attempt;
      try{opener.click();}catch(_){return attempt;}
      await new Promise(resolve=>setTimeout(resolve,250));
    }
    attempt=bst422MenuSwitch(id,name);if(attempt.ok||attempt.reason==='AMBIGUOUS_MENU_ROWS')return attempt;
    // Asset menus with long lists often require typing the exact currency.
    // Search ONLY inside a visible broker asset list/dialog; never a generic
    // page-wide textbox or a numeric trade-amount input.
    let search=null;
    try{for(const menu of document.querySelectorAll('[role="listbox"],[role="dialog"],[class*="asset-list"],[class*="asset-menu"],[class*="instrument-list"],[class*="asset-dropdown"]')){
      if(!bst422Visible(menu))continue;
      for(const input of menu.querySelectorAll('input[type="search"],input[type="text"]')){
        if(!bst422Visible(input))continue;
        const ph=String(input.placeholder||input.getAttribute?.('aria-label')||'');
        if(/search|find|asset|symbol|instrument|currency|検索|銘柄|通貨/i.test(ph)) {search=input;break;}
      }if(search)break;
    }}catch(_){}
    if(!search)return attempt;
    try{
      const proto=Object.getPrototypeOf(search),setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
      if(setter)setter.call(search,name);else search.value=name;
      search.dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(resolve=>setTimeout(resolve,300));
      attempt=bst422MenuSwitch(id,name);
    }catch(_){return {ok:false,reason:'ASSET_SEARCH_UNAVAILABLE'}}
    return attempt;
  }
  const bst351DirectCache566=new Map();
  async function bst351DirectSwitch(id,name){
    try{
      const aid=bst351Id(id),nm=bst351Norm(name),ck=aid||nm;
      // v566: once Bubinga's real internal selector has been found for an asset,
      // reuse that exact callback/object. This avoids rescanning the whole React
      // tree on every 1-minute cross-currency switch.
      const cached=ck?bst351DirectCache566.get(ck):null;
      if(cached&&cached.fn&&cached.targetObj){
        try{
          cached.fn.call(cached.ctx,cached.targetObj);
          cached.at=Date.now();
          return {ok:true,method:'REACT_CACHE_566:'+String(cached.key||'SELECT'),cached:true,count:Number(cached.count||0),scanned:0};
        }catch(_){try{bst351DirectCache566.delete(ck);}catch(__){}}
      }
      const menuVisible=bst422MenuSwitch(aid,nm);if(menuVisible.ok)return menuVisible;
      const scan=bst351Scan(id,name);
      if(!scan.targetObj){const menu=await bst422TryMenu(aid,nm);if(menu.ok)return {...menu,count:scan.catalog.length,scanned:scan.scanned};return {...menu,count:scan.catalog.length,scanned:scan.scanned,catalog:scan.catalog.slice(0,80),reason:menu.reason||'TARGET_OBJECT_NOT_FOUND'};}
      const ordered=[...scan.callbacks].filter(c=>c.near).sort((a,b)=>(b.near?1:0)-(a.near?1:0));
      for(const c of ordered.slice(0,16)){
        try{
          c.fn.call(c.ctx,scan.targetObj);
          if(ck)bst351DirectCache566.set(ck,{fn:c.fn,ctx:c.ctx,targetObj:scan.targetObj,key:c.key,at:Date.now(),count:scan.catalog.length});
          return {ok:true,method:'REACT:'+c.key,count:scan.catalog.length,scanned:scan.scanned,catalog:scan.catalog.slice(0,80)};
        }catch(_){}
      }
      const row=bst351VisibleRowDirect(aid,nm);if(row.ok)return {...row,count:scan.catalog.length,scanned:scan.scanned,catalog:scan.catalog.slice(0,80)};
      return {ok:false,reason:'NO_INTERNAL_SELECT_CALLBACK',count:scan.catalog.length,scanned:scan.scanned,catalog:scan.catalog.slice(0,80)};
    }catch(e){return {ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,180)};}
  }
  // Lightweight DOM fallback for non-React asset menus. Only accepts explicit
  // numeric data attributes / option values paired with an actual ticker label.
  function bst417VisibleCatalog(){
    const result=new Map();let seen=0;
    try{
      const els=document.querySelectorAll('[data-asset-id],[data-assetid],[data-instrument-id],[data-symbol-id],select option[value]');
      for(const el of els){if(++seen>1800)break;
        let num='';for(const k of ['data-asset-id','data-assetid','data-instrument-id','data-symbol-id']){
          num=bst351Id(el.getAttribute?.(k));if(num)break;
        }
        if(!num&&el.tagName==='OPTION')num=bst351Id(el.value);
        if(!num)continue;
        const text=bst351Norm(el.getAttribute?.('data-symbol')||el.getAttribute?.('aria-label')||el.textContent||'');
        if(!/^(?:[A-Z]{3}\/?[A-Z]{3}(?:\s+OTC)?|BIN IDX|ASIA|LATAM|CRYPTO IDX)$/.test(text))continue;
        result.set(num,{assetId:num,name:text});
      }
    }catch(_){}
    return [...result.values()];
  }
  async function handleAssetDirect351(){
    let requestId='';
    const done=obj=>{try{document.documentElement.setAttribute('data-bst-native-asset-direct-result-351',JSON.stringify({...obj,requestId}));document.dispatchEvent(new Event('bst-native-asset-direct-result-351'));}catch(_){}};
    try{let req={};try{req=JSON.parse(document.documentElement.getAttribute('data-bst-native-asset-direct-351')||'{}')}catch(_){};
      requestId=String(req.requestId||'').slice(0,90);if(req.action==='CATALOG'){const x=bst351Scan(),rows=new Map(x.catalog.map(v=>[v.assetId,v]));for(const v of bst417VisibleCatalog())if(!rows.has(v.assetId))rows.set(v.assetId,v);done({ok:true,count:rows.size,scanned:x.scanned,catalog:[...rows.values()].slice(0,180),method:rows.size>x.catalog.length?'REACT_AND_DOM':'REACT'});return;}
      // v4.3.2: selection belongs only to the isolated-world currency service.
      // Preserve CATALOG and every chart feature; never invoke old guessed React
      // callbacks or menu fallbacks through this legacy action endpoint.
      if(req.action==='SWITCH'){done({ok:false,reason:'CURRENCY_SERVICE_REQUIRED',method:'NATIVE_ASSET_SWITCH_DISABLED'});return;}
      done({ok:false,reason:'BAD_ACTION'});
    }catch(e){done({ok:false,reason:'ERROR',error:String(e&&e.message||e).slice(0,180)});}
  }
  document.addEventListener('bst-native-asset-direct-request-351',handleAssetDirect351);


  // v2.10.661 DISPLAY-ONLY FOLLOW.  This deliberately lives outside the
  // v650 CH/order detector: no trade coordinates, frame reports or asset mapping
  // are changed.  It only repositions ASIA/LATAM to the current 1-minute window.
  let bstFollowBusy661=false,bstFollowAt661=0,bstFollowBroadAt661=0;
  const bstCanon661=v=>{try{
    if(v&&typeof v==='object'){for(const k of ['name','ticker','short_name','full_name','pro_name','description','symbol','id','assetId']){const n=bstCanon661(v[k]);if(n)return n;}return '';}
    const t=String(v||'').toUpperCase().replace(/\s+/g,' ').trim();
    const m=t.match(/\b(LATAM|ASIA|BIN\s*IDX)\b/);if(m)return m[1].replace(/\s+/g,' ');
    // Recognize standard FX pairs printed in Bubinga's parent-frame ticker label.
    const currencies='USD|EUR|GBP|JPY|AUD|NZD|CAD|CHF|SGD|HKD|CNH|SEK|NOK|MXN|ZAR';
    const pair=t.match(new RegExp('(?:^|[^A-Z])('+currencies+')\\s*[/_-]\\s*('+currencies+')(?:\\s*\\(OTC\\))?(?=$|[\\s|:])'));
    if(pair)return pair[1]+'/'+pair[2]+(/\(OTC\)/.test(t)?' (OTC)':'');
    const compact=t.match(new RegExp('^('+currencies+')('+currencies+')$'));
    if(compact)return compact[1]+'/'+compact[2];
    const ids={'50':'LATAM','109':'BIN IDX','343':'ASIA'};if(ids[t])return ids[t];
    const im=t.match(/(?:^|[^0-9])(50|109|343)(?:[^0-9]|$)/);return im?ids[im[1]]:'';
  }catch(_){return '';}};
  function bstLocalNameInDoc661(doc,scopeRect=null){try{
    if(!doc?.querySelectorAll)return '';
    const names=['LATAM','ASIA','BIN IDX'],best=new Map();let c=0;
    const view=doc.defaultView||window,vw=Number(view.innerWidth)||1200,vh=Number(view.innerHeight)||900;
    for(const el of doc.querySelectorAll('div,span,text,tspan,strong,b')){
      if(++c>3400)break;
      let t='';try{t=String(el.textContent||'').replace(/\s+/g,' ').trim().toUpperCase()}catch(_){}
      if(!t||t.length>72)continue;
      const lowerName=names.find(n=>n==='BIN IDX'?/\bBIN\s*IDX\b/.test(t):new RegExp('\\b'+n+'\\b').test(t));
      const pairName=bstCanon661(t);
      const name=lowerName||((pairName.includes('/')&&pairName.length<=15)?pairName:'');
      if(!name)continue;
      try{
        const r=el.getBoundingClientRect(),st=view.getComputedStyle?.(el);
        if(r.width<=3||r.height<=3||r.bottom<=0||r.right<=0||r.top>=vh||r.left>=vw||st?.display==='none'||st?.visibility==='hidden'||el.closest?.('[hidden],[aria-hidden="true"]'))continue;
        let score=0;
        if(scopeRect){
          const dx=r.right<scopeRect.left?scopeRect.left-r.right:r.left>scopeRect.right?r.left-scopeRect.right:0;
          const dy=r.bottom<scopeRect.top?scopeRect.top-r.bottom:r.top>scopeRect.bottom?r.top-scopeRect.bottom:0;
          const maxDx=Math.max(130,Math.min(360,scopeRect.width*.55));
          if(dx>maxDx||dy>(r.bottom<=scopeRect.top?260:120))continue;
          // A chart title normally sits immediately above, or inside, its own iframe.
          // Prefer horizontal overlap and the closest title to avoid sibling charts.
          score=dx+dy*2+(r.bottom<=scopeRect.top?0:12);
        }
        const prior=best.get(name);if(!prior||score<prior.score)best.set(name,{score,name});
      }catch(_){}
    }
    if(!best.size)return '';
    const rows=[...best.values()].sort((a,b)=>a.score-b.score);
    if(!scopeRect)return rows.length===1?rows[0].name:'';
    if(rows[0].score>560)return '';
    if(rows.length>1&&rows[1].score-rows[0].score<45)return '';
    return rows[0].name;
  }catch(_){return '';}}
  function bstLocalName661(){try{
    const local=bstLocalNameInDoc661(document,null);if(local)return local;
    // Bubinga often paints the instrument header in the parent document while
    // TradingView's canvas/API lives in a child iframe. Resolve the nearest
    // visible ASIA/LATAM/BIN IDX title relative to that iframe rectangle.
    let w=window;
    for(let depth=0;depth<6;depth++){
      let frame=null,parent=null;
      try{frame=w.frameElement;parent=w.parent;if(!frame||!parent||parent===w)break;}catch(_){break;}
      try{
        const rect=frame.getBoundingClientRect(),near=bstLocalNameInDoc661(frame.ownerDocument,rect);
        if(near)return near;
        w=parent;
      }catch(_){break;}
    }
  }catch(_){}return '';}
  const bstChartName661=c=>{try{
    for(const v of [c.symbol?.(),c.symbolExt?.(),c.symbolExt?.()?.name,c.symbolExt?.()?.ticker,c.symbolExt?.()?.description]){const n=bstCanon661(v);if(n)return n;}
  }catch(_){}return bstLocalName661();};
  function bstFindLocalCharts661(forceBroad=false){
    const out=[],seen=new Set();
    const add=(c,label)=>{try{if(!c||seen.has(c))return;if(typeof c.setVisibleRange!=='function'&&typeof c.scrollToRealTime!=='function')return;seen.add(c);out.push({c,label});}catch(_){}};
    const probe=v=>{if(!v)return;try{if(typeof v.activeChart==='function')add(v.activeChart(),'activeChart()')}catch(_){}try{if(typeof v.chart==='function')add(v.chart(),'chart()')}catch(_){}add(v,'direct');
      for(const sub of ['widget','chartWidget','api','chartApi']){let q;try{q=v[sub]}catch(_){q=null}if(!q)continue;try{if(typeof q.activeChart==='function')add(q.activeChart(),sub+'.activeChart()')}catch(_){}try{if(typeof q.chart==='function')add(q.chart(),sub+'.chart()')}catch(_){}add(q,sub);}};
    for(const k of ['tradingViewApi','tvWidget','widget','chartWidget','tradingViewWidget','TradingViewWidget','TradingView','tv','chart']){try{probe(window[k])}catch(_){}}
    if(!out.length&&forceBroad){let keys=[];try{keys=Object.getOwnPropertyNames(window).slice(0,1000)}catch(_){}for(const k of keys){let v;try{v=window[k]}catch(_){continue}if(!v)continue;probe(v);if(out.length>=5)break;}}
    return out;
  }
  async function bstCompressPriceScale669(c,name){
    const out={ok:false,method:'',before:null,after:null,reason:''};
    try{
      if(!(name==='ASIA'||name==='LATAM')){out.reason='NOT_LOWER';return out;}
      if(typeof c.getPanes!=='function'){out.reason='NO_PANES';return out;}
      let panes=await Promise.resolve(c.getPanes()||[]);panes=Array.isArray(panes)?panes:[];
      const pane=panes[0];if(!pane){out.reason='NO_MAIN_PANE';return out;}
      let ps=null;
      try{ps=pane.getMainSourcePriceScale?.()||null;}catch(_){}
      if(!ps){try{const a=await Promise.resolve(pane.getRightPriceScales?.()||[]);ps=(Array.isArray(a)?a:[]).find(x=>{try{return x?.hasMainSeries?.()===true}catch(_){return false}})||(Array.isArray(a)?a[0]:null);}catch(_){}}
      if(!ps||typeof ps.getVisiblePriceRange!=='function'||typeof ps.setVisiblePriceRange!=='function'){out.reason='NO_PRICE_SCALE_API';return out;}
      // Rebuild a fresh autoscale baseline first. This prevents repeated 18-second
      // passes from expanding an already-expanded manual range indefinitely.
      try{ps.setLocked?.(false);}catch(_){}
      try{ps.setAutoScale?.(true);out.method+='AUTO>'; }catch(_){}
      await new Promise(r=>setTimeout(r,180));
      let vr=null;try{vr=await Promise.resolve(ps.getVisiblePriceRange())}catch(_){}
      let lo=Number(vr?.from),hi=Number(vr?.to);if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo){out.reason='NO_BASE_RANGE';return out;}
      out.before={from:lo,to:hi};
      const mid=(lo+hi)/2,span=hi-lo;
      // v686: 3.20x visible price range keeps candles readable (~31% of natural
      // autoscale height) instead of shrinking them to tiny bars at the bottom.
      const target=span*3.20;const from=mid-target/2,to=mid+target/2;
      try{ps.setAutoScale?.(false);}catch(_){}
      ps.setVisiblePriceRange({from,to});out.method+='RANGE320';
      await new Promise(r=>setTimeout(r,70));
      let chk=null;try{chk=await Promise.resolve(ps.getVisiblePriceRange())}catch(_){}
      let clo=Number(chk?.from),chi=Number(chk?.to);out.after=Number.isFinite(clo)&&Number.isFinite(chi)?{from:clo,to:chi}:{from,to};
      // Some mobile TradingView builds auto-scale once more after a time-range move.
      // Recheck after the repaint and reapply the manual range if it was lost.
      await new Promise(r=>setTimeout(r,820));
      let late=null;try{late=await Promise.resolve(ps.getVisiblePriceRange())}catch(_){}
      const llo=Number(late?.from),lhi=Number(late?.to);
      if(Number.isFinite(llo)&&Number.isFinite(lhi)&&(lhi-llo)<span*2.70){
        try{ps.setAutoScale?.(false);ps.setVisiblePriceRange({from,to});out.method+='>REAPPLY320';await new Promise(r=>setTimeout(r,100));}catch(_){}
        try{late=await Promise.resolve(ps.getVisiblePriceRange())}catch(_){}
      }
      clo=Number(late?.from),chi=Number(late?.to);if(Number.isFinite(clo)&&Number.isFinite(chi))out.after={from:clo,to:chi};
      out.ok=Number.isFinite(out.after.from)&&Number.isFinite(out.after.to)&&(out.after.to-out.after.from)>=span*2.70;
      if(!out.ok)out.reason='PRICE_RANGE_NOT_CONFIRMED';
      return out;
    }catch(e){out.reason=String(e&&e.message||e).slice(0,90);return out;}
  }


  function bstLiveClockSec682(){
    try{
      let n=0,best=null;
      for(const el of document.querySelectorAll('div,span,time')){
        if(++n>3200)break;
        let t='';try{t=String(el.textContent||'').replace(/\s+/g,' ').trim();}catch(_){}
        const m=t.match(/(?:^|\s)(\d{1,2}):(\d{2}):(\d{2})\s*\(UTC\s*([+-]\d{1,2})(?::?(\d{2}))?\)/i);
        if(!m)continue;
        let r=null;try{r=el.getBoundingClientRect();}catch(_){}
        if(r&&(r.width<2||r.height<2||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth))continue;
        best={h:+m[1],mi:+m[2],se:+m[3],offH:+m[4],offM:+(m[5]||0)};break;
      }
      if(!best)return 0;
      const now=new Date(),d=new Date(now);d.setHours(best.h,best.mi,best.se,0);
      let sec=Math.floor(d.getTime()/1000),nsec=Math.floor(Date.now()/1000);
      if(sec-nsec>43200)sec-=86400;else if(nsec-sec>43200)sec+=86400;
      const browserOff=-now.getTimezoneOffset(),shown=best.offH*60+(best.offH<0?-best.offM:best.offM);
      if(Math.abs(browserOff-shown)>=30)sec+=(browserOff-shown)*60;
      return sec;
    }catch(_){return 0;}
  }
  async function bstFollow661(){
    if(bstFollowBusy661||Date.now()-bstFollowAt661<9000)return;bstFollowBusy661=true;bstFollowAt661=Date.now();
    const results=[];let targets={};try{targets=JSON.parse(document.documentElement.getAttribute('data-bst-chart-follow-target-671')||'{}')}catch(_){ }
    const assigned=bstCanon661(document.documentElement.getAttribute('data-bst-chart-follow-role-672')||'');
    const nowSec=()=>Math.floor(Date.now()/1000);
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const readRange=async c=>{try{let r=null;if(typeof c.getVisibleBarsRange==='function')r=await Promise.resolve(c.getVisibleBarsRange());if(r&&Number.isFinite(Number(r.from))&&Number.isFinite(Number(r.to)))return r;if(typeof c.getVisibleRange==='function')r=await Promise.resolve(c.getVisibleRange());return r||null;}catch(_){return null}};
    const domRealtime=()=>{try{let hit=0;for(const el of document.querySelectorAll('button,[role="button"],[aria-label],[title],[data-name]')){if(hit>=2)break;let t='';try{t=[el.getAttribute?.('aria-label'),el.getAttribute?.('title'),el.getAttribute?.('data-name'),el.textContent].filter(Boolean).join(' ')}catch(_){}if(!/(go\s*to\s*real.?time|jump\s*to\s*real.?time|real.?time|リアルタイムへ|最新(?:バー|足)|現在足)/i.test(t))continue;let r;try{r=el.getBoundingClientRect()}catch(_){continue}if(!r||r.width<8||r.height<8||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth)continue;try{el.click?.();hit++;}catch(_){} }return hit;}catch(_){return 0;}};
    try{
      const phase=((Date.now()%60000)+60000)%60000;if(phase>=50000||phase<=7000)return;
      let rows=[];try{rows=await bst601StudyCandidates();}catch(_){ }
      // v676: some Kiwi/Bubinga lower-chart frames expose no study facade even
      // though the chart API itself exists.  Add a broad, local-only API probe.
      const broad=bstFindLocalCharts661(true).map(x=>({c:x.c,label:'BROAD:'+x.label,symbol:bstChartName661(x.c)}));
      const seen=new Set(),facades=[];for(const f of [...(rows||[]),...broad]){if(!f?.c||seen.has(f.c))continue;seen.add(f.c);facades.push(f);}
      const targetNames=(assigned==='ASIA'||assigned==='LATAM')?[assigned]:['ASIA','LATAM'];
      for(const targetName of targetNames){
        const targetRaw=Number(targets?.[targetName]||0),targetSec=targetRaw>1e12?Math.floor(targetRaw/1000):Math.floor(targetRaw);
        let matches=facades.filter(f=>bst664SymbolMatch(f?.symbol,targetName));
        // The v650 frame token already proves which physical lower chart this is.
        // If symbol lookup is blank, use every local chart facade in that proven frame.
        if(!matches.length&&assigned===targetName)matches=facades.slice(0,10);
        if(!matches.length){domRealtime();await wait(180);matches=bstFindLocalCharts661(true).map(x=>({c:x.c,label:'DOM+BROAD:'+x.label,symbol:bstChartName661(x.c)}));}
        if(!matches.length){results.push({name:targetName,ok:false,reason:'NO_LOCAL_CHART_API',targetSec,assigned});continue;}
        let final=null;
        for(const f of matches.slice(0,10)){
          const c=f.c,out={name:targetName,ok:false,method:(assigned===targetName?'FRAME676>':'SYMBOL676>'),reason:'',symbol:String(f.symbol||''),label:String(f.label||''),targetSec};
          try{
            // Never change the user's selected chart interval as a side effect
            // of refresh/position maintenance. Read and preserve the native value.
            const res=String(c.resolution?.()||'');out.resolution=res;
            const liveClock=bstLiveClockSec682();
            // v682: prefer the visible Bubinga server/chart clock. The scanner feed
            // can be stale for tens of minutes even while the chart clock continues.
            const anchor=(Number.isFinite(liveClock)&&liveClock>1000000000)?liveClock:((Number.isFinite(targetSec)&&targetSec>1000000000)?targetSec:nowSec());
            let vr=await readRange(c),edge0=Number(vr?.to),lag0=Number.isFinite(edge0)?anchor-edge0:null;out.beforeLag=lag0;out.anchorSec=anchor;out.liveClockSec=liveClock||0;out.requestTargetSec=targetSec||0;
            // v681: judge recency against the scanner's newest 1-minute candle when
            // available, not the device clock. OTC charts can legitimately differ
            // from local time, while the scanner timestamp identifies the bar that
            // must actually be visible.
            if(!Number.isFinite(edge0)||lag0>120){
              try{c.resetCache?.();out.method+='CACHE>'; }catch(_){}
              try{c.resetData?.();out.method+='RESET>';await wait(1350);}catch(_){}
              try{const sym=String(c.symbol?.()||'');if(sym&&lag0>300&&typeof c.setSymbol==='function'){await Promise.race([Promise.resolve(c.setSymbol(sym,{doNotActivateChart:true})),wait(1600)]);out.method+='RESUB>';await wait(700);}}catch(_){}
            }
            if(typeof c.scrollToRealTime==='function'){try{await Promise.race([Promise.resolve(c.scrollToRealTime()),new Promise((_,rej)=>setTimeout(()=>rej(new Error('RT_TIMEOUT')),2300))]);out.method+='REALTIME>';await wait(420);}catch(_){out.reason='REALTIME_FAIL';}}
            // On the narrow lower charts the newest candle was still effectively
            // pinned to the far-right edge. Use a 16% right margin (matching the
            // user's manually adjusted reference) and do not overwrite it with a
            // tiny bar-based rightOffset afterwards.
            try{const ts=c.getTimeScale?.();if(ts){try{ts.setBarSpacing?.(4.2);out.method+='B4.2>'; }catch(_){}try{ts.usePercentageRightOffset?.().setValue?.(false)}catch(_){}try{ts.setRightOffset?.(6.0);out.method+='RO6>'; }catch(_){}}}catch(_){}
            let rangeApplied=false;
            if(typeof c.setVisibleRange==='function'){
              try{await Promise.race([Promise.resolve(c.setVisibleRange({from:anchor-20*60,to:anchor},{rejectByTimeout:3400})),new Promise((_,rej)=>setTimeout(()=>rej(new Error('RANGE_TIMEOUT')),3350))]);rangeApplied=true;out.method+='LATEST20>';await wait(320);try{c.getTimeScale?.()?.setRightOffset?.(6.0);out.method+='>RO6'}catch(_){};}catch(_){out.reason=out.reason||'RANGE_FAIL';}
            }
            if(!rangeApplied){try{const ts=c.getTimeScale?.();if(ts&&typeof ts.setRightOffset==='function'){ts.setRightOffset(6);out.method+='R6_FALLBACK>';await wait(150);}}catch(_){}}
            vr=await readRange(c);let edge=Number(vr?.to),lag=Number.isFinite(edge)?anchor-edge:null;
            // If still stale against the scanner's latest 1m candle, refresh once
            // more and anchor the visible range directly to that candle.
            if(Number.isFinite(lag)&&lag>120&&Number.isFinite(targetSec)&&targetSec>1000000000){
              try{c.resetCache?.();c.resetData?.();out.method+='RETRY_DATA>';await wait(1500);}catch(_){}
              try{if(typeof c.scrollToRealTime==='function'){await Promise.race([Promise.resolve(c.scrollToRealTime()),wait(1900)]);out.method+='RETRY_RT>';await wait(360);}}catch(_){}
              try{const ts=c.getTimeScale?.();ts?.setBarSpacing?.(4.2);}catch(_){}
              try{if(typeof c.setVisibleRange==='function'){await Promise.race([Promise.resolve(c.setVisibleRange({from:anchor-20*60,to:anchor},{rejectByTimeout:3200})),wait(3500)]);out.method+='CLOCK20>';await wait(320);try{c.getTimeScale?.()?.setRightOffset?.(6.0);out.method+='>RO6'}catch(_){};}}catch(_){}
              vr=await readRange(c);edge=Number(vr?.to);lag=Number.isFinite(edge)?targetSec-edge:null;
            }
            if(vr){const a=Number(vr?.from),b=Number(vr?.to);if(Number.isFinite(a)&&Number.isFinite(b))out.range={from:a,to:b};}
            // v677: API calls can resolve while the visible mobile chart stays parked in the past.
            // When still >2 minutes behind, click TradingView's own visible real-time control once,
            // then re-read the actual visible range before declaring success.
            if(Number.isFinite(lag)&&lag>120){try{const hits=domRealtime();if(hits){out.method+='DOM_RT>';await wait(420);vr=await readRange(c);edge=Number(vr?.to);lag=Number.isFinite(edge)?anchor-edge:null;}}catch(_){}}
            out.afterLag=lag;
            let right=null,spacing=null;try{const ts=c.getTimeScale?.();if(ts){right=Number(ts.rightOffset?.());spacing=Number(ts.barSpacing?.());}}catch(_){}out.timeScale={right:Number.isFinite(right)?right:null,barSpacing:Number.isFinite(spacing)?spacing:null,rightMarginPct:null};
            const price=await bstCompressPriceScale669(c,targetName);out.price=price;
            // Confirm visually useful recency, not merely that an API call resolved.
            // Allow up to 7 minutes because OTC feeds can be a few bars behind.
            out.ok=Number.isFinite(lag)?lag<=120:rangeApplied;
            out.reason=out.ok?'':(out.reason||`STALE_EDGE_${Number.isFinite(lag)?Math.round(lag):'NA'}s`);
          }catch(e){out.reason=String(e&&e.message||e).slice(0,100);}
          final=out;if(out.ok)break;
        }
        results.push(final||{name:targetName,ok:false,reason:'NO_USABLE_FACADE',targetSec,assigned});
      }
    }catch(e){results.push({name:assigned||'?',ok:false,reason:String(e&&e.message||e).slice(0,100)});}
    finally{bstFollowBusy661=false;try{document.documentElement.setAttribute('data-bst-chart-follow-661',JSON.stringify({at:Date.now(),version:'688',assigned,results}));document.dispatchEvent(new Event('bst-chart-follow-result-661'));}catch(_){} }
  }

  document.addEventListener('bst-chart-follow-request-661',()=>{void bstFollow661();});


  // BST 3.1 passive multi-chart adapter. It reuses TradingView's own chart API
  // instead of placing browser-fixed SVG lines over the chart.
  const bst31OwnedLines=new WeakMap(),bst31OwnedSignals=new WeakMap(),bst31OwnedResults=new WeakMap();
  const bst31BarsCache=new WeakMap(),bst31BarsPending=new WeakMap();
  const bst31Norm=s=>String(s||'').normalize('NFKC').replace(/\s+/g,' ').trim().toUpperCase().replace(/\s*\(OTC\)\s*$/i,'');
  function bst31Map(store,chart){let m=store.get(chart);if(!(m instanceof Map)){m=new Map();store.set(chart,m)}return m;}
  async function bst31Candidates(){
    const rows=[];try{for(const f of await bst601StudyCandidates())rows.push(f)}catch(_){}
    // Study and drawing facades can be separate in mobile TradingView. Include
    // drawing-only APIs so historical marks and signal arrows reach the real pane.
    try{for(const f of findDrawingCharts186())rows.push({...f,label:'DRAW:'+String(f.label||'CHART')})}catch(_){}
    // Some frames expose the chart API but no usable TradingView symbol string.
    try{for(const q of bstFindLocalCharts661(true))rows.push({c:q.c,label:'LOCAL:'+q.label,symbol:bstChartName661(q.c),localName:bstLocalName661()})}catch(_){}
    const seen=new Set(),out=[];
    for(const f of rows){try{if(!f?.c||seen.has(f.c))continue;seen.add(f.c);const symbol=String(f.symbol||await bst601ChartSymbol(f.c,f.owner)||bstChartName661(f.c)||''),localName=String(f.localName||bstLocalName661()||'');out.push({...f,symbol,localName});}catch(_){} }
    return out;
  }
  async function bst31TargetCharts(target){
    const all=await bst31Candidates(),t=bst31Norm(target);if(!t)return all;
    // Drawing-only facades must win over study-only wrappers for signal/journal
    // overlays. They may represent the same visible TradingView chart but expose
    // different APIs in Bubinga's mobile frame tree.
    const drawingRank=f=>(typeof f?.c?.createShape==='function'?100:0)+(typeof f?.c?.createMultipointShape==='function'?25:0)+(typeof f?.c?.getTimeScale==='function'?8:0)+(typeof f?.c?.resolution==='function'?4:0);
    const preferDrawing=(a,b)=>drawingRank(b)-drawingRank(a);
    const exact=[];for(const f of all){try{if(bst664SymbolMatch(f.symbol,t)||bst31Norm(f.symbol)===t)exact.push(f)}catch(_){} }
    if(exact.length)return exact.sort(preferDrawing);
    // Resolve anonymous TradingView symbols using the nearest visible title in
    // this chart's parent frame (including major FX pairs such as GBP/JPY).
    const local=[];for(const f of all){try{const n=bst31Norm(f.localName||bstChartName661(f.c)||'');if(n===t||bst664SymbolMatch(n,t))local.push(f)}catch(_){} }
    if(local.length)return local.sort(preferDrawing);
    const frameName=bst31Norm(bstLocalName661());
    if(frameName===t||bst664SymbolMatch(frameName,t))return all.slice().sort(preferDrawing).slice(0,2);
    return [];
  }
  async function bst31BarsForRaw(f){
    try{
      // Keep a valid short export while probing alternate datafeeds. Previously
      // 12-19 real mobile OHLC bars were discarded when the fallback failed.
      let r=await exportFromChart225(f.c,'BST31:'+String(f.label||''));
      let best=r?.ok&&Array.isArray(r.bars)&&r.bars.length>=12?r:null;
      if(!best||best.bars.length<50){
        const df=best?await Promise.race([getBarsDatafeed226(f.c,f.owner,'BST31:'+String(f.label||'')),new Promise(resolve=>setTimeout(()=>resolve({ok:false,reason:'SHORT_EXPORT_FALLBACK_BUDGET'}),900))]):await getBarsDatafeed226(f.c,f.owner,'BST31:'+String(f.label||''));
        if(df?.ok&&Array.isArray(df.bars)&&df.bars.length>=12&&(!best||df.bars.length>best.bars.length))best=df;
        if(!best||best.bars.length<50){
          const deep=typeof deepBars227==='function'?deepBars227(f.c,f.owner):null;
          if(deep?.ok&&Array.isArray(deep.bars)&&deep.bars.length>=12&&(!best||deep.bars.length>best.bars.length))best=deep;
        }
        if(!best)r=df;
      }
      r=best||r;
      if(r?.ok&&Array.isArray(r.bars)&&r.bars.length>=12){
        let resolution='';try{resolution=String(f.c.resolution?.()||r.resolution||'')}catch(_){resolution=String(r.resolution||'')}
        return {ok:true,symbol:String(f.symbol||f.localName||r.symbol||''),resolution,lane:String(r.lane||'TV'),bars:r.bars.slice(-600)};
      }
      return {ok:false,symbol:String(f.symbol||f.localName||''),reason:String(r?.reason||'NO_BARS'),count:Number(r?.bars?.length)||0};
    }catch(e){return {ok:false,symbol:String(f.symbol||''),reason:String(e&&e.message||e).slice(0,120)};
    }
  }
  // TV_CANDLES and LINES can arrive together. Share the same native OHLC read
  // for a short window so mobile devices do not export the chart twice per cycle.
  async function bst31BarsFor(f){
    const chart=f?.c;
    if(!chart||typeof chart!=='object')return bst31BarsForRaw(f);
    const old=bst31BarsCache.get(chart);if(old&&Date.now()-old.at<30000)return old.result;
    const pending=bst31BarsPending.get(chart);if(pending)return pending;
    const job=bst31BarsForRaw(f);bst31BarsPending.set(chart,job);
    try{const result=await job;if(result?.ok)bst31BarsCache.set(chart,{at:Date.now(),result});return result;}
    finally{if(bst31BarsPending.get(chart)===job)bst31BarsPending.delete(chart);}
  }

  // v4.2.0: no fuzzy substring matching for USD/JPY or OTC instruments.
  // A broker-provided numerical ID is accepted only when exactly equal to the
  // ID of the verified history, and price/time anchors must still match.
  function bst420SameJournalAsset(actual,mark){
    const s=String(actual||'').normalize('NFKC').toUpperCase().trim();
    const id=String(mark?.assetId||'').trim();
    const numeric=s.match(/^(\d{1,7})(?:@UUID-[A-Z0-9_-]+)?(?:@(TURBO|BINARY|OTC))?$/i);
    if(numeric&&id&&numeric[1]===id)return true;
    const pair=x=>{
      let a=String(x||'').normalize('NFKC').toUpperCase().trim().replace(/^[A-Z0-9_.-]+:(?=[A-Z]{3})/,'');
      a=a.replace(/\s*[·•|:]\s*(?:1|3|5)\s*(?:M|MIN)?$/,'').replace(/\s+/g,' ');
      const m=a.match(/^([A-Z]{3})\s*[\/_-]?\s*([A-Z]{3})(?:\s*\(OTC\)|\s+OTC)?$/);
      return m&&['USD','JPY','EUR','GBP','AUD','NZD','CAD','CHF','SGD','HKD','CNH','SEK','NOK','MXN','ZAR'].includes(m[1])&&['USD','JPY','EUR','GBP','AUD','NZD','CAD','CHF','SGD','HKD','CNH','SEK','NOK','MXN','ZAR'].includes(m[2])?m[1]+'/'+m[2]+(/OTC\s*\)?$/.test(a)?' (OTC)':''):'';
    };
    const requested=pair(mark?.symbol),shown=pair(s);
    if(requested)return requested===shown; // also protects OTC/non-OTC
    if(shown)return false;
    return bst664SymbolMatch(s,String(mark?.symbol||''));
  }
  const journalShapes=new WeakMap();
  async function drawJournal(chart,row,items){
    const owned=bst31Map(journalShapes,chart), wanted=new Set();
    if(typeof chart.createShape!=='function'){for(const key of [...owned.keys()])await bst31RemoveOwned(chart,journalShapes,key);return;}
    const symbol=bst31Norm(row.symbol);
    const bars=(row.bars||[]).map(bst3317NormBar).filter(b=>b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite));
    const byTime=new Map(bars.map(b=>[b.t,b]));
    const resolution=String(row.resolution||'');
    const barSeconds=bst3335ResolutionSeconds(resolution,bars);
    const oneMinute=barSeconds===60;
    const streamFor=(m)=>{
      const raw=[...(Array.isArray(m.verify)?m.verify:[]),m.proofOhlc,m.entryOhlc,m.endOhlc].filter(Boolean);
      const seen=new Set(),sample=raw.map(bst3317NormBar).filter(b=>b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&!seen.has(b.t)&&seen.add(b.t)).sort((a,b)=>a.t-b.t).slice(-80);
      if(sample.length<5||bars.length<5)return {ok:false,offset:0,quality:Infinity,matches:0};
      const cal=bst3317CalibrateOffset(sample,bars);
      return {ok:!!cal?.ok&&Number(cal.matches)>=4&&Number(cal.quality)<=1.55,offset:Number(cal?.offset)||0,quality:Number(cal?.quality),matches:Number(cal?.matches)||0};
    };
    const nearVerifiedBar=(time,reference,offset)=>{
      if(!reference)return null;
      const mapped=Number(time)+Number(offset||0);
      const candidates=bars.filter(b=>Math.abs(b.t-mapped)<=8);
      const good=candidates.map(b=>({bar:b,score:bst3310OhlcScore({resultOpen:reference.o,resultHigh:reference.h,resultLow:reference.l,resultClose:reference.c},b)}))
        .filter(x=>Number.isFinite(x.score)&&x.score<=1.25).sort((a,b)=>a.score-b.score);
      if(good.length===1)return good[0].bar;
      if(good.length>1&&good[1].score-good[0].score>=0.30)return good[0].bar;
      return null;
    };
    for(const m of items){
      if(!bst420SameJournalAsset(row.symbol,m))continue;
      // Use OHLC calibration on 1m charts. On 10s/5m (etc.), map the event
      // timestamp into the native candle interval instead of comparing unlike OHLC aggregates.
      if(!Number.isFinite(barSeconds)||barSeconds<5||barSeconds>3600||!['HIGH','LOW'].includes(m.dir))continue;
      const proof=byTime.get(m.entry-60);
      const proofGap=proof&&Number.isFinite(m.proof)?Math.abs(proof.c-m.proof):Infinity;
      const proofTolerance=proof?Math.max(Math.abs(Number(m.proof)||0)*1e-7,Math.abs(proof.h-proof.l)*.035,1e-9):0;
      const proofAligned=!!proof&&Number.isFinite(m.proof)&&proofGap<=proofTolerance;
      const stream=oneMinute?streamFor(m):{ok:false,offset:0,quality:Infinity,matches:0},aligned=stream.ok;
      // 1m needs price/sequence proof; other supported intraday intervals are
      // located by candle time after the selected chart's symbol is verified.
      if(oneMinute&&!proofAligned&&!aligned)continue;
      const arrow=m.kind==='reference'?(m.dir==='HIGH'?'△':'▽'):(m.dir==='HIGH'?'▲':'▼');
      for(const [time,glyph,reference] of [[m.entry,arrow,m.entryOhlc]]){
        if(!['△','▽','▲','▼'].includes(glyph))continue;
        const label=glyph;
        const key=[String(m.assetId||symbol),symbol,m.kind||'signal',time,label,m.entry,m.end].join('|');
        wanted.add(key);
        // Use native OHLC at the mapped candle. If the native timestamp is shifted,
        // map only when a unique candle matches the stored source OHLC sequence.
        let b=byTime.get(Number(time))||null;
        if(oneMinute){
          if(!b&&aligned)b=nearVerifiedBar(time,reference,stream.offset);
          if(b&&reference){
            const score=bst3310OhlcScore({resultOpen:reference.o,resultHigh:reference.h,resultLow:reference.l,resultClose:reference.c},b);
            if(Number.isFinite(score)&&score>1.65)b=null;
          }
          if(!b&&proofAligned&&reference)b=nearVerifiedBar(time,reference,0);
        }else{
          const eventTime=Number(time);
          const intervalHits=bars.filter(q=>q.t<=eventTime+1&&eventTime<q.t+barSeconds+1);
          b=intervalHits.length===1?intervalHits[0]:null;
        }
        if(!b)continue;
        if(owned.has(key)&&await bst3324OwnedSignalExists(chart,owned.get(key).id))continue;
        const above=m.dir==='LOW'?glyph==='▲'||glyph==='▼'||glyph==='△'||glyph==='▽':false;
        const pad=Math.max((b.h-b.l)*.25,Math.abs(b.c)*.00001);
        const color=m.kind==='past'?'#be9aff':glyph==='▲'||glyph==='△'?'#63e9ae':'#ff8493';
        try{
          const id=await chart.createShape({time:b.t,price:above?b.h+pad:b.l-pad},{shape:'text',text:label,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:{color,textcolor:color,fontsize:16,bold:true}});
          if(id!=null)owned.set(key,{id});
        }catch(_){ }
      }
    }
    for(const key of [...owned.keys()])if(!wanted.has(key))await bst31RemoveOwned(chart,journalShapes,key);
    return {shapes:owned.size,matched:[...wanted].length,received:items.length,resolution,oneMinute,barSeconds,mappingMode:oneMinute?'OHLC_SEQUENCE':'TIME_INTERVAL'};
  }

  // v4.5.28: Bubinga's current mobile terminal uses TradingView Lightweight
  // Charts (the visible DOM root is .tv-lightweight-charts with stacked canvas
  // layers), not the Advanced Charts createStudy/createShape facade. Discover
  // the real Lightweight Charts API through Vue component instances and render
  // EMA/BB plus journal markers as owned native series.
  const bstLwOwned=new WeakMap();
  let bstLwDiscoveryCache=null,bstLwDiscoveryAt=0;
  function bstLwVisibleRoots540(){
    const out=[];
    try{for(const root of document.querySelectorAll('.tv-lightweight-charts')){
      const r=root.getBoundingClientRect();if(r.width<=120||r.height<=100||r.right<=0||r.bottom<=0||r.left>=(window.innerWidth||0)||r.top>=(window.innerHeight||0))continue;
      let visible=true;
      for(let e=root,n=0;e&&n<9;e=e.parentElement,n++){
        const cs=getComputedStyle(e);
        if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity||1)<=.05){visible=false;break;}
      }
      if(visible)out.push(root);
    }}catch(_){}
    return out;
  }
  function bstLwPush(queue,seen,value,label,depth=0,root=null){
    try{if(!value||(typeof value!=='object'&&typeof value!=='function')||depth>7)return;
      if(seen.has(value)){
        const prior=queue.find(x=>x.value===value);
        if(prior&&!prior.root&&root)prior.root=root;
        return;
      }
      seen.add(value);queue.push({value,label,depth,root});
    }catch(_){}
  }
  function bstLwDiscover(force=false){
    if(!force&&bstLwDiscoveryCache&&Date.now()-bstLwDiscoveryAt<20000&&bstLwDiscoveryCache.charts.every(x=>x.root?.isConnected!==false))return bstLwDiscoveryCache;
    const out=[],seen=new Set(),queue=[],roots=bstLwVisibleRoots540(),seeds=[];
    try{
      const selector='.tv-lightweight-charts,.mwc-chart-wrapper,.mwc-chart-plot,.chart-plot,.chart-plot-main,canvas';
      for(const el of document.querySelectorAll(selector)){
        const ownerRoot=roots.find(root=>root===el||root.contains(el))||null;
        let n=el,depth=0;
        while(n&&depth++<7){
          if(ownerRoot){
            try{if(n.__vueParentComponent)seeds.push({v:n.__vueParentComponent,label:'VUE:'+String(n.className?.baseVal||n.className||n.tagName),root:ownerRoot})}catch(_){}
            try{if(n.__vue__?.$)seeds.push({v:n.__vue__.$,label:'VUE2',root:ownerRoot})}catch(_){}
          }
          n=n.parentElement;
        }
      }
    }catch(_){}
    // Vue seeds are queued before globals so a shared API object inherits the
    // closest visible chart root rather than an unscoped window reference.
    for(const x of seeds)bstLwPush(queue,seen,x.v,x.label,0,x.root);
    try{const w=window;for(const k of ['LightweightCharts','tvWidget','widget','chartWidget','tradingViewWidget']){try{bstLwPush(queue,seen,w[k],'WIN:'+k,0,null)}catch(_){}}}catch(_){}
    const hot=['setupState','ctx','proxy','exposed','refs','data','subTree','vnode','component','parent','root','chart','chartApi','api','widget','chartWidget','model','chartModel','mainSeries','candleSeries','series','value','_value','current'];
    let scanned=0;
    while(queue.length&&scanned++<2600){
      const {value:v,label,depth,root}=queue.shift();
      try{
        const ts=typeof v.timeScale==='function'?v.timeScale():null;
        if(ts&&typeof ts.timeToCoordinate==='function'&&(typeof v.addLineSeries==='function'||typeof v.addSeries==='function')&&typeof v.removeSeries==='function'){
          const prior=out.find(x=>x.chart===v);
          if(prior){if(!prior.root&&root)prior.root=root;}
          else out.push({chart:v,root:root||null,label,version:typeof v.addLineSeries==='function'?'v4-api':'v5-api'});
        }
      }catch(_){}
      if(depth>=7)continue;
      const keys=[];for(const k of hot)keys.push(k);
      try{for(const k of Reflect.ownKeys(v).slice(0,100))if(typeof k==='string'&&!keys.includes(k))keys.push(k)}catch(_){}
      for(const k of keys.slice(0,115)){let q;try{q=v[k]}catch(_){continue}if(!q||(typeof q!=='object'&&typeof q!=='function'))continue;bstLwPush(queue,seen,q,label+'.'+String(k),depth+1,root)}
    }
    // A single visible plot is unambiguous even when the chart API is exposed
    // only from a window-level wrapper. With several plots, require the Vue-root
    // association above and never assign one chart API to every instrument.
    if(roots.length===1)for(const q of out)if(!q.root)q.root=roots[0];
    bstLwDiscoveryCache={charts:out,roots:roots.length,scanned};bstLwDiscoveryAt=Date.now();return bstLwDiscoveryCache;
  }
  // v4.6.8: prefer the candle series' own OHLC data when Bubinga exposes it.
  // This gives the overlays the same history and timestamps as the visible chart.
  function bstLwNativeSeriesBars540(chart,root){
    try{
      const queue=[],seen=new Set(),candidates=[];
      const push=(v,label,depth=0)=>{
        if(!v||(typeof v!=='object'&&typeof v!=='function')||seen.has(v)||depth>6)return;
        seen.add(v);queue.push({v,label,depth});
      };
      push(chart,'CHART',0);
      push(root,'ROOT',0);
      for(let e=root,n=0;e&&n<8;e=e.parentElement,n++){
        try{push(e.__vueParentComponent,'VUE:'+n,0)}catch(_){}
        try{push(e.__vue__?.$,'VUE2:'+n,0)}catch(_){}
      }
      try{
        const panes=chart?.panes?.();
        for(const pane of Array.isArray(panes)?panes:[]){
          push(pane,'PANE',1);
          try{for(const s of pane?.getSeries?.()||[])push(s,'PANE.SERIES',2)}catch(_){}
        }
      }catch(_){}
      const timeValue=t=>{
        if(t&&typeof t==='object'&&Number.isFinite(Number(t.year))&&Number.isFinite(Number(t.month))&&Number.isFinite(Number(t.day))){
          return Date.UTC(Number(t.year),Number(t.month)-1,Number(t.day));
        }
        if(t&&typeof t==='object')t=t.timestamp??t.time??t.value;
        return Number(t);
      };
      const parseRows=(raw,label,typeHint='')=>{
        if(!Array.isArray(raw)||raw.length<12)return;
        const out=[],seenTimes=new Set();
        for(const q of raw){
          if(!q||typeof q!=='object')continue;
          const t=timeValue(q.time??q.t??q.timestamp),o=Number(q.open??q.o),h=Number(q.high??q.h),l=Number(q.low??q.l),cl=Number(q.close??q.c);
          if(![t,o,h,l,cl].every(Number.isFinite)||o<=0||h<=0||l<=0||cl<=0||h<l)continue;
          const b=bst3317NormBar({t,o,h,l,c:cl,v:q.volume??q.v});
          if(!b||seenTimes.has(b.t))continue;
          seenTimes.add(b.t);out.push(b);
        }
        out.sort((a,b)=>a.t-b.t);
        if(out.length<12)return;
        const gaps=[];for(let i=1;i<out.length;i++){const d=out[i].t-out[i-1].t;if(d>=5&&d<=86400)gaps.push(d);}
        if(gaps.length<Math.min(5,out.length-1))return;
        const hint=/candle|candlestick|ohlc|bar/i.test(typeHint+' '+label)?500:0;
        candidates.push({bars:out.slice(-900),label,typeHint,score:out.length*10+hint});
      };
      let scanned=0;
      while(queue.length&&scanned++<1300){
        const {v,label,depth}=queue.shift();
        let typeHint='';
        try{typeHint=String(v.seriesType?.()||v.seriesType||v.type||v._type||'')}catch(_){}
        let raw=null;
        try{if(typeof v.data==='function'&&v.data.length===0)raw=v.data()}catch(_){}
        if(Array.isArray(raw))parseRows(raw,label+'.data()',typeHint);
        for(const key of ['data','_data','bars','_bars','rows','_rows','points','_points','items']){
          try{const q=v[key];if(Array.isArray(q))parseRows(q,label+'.'+key,typeHint)}catch(_){}
        }
        if(depth>=6)continue;
        const hot=['setupState','ctx','proxy','exposed','refs','data','subTree','vnode','component','parent','root','chart','chartApi','api','widget','chartWidget','model','chartModel','mainSeries','candleSeries','series','serieses','sources','dataSources','value','_value','current','_private__model'];
        let keys=hot.slice();
        try{for(const k of Reflect.ownKeys(v).slice(0,90))if(typeof k==='string'&&!keys.includes(k))keys.push(k)}catch(_){}
        for(const k of keys.slice(0,105)){
          let q;try{q=v[k]}catch(_){continue}
          if(!q||(typeof q!=='object'&&typeof q!=='function'))continue;
          if(Array.isArray(q)){parseRows(q,label+'.'+String(k),typeHint);if(q.length>40)continue;}
          push(q,label+'.'+String(k),depth+1);
        }
      }
      if(!candidates.length)return {ok:false,reason:'NATIVE_CANDLE_SERIES_NOT_EXPOSED',scanned};
      let quoteClose=NaN;
      for(let e=root,n=0;e&&n<10;e=e.parentElement,n++){
        const tx=String(e.innerText||e.textContent||'');
        const m=tx.match(/\\bC\\s*([-+]?\\d[\\d,]*(?:\\.\\d+)?)/i);
        if(m){quoteClose=Number(m[1].replace(/,/g,''));break;}
      }
      const scoreCandidate=q=>{
        const tail=q.bars.slice(-4),last=q.bars.at(-1);
        let liveMatch=false,gap=Infinity;
        if(Number.isFinite(quoteClose)&&last){
          const range=Math.max(1e-9,...tail.map(b=>b.h-b.l));
          const tol=Math.max(Math.abs(quoteClose)*.00003,range*1.6,1e-8);
          gap=Math.min(...tail.map(b=>Math.abs(b.c-quoteClose)));
          liveMatch=gap<=tol;
        }else liveMatch=true;
        return {...q,liveMatch,quoteGap:Number.isFinite(gap)?gap:null,rank:q.score+(liveMatch?100000:0)};
      };
      const ranked=candidates.map(scoreCandidate).filter(q=>q.liveMatch).sort((a,b)=>b.rank-a.rank);
      if(!ranked.length)return {ok:false,reason:'NATIVE_CANDLE_PRICE_NOT_VERIFIED',candidates:candidates.length,quoteClose};
      const best=ranked[0];
      return {ok:true,bars:best.bars,label:best.label,seriesType:best.typeHint,count:best.bars.length,quoteClose,quoteGap:best.quoteGap,candidates:candidates.length,scanned};
    }catch(e){return {ok:false,reason:'NATIVE_CANDLE_READ_ERROR',detail:String(e?.message||e).slice(0,120)}}
  }
  function bstLwSetOwnedVisible540(chart,visible){
    try{
      const state=bstLwOwned.get(chart);if(!state)return 0;let changed=0;
      for(const series of Object.values(state.series||{})){
        try{if(typeof series?.applyOptions==='function'){series.applyOptions({visible:!!visible});changed++;}}catch(_){}
      }
      try{if(!visible)state.markerPlugin?.setMarkers?.([])}catch(_){}
      if(!visible){state.markerApplied=false;state.lastMarkerSignature='';}
      return changed;
    }catch(_){return 0}
  }
  function bstLwSetFoundOwnedVisible540(found,visible){
    let changed=0;
    for(const item of found?.charts||[])if(item?.chart)changed+=bstLwSetOwnedVisible540(item.chart,visible);
    return changed;
  }
  async function bstLwClearOwned(chart){
    try{const state=bstLwOwned.get(chart);if(!state)return 0;let removed=0;
      for(const series of Object.values(state.series||{})){try{series?.setMarkers?.([])}catch(_){}try{if(series&&typeof chart.removeSeries==='function'){chart.removeSeries(series);removed++}}catch(_){}}
      try{state.markerPlugin?.setMarkers?.([])}catch(_){}bstLwOwned.delete(chart);return removed;
    }catch(_){return 0}
  }
  function bstLwLineSeries(chart,options){
    try{if(typeof chart.addLineSeries==='function')return chart.addLineSeries(options)}catch(_){}
    try{const lib=window.LightweightCharts;if(typeof chart.addSeries==='function'&&lib?.LineSeries)return chart.addSeries(lib.LineSeries,options)}catch(_){}
    return null;
  }
  function bstLwNormalizeBars(rows){
    const out=[],seen=new Set();for(const row of (Array.isArray(rows)?rows:[])){
      const b=bst3317NormBar(row);if(!b||![b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)||b.h<b.l||seen.has(b.t))continue;seen.add(b.t);out.push(b);
    }
    return out.sort((a,b)=>a.t-b.t).slice(-900);
  }
  function bstLwAggregate(bars,seconds){
    if(!Number.isFinite(seconds)||seconds<5)return bars;
    const map=new Map();for(const b of bars){const t=Math.floor(b.t/seconds)*seconds;let x=map.get(t);if(!x){x={t,o:b.o,h:b.h,l:b.l,c:b.c,v:Number.isFinite(Number(b.v))?Number(b.v):0};map.set(t,x)}else{x.h=Math.max(x.h,b.h);x.l=Math.min(x.l,b.l);x.c=b.c;x.v+=Number.isFinite(Number(b.v))?Number(b.v):0}}
    return [...map.values()].sort((a,b)=>a.t-b.t);
  }
  function bstLwIndicators(bars,endAt=null){
    // Calculate from all available history and retain up to 500 points.
    // Before a full period exists, emit a clearly flagged partial-window average
    // so the long-MA guide remains visible on short histories and tight viewports.
    const rows=Array.isArray(bars)?bars:[];
    const out={ema9:[],ema20:[],sma100:[],sma200:[],bbUpper:[],bbMid:[],bbLower:[]};
    const last=Number.isInteger(endAt)?Math.min(rows.length-1,Math.max(-1,endAt)):rows.length-1;
    const first=Math.max(0,last-499);
    const ema=(period)=>{
      const a=[];if(!rows.length||last<0)return a;
      const k=2/(period+1);let v=rows[0].c;
      for(let i=0;i<=last;i++){
        const c=Number(rows[i]?.c);if(!Number.isFinite(c))continue;
        v=i?v+(c-v)*k:c;
        if(i>=period-1&&i>=first)a.push({time:rows[i].t,value:v});
      }
      return a;
    };
    out.ema9=ema(9);out.ema20=ema(20);
    // Compute each long MA from the complete available history, not from the
    // visible chart window. A real SMA100/SMA200 is emitted only after its
    // complete period exists; the chart viewport is handled by Lightweight
    // Charts itself, so zooming below 100 visible candles cannot hide the line.
    const sma=(period)=>{const a=[];if(!rows.length||last<period-1)return a;let sum=0;for(let i=0;i<=last;i++){const c=Number(rows[i]?.c);if(!Number.isFinite(c))return [];sum+=c;if(i>=period)sum-=Number(rows[i-period]?.c);if(i>=period-1&&i>=first)a.push({time:rows[i].t,value:sum/period});}return a;};
    out.sma100=sma(100);out.sma200=sma(200);
    let sum=0,sumSq=0;const win=[];
    for(let i=0;i<=last;i++){
      const close=Number(rows[i]?.c);if(!Number.isFinite(close))continue;
      win.push(close);sum+=close;sumSq+=close*close;
      if(win.length>20){const old=win.shift();sum-=old;sumSq-=old*old;}
      if(win.length===20&&i>=first){
        const mean=sum/20,variance=Math.max(0,sumSq/20-mean*mean),sd=Math.sqrt(variance),time=rows[i].t;
        out.bbUpper.push({time,value:mean+2*sd});out.bbMid.push({time,value:mean});out.bbLower.push({time,value:mean-2*sd});
      }
    }
    return out;
  }
  function bstLwTime(value){let n=Number(value);if(!Number.isFinite(n))return NaN;if(n>1e12)n/=1000;return Math.floor(n)}
  function bstLwInterval(root,bars,fallback){
    try{let e=root;for(let i=0;e&&i<8;i++,e=e.parentElement){const t=String(e.innerText||e.textContent||'');const m=t.match(/(?:^|\s)(\d{1,3})\s*(秒|s|分|min|m)(?:\s|$)/i);if(m){const n=Number(m[1]);return /秒|s/i.test(m[2])?n:n*60;}}}catch(_){}
    const gaps=[];for(let i=1;i<bars.length;i++){const d=bars[i].t-bars[i-1].t;if(d>=5&&d<=3600)gaps.push(d)}if(gaps.length){gaps.sort((a,b)=>a-b);return gaps[Math.floor(gaps.length/2)]}return Number(fallback)||60;
  }
  function bstLwAddOrUpdate(chart,state,key,options,data){
    let series=state.series[key],created=false;if(!series){series=bstLwLineSeries(chart,options);if(series){state.series[key]=series;created=true;}}
    if(!series||typeof series.setData!=='function')return false;
    try{
      const previous=created?null:state.dataCache?.[key];
      if(Array.isArray(previous)&&previous.length&&Array.isArray(data)&&data.length){
        let firstDiff=-1;
        const common=Math.min(previous.length,data.length);
        for(let i=0;i<common;i++){
          const a=previous[i],b=data[i];
          if(a.time!==b.time||a.value!==b.value){firstDiff=i;break;}
        }
        if(firstDiff<0&&previous.length===data.length)return true;
        if(firstDiff<0&&data.length===previous.length+1)firstDiff=previous.length;
        const tailOnly=(firstDiff===data.length-1&&previous.length===data.length)||
          (firstDiff===previous.length&&data.length===previous.length+1);
        if(tailOnly&&typeof series.update==='function'){
          series.update(data[data.length-1]);
          if(!state.dataCache)state.dataCache={};state.dataCache[key]=data;
          return true;
        }
      }
      series.setData(data);
      if(!state.dataCache)state.dataCache={};state.dataCache[key]=data;
      return true;
    }catch(_){return false}
  }
  function bstLwPriceTimeIndex(bars,start,end,time,priceHint,priceField,interval){
    const t=bstLwTime(time);if(!Number.isFinite(t)||!Array.isArray(bars)||!bars.length)return -1;
    start=Math.max(0,Number(start)||0);end=Math.min(bars.length-1,Number.isFinite(Number(end))?Number(end):bars.length-1);if(start>end)return -1;
    let lo=start,hi=end+1;while(lo<hi){const mid=(lo+hi)>>1;if(bars[mid].t<t)lo=mid+1;else hi=mid;}
    const nearLive=t>=bars[end].t-interval*3,hasPrice=Number.isFinite(Number(priceHint));let best=-1,score=Infinity;
    for(let j=Math.max(start,lo-2);j<Math.min(end+1,lo+3);j++){
      const b=bars[j],dt=Math.abs(b.t-t);if(dt>interval*(nearLive?1.05:.56))continue;
      let priceGap=0,priceTol=Infinity;
      if(hasPrice){priceGap=Math.abs(Number(priceHint)-Number(b[priceField||'c']));priceTol=Math.max(Math.abs(b.h-b.l)*1.35,Math.abs(Number(priceHint))*.000003,1e-8);}
      if(dt>interval*.55&&(!nearLive||!hasPrice||priceGap>priceTol*1.6))continue;
      const value=dt/Math.max(1,interval)+(hasPrice?Math.min(5,priceGap/Math.max(priceTol,1e-12))*.16:0);
      if(value<score){score=value;best=j;}
    }
    return best;
  }
  function bstLwMakeMarkers(items,bars,interval){
    const ordered=Array.isArray(bars)?bars:[];
    const groups=new Map();
    const nearestTime=(t,priceHint,priceField)=>{
      const sec=bstLwTime(t);if(!Number.isFinite(sec)||!ordered.length)return NaN;
      const last=ordered[ordered.length-1].t,nearLive=sec>=last-interval*3;
      let lo=0,hi=ordered.length;
      while(lo<hi){const mid=(lo+hi)>>1;if(ordered[mid].t<sec)lo=mid+1;else hi=mid;}
      const candidates=[];for(let i=Math.max(0,lo-3);i<Math.min(ordered.length,lo+3);i++){
        const b=ordered[i],dt=Math.abs(b.t-sec),timeTol=nearLive?interval*1.05:interval*.55;
        if(dt>timeTol)continue;
        let priceGap=0,priceTol=Infinity,hasPrice=Number.isFinite(Number(priceHint));
        if(hasPrice){const expected=Number(priceHint),actual=Number(b[priceField||'c']);
          if(Number.isFinite(actual)){priceGap=Math.abs(expected-actual);priceTol=Math.max(Math.abs(b.h-b.l)*1.35,Math.abs(expected)*.000003,1e-8);}
          else hasPrice=false;
        }
        // Only stretch the time tolerance for the live edge when the event's
        // recorded entry/exit price corroborates the candidate candle.
        if(dt>interval*.55&&(!hasPrice||priceGap>priceTol*1.6))continue;
        const score=dt/Math.max(1,interval)+(hasPrice?Math.min(5,priceGap/Math.max(priceTol,1e-12))*.16:0);
        candidates.push({time:b.t,score,dt,priceGap});
      }
      candidates.sort((a,b)=>a.score-b.score);
      return candidates.length?candidates[0].time:NaN;
    };
    const add=(time,item)=>{
      if(!Number.isFinite(time))return;
      const old=groups.get(time);
      // A settled outcome replaces the entry arrow on the same candle.
      if(old&&old.kind==='result'&&item.kind!=='result')return;
      if(old&&item.kind==='result'){groups.set(time,{time,...item});return}
      // A current live signal must win over an older journal/monitor arrow
      // mapped to the same candle. Otherwise the latest direction can be
      // silently hidden by whichever historical mark happened to arrive first.
      if(old&&item.sourceKind==='live'&&old.sourceKind!=='live'){
        groups.set(time,{time,...item});return;
      }
      if(!old)groups.set(time,{time,...item});
    };
    for(const m of (Array.isArray(items)?items:[])){
      const dir=String(m?.dir||'').toUpperCase();if(!['HIGH','LOW'].includes(dir))continue;
      // Result circles are deliberately disabled: keep only direction arrows.
      if(['○','×','△'].includes(String(m.result||'')))continue;
      const price=m.entryPrice??m.entryOhlc?.o??m.entryOhlc?.open??m.price;
      const t=nearestTime(m.entry,price,'o');
      const video=m.kind==='STLR'||m.kind==='ZONE',score=Number(m.prob),scoreText=video&&Number.isFinite(score)?Math.round(score)+'%':'';
      const glyph=dir==='HIGH'?'▲':'▼',prefix=m.kind==='ZONE'?'CZ':'ST';
      const live=m.kind==='live';
      add(t,{kind:'signal',sourceKind:String(m.kind||''),position:dir==='HIGH'?'belowBar':'aboveBar',
        color:dir==='HIGH'?'#18F0A3':'#FF7189',shape:dir==='HIGH'?'arrowUp':'arrowDown',
        text:live?('NOW '+glyph):(video?(prefix+glyph+(scoreText?' '+scoreText:'')):glyph)});
    }
    return [...groups.values()].sort((a,b)=>a.time-b.time)
      .map(g=>({time:g.time,position:g.position,color:g.color,shape:g.shape,text:g.text})).slice(-60);
  }
  // v4.5.28 fallback: some Bubinga mobile builds do not expose the
  // Lightweight Charts API through Vue. In that case draw an extension-owned
  // SVG overlay over the real candle canvas, calibrated from its rendered
  // candle pixels and the matching OHLC stream. Never guess a price scale.
  const bstLwRasterSvgByRoot=new WeakMap(),bstLwRasterCanvasByRoot=new WeakMap(),bstLwRasterPixelCache=new WeakMap(),bstLwRasterRenderCache=new WeakMap();
  function bstLwRasterColumnsFromPixels(w,h,data){
    const cols=[];
    for(let x=0;x<w;x++){
      let n=0,y0=h,y1=0,bull=0,bear=0;const ys=[],upYs=[],downYs=[];
      for(let y=0;y<h;y+=2){
        const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];if(a<90)continue;
        const up=g>65&&g-r>22&&g>r*1.16&&g>b*.78;
        const dn=r>70&&r-g>22&&r>g*1.16&&r>b*1.04;
        if(!up&&!dn)continue;
        n++;ys.push(y);if(y<y0)y0=y;if(y>y1)y1=y;
        if(up){bull++;upYs.push(y)}else{bear++;downYs.push(y)}
      }
      if(n>=3&&y1-y0>=5)cols.push({x,y0,y1,n,bull,bear,ys,upYs,downYs});
    }
    const groups=[];let cur=null;
    const flush=()=>{
      if(!cur)return;
      const width=cur.x1-cur.x0+1;
      // A mobile candle normally occupies one narrow horizontal band. Wider
      // colour blocks are often two adjacent candles merged through their wicks;
      // reject them instead of inventing a single close price for both.
      if(width<=20&&cur.n>=6&&cur.y1-cur.y0>=5){
        const hist=new Map(),upHist=new Map(),downHist=new Map();
        for(const c of cur.columns){
          for(const y of c.ys)hist.set(y,(hist.get(y)||0)+1);
          for(const y of c.upYs)upHist.set(y,(upHist.get(y)||0)+1);
          for(const y of c.downYs)downHist.set(y,(downHist.get(y)||0)+1);
        }
        const threshold=Math.max(2,Math.ceil(width*.55));
        const rows=[...hist.entries()].filter(([,count])=>count>=threshold).map(([y])=>y).sort((a,b)=>a-b);
        // Keep the strongest continuous body band. Two similarly strong bands
        // indicate merged candle bodies and are not safe close-price anchors.
        const runs=[];let run=null;
        for(const y of rows){
          if(!run||y-run.last>2){if(run)runs.push(run);run={first:y,last:y,mass:hist.get(y)||0,count:1}}
          else{run.last=y;run.mass+=hist.get(y)||0;run.count++}
        }
        if(run)runs.push(run);
        runs.sort((a,b)=>b.mass-a.mass);
        const best=runs[0],second=runs[1];
        const ambiguous=!!(best&&second&&second.mass>=best.mass*.42&&second.count>=2);
        if(best&&best.count>=2&&!ambiguous){
          cur.bodyY0=best.first;cur.bodyY1=best.last;cur.bodyMode='BODY';
          const bodyUp=[...upHist.entries()].reduce((a,[y,n])=>a+(y>=best.first&&y<=best.last?n:0),0);
          const bodyDown=[...downHist.entries()].reduce((a,[y,n])=>a+(y>=best.first&&y<=best.last?n:0),0);
          cur.bodyDir=bodyUp>=bodyDown?'HIGH':'LOW';
          cur.bodyStrength=Math.min(1,best.mass/(Math.max(1,cur.columns.length*best.count)));
        }else{
          cur.bodyY0=cur.y0;cur.bodyY1=cur.y1;cur.bodyMode=ambiguous?'AMBIGUOUS':'WICK';cur.bodyDir=cur.bull>=cur.bear?'HIGH':'LOW';cur.bodyStrength=0;
        }
        cur.cx=cur.wx/Math.max(1,cur.n);cur.dir=cur.bodyMode==='BODY'?cur.bodyDir:(cur.bull>=cur.bear?'HIGH':'LOW');
        cur.width=width;groups.push(cur);
      }
      cur=null;
    };
    for(const q of cols){
      // Permit at most one missing antialias column inside one candle. A wider
      // gap is much more likely to be the space between neighbouring candles.
      if(!cur||q.x-cur.x1>2){flush();cur={x0:q.x,x1:q.x,y0:q.y0,y1:q.y1,n:q.n,wx:q.x*q.n,bull:q.bull,bear:q.bear,columns:[q]}}
      else{cur.x1=q.x;cur.y0=Math.min(cur.y0,q.y0);cur.y1=Math.max(cur.y1,q.y1);cur.n+=q.n;cur.wx+=q.x*q.n;cur.bull+=q.bull;cur.bear+=q.bear;cur.columns.push(q)}
    }
    flush();
    return groups.filter((g,i,a)=>g.y1-g.y0>=5&&(!i||g.cx-a[i-1].cx>=3)).slice(-180);
  }
  function bstLwRasterFitWindow(bars,groups){
    if(!Array.isArray(bars)||!Array.isArray(groups)||groups.length<5||bars.length<groups.length)return null;
    // Search the full retained OHLC history, not only the last 24 candles.
    // This is essential when the user scrolls the native chart back to an older
    // signal. The previous tail-only search could never align those pixels.
    let best=null;const n=groups.length;
    for(let start=0;start<=bars.length-n;start++){
      const end=start+n-1,pairs=[];let directionMatches=0,directionKnown=0;
      for(let i=0;i<n;i++){
        const b=bars[start+i],g=groups[i];if(!b||![b.h,b.l,b.o,b.c].every(Number.isFinite)||g.y1<=g.y0)continue;
        // Use body prices only when the pixel row-occupancy detector could
        // distinguish the filled body from thin same-color wicks. Otherwise
        // compare the full colored extent against high/low. Higher prices map
        // to smaller screen Y in both cases.
        const bodyDetected=g.bodyMode==='BODY'&&Number.isFinite(g.bodyY0)&&Number.isFinite(g.bodyY1);
        const topPrice=bodyDetected?Math.max(b.o,b.c):b.h;
        const bottomPrice=bodyDetected?Math.min(b.o,b.c):b.l;
        const topPixel=bodyDetected?g.bodyY0:g.y0;
        const bottomPixel=bodyDetected?g.bodyY1:g.y1;
        pairs.push([topPrice,topPixel],[bottomPrice,bottomPixel]);
        if(g.dir==='HIGH'||g.dir==='LOW'){
          directionKnown++;
          if((b.c>=b.o?'HIGH':'LOW')===g.dir)directionMatches++;
        }
      }
      if(pairs.length<10)continue;
      const mx=pairs.reduce((a,p)=>a+p[0],0)/pairs.length,my=pairs.reduce((a,p)=>a+p[1],0)/pairs.length;
      let cov=0,vx=0,vy=0;for(const [x,y] of pairs){cov+=(x-mx)*(y-my);vx+=(x-mx)**2;vy+=(y-my)**2}
      if(vx<=0||vy<=0)continue;const slope=cov/vx,intercept=my-slope*mx;if(!(slope<0))continue;
      const errs=pairs.map(([x,y])=>Math.abs(y-(intercept+slope*x))).sort((a,b)=>a-b),median=errs[Math.floor(errs.length/2)],mean=errs.reduce((a,b)=>a+b,0)/errs.length,r2=(cov*cov)/(vx*vy);
      const directionMatch=directionKnown?directionMatches/directionKnown:0.5;
      // Candle direction helps reject visually similar but temporally incorrect windows.
      const score=median+mean*.18+(1-r2)*35+(1-directionMatch)*12;
      if(!best||score<best.score)best={start,end,slope,intercept,median,mean,r2,directionMatch,score};
    }
    if(!best||best.median>34||best.mean>58||best.r2<.86||best.directionMatch<.35)return null;
    return best;
  }
  // v4.5.43: retain the existing candle BODY calibration against open/close values; wicks are not part of the coloured body.
  // v4.5.43: when candle-pixel OHLC regression is rejected because Bubinga's
  // canvas merges adjacent candle pixels, calibrate the vertical price scale
  // from the chart's own rendered axis labels. The selected symbol and live
  // quote are still verified before this fallback is allowed.
  function bstLwRasterFitFromAxis(root,canvas,bars,groups){
    try{
      if(!root||!canvas||!Array.isArray(bars)||!Array.isArray(groups)||groups.length<5||bars.length<groups.length)return null;
      const cr=canvas.getBoundingClientRect(),rr=root.getBoundingClientRect();
      if(cr.width<120||cr.height<120)return null;
      const candidates=[],seen=new Set();
      let scope=root;for(let n=0;scope&&n<5;n++,scope=scope.parentElement){
        for(const el of scope.querySelectorAll('*')){
          if(seen.has(el))continue;seen.add(el);
          const r=el.getBoundingClientRect();if(r.width<=0||r.height<=0||r.width>100||r.height>28)continue;
          if(r.bottom<cr.top||r.top>cr.bottom||r.left<cr.right-125||r.left>rr.right+10)continue;
          const raw=String(el.childElementCount?el.innerText:el.textContent||'').trim().replace(/,/g,'');
          if(!/^[-+]?\d{1,7}(?:\.\d{2,10})?$/.test(raw))continue;
          const value=Number(raw),y=(r.top+r.bottom)/2;
          if(!Number.isFinite(value)||!Number.isFinite(y))continue;
          if(candidates.some(q=>Math.abs(q.value-value)<1e-10&&Math.abs(q.y-y)<2))continue;
          candidates.push({value,y:(y-cr.top)*canvas.height/cr.height});
        }
      }
      if(candidates.length<3)return null;
      candidates.sort((a,b)=>a.y-b.y);
      const pts=candidates.slice(0,30),mx=pts.reduce((a,p)=>a+p.value,0)/pts.length,my=pts.reduce((a,p)=>a+p.y,0)/pts.length;
      let cov=0,vx=0,vy=0;for(const p of pts){cov+=(p.value-mx)*(p.y-my);vx+=(p.value-mx)**2;vy+=(p.y-my)**2}
      if(vx<=0||vy<=0)return null;const slope=cov/vx,intercept=my-slope*mx,r2=cov*cov/(vx*vy);
      if(!(slope<0)||r2<.82)return null;
      // This fallback is only for the live right edge: source OHLC has already
      // been checked against the chart's live close. Never project historical
      // records onto an unknown scrolled viewport using an assumed time map.
      const start=bars.length-groups.length,end=bars.length-1;
      let directionMatches=0,directionKnown=0;
      for(let i=0;i<groups.length;i++){const b=bars[start+i],g=groups[i];if(g?.dir==='HIGH'||g?.dir==='LOW'){directionKnown++;if((b.c>=b.o?'HIGH':'LOW')===g.dir)directionMatches++}}
      const directionMatch=directionKnown?directionMatches/directionKnown:0;
      if(directionKnown>=8&&directionMatch<.28)return null;
      const errors=pts.map(p=>Math.abs(p.y-(intercept+slope*p.value))).sort((a,b)=>a-b),median=errors[Math.floor(errors.length/2)],mean=errors.reduce((a,b)=>a+b,0)/errors.length;
      if(median>5||mean>8)return null;
      return {start,end,slope,intercept,median,mean,r2,directionMatch,score:median+mean,source:'PRICE_AXIS_LABELS'};
    }catch(_){return null}
  }
  function bstLwRasterVerifyAxisFit540(fit,canvas,bars,groups,quoteClose){
    try{
      if(!fit||!canvas||!Number.isFinite(quoteClose)||!Array.isArray(bars)||!Array.isArray(groups)||
         groups.length<9||fit.start<0||fit.end>=bars.length||fit.end-fit.start+1!==groups.length)return null;
      const errors=[],directions=[];
      for(let i=0;i<groups.length;i++){
        const b=bars[fit.start+i],g=groups[i];
        if(!b||g?.bodyMode!=='BODY'||![g.bodyY0,g.bodyY1,b.o,b.c].every(Number.isFinite))continue;
        const bullish=b.c>=b.o;
        if(g.dir==='HIGH'||g.dir==='LOW')directions.push((bullish?'HIGH':'LOW')===g.dir?1:0);
        const yOpen=bullish?g.bodyY1:g.bodyY0,yClose=bullish?g.bodyY0:g.bodyY1;
        errors.push(Math.abs(fit.intercept+fit.slope*b.o-yOpen));
        errors.push(Math.abs(fit.intercept+fit.slope*b.c-yClose));
      }
      if(errors.length<16)return null;
      errors.sort((a,b)=>a-b);
      const median=errors[Math.floor(errors.length/2)],mean=errors.reduce((a,b)=>a+b,0)/errors.length;
      const directionMatch=directions.length?directions.reduce((a,b)=>a+b,0)/directions.length:0;
      const canvasHeight=canvas.height||1;
      const medianLimit=Math.max(12,canvasHeight*.018),meanLimit=Math.max(21,canvasHeight*.03);
      if(median>medianLimit||mean>meanLimit||(directions.length>=8&&directionMatch<.55))return null;
      const lastBar=bars[fit.end],lastGroup=groups.at(-1);
      if(!lastBar||lastGroup?.bodyMode!=='BODY')return null;
      const lastClosePixel=lastBar.c>=lastBar.o?lastGroup.bodyY0:lastGroup.bodyY1;
      const projectedQuoteY=fit.intercept+fit.slope*quoteClose;
      const anchorErrorPx=Math.abs(projectedQuoteY-lastClosePixel);
      if(!Number.isFinite(anchorErrorPx)||anchorErrorPx>Math.max(14,canvasHeight*.02))return null;
      return {...fit,median,mean,directionMatch,anchorErrorPx,source:'PRICE_AXIS_LABELS_VERIFIED',
        score:median+mean+anchorErrorPx};
    }catch(_){return null;}
  }
  function bstLwRasterSvgEl(tag,attrs,parent){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs||{}))e.setAttribute(k,String(v));parent.appendChild(e);return e}
  function bstLwRasterRootHeaderMatches540(root,target){
    try{const wanted=bst31Norm(target);if(!wanted)return false;
      for(let e=root,n=0;e&&n<10;e=e.parentElement,n++){
        const raw=String(e.innerText||e.textContent||'').trim();
        if(!/\bO\s*[-+]?\d[\d,]*(?:\.\d+)?\s+H\s*[-+]?\d/i.test(raw))continue;
        const ix=raw.search(/\sO\s*[-+]?\d/i);if(ix<1)continue;
        return bst31Norm(raw.slice(0,ix))===wanted;
      }
    }catch(_){}
    return false;
  }
  // v4.6.7: draw confirmed swing structure on the same price canvas as the candles.
  // Pixel fallback uses candle pixels directly; native Lightweight Charts uses verified OHLC.
  function bstLwDrawStructureSvg(svg,width,height,highTrend,lowTrend,highLevel,lowLevel,styles={}){
    try{
      let levels=0,trends=0;
      const line=(x1,y1,x2,y2,color,dash,weight)=>{
        if(![x1,y1,x2,y2].every(Number.isFinite))return false;
        if(y1<-height*.5&&y2<-height*.5||y1>height*1.5&&y2>height*1.5)return false;
        bstLwRasterSvgEl('line',{x1,y1,x2,y2,stroke:'#061522','stroke-width':weight+1.5,'stroke-linecap':'round','stroke-dasharray':dash,opacity:.82},svg);
        bstLwRasterSvgEl('line',{x1,y1,x2,y2,stroke:color,'stroke-width':weight,'stroke-linecap':'round','stroke-dasharray':dash,opacity:.96},svg);
        return true;
      };
      const label=(x,y,text,color)=>{
        const yy=Math.max(12,Math.min(height-8,y-5)),w=Math.max(25,text.length*6+10),xx=Math.max(2,Math.min(width-w-2,x-w));
        const g=bstLwRasterSvgEl('g',{},svg);
        bstLwRasterSvgEl('rect',{x:xx,y:yy-9,width:w,height:15,rx:4,fill:'#071a2b','fill-opacity':'.86',stroke:color,'stroke-opacity':'.7'},g);
        bstLwRasterSvgEl('text',{x:xx+w/2,y:yy+1,'text-anchor':'middle',fill:color,'font-size':9,'font-weight':800,'font-family':'Arial,sans-serif'},g).textContent=text;
      };
      const drawLevel=(p,color,text)=>{
        if(!p)return;
        if(line(0,p.y,width,p.y,color,'5 4',1.35)){levels++;label(width-4,p.y,text,color);}
      };
      const drawTrend=(arr,color,text)=>{
        if(!Array.isArray(arr)||arr.length<2)return;
        const [a,b]=arr.slice(-2),dx=b.x-a.x;if(!(dx>=10))return;
        // Keep the line on confirmed price action. Do not project steep slopes
        // far into the empty future area of the chart.
        if(line(a.x,a.y,b.x,b.y,color,'8 5',2)){trends++;label(b.x,b.y,text,color);}
      };
      drawLevel(highLevel,styles.resistanceColor||'#ff718b',styles.resistanceLabel||'R');
      drawLevel(lowLevel,styles.supportColor||'#38d6a6',styles.supportLabel||'S');
      drawTrend(highTrend,styles.trendResistanceColor||styles.resistanceColor||'#ff718b',styles.trendResistanceLabel||'TR');
      drawTrend(lowTrend,styles.trendSupportColor||styles.supportColor||'#38d6a6',styles.trendSupportLabel||'TS');
      return {lines:levels+trends,levels,trends};
    }catch(_){return {lines:0,levels:0,trends:0};}
  }
  function bstLwAtr540(bars,period=20){
    const rows=Array.isArray(bars)?bars:[],values=[];
    for(let i=Math.max(1,rows.length-period);i<rows.length;i++){
      const b=rows[i],p=rows[i-1];if(!b||!p)continue;
      const tr=Math.max(b.h-b.l,Math.abs(b.h-p.c),Math.abs(b.l-p.c));
      if(Number.isFinite(tr)&&tr>0)values.push(tr);
    }
    values.sort((a,b)=>a-b);return values.length?values[Math.floor(values.length/2)]:Math.max(1e-9,Math.abs(rows.at(-1)?.c||1)*.0001);
  }
  // v4.11.0: expose market structure quality without changing any line data.
  // Touches are clustered so consecutive candles at one level count as one visit.
  function bstLwStructureLevelInfo540(rows,pivot,side,atr,current){
    if(!pivot||!Number.isFinite(Number(pivot.price)))return null;
    const price=Number(pivot.price),tolerance=Math.max(Number(atr)*.24,Math.abs(price)*.000015);
    let touchCount=0,lastTouchIndex=-1,lastCluster=-99;
    for(let i=0;i<rows.length;i++){
      const value=side==='high'?Number(rows[i]?.h):Number(rows[i]?.l);
      if(!Number.isFinite(value)||Math.abs(value-price)>tolerance||i-lastCluster<3)continue;
      touchCount++;lastTouchIndex=i;lastCluster=i;
    }
    const distanceAtr=Number.isFinite(Number(current))&&Number(atr)>0
      ?Math.abs(price-Number(current))/Number(atr):null;
    const strength=touchCount>=5?'STRONG':touchCount>=3?'MEDIUM':'LIGHT';
    return {...pivot,touchCount,lastTouchIndex,barsSinceTouch:lastTouchIndex>=0?rows.length-1-lastTouchIndex:null,
      distanceAtr:Number.isFinite(distanceAtr)?distanceAtr:null,strength};
  }
  function bstLwBuildTrendContext540(bars,atrOverride=null){
    const rows=Array.isArray(bars)?bars:[];
    if(rows.length<24)return {ready:false,barCount:rows.length,direction:'UNKNOWN'};
    const closes=rows.map(b=>Number(b?.c));
    if(closes.some(v=>!Number.isFinite(v)))return {ready:false,barCount:rows.length,direction:'UNKNOWN'};
    const ema=period=>{
      const k=2/(period+1),out=[];let value=closes[0];
      for(let i=0;i<closes.length;i++){value=i?value+(closes[i]-value)*k:closes[i];out.push(value);}
      return out;
    };
    const fast=ema(9),slow=ema(20),atr=Number(atrOverride)||bstLwAtr540(rows);
    if(!Number.isFinite(atr)||atr<=0)return {ready:false,barCount:rows.length,direction:'UNKNOWN'};
    const spreadAtr=(fast.at(-1)-slow.at(-1))/atr,lookback=Math.min(3,fast.length-1);
    const slopeFastAtr=(fast.at(-1)-fast.at(-1-lookback))/atr;
    const direction=spreadAtr>.08&&slopeFastAtr>.015?'UP':
      spreadAtr<-.08&&slopeFastAtr<-.015?'DOWN':'FLAT';
    return {ready:true,barCount:rows.length,direction,ema9:fast.at(-1),ema20:slow.at(-1),
      spreadAtr,slopeFastAtr,atr,close:closes.at(-1)};
  }
  function bstLwStructureLevelLabel540(prefix,level){
    const count=Math.max(0,Math.floor(Number(level?.touchCount)||0));
    return count?String(prefix)+' ×'+count:String(prefix);
  }
  function bstLwStructureLevelsSummary540(meta={}){
    try{
      const quality=meta?.levelQuality||{};
      const pack=(p,fallback)=>{const q=p||fallback;if(!q)return null;
        return {touchCount:Math.max(0,Math.floor(Number(q.touchCount)||0)),
          strength:String(q.strength||'LIGHT'),
          distanceAtr:Number.isFinite(Number(q.distanceAtr))?Number(q.distanceAtr):null,
          barsSinceTouch:Number.isFinite(Number(q.barsSinceTouch))?Number(q.barsSinceTouch):null};
      };
      return {resistance:pack(quality.resistance,meta?.selectedHigh),support:pack(quality.support,meta?.selectedLow)};
    }catch(_){return {resistance:null,support:null};}
  }
  function bstLwBarPivots(bars,lookback=360){
    const highs=[],lows=[],rows=Array.isArray(bars)?bars:[];
    const start=Math.max(3,rows.length-Math.min(lookback,900));
    for(let i=start;i<rows.length-3;i++){
      const b=rows[i],w=rows.slice(i-3,i+4);
      const hi=Math.max(...w.map(q=>Number(q.h))),lo=Math.min(...w.map(q=>Number(q.l)));
      const left=rows.slice(Math.max(0,i-10),i),right=rows.slice(i+1,Math.min(rows.length,i+11));
      if(left.length<4||right.length<4)continue;
      if(Number(b.h)===hi&&w.filter(q=>Number(q.h)===hi).length===1){
        const prominence=b.h-Math.max(Math.min(...left.map(q=>q.l)),Math.min(...right.map(q=>q.l)));
        highs.push({index:i,time:b.t,price:b.h,prominence:Math.max(0,prominence)});
      }
      if(Number(b.l)===lo&&w.filter(q=>Number(q.l)===lo).length===1){
        const prominence=Math.min(Math.max(...left.map(q=>q.h)),Math.max(...right.map(q=>q.h)))-b.l;
        lows.push({index:i,time:b.t,price:b.l,prominence:Math.max(0,prominence)});
      }
    }
    return {highs,lows};
  }
  function bstLwBuildStructureSeries(bars,minBars=30){
    const allRows=Array.isArray(bars)?bars:[],rows=allRows.slice(-50),out={trendResistance:[],trendSupport:[],resistance:[],support:[],meta:{}};
    // Use the latest 50 candles; when fewer exist, 30 are enough for provisional structure.
    const required=Math.max(8,Math.floor(Number(minBars)||30));
    if(rows.length<required)return out;
    const {highs,lows}=bstLwBarPivots(rows),current=Number(rows.at(-1)?.c),atr=bstLwAtr540(rows);
    if(!Number.isFinite(current)||!Number.isFinite(atr)||atr<=0)return out;
    const selectLevel=(points,side)=>{
      const minGap=Math.max(atr*1.15,Math.abs(current)*.00006),softGap=Math.max(atr*.95,Math.abs(current)*.00005);
      const maxGap=Math.max(atr*12,Math.abs(current)*.012);
      const score=p=>{
        const distance=side==='high'?p.price-current:current-p.price;
        if(distance<minGap||distance>maxGap)return -Infinity;
        const tolerance=Math.max(atr*.24,Math.abs(p.price)*.000015);
        let touches=0;
        for(const q of rows){const v=side==='high'?q.h:q.l;if(Math.abs(v-p.price)<=tolerance)touches++;}
        const prominence=Math.min(5,p.prominence/atr);
        const age=(rows.length-1-p.index)/Math.max(1,rows.length);
        return prominence*1.45+Math.min(6,touches)*.42-age*.55-(distance/atr)*.09;
      };
      let ranked=points.map(p=>({...p,levelScore:score(p)})).filter(p=>Number.isFinite(p.levelScore)).sort((a,b)=>b.levelScore-a.levelScore);
      if(!ranked.length){
        ranked=points.map(p=>{
          const distance=side==='high'?p.price-current:current-p.price;
          return {...p,levelScore:distance>=softGap&&distance<=maxGap?(p.prominence/atr)*1.35-(distance/atr)*.08:-Infinity};
        }).filter(p=>Number.isFinite(p.levelScore)).sort((a,b)=>b.levelScore-a.levelScore);
      }
      return ranked[0]||null;
    };
    const chosenHigh=selectLevel(highs,'high'),chosenLow=selectLevel(lows,'low');
    // Keep pivot objects used by the price-series renderer unchanged.
    // Quality diagnostics are optional and cannot block native line rendering.
    out.meta.selectedHigh=chosenHigh;out.meta.selectedLow=chosenLow;
    out.meta.atr=atr;out.meta.current=current;
    try{
      out.meta.levelQuality={
        resistance:bstLwStructureLevelInfo540(rows,chosenHigh,'high',atr,current),
        support:bstLwStructureLevelInfo540(rows,chosenLow,'low',atr,current)
      };
      out.meta.context=bstLwBuildTrendContext540(rows,atr);
    }catch(_){
      out.meta.levelQuality={resistance:null,support:null};
      out.meta.context={ready:false,barCount:rows.length,direction:'UNKNOWN'};
    }
    const buildLevel=(p,key)=>{
      if(!p)return;
      out[key]=rows.map(q=>({time:q.t,value:p.price}));
    };
    const buildTrend=(points,key,side)=>{
      if(points.length<2)return;
      const spanMin=Math.max(8,Math.floor(rows.length*.12)),pairs=[];
      const recent=points.slice(-12),tolerance=Math.max(atr*.22,Math.abs(current)*.000015);
      for(let i=0;i<recent.length-1;i++)for(let j=i+1;j<recent.length;j++){
        const a=recent[i],b=recent[j],span=b.index-a.index;
        if(span<spanMin||b.time<=a.time||span<=0)continue;
        const slope=(b.price-a.price)/span;
        // Resistance joins falling/equal highs; support joins rising/equal lows.
        const slopeTolerance=atr*.015;
        if(side==='high'&&slope>slopeTolerance)continue;
        if(side==='low'&&slope< -slopeTolerance)continue;
        const projected=a.price+slope*(rows.length-1-a.index);
        const drift=Math.abs(projected-b.price)/atr;
        if(!Number.isFinite(projected)||drift>3.0)continue;
        // Reject broken lines: too many candles may not pierce the trendline.
        let violations=0,touches=0,maxBreak=0;
        for(let k=a.index;k<rows.length;k++){
          const linePrice=a.price+slope*(k-a.index),edge=Number(side==='high'?rows[k]?.h:rows[k]?.l);
          if(!Number.isFinite(edge))continue;
          const breach=side==='high'?edge-linePrice:linePrice-edge;
          if(breach>tolerance){violations++;maxBreak=Math.max(maxBreak,breach);}
          else if(Math.abs(edge-linePrice)<=tolerance*1.5)touches++;
        }
        const allowedViolations=Math.max(1,Math.floor((rows.length-a.index)*.06));
        if(violations>allowedViolations)continue;
        if(side==='low'&&projected>current+tolerance)continue;
        if(side==='high'&&projected<current-tolerance)continue;
        const prominence=(Number(a.prominence||0)+Number(b.prominence||0))/atr;
        const recency=b.index/Math.max(1,rows.length);
        const score=prominence+Math.min(2,span/Math.max(1,rows.length))*.8+
          recency*.35+Math.min(6,touches)*.22-drift*.35-violations*.8-maxBreak/atr*.12;
        pairs.push({a,b,slope,projected,score});
      }
      pairs.sort((a,b)=>b.score-a.score);
      const pair=pairs[0];if(!pair)return;
      out.meta[key+'Pair']={a:pair.a,b:pair.b};
      out[key]=rows.slice(pair.a.index).map((q,offset)=>({time:q.t,value:pair.a.price+pair.slope*offset})).filter(q=>Number.isFinite(q.value));
    };
    buildTrend(highs,'trendResistance','high');buildTrend(lows,'trendSupport','low');
    // v4.12.8: when the strict confirmed-pivot pair search finds no line,
    // try a conservative two-half swing pair. The same slope, projection,
    // and candle-breach checks are applied before any fallback line is drawn.
    const buildTrendFallback=(side,key)=>{
      if(out[key].length||rows.length<30)return;
      const split=Math.max(4,Math.floor(rows.length/2)),pick=(from,to)=>{
        let index=from;
        for(let i=from+1;i<to;i++){
          if(side==='high'?Number(rows[i]?.h)>Number(rows[index]?.h):Number(rows[i]?.l)<Number(rows[index]?.l))index=i;
        }
        const b=rows[index];
        return b?{index,time:b.t,price:Number(side==='high'?b.h:b.l),prominence:0}:null;
      };
      const a=pick(0,split),b=pick(split,rows.length);
      if(!a||!b||b.index-a.index<Math.max(8,Math.floor(rows.length*.12)))return;
      const slope=(b.price-a.price)/(b.index-a.index),tolerance=Math.max(atr*.22,Math.abs(current)*.000015);
      const projected=a.price+slope*(rows.length-1-a.index);
      if(!Number.isFinite(projected)||(side==='high'&&(slope>atr*.015||projected<current-tolerance))||
        (side==='low'&&(slope< -atr*.015||projected>current+tolerance)))return;
      let violations=0;
      for(let k=a.index;k<rows.length;k++){
        const line=a.price+slope*(k-a.index),edge=Number(side==='high'?rows[k]?.h:rows[k]?.l);
        if(Number.isFinite(edge)&&(side==='high'?edge-line:line-edge)>tolerance)violations++;
      }
      if(violations>Math.max(1,Math.floor((rows.length-a.index)*.06)))return;
      out[key]=rows.slice(a.index).map((q,offset)=>({time:q.t,value:a.price+slope*offset})).filter(q=>Number.isFinite(q.value));
      if(out[key].length>=2)out.meta[key+'Fallback']='TWO_HALF_SWING_VALIDATED';
      else out[key]=[];
    };
    buildTrendFallback('high','trendResistance');buildTrendFallback('low','trendSupport');
    buildLevel(chosenHigh,'resistance');buildLevel(chosenLow,'support');
    return out;
  }
  // v4.10.0: project confirmed 5m structure onto the active chart's time axis.
  // The 5m pivots are calculated from completed, broker-verified candles only.
  function bstLwBuild5mStructureSeries540(higherBars,chartBars){
    const source=bstLwNormalizeBars(Array.isArray(higherBars)?higherBars:[]).slice(-50);
    const target=bstLwNormalizeBars(Array.isArray(chartBars)?chartBars:[]).slice(-50);
    const out={trendResistance:[],trendSupport:[],resistance:[],support:[],barCount:source.length,ready:false,meta:{}};
    // Seventeen completed 5m bars provide enough left/right swing context for
    // confirmed pivots; current-chart structure keeps its original 24-bar gate.
    if(source.length<17||target.length<2)return out;
    const structure=bstLwBuildStructureSeries(source,17),meta={...(structure.meta||{})};
    const pivots=bstLwBarPivots(source),current=Number(source.at(-1)?.c),atr=bstLwAtr540(source);
    const fallbackLevel=side=>{
      const points=(side==='high'?pivots.highs:pivots.lows).filter(p=>Number.isFinite(Number(p?.price)));
      const softGap=Math.max(atr*.95,Math.abs(current)*.00005),maxGap=Math.max(atr*12,Math.abs(current)*.012);
      return points.filter(p=>{const d=side==='high'?Number(p.price)-current:current-Number(p.price);return d>=softGap&&d<=maxGap;})
        .sort((a,b)=>Math.abs(Number(a.price)-current)-Math.abs(Number(b.price)-current))[0]||null;
    };
    const fallbackPair=(points,side)=>{
      const tolerance=Math.max(atr*.22,Math.abs(current)*.000015),slopeTolerance=atr*.015;
      const check=(a,b)=>{
        const span=Number(b?.index)-Number(a?.index);
        if(!Number.isFinite(span)||span<Math.max(4,Math.floor(source.length*.06))||Number(b?.time)<=Number(a?.time))return null;
        const slope=(Number(b.price)-Number(a.price))/span,projected=Number(b.price)+slope*(source.length-1-Number(b.index));
        if(!Number.isFinite(projected)||(side==='high'&&(slope>slopeTolerance||projected<current-tolerance))||
          (side==='low'&&(slope< -slopeTolerance||projected>current+tolerance)))return null;
        let violations=0,touches=0,maxBreak=0;
        for(let k=Number(a.index);k<source.length;k++){
          const line=Number(a.price)+slope*(k-Number(a.index)),edge=Number(side==='high'?source[k]?.h:source[k]?.l);
          if(!Number.isFinite(edge))continue;
          const breach=side==='high'?edge-line:line-edge;
          if(breach>tolerance){violations++;maxBreak=Math.max(maxBreak,breach);}else if(Math.abs(edge-line)<=tolerance*1.5)touches++;
        }
        if(violations>Math.max(1,Math.floor((source.length-Number(a.index))*.06)))return null;
        const prominence=(Number(a.prominence||0)+Number(b.prominence||0))/Math.max(atr,1e-12);
        const recency=Number(b.index)/Math.max(1,source.length),drift=Math.abs(projected-Number(b.price))/Math.max(atr,1e-12);
        return {a,b,score:prominence+Math.min(2,span/Math.max(1,source.length))*.8+recency*.35+
          Math.min(6,touches)*.22-drift*.35-violations*.8-maxBreak/Math.max(atr,1e-12)*.12};
      };
      const pool=(Array.isArray(points)?points:[]).slice(-14).filter(p=>
        Number.isFinite(Number(p?.index))&&Number.isFinite(Number(p?.time))&&Number.isFinite(Number(p?.price)));
      let best=null;
      for(let i=0;i<pool.length-1;i++)for(let j=i+1;j<pool.length;j++){const q=check(pool[i],pool[j]);if(q&&(!best||q.score>best.score))best=q;}
      if(best)return {a:best.a,b:best.b};
      const split=Math.max(1,Math.floor(source.length/2));
      const extreme=(from,to)=>{
        let index=from;for(let i=from+1;i<to;i++)if(side==='high'?source[i].h>source[index].h:source[i].l<source[index].l)index=i;
        const row=source[index];return row?{index,time:row.t,price:side==='high'?row.h:row.l,prominence:0}:null;
      };
      const a=extreme(0,split),b=extreme(split,source.length),safe=a&&b?check(a,b):null;
      return safe?{a:safe.a,b:safe.b}:null;
    };
    if(!meta.selectedHigh)meta.selectedHigh=fallbackLevel('high');
    if(!meta.selectedLow)meta.selectedLow=fallbackLevel('low');
    if(!meta.trendResistancePair)meta.trendResistancePair=fallbackPair(pivots.highs,'high');
    if(!meta.trendSupportPair)meta.trendSupportPair=fallbackPair(pivots.lows,'low');
    const buildTrend=(pair,side)=>{
      const a=pair?.a,b=pair?.b,t1=Number(a?.time),t2=Number(b?.time),p1=Number(a?.price),p2=Number(b?.price);
      const span=Number(b?.index)-Number(a?.index),tolerance=Math.max(atr*.22,Math.abs(current)*.000015);
      if(![t1,t2,p1,p2,span].every(Number.isFinite)||t2<=t1||span<=0)return [];
      const slope=(p2-p1)/span,projected=p2+slope*(source.length-1-Number(b.index));
      if(!Number.isFinite(projected)||(side==='high'&&(slope>atr*.015||projected<current-tolerance))||
        (side==='low'&&(slope< -atr*.015||projected>current+tolerance)))return [];
      let violations=0;
      for(let k=Number(a.index);k<source.length;k++){
        const line=p1+slope*(k-Number(a.index)),edge=Number(side==='high'?source[k]?.h:source[k]?.l);
        if(Number.isFinite(edge)&&(side==='high'?edge-line:line-edge)>tolerance)violations++;
      }
      if(violations>Math.max(1,Math.floor((source.length-Number(a.index))*.06)))return [];
      return target.filter(row=>row.t>=t1).map(row=>({time:row.t,value:p1+(p2-p1)/(t2-t1)*(row.t-t1)})).filter(row=>Number.isFinite(row.value));
    };
    const buildLevel=(pivot,side)=>{
      const time=Number(pivot?.time),price=Number(pivot?.price);
      if(!Number.isFinite(time)||!Number.isFinite(price))return [];
      if(side==='high'&&price<=current)return [];
      if(side==='low'&&price>=current)return [];
      return target.filter(row=>row.t>=time).map(row=>({time:row.t,value:price}));
    };
    out.trendResistance=buildTrend(meta.trendResistancePair,'high');
    out.trendSupport=buildTrend(meta.trendSupportPair,'low');
    out.resistance=buildLevel(meta.selectedHigh,'high');
    out.support=buildLevel(meta.selectedLow,'low');
    out.meta=meta;
    try{out.context=meta.context||bstLwBuildTrendContext540(source)}catch(_){out.context={ready:false,barCount:source.length,direction:'UNKNOWN'};}
    out.levels=bstLwStructureLevelsSummary540(meta);
    out.ready=out.trendResistance.length>=2||out.trendSupport.length>=2||out.resistance.length>=2||out.support.length>=2;
    return out;
  }
  function bstLwResolveHigher5mStructure540(higherBars,chartBars,chartInterval){
    const source=bstLwNormalizeBars(Array.isArray(higherBars)?higherBars:[]).slice(-50);
    if(Math.abs(Number(chartInterval)-300)<1)return {trendResistance:[],trendSupport:[],resistance:[],support:[],
      barCount:source.length,ready:false,meta:{},levels:{resistance:null,support:null},suppressed:'ACTIVE_CHART_ALREADY_5M'};
    return bstLwBuild5mStructureSeries540(source,chartBars);
  }
  function bstLwRasterSymbolMatches(root,target,hostVerification){
    try{const a=bst31Norm(target);if(!a)return false;
      // Prefer the symbol printed beside this exact chart's OHLC header. The
      // page-wide active tab is only a safe fallback when one visible plot exists.
      if(bstLwRasterRootHeaderMatches540(root,target))return true;
      const local=bst31Norm(bstLocalName661());
      if(local&&local===a&&bstLwVisibleRoots540().length===1)return true;
      return hostVerification?.verified===true&&String(hostVerification.source||'').includes('SINGLE_CHART')&&Number(hostVerification.rootCount)===1&&bst31Norm(hostVerification.activeTab||target)===a&&bstLwVisibleRoots540().length===1;
    }catch(_){return false}
  }
  function bstLwRasterClear(root){try{const svg=root&&bstLwRasterSvgByRoot.get(root);svg?.remove();if(root){bstLwRasterSvgByRoot.delete(root);bstLwRasterCanvasByRoot.delete(root);bstLwRasterRenderCache.delete(root)}}catch(_){}}
  // v4.5.43: preserve and restore overlays after chart resize/pan. Bubinga may
  // rebuild the Lightweight Charts root when its plot height or candle spacing
  // changes; a one-shot clear left the chart permanently without indicators.
  let bstLwLastRequest540=null,bstLwResizeTimer540=0,bstLwApplyBusy540=false,bstLwPendingRequest540=null;
  const bstLwResizeObservers540=new WeakMap(),bstLwParentMutationObservers540=new WeakMap(),bstLwLastSizes540=new WeakMap(),bstLwElementOwners540=new WeakMap();
  // v4.12.43: bounded in-page diagnostic ring buffer for mobile troubleshooting.
  // Store only chart/indicator metadata and error summaries, never account data.
  const bstLwDiagLog540=Array.isArray(globalThis.__BST_MA_DIAG_LOG__)?globalThis.__BST_MA_DIAG_LOG__:[];
  globalThis.__BST_MA_DIAG_LOG__=bstLwDiagLog540;
  function bstLwPublishResult540(result){
    try{
      const r=result||{},entry={at:new Date().toISOString(),stage:'overlay-result',ok:!!r.ok,reason:r.reason||'',mode:r.mode||r.api||'',
        target:r.target||'',interval:r.interval??null,sourceInterval:r.sourceInterval??null,
        bars:r.bars??null,totalBars:r.totalBars??null,sourceBars:r.sourceBars??null,nativeCandleBars:r.nativeCandleBars??null,
        indicatorLines:r.indicatorLines??null,indicatorPoints:r.indicatorPoints??null,
        indicatorCounts:r.indicatorCounts||r.indicatorDataCounts||null,indicatorAvailability:r.indicatorAvailability||null,
        indicators:r.indicators||null,projection:r.projection||null,candleSource:r.candleSource||null,
        root:r.root||null,requestedMarks:r.requestedMarks??null,error:r.error||null};
      bstLwDiagLog540.push(entry);if(bstLwDiagLog540.length>120)bstLwDiagLog540.splice(0,bstLwDiagLog540.length-120);
      globalThis.__BST_MA_DIAG_LAST__=entry;
      document.documentElement.setAttribute('data-bst31-lightweight-overlay-result',JSON.stringify(r));
      document.dispatchEvent(new Event('bst31-lightweight-overlay-result'));
    }catch(_){}
  }
  async function bstLwDrainRequests540(req){
    if(!req)return;
    if(bstLwApplyBusy540){bstLwPendingRequest540=req;return;}
    bstLwApplyBusy540=true;let current=req;
    try{while(current){
      bstLwPendingRequest540=null;
      try{globalThis.__BST_MA_DIAG_LAST_REQUEST__={at:new Date().toISOString(),target:String(current?.target||''),sourceInterval:Number(current?.sourceInterval)||null,sourceBars:Array.isArray(current?.sourceBars)?current.sourceBars.length:0,marks:Array.isArray(current?.marks)?current.marks.length:0,indicatorsEnabled:current?.indicatorsEnabled!==false,hideBb:!!current?.hideBb,layoutRefresh:current?.__layoutRefresh||null,layoutReason:current?.__layoutReason||null};}catch(_){}
      let result;try{result=await bstLwApply(current)}catch(e){result={ok:false,reason:'LIGHTWEIGHT_OVERLAY_ERROR',error:String(e?.message||e).slice(0,160)}}
      bstLwPublishResult540(result);current=bstLwPendingRequest540;
    }}
    finally{bstLwApplyBusy540=false;if(bstLwPendingRequest540){const next=bstLwPendingRequest540;bstLwPendingRequest540=null;void bstLwDrainRequests540(next)}}
  }
  function bstLwRepositionExisting540(root){
    try{const svg=bstLwRasterSvgByRoot.get(root),known=bstLwRasterCanvasByRoot.get(root),canvas=known?.isConnected?known:[...root.querySelectorAll('canvas')].filter(c=>c.width>300&&c.height>300&&c.getBoundingClientRect().width>150&&c.getBoundingClientRect().height>200).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
      if(!svg?.isConnected||!canvas)return;const r=canvas.getBoundingClientRect();if(r.width<80||r.height<100)return;
      Object.assign(svg.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',display:'block'});
    }catch(_){}
  }
  // v4.12.13: recover observation when Bubinga replaces chart canvases in-place. On mobile, scrolling the
  // page or Bubinga's nested chart container can move the canvas without
  // triggering ResizeObserver. Reposition the existing SVG from the live
  // canvas rectangle only; do not rescan pixels or rebuild indicator paths.
  let bstLwPositionFrame540=0;
  function bstLwSchedulePositionSync540(){
    if(bstLwPositionFrame540)return;
    bstLwPositionFrame540=requestAnimationFrame(()=>{
      bstLwPositionFrame540=0;
      try{for(const root of bstLwVisibleRoots540())bstLwRepositionExisting540(root)}catch(_){}
    });
  }
  function bstLwCleanupOrphanOverlays540(){
    try{
      for(const svg of document.querySelectorAll('svg[data-bst539-pixel-indicators],svg[data-bst528-raster-overlay],svg[data-bst488-calibrated-overlay],svg[data-bst489-candle-overlay]')){
        const owner=svg.__bstLwOwner540;
        // Only the current calibrated renderer may survive reinjection. Old
        // pixel-only or untracked overlays are removed rather than left offset.
        if((!svg.hasAttribute('data-bst488-calibrated-overlay')&&!svg.hasAttribute('data-bst489-candle-overlay'))||(owner&&!owner.isConnected))svg.remove();
      }
    }catch(_){}
  }
  const bstLwActiveGestures540=new WeakSet();
  let bstLwActiveGestureRoot540=null,bstLwGestureIdleTimer540=0;
  // Some mobile chart implementations lose pointerup/touchend during a pan
  // (pointer capture is transferred or the gesture ends outside the canvas).
  // Recover after a short period with no movement so the raster overlay cannot
  // remain hidden indefinitely.
  function bstLwScheduleGestureIdleRecovery540(root){
    if(!root)return;
    if(bstLwGestureIdleTimer540)clearTimeout(bstLwGestureIdleTimer540);
    bstLwGestureIdleTimer540=setTimeout(()=>{
      bstLwGestureIdleTimer540=0;
      if(!root||!bstLwActiveGestures540.has(root))return;
      bstLwActiveGestures540.delete(root);
      if(bstLwActiveGestureRoot540===root)bstLwActiveGestureRoot540=null;
      bstLwScheduleRestore540(root,'gesture-idle-recovery',120,true);
    },420);
  }
  function bstLwSetGestureOverlay540(root,visible){
    try{const svg=root&&bstLwRasterSvgByRoot.get(root);if(svg?.isConnected)svg.style.visibility=visible?'visible':'hidden'}catch(_){}
  }
  function bstLwScheduleRestore540(root,reason='layout-change',delayOverride=null,debounce=false){
    if(!bstLwLastRequest540||document.hidden)return;
    if(root){
      if(bstLwActiveGestures540.has(root))return;
      bstLwSetGestureOverlay540(root,false);
    }
    // A wheel zoom can emit many events: wait until the burst ends and perform
    // one fresh pixel read, rather than scanning the entire canvas per event.
    if(debounce&&bstLwResizeTimer540)clearTimeout(bstLwResizeTimer540);
    else if(bstLwResizeTimer540)return;
    const delay=Number.isFinite(Number(delayOverride))?Number(delayOverride):110;
    bstLwResizeTimer540=setTimeout(()=>{
      bstLwResizeTimer540=0;if(!bstLwLastRequest540||document.hidden)return;
      if(root&&bstLwActiveGestures540.has(root))return;
      // Invalidate only once, after the gesture has finished.
      try{if(root){for(const canvas of root.querySelectorAll('canvas'))bstLwRasterPixelCache.delete(canvas);bstLwRasterRenderCache.delete(root);}}catch(_){}
      const req={...bstLwLastRequest540,__layoutRefresh:Date.now(),__layoutReason:reason};
      void bstLwDrainRequests540(req);
    },delay);
  }  function bstLwObserveRoots540(){
    try{
      if(typeof ResizeObserver==='function'){
        for(const root of document.querySelectorAll('.tv-lightweight-charts')){
          let state=bstLwResizeObservers540.get(root);
          if(!state){const observed=new WeakSet();const ro=new ResizeObserver(entries=>{for(const entry of entries){const el=entry.target,box=entry.contentRect||{},prev=bstLwLastSizes540.get(el)||{w:0,h:0},w=Number(box.width||0),h=Number(box.height||0),owner=bstLwElementOwners540.get(el)||root;if(Math.abs(w-prev.w)>2||Math.abs(h-prev.h)>2){bstLwLastSizes540.set(el,{w,h});bstLwScheduleRestore540(owner,'resize-observer')}}});state={ro,observed};bstLwResizeObservers540.set(root,state);}
          const elements=[root,root.parentElement,...root.querySelectorAll('canvas')].filter(Boolean);
          for(const el of elements){if(state.observed.has(el))continue;state.observed.add(el);bstLwElementOwners540.set(el,root);const r=el.getBoundingClientRect();bstLwLastSizes540.set(el,{w:r.width,h:r.height});try{state.ro.observe(el)}catch(_){}}
          const container=root.parentElement||document.body;
          if(container&&!bstLwParentMutationObservers540.has(container)&&typeof MutationObserver==='function'){
            const mo=new MutationObserver(records=>{
              let chartTreeChanged=false;
              let canvasTreeChanged=false;
              for(const rec of records){
                for(const node of [...(rec.addedNodes||[]),...(rec.removedNodes||[])]){
                  if(node?.nodeType!==1)continue;
                  try{
                    if(node.matches?.('.tv-lightweight-charts')||node.querySelector?.('.tv-lightweight-charts')){chartTreeChanged=true;break;}
                    // Bubinga can replace only its plot canvases while keeping
                    // the Lightweight Charts root. Re-observe those new canvas
                    // nodes as well; otherwise ResizeObserver remains attached
                    // to detached canvases and later resizes go unnoticed.
                    if(node.matches?.('canvas')||node.querySelector?.('canvas'))canvasTreeChanged=true;
                  }catch(_){}
                }
                if(chartTreeChanged)break;
              }
              if(bstLwResizeTimer540)clearTimeout(bstLwResizeTimer540);
              bstLwResizeTimer540=setTimeout(()=>{
                bstLwResizeTimer540=0;bstLwObserveRoots540();
                // A replaced root needs a longer mount delay; a canvas-only
                // replacement can be refreshed quickly without a full rescan
                // during the user's active gesture.
                if((chartTreeChanged||canvasTreeChanged)&&bstLwLastRequest540&&!document.hidden){
                  const req={...bstLwLastRequest540,__layoutRefresh:Date.now(),__layoutReason:chartTreeChanged?'chart-root-replaced':'chart-canvas-replaced'};
                  void bstLwDrainRequests540(req);
                }
              },chartTreeChanged?900:180);
            });
            try{mo.observe(container,{childList:true,subtree:true});bstLwParentMutationObservers540.set(container,mo)}catch(_){}
          }
        }
      }
      bstLwCleanupOrphanOverlays540();
    }catch(_){}
  }
  function bstLwRasterInvalidateFromEvent540(ev){
    try{
      const fromTarget=ev?.target?.closest?.('.tv-lightweight-charts');
      const root=fromTarget||(ev.type==='pointerup'||ev.type==='pointercancel'||ev.type==='lostpointercapture'||ev.type==='touchend'||ev.type==='touchcancel'?bstLwActiveGestureRoot540:null);
      if(!root)return;
      if(ev.type==='pointerdown'||ev.type==='touchstart'){
        bstLwActiveGestures540.add(root);bstLwActiveGestureRoot540=root;
        if(bstLwGestureIdleTimer540){clearTimeout(bstLwGestureIdleTimer540);bstLwGestureIdleTimer540=0;}
        if(bstLwResizeTimer540){clearTimeout(bstLwResizeTimer540);bstLwResizeTimer540=0;}
        bstLwSetGestureOverlay540(root,false);
        // Also arm recovery for a tap/press whose end event is lost before any move.
        bstLwScheduleGestureIdleRecovery540(root);
        return;
      }
      if(ev.type==='pointermove'||ev.type==='touchmove'){
        const moving=ev.type==='touchmove'||Number(ev.buttons||0)>0||String(ev.pointerType||'')==='touch';
        if(moving){
          bstLwActiveGestures540.add(root);bstLwActiveGestureRoot540=root;
          bstLwSetGestureOverlay540(root,false);
          bstLwScheduleGestureIdleRecovery540(root);
        }
        return; // Never read the full canvas during a live drag/pinch.
      }
      if(ev.type==='pointerup'||ev.type==='pointercancel'||ev.type==='lostpointercapture'||ev.type==='touchend'||ev.type==='touchcancel'){
        if(bstLwGestureIdleTimer540){clearTimeout(bstLwGestureIdleTimer540);bstLwGestureIdleTimer540=0;}
        bstLwActiveGestures540.delete(root);
        if(bstLwActiveGestureRoot540===root)bstLwActiveGestureRoot540=null;
        bstLwScheduleRestore540(root,'gesture-end',100,false);
        return;
      }
      if(ev.type==='wheel'){
        bstLwSetGestureOverlay540(root,false);
        bstLwScheduleRestore540(root,'wheel-zoom',135,true);
      }
    }catch(_){}
  }
  document.addEventListener('pointerdown',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  document.addEventListener('pointermove',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  document.addEventListener('pointerup',bstLwRasterInvalidateFromEvent540,true);
  document.addEventListener('pointercancel',bstLwRasterInvalidateFromEvent540,true);
  document.addEventListener('lostpointercapture',bstLwRasterInvalidateFromEvent540,true);
  document.addEventListener('touchstart',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  document.addEventListener('touchmove',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  document.addEventListener('touchend',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  document.addEventListener('touchcancel',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  document.addEventListener('wheel',bstLwRasterInvalidateFromEvent540,{capture:true,passive:true});
  window.addEventListener('resize',()=>{try{for(const root of document.querySelectorAll('.tv-lightweight-charts'))bstLwScheduleRestore540(root,'window-resize');bstLwObserveRoots540();bstLwSchedulePositionSync540()}catch(_){}},{passive:true});
  // Capture nested scrolling too (mobile chart panes can scroll independently).
  document.addEventListener('scroll',bstLwSchedulePositionSync540,{capture:true,passive:true});
  // A mobile browser can suspend the page or lose pointer capture during a
  // chart pinch/drag. Never leave the overlay hidden after returning to the tab.
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)return;
    try{
      const root=bstLwActiveGestureRoot540;
      if(root){bstLwActiveGestures540.delete(root);bstLwSetGestureOverlay540(root,true);}
      bstLwActiveGestureRoot540=null;
      bstLwObserveRoots540();
      for(const chartRoot of bstLwVisibleRoots540())bstLwScheduleRestore540(chartRoot,'visibility-resume',140,true);
    }catch(_){}
  });
  try{const vv=window.visualViewport;if(vv){vv.addEventListener('scroll',bstLwSchedulePositionSync540,{passive:true});vv.addEventListener('resize',bstLwSchedulePositionSync540,{passive:true});}}catch(_){}
  try{bstLwObserveRoots540()}catch(_){}
  function bstLwRasterSignature(req,canvas,groups,rect,extra=''){
    const tail=Array.isArray(req?.sourceBars)?req.sourceBars.slice(-3).map(b=>[b?.t,b?.o,b?.h,b?.l,b?.c].join(':')).join('|'):'';
    const marks=Array.isArray(req?.marks)?req.marks.slice(-48).map(m=>[m?.entry,m?.end,m?.dir,m?.result,m?.kind].join(':')).join('|'):'';
    const pixels=groups.slice(0,groups.length).map(g=>[Math.round(g.cx),g.y0,g.y1,g.bodyY0,g.bodyY1,g.dir].join(',')).join(';');
    return [req?.target,canvas.width,canvas.height,Math.round(rect.left),Math.round(rect.top),Math.round(rect.width),Math.round(rect.height),req?.indicatorsEnabled,req?.nativeStudiesPresent?.ma,req?.nativeStudiesPresent?.bb,tail,marks,pixels,extra].join('~');
  }
  function bstLwRasterReadGroups(canvas){
    const old=bstLwRasterPixelCache.get(canvas);if(old&&Date.now()-old.at<720&&canvas.width===old.width&&canvas.height===old.height)return old.groups;
    try{const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;const groups=bstLwRasterColumnsFromPixels(canvas.width,canvas.height,data);bstLwRasterPixelCache.set(canvas,{at:Date.now(),width:canvas.width,height:canvas.height,groups});return groups}catch(e){return null}
  }
  // v4.5.43: if OHLC-to-pixel matching cannot be proven, indicators are still
  // drawn from the visible candle bodies themselves. On a linear price axis,
  // EMA/BB are affine-invariant: smoothing close-Y pixels produces the same
  // screen geometry as smoothing close prices. This avoids inventing a price
  // scale or refusing all indicators because the feed history has gaps.
  // Smooth only the SVG geometry, never the EMA/BB values. PCHIP-style
  // monotone cubic interpolation removes candle-to-candle corners without
  // overshoot, false peaks, or extra signal latency. Works in either direction.
  function bstLwSmoothPath539(points,maxGapPx=Infinity){
    if(!Array.isArray(points)||points.length<2)return '';
    const clean=points.filter(q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y));
    if(clean.length<2)return '';
    const chunks=[];let part=[],direction=0;
    for(const q of clean){
      if(part.length){
        const dx=q.x-part[part.length-1].x,dir=Math.sign(dx);
        if(!dir)continue;
        if((direction&&dir!==direction)||Math.abs(dx)>maxGapPx){
          if(part.length>1)chunks.push(part);
          part=[];direction=0;
        }
        if(!direction)direction=dir;
      }
      part.push(q);
    }
    if(part.length>1)chunks.push(part);
    const makeChunk=pts=>{
      const n=pts.length,dir=Math.sign(pts[n-1].x-pts[0].x)||1;
      const h=[],delta=[],tangent=new Array(n).fill(0);
      for(let i=0;i<n-1;i++){h[i]=Math.max(1e-6,Math.abs(pts[i+1].x-pts[i].x));delta[i]=(pts[i+1].y-pts[i].y)/h[i];}
      tangent[0]=delta[0];tangent[n-1]=delta[n-2];
      for(let i=1;i<n-1;i++){
        const a=delta[i-1],b=delta[i];
        if(a===0||b===0||a*b<0){tangent[i]=0;continue;}
        const w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];
        tangent[i]=(w1+w2)/(w1/a+w2/b);
      }
      const cmds=[`M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`];
      for(let i=0;i<n-1;i++){
        const a=pts[i],b=pts[i+1],step=h[i],slope=delta[i];
        let m0=tangent[i],m1=tangent[i+1];
        if(Math.abs(slope)<1e-10){m0=0;m1=0;}
        else{
          let alpha=m0/slope,beta=m1/slope;
          if(alpha<0){m0=0;alpha=0;}if(beta<0){m1=0;beta=0;}
          const norm=alpha*alpha+beta*beta;
          if(norm>9){const scale=3/Math.sqrt(norm);m0=scale*alpha*slope;m1=scale*beta*slope;}
        }
        const c1x=a.x+dir*step/3,c2x=b.x-dir*step/3;
        const c1y=a.y+m0*step/3,c2y=b.y-m1*step/3;
        cmds.push(`C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`);
      }
      return cmds.join(' ');
    };
    return chunks.map(makeChunk).join(' ');
  }
  // v4.8.9 fallback: calculate EMA/BB directly in the visible candle
  // body's pixel coordinate system when OHLC-to-price-axis calibration is not
  // available. On Bubinga's normal linear price axis, affine transforms
  // commute with EMA and Bollinger calculations, so the paths stay attached
  // to the actual candle centers without guessing a second chart scale.
  function bstLwPixelCloseFromCandle540(group){
    if(group?.bodyMode!=='BODY')return NaN;
    if(group.bodyDir==='HIGH'&&Number.isFinite(group.bodyY0))return group.bodyY0;
    if(group.bodyDir==='LOW'&&Number.isFinite(group.bodyY1))return group.bodyY1;
    return NaN;
  }
  function bstLwRasterFitBodyPrice540(sourceBars,groups){
    const rows=bstLwNormalizeBars(sourceBars),candles=Array.isArray(groups)?groups:[];
    if(rows.length<5||candles.length<5||rows.length<candles.length)return null;
    // Align the visible candle sequence to its actual position in the retained
    // OHLC history. Never assume the viewport is showing the newest candles:
    // after a horizontal pan, tail-to-tail matching shifts every long MA.
    const windowFit=bstLwRasterFitWindow(rows,candles);
    if(!windowFit||!Number.isInteger(windowFit.start)||!Number.isInteger(windowFit.end)||
       windowFit.start<0||windowFit.end>=rows.length||
       windowFit.end-windowFit.start+1!==candles.length)return null;
    const count=candles.length,rowOffset=windowFit.start,groupOffset=0,samples=[];
    for(let i=0;i<count;i++){
      const row=rows[rowOffset+i],group=candles[i],y=bstLwPixelCloseFromCandle540(group);
      if(Number.isFinite(Number(row?.c))&&Number.isFinite(y))
        samples.push({price:Number(row.c),y,time:row.t,rowIndex:rowOffset+i,groupIndex:i});
    }
    if(samples.length<5)return null;
    const meanX=samples.reduce((a,p)=>a+p.price,0)/samples.length,meanY=samples.reduce((a,p)=>a+p.y,0)/samples.length;
    let xx=0,yy=0,xy=0;
    for(const p of samples){const dx=p.price-meanX,dy=p.y-meanY;xx+=dx*dx;yy+=dy*dy;xy+=dx*dy;}
    if(xx<1e-10||yy<1e-6)return null;
    const slope=xy/xx,intercept=meanY-slope*meanX,r2=Math.max(0,Math.min(1,xy*xy/(xx*yy)));
    const errors=samples.map(p=>Math.abs(p.y-(intercept+slope*p.price))).sort((a,b)=>a-b);
    const medianError=errors[Math.floor(errors.length/2)];
    const bodyHeights=candles.map(g=>Math.max(1,Number(g?.y1)-Number(g?.y0))).filter(Number.isFinite).sort((a,b)=>a-b);
    const medianBody=bodyHeights.length?bodyHeights[Math.floor(bodyHeights.length/2)]:4;
    const last=samples.at(-1),lastError=Math.abs(last.y-(intercept+slope*last.price));
    const minR2=samples.length<12?.48:.78;
    const medianLimit=samples.length<12?Math.max(12,medianBody*3.5):Math.max(7,medianBody*2.2);
    const lastLimit=samples.length<12?Math.max(16,medianBody*4.5):Math.max(10,medianBody*2.8);
    if(slope<0&&r2>=minR2&&medianError<=medianLimit&&lastError<=lastLimit){
      return {intercept,slope,r2,sampleCount:samples.length,medianError,lastError,rowOffset,groupOffset,rows,
        windowScore:Number(windowFit.score),windowMedian:Number(windowFit.median),windowR2:Number(windowFit.r2),source:'CLOSE_PRICE_FIT'};
    }
    // At extreme zoom levels candle bodies can be only a few pixels high.
    // Fall back to the already sequence-matched OHLC extent regression; this
    // keeps the SMA values anchored to the verified visible candle window.
    if(windowFit&&windowFit.slope<0&&windowFit.r2>=.86&&windowFit.median<=34&&windowFit.mean<=58&&windowFit.directionMatch>=.35){
      return {intercept:windowFit.intercept,slope:windowFit.slope,r2:windowFit.r2,sampleCount:samples.length,
        medianError:windowFit.median,lastError:windowFit.mean,rowOffset,groupOffset,rows,
        windowScore:Number(windowFit.score),windowMedian:Number(windowFit.median),windowR2:Number(windowFit.r2),source:'OHLC_EXTENT_WINDOW_FIT'};
    }
    return null;
  }
  function bstLwRasterFindBarIndex540(rows,time,interval){
    const list=Array.isArray(rows)?rows:[],target=Number(time);
    if(!list.length||!Number.isFinite(target))return -1;
    let lo=0,hi=list.length-1;
    while(lo<=hi){const mid=(lo+hi)>>1,t=Number(list[mid]?.t);if(t===target)return mid;if(t<target)lo=mid+1;else hi=mid-1;}
    const candidates=[lo,hi].filter(i=>i>=0&&i<list.length);
    if(!candidates.length)return -1;
    const best=candidates.sort((a,b)=>Math.abs(list[a].t-target)-Math.abs(list[b].t-target))[0];
    return Math.abs(Number(list[best].t)-target)<=Math.max(2,(Number(interval)||60)*.6)?best:-1;
  }
    function bstLwChoosePixelTrendPair540(points,groups,side,tolerancePx=3,minDx=10){
    const pivots=(Array.isArray(points)?points:[]).filter(p=>
      Number.isFinite(Number(p?.x))&&Number.isFinite(Number(p?.y))&&Number.isInteger(Number(p?.index)))
      .slice(-12);
    const rows=Array.isArray(groups)?groups:[],lastIndex=rows.length-1,lastX=Number(rows.at(-1)?.x);
    if(pivots.length<2||rows.length<4||!Number.isFinite(lastX))return [];
    const tolerance=Math.max(1,Number(tolerancePx)||3),minimumDx=Math.max(8,Number(minDx)||10);
    let best=null;
    for(let i=0;i<pivots.length-1;i++)for(let j=i+1;j<pivots.length;j++){
      const a=pivots[i],b=pivots[j],dx=Number(b.x)-Number(a.x);
      if(dx<minimumDx||Number(b.index)<=Number(a.index)||lastX<=Number(b.x))continue;
      const dy=Number(b.y)-Number(a.y);
      // Screen Y is inverted: falling highs move down; rising lows move up.
      if(side==='high'&&dy< -tolerance*.35)continue;
      if(side==='low'&&dy> tolerance*.35)continue;
      const slope=dy/dx;let violations=0,touches=0,maxBreak=0;
      for(let k=Math.max(0,Number(a.index));k<=lastIndex;k++){
        const row=rows[k],x=Number(row?.x),edge=Number(side==='high'?row?.highY:row?.lowY);
        if(!Number.isFinite(x)||!Number.isFinite(edge)||x<Number(a.x))continue;
        const lineY=Number(a.y)+slope*(x-Number(a.x));
        const breach=side==='high'?lineY-edge:edge-lineY;
        if(breach>tolerance){violations++;maxBreak=Math.max(maxBreak,breach);}
        else if(Math.abs(edge-lineY)<=tolerance*1.5)touches++;
      }
      const allowed=Math.max(1,Math.floor((lastIndex-Number(a.index)+1)*.06));
      if(violations>allowed)continue;
      const projectedY=Number(a.y)+slope*(lastX-Number(a.x));
      if(!Number.isFinite(projectedY))continue;
      const prominence=Number(a.prominence||0)+Number(b.prominence||0);
      const recency=Number(b.index)/Math.max(1,rows.length);
      const score=prominence+dx*.01+Math.min(6,touches)*.18+recency*.35-
        violations*.8-maxBreak/Math.max(1,tolerance)*.12;
      if(!best||score>best.score)best={a,b,score,projectedY,lastX};
    }
    return best?[{x:Number(best.a.x),y:Number(best.a.y)},{x:best.lastX,y:best.projectedY}]:[];
  }
    function bstLwRasterDrawBodyAligned540(req,root,candidate,items,interval,sourceInterval,fitFailure,sourceBars=[],liveQuoteMatches=false,quoteClose=NaN){
    try{
      const canvas=candidate?.canvas,groups=candidate?.groups||[];
      if(!canvas||!canvas.isConnected||groups.length<5)return {ok:false,reason:'VISIBLE_BODY_GROUPS_INSUFFICIENT',candles:groups.length,fitFailure};
      const bodies=groups.map(g=>{
        if(g?.bodyMode!=='BODY'||!Number.isFinite(g.cx)||!Number.isFinite(g.bodyY0)||!Number.isFinite(g.bodyY1))return null;
        const closeY=bstLwPixelCloseFromCandle540(g);
        if(!Number.isFinite(closeY)||closeY<0||closeY>=canvas.height)return null;
        return {x:g.cx,y:closeY,range:Math.max(1,g.y1-g.y0),bodyStrength:Number(g.bodyStrength)||0};
      });
      const valid=bodies.filter(Boolean),ratio=valid.length/Math.max(1,groups.length);
      if(valid.length<5||ratio<.35)return {ok:false,reason:'VISIBLE_CANDLE_BODY_CONFIDENCE_LOW',candles:groups.length,bodyCandles:valid.length,bodyRatio:Number(ratio.toFixed(3)),fitFailure};
      const rect=canvas.getBoundingClientRect();if(rect.width<48||rect.height<48)return {ok:false,reason:'CANDLE_CANVAS_RECT_INVALID'};
      const cssX=x=>x*rect.width/canvas.width,cssY=y=>y*rect.height/canvas.height;
      const xs=valid.slice(1).map((q,i)=>q.x-valid[i].x).filter(x=>x>=3&&x<canvas.width*.25).sort((a,b)=>a-b);
      const spacing=xs.length?xs[Math.floor(xs.length/2)]:canvas.width/Math.max(24,valid.length);
      const maxGap=spacing*2.4*rect.width/canvas.width;
      // Use the complete verified feed history for long-period averages. The
      // visible pixel groups may contain fewer than 100 candles; the indicator
      // calculator emits partial-window values until the full period is available.
      const sourceRows=bstLwNormalizeBars(sourceBars);
      // v4.12.40: live-edge calibration must not reuse a historical-window fit.
      // When the live quote is confirmed, discard any historical-window fit first.
      // A visually similar old window must never be used to position live-edge MAs.
      let bodyPriceFit=liveQuoteMatches?null:bstLwRasterFitBodyPrice540(sourceRows,groups);
      // v4.12.40: when the live quote matches the newest OHLC candle, do not
      // accept a visually similar historical window as the current viewport.
      // Refit the visible groups against the OHLC tail and anchor the final
      // candle close to its detected body pixel before mapping long MAs.
      if(liveQuoteMatches&&Number.isFinite(Number(quoteClose))&&sourceRows.length>=9&&groups.length>=9){
        // Align a short, recent tail rather than requiring every visible pixel
        // group to have a corresponding feed candle. Bubinga may omit older
        // bars from its live feed while the canvas still displays them.
        const tailCount=Math.min(30,sourceRows.length,groups.length);
        const tailStart=sourceRows.length-tailCount,groupStart=groups.length-tailCount;
        const tailRows=sourceRows.slice(tailStart),tailGroups=groups.slice(groupStart);
        const tailFit=bstLwRasterFitWindow(tailRows,tailGroups),lastBar=tailRows.at(-1),lastGroup=tailGroups.at(-1);
        const lastCloseY=bstLwPixelCloseFromCandle540(lastGroup);
        if(tailFit&&lastBar&&Number.isFinite(lastCloseY)){
          const quoteY=tailFit.intercept+tailFit.slope*Number(quoteClose);
          const candleY=tailFit.intercept+tailFit.slope*Number(lastBar.c);
          const quoteError=Math.abs(quoteY-lastCloseY),candleError=Math.abs(candleY-lastCloseY);
          const limit=Math.max(14,canvas.height*.02);
          if(Number.isFinite(quoteError)&&Number.isFinite(candleError)&&quoteError<=limit&&candleError<=limit){
            bodyPriceFit={...tailFit,rowOffset:tailStart+tailFit.start,groupOffset:groupStart,rows:sourceRows,
              source:'LIVE_RIGHT_EDGE_TAIL30',liveQuoteAnchorError:quoteError};
          }
        }
      }
      // v4.12.41: short-tail regression fallback.
      // If the strict sequence fitter rejects a partially populated live tail,
      // use only the newest aligned candle pairs after the live quote has been
      // independently confirmed. Require a strong linear price/pixel fit and
      // a close-price anchor check; never fall back to an old viewport window.
      if(!bodyPriceFit&&liveQuoteMatches&&Number.isFinite(Number(quoteClose))&&sourceRows.length>=9&&groups.length>=9){
        const n=Math.min(20,sourceRows.length,groups.length),rowStart=sourceRows.length-n,groupStart=groups.length-n;
        const pairs=[];
        for(let i=0;i<n;i++){
          const bar=sourceRows[rowStart+i],group=groups[groupStart+i],y=bstLwPixelCloseFromCandle540(group);
          if(Number.isFinite(Number(bar?.c))&&Number.isFinite(y))pairs.push({price:Number(bar.c),y});
        }
        const lastBar=sourceRows.at(-1),lastGroup=groups.at(-1),lastY=bstLwPixelCloseFromCandle540(lastGroup);
        if(pairs.length>=8&&Number.isFinite(lastY)&&lastBar){
          const mx=pairs.reduce((s,p)=>s+p.price,0)/pairs.length,my=pairs.reduce((s,p)=>s+p.y,0)/pairs.length;
          let xx=0,yy=0,xy=0;
          for(const p of pairs){const dx=p.price-mx,dy=p.y-my;xx+=dx*dx;yy+=dy*dy;xy+=dx*dy;}
          if(xx>1e-10&&yy>1e-6){
            const slope=xy/xx,intercept=my-slope*mx,r2=xy*xy/(xx*yy);
            const errors=pairs.map(p=>Math.abs(p.y-(intercept+slope*p.price))).sort((a,b)=>a-b);
            const medianError=errors[Math.floor(errors.length/2)];
            const quoteError=Math.abs(intercept+slope*Number(quoteClose)-lastY);
            const candleError=Math.abs(intercept+slope*Number(lastBar.c)-lastY);
            const bodyHeights=groups.slice(groupStart).map(g=>Math.max(1,Number(g?.y1)-Number(g?.y0))).filter(Number.isFinite).sort((a,b)=>a-b);
            const medianBody=bodyHeights.length?bodyHeights[Math.floor(bodyHeights.length/2)]:4;
            const errorLimit=Math.max(16,medianBody*4.5),anchorLimit=Math.max(18,canvas.height*.035);
            if(slope<0&&r2>=.62&&medianError<=errorLimit&&quoteError<=anchorLimit&&candleError<=anchorLimit){
              bodyPriceFit={intercept,slope,r2,sampleCount:pairs.length,medianError,lastError:candleError,
                rowOffset:rowStart,groupOffset:groupStart,rows:sourceRows,source:'LIVE_RIGHT_EDGE_REGRESSION20',
                liveQuoteAnchorError:quoteError};
            }
          }
        }
      }
      // v4.12.42: candle-sequence-only tail calibration.
      // Some Bubinga layouts do not expose a readable live quote label. In that
      // case a verified 20-candle OHLC/pixel sequence may still anchor the newest
      // edge. Require strong regression quality and a tight last-candle residual;
      // never use a broad historical-window match for the live edge.
      if(!bodyPriceFit&&sourceRows.length>=20&&groups.length>=20){
        const n=Math.min(20,sourceRows.length,groups.length);
        const rowStart=sourceRows.length-n,groupStart=groups.length-n;
        const tailFit=bstLwRasterFitWindow(sourceRows.slice(rowStart),groups.slice(groupStart));
        const lastBar=sourceRows.at(-1),lastGroup=groups.at(-1);
        const lastY=bstLwPixelCloseFromCandle540(lastGroup);
        if(tailFit&&lastBar&&Number.isFinite(lastY)){
          const projected=tailFit.intercept+tailFit.slope*Number(lastBar.c);
          const lastError=Math.abs(projected-lastY);
          const medianLimit=Math.max(9,canvas.height*.018);
          const anchorLimit=Math.max(12,canvas.height*.025);
          if(tailFit.r2>=.88&&tailFit.median<=medianLimit&&lastError<=anchorLimit&&tailFit.slope<0){
            bodyPriceFit={...tailFit,rowOffset:rowStart+tailFit.start,groupOffset,rows:sourceRows,
              source:'VERIFIED_CANDLE_TAIL20_NO_QUOTE_LABEL',lastError};
          }
        }
      }
      // v4.12.46: robust live-tail calibration using a Theil-Sen fit.
      // OLS can be rejected by a small number of merged/ambiguous candle pixels.
      // This fallback uses only the newest aligned candles and is accepted only
      // when the newest OHLC close agrees with the detected rightmost body.
      if(!bodyPriceFit&&liveQuoteMatches&&Number.isFinite(Number(quoteClose))&&sourceRows.length>=12&&groups.length>=12){
        const n=Math.min(30,sourceRows.length,groups.length),rowStart=sourceRows.length-n,groupStart=groups.length-n,pairs=[];
        for(let i=0;i<n;i++){
          const bar=sourceRows[rowStart+i],group=groups[groupStart+i],y=bstLwPixelCloseFromCandle540(group);
          const price=Number(bar?.c);
          if(Number.isFinite(price)&&Number.isFinite(y))pairs.push({price,y});
        }
        const slopes=[];
        for(let i=0;i<pairs.length;i++)for(let j=i+1;j<pairs.length;j++){
          const dx=pairs[j].price-pairs[i].price;
          if(Math.abs(dx)>Math.max(1e-10,Math.abs(pairs[i].price)*1e-12)){
            const slope=(pairs[j].y-pairs[i].y)/dx;
            if(Number.isFinite(slope)&&slope<0)slopes.push(slope);
          }
        }
        if(pairs.length>=12&&slopes.length>=30){
          slopes.sort((a,b)=>a-b);
          const slope=slopes[Math.floor(slopes.length/2)];
          const intercepts=pairs.map(p=>p.y-slope*p.price).sort((a,b)=>a-b);
          const intercept=intercepts[Math.floor(intercepts.length/2)];
          const errors=pairs.map(p=>Math.abs(p.y-(intercept+slope*p.price))).sort((a,b)=>a-b);
          const medianError=errors[Math.floor(errors.length/2)];
          const lastBar=sourceRows.at(-1),lastGroup=groups.at(-1),lastY=bstLwPixelCloseFromCandle540(lastGroup);
          const quoteError=Math.abs(intercept+slope*Number(quoteClose)-lastY);
          const candleError=Math.abs(intercept+slope*Number(lastBar?.c)-lastY);
          const bodyHeights=groups.slice(groupStart).map(g=>Math.max(1,Number(g?.y1)-Number(g?.y0))).filter(Number.isFinite).sort((a,b)=>a-b);
          const medianBody=bodyHeights.length?bodyHeights[Math.floor(bodyHeights.length/2)]:4;
          const errorLimit=Math.max(18,medianBody*5.5),anchorLimit=Math.max(20,canvas.height*.04);
          if(slope<0&&Number.isFinite(intercept)&&medianError<=errorLimit&&quoteError<=anchorLimit&&candleError<=anchorLimit){
            bodyPriceFit={intercept,slope,r2:null,sampleCount:pairs.length,medianError,lastError:candleError,
              rowOffset:rowStart,groupOffset,rows:sourceRows,source:'LIVE_RIGHT_EDGE_THEIL_SEN30',
              liveQuoteAnchorError:quoteError};
          }
        }
      }
      // If no live-tail calibration was accepted, the verified price-axis
      // fallback is still available, but only after live quote confirmation.
      if(!bodyPriceFit&&liveQuoteMatches&&Number.isFinite(Number(quoteClose))){
        const axisCandidate=bstLwRasterFitFromAxis(root,canvas,sourceRows,groups);
        const axisVerified=bstLwRasterVerifyAxisFit540(axisCandidate,canvas,sourceRows,groups,Number(quoteClose));
        if(axisVerified){
          bodyPriceFit={...axisVerified,rowOffset:axisVerified.start,groupOffset:0,rows:sourceRows};
        }
      }
      const closePoints=valid.map(q=>({x:cssX(q.x),y:cssY(q.y)}));
      const indicatorStart=Math.max(0,closePoints.length-50);
      const historyFeatures=sourceRows.length?bstLwIndicators(sourceRows):null;
      const historyIndexByTime=new Map(sourceRows.map((bar,index)=>[bar.t,index]));
      const historySmaToPixels=(key)=>{
        if(!bodyPriceFit||!historyFeatures||!Array.isArray(historyFeatures[key]))return [];
        const out=[];
        for(const point of historyFeatures[key]){
          const index=historyIndexByTime.get(point.time);
          if(!Number.isInteger(index)||index<bodyPriceFit.rowOffset)continue;
          const groupIndex=bodyPriceFit.groupOffset+(index-bodyPriceFit.rowOffset);
          const group=groups[groupIndex];
          if(!group||!Number.isFinite(group.cx))continue;
          const x=cssX(group.cx),y=cssY(bodyPriceFit.intercept+bodyPriceFit.slope*Number(point.value));
          if(Number.isFinite(x)&&Number.isFinite(y)&&y>-80&&y<rect.height+80)out.push({x,y});
        }
        return out;
      };
      const ema=(period)=>{
        const alpha=2/(period+1),out=[];let value=null;
        for(let i=0;i<closePoints.length;i++){
          const p=closePoints[i];value=value==null?p.y:alpha*p.y+(1-alpha)*value;
          if(i>=period-1&&i>=indicatorStart)out.push({x:p.x,y:value});
        }
        return out;
      };
      const ema9=ema(9),ema20=ema(20),upper=[],middle=[],lower=[];
      for(let i=Math.max(19,indicatorStart);i<closePoints.length;i++){
        const w=closePoints.slice(i-19,i+1),mean=w.reduce((a,p)=>a+p.y,0)/20;
        const variance=w.reduce((a,p)=>a+(p.y-mean)**2,0)/20,sd=Math.sqrt(Math.max(0,variance)),p=closePoints[i];
        middle.push({x:p.x,y:mean});upper.push({x:p.x,y:mean-2*sd});lower.push({x:p.x,y:mean+2*sd});
      }
      const sma=(period)=>{const out=[];let total=0;for(let i=0;i<closePoints.length;i++){total+=closePoints[i].y;if(i>=period)total-=closePoints[i-period].y;if(i>=period-1&&i>=indicatorStart)out.push({x:closePoints[i].x,y:total/period});}return out;};
      // Long MAs are mapped from full OHLC history, not just visible pixels.
      const sma100=historySmaToPixels('sma100'),sma200=historySmaToPixels('sma200');
      const native=req?.nativeStudiesPresent||{},oneMinuteOnly=Math.abs(Number(interval)-60)<1,definitions=[
        ...(oneMinuteOnly&&req?.indicatorsEnabled!==false&&native.ma!==true?[
          ['EMA9',ema9,'#FFD84D',2.8,''],['EMA20',ema20,'#24D8D0',2.6,'']
        ]:[]),
        ...(oneMinuteOnly&&req?.indicatorsEnabled!==false?[
          ['SMA100',sma100,'#FF9F43',2.4,''],['SMA200',sma200,'#B58CFF',2.6,'']
        ]:[]),
        ...(oneMinuteOnly&&req?.indicatorsEnabled!==false&&native.bb!==true&&!req?.hideBb?[
          ['BB上限',upper,'#AFA0FF',1.5,''],['BB中央',middle,'#E3DCFF',1.25,'6 4'],['BB下限',lower,'#AFA0FF',1.5,'']
        ]:[])
      ];
      const parent=document.body||document.documentElement;if(!parent)return {ok:false,reason:'FRAME_BODY_NOT_READY'};
      const htfTail=(Array.isArray(req?.higherTimeframeBars)?req.higherTimeframeBars.slice(-3).map(b=>[b?.t,b?.h,b?.l,b?.c].join(':')).join('|'):'');
      // The raster cache must also track the live marker inputs. Candle pixels
      // can remain unchanged while a new signal arrives; omitting these fields
      // would return an old SVG and hide the new direction marker.
      const cacheSignal=(Array.isArray(items)?items:[]).filter(m=>{
        const dir=String(m?.dir||'').toUpperCase(),entry=bstLwTime(m?.entry);
        return ['HIGH','LOW'].includes(dir)&&Number.isFinite(entry);
      }).sort((a,b)=>bstLwTime(b?.entry)-bstLwTime(a?.entry))[0];
      const cacheLatestBar=Array.isArray(sourceBars)&&sourceBars.length?bstLwNormalizeBars(sourceBars).at(-1):null;
      const cacheQuoteMatches=!!liveQuoteMatches&&Number.isFinite(Number(quoteClose))&&!!cacheLatestBar&&
        Math.abs(Number(cacheLatestBar.c)-Number(quoteClose))<=Math.max(Math.abs(Number(quoteClose))*.00003,Number(cacheLatestBar.h-cacheLatestBar.l)*1.5,1e-8);
      const markerCacheKey=[String(cacheSignal?.dir||''),Number.isFinite(bstLwTime(cacheSignal?.entry))?bstLwTime(cacheSignal?.entry):'',
        cacheSignal?.confidence??cacheSignal?.score??'',cacheQuoteMatches?1:0].join(':');
      const signature=[String(req?.target||''),canvas.width,canvas.height,Math.round(rect.left),Math.round(rect.top),
        Math.round(interval||0),valid.length,valid.slice(0,5).map(q=>q.x.toFixed(1)+':'+q.y.toFixed(1)).join('|'),
        valid.slice(-5).map(q=>q.x.toFixed(1)+':'+q.y.toFixed(1)).join('|'),bodyPriceFit?.rowOffset,bodyPriceFit?.source,
        sma100.length,sma200.length,sma100.slice(-3).map(q=>q.y.toFixed(1)).join(','),sma200.slice(-3).map(q=>q.y.toFixed(1)).join(','),
        req?.indicatorsEnabled,req?.nativeStudiesPresent?.ma,req?.nativeStudiesPresent?.bb,htfTail,markerCacheKey].join('~');
      const cached=bstLwRasterRenderCache.get(root);
      if(cached&&cached.signature===signature&&cached.svg?.isConnected)return {...cached.result,cached:true};
      let svg=bstLwRasterSvgByRoot.get(root);
      if(!svg||!svg.isConnected){svg=bstLwRasterSvgEl('svg',{},parent);bstLwRasterSvgByRoot.set(root,svg);}
      svg.replaceChildren();svg.setAttribute('data-bst489-candle-overlay','1');
      svg.removeAttribute('data-bst488-calibrated-overlay');svg.__bstLwOwner540=root;
      svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);svg.setAttribute('preserveAspectRatio','none');
      Object.assign(svg.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',
        overflow:'hidden',pointerEvents:'none',zIndex:'2147483000',display:'block',visibility:'visible'});
      let indicatorLines=0,indicatorPoints=0;const paths={};
      // Draw only the newest direction marker in the pixel-only fallback, and
      // only when the live quote independently matches recent source OHLC.
      // Historical timestamps are deliberately suppressed here because this
      // fallback does not prove full viewport-to-feed time alignment.
      let latestSignalMarkerCount=0,latestSignalMarkerReason='NO_CURRENT_SIGNAL';
      if(liveQuoteMatches&&Number.isFinite(Number(quoteClose))&&valid.length&&Array.isArray(sourceBars)&&sourceBars.length){
        const latestBar=bstLwNormalizeBars(sourceBars).at(-1),latestBody=valid.at(-1);
        const latestBarMatches=!!latestBar&&Math.abs(Number(latestBar.c)-Number(quoteClose))<=Math.max(Math.abs(Number(quoteClose))*.00003,Number(latestBar.h-latestBar.l)*1.5,1e-8);
        const currentSignals=(Array.isArray(items)?items:[]).filter(m=>{
          const dir=String(m?.dir||'').toUpperCase();if(!['HIGH','LOW'].includes(dir))return false;
          const entry=bstLwTime(m?.entry);if(!Number.isFinite(entry)||!Number.isFinite(Number(latestBar?.t)))return false;
          return Math.abs(entry-Number(latestBar.t))<=Math.max(10,Number(interval)||60);
        }).sort((a,b)=>bstLwTime(b?.entry)-bstLwTime(a?.entry));
        const signal=currentSignals.at(0);
        if(signal&&latestBar&&latestBody&&latestBarMatches){
          const dir=String(signal.dir).toUpperCase(),x=cssX(latestBody.x);
          const closeY=cssY(latestBody.y);
          const y=dir==='HIGH'?Math.min(rect.height-14,closeY+16):Math.max(14,closeY-16);
          const color=dir==='HIGH'?'#35e6a1':'#ff8192',glyph=dir==='HIGH'?'▲':'▼';
          const g=bstLwRasterSvgEl('g',{'data-bst-current-signal':'1'},svg);
          bstLwRasterSvgEl('circle',{cx:x,cy:y,r:10,fill:'#102235',stroke:color,'stroke-width':2},g);
          bstLwRasterSvgEl('text',{x,y:y+.5,'text-anchor':'middle','dominant-baseline':'central',fill:color,'font-size':12,'font-weight':'900','font-family':'Arial,sans-serif'},g).textContent=glyph;
          latestSignalMarkerCount=1;latestSignalMarkerReason='LIVE_QUOTE_AND_ENTRY_TIME_MATCHED';
        }else latestSignalMarkerReason=latestBarMatches?'NO_SIGNAL_MATCHING_LATEST_BAR':'LATEST_BAR_PRICE_NOT_MATCHED';
      }else latestSignalMarkerReason='LIVE_QUOTE_NOT_VERIFIED';
      if(req?.indicatorsEnabled!==false){
        for(const [name,points,color,width,dash] of definitions){
          const d=points.length===1?`M ${Math.max(0,points[0].x-spacing*.55)} ${points[0].y} L ${Math.min(rect.width,points[0].x+spacing*.55)} ${points[0].y}`:bstLwSmoothPath539(points,maxGap);
          if(!d)continue;
          paths[name]=points;bstLwRasterSvgEl('path',{d,fill:'none',stroke:'#061522','stroke-width':width+1.35,
            'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash,'vector-effect':'non-scaling-stroke',opacity:.78},svg);
          bstLwRasterSvgEl('path',{d,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round',
            'stroke-linejoin':'round','stroke-dasharray':dash,'vector-effect':'non-scaling-stroke',opacity:1},svg);
          indicatorLines++;indicatorPoints+=points.length;
        }
        if(native.bb!==true&&!req?.hideBb&&upper.length>=2&&lower.length>=2){
          const top=bstLwSmoothPath539(upper,maxGap),bottom=bstLwSmoothPath539(lower.slice().reverse(),maxGap);
          if(top&&bottom){const band=bstLwRasterSvgEl('path',{d:top+' '+bottom+' Z',fill:'#A99AFF','fill-opacity':'.055',stroke:'none'},svg);if(svg.firstChild!==band)svg.insertBefore(band,svg.firstChild);}
        }
      }
      // Structure lines are derived from the same visible candle pixels. This
      // route never projects feed prices onto an unverified vertical scale.
      const structureGroups=groups.slice(-50),pivotHigh=[],pivotLow=[];
      const bodyHeights=structureGroups.map(q=>Math.max(1,Number(q.y1)-Number(q.y0))).filter(Number.isFinite);
      const medianBody=bstLwRasterMedian540(bodyHeights);
      const prominenceFloor=Math.max(3,medianBody*.22);
      for(let i=2;i<structureGroups.length-2;i++){
        const g=structureGroups[i];if(!Number.isFinite(g?.y0)||!Number.isFinite(g?.y1))continue;
        const win=structureGroups.slice(i-2,i+3),left=structureGroups.slice(Math.max(0,i-10),i),right=structureGroups.slice(i+1,Math.min(structureGroups.length,i+11));
        if(left.length<3||right.length<3)continue;
        const localHigh=win.every((q,j)=>j===2||g.y0<=q.y0);
        const localLow=win.every((q,j)=>j===2||g.y1>=q.y1);
        if(localHigh){const prominence=Math.min(...left.map(q=>q.y0),...right.map(q=>q.y0))-g.y0;if(prominence>=prominenceFloor)pivotHigh.push({x:cssX(g.cx),y:cssY(g.y0),prominence,index:i});}
        if(localLow){const prominence=g.y1-Math.max(...left.map(q=>q.y1),...right.map(q=>q.y1));if(prominence>=prominenceFloor)pivotLow.push({x:cssX(g.cx),y:cssY(g.y1),prominence,index:i});}
      }
      // A flat/ranging chart may not satisfy the prominence threshold. Keep
      // two separated confirmed extrema as a conservative visual fallback.
      const addFallbackPivots=(source,target,edge,mode)=>{
        if(target.length>=2)return;
        const pool=structureGroups.map((g,i)=>({g,i,score:Number(g?.[edge]),x:cssX(g?.cx),y:cssY(g?.[edge])}))
          .filter(p=>Number.isFinite(p.score)&&Number.isFinite(p.x)&&Number.isFinite(p.y));
        pool.sort((a,b)=>mode==='high'?a.score-b.score:b.score-a.score);
        for(const p of pool){
          if(target.some(q=>Math.abs(q.x-p.x)<Math.max(12,spacing*2)))continue;
          target.push({x:p.x,y:p.y,prominence:Math.max(prominenceFloor,medianBody),index:p.i});
          if(target.length>=2)break;
        }
        target.sort((a,b)=>a.x-b.x);
      };
      addFallbackPivots(structureGroups,pivotHigh,'y0','high');
      addFallbackPivots(structureGroups,pivotLow,'y1','low');
      const last=valid.at(-1),currentY=cssY(last.y);
      const nearestHigh=pivotHigh.filter(p=>p.y<currentY).sort((a,b)=>Math.abs(currentY-a.y)-Math.abs(currentY-b.y))[0]
        ||pivotHigh.slice().sort((a,b)=>a.y-b.y)[0];
      const nearestLow=pivotLow.filter(p=>p.y>currentY).sort((a,b)=>Math.abs(currentY-a.y)-Math.abs(currentY-b.y))[0]
        ||pivotLow.slice().sort((a,b)=>b.y-a.y)[0];
      const trendGroups=structureGroups.map(g=>({x:cssX(g.cx),highY:cssY(g.y0),lowY:cssY(g.y1)}));
      const trendTolerance=Math.max(3,medianBody*.24*rect.height/canvas.height);
      const trendSpacing=Math.max(8,spacing*2*rect.width/canvas.width);
      const highs=bstLwChoosePixelTrendPair540(pivotHigh,trendGroups,'high',trendTolerance,trendSpacing);
      const lows=bstLwChoosePixelTrendPair540(pivotLow,trendGroups,'low',trendTolerance,trendSpacing);
      const structure=bstLwDrawStructureSvg(svg,rect.width,rect.height,
        highs.length?highs.map(p=>({x:p.x,y:p.y})):[],
        lows.length?lows.map(p=>({x:p.x,y:p.y})):[],
        nearestHigh?{x:0,y:nearestHigh.y}:null,nearestLow?{x:0,y:nearestLow.y}:null,{
          resistanceLabel:'R',supportLabel:'S'
        });
      // Keep the visible-candle fallback self-contained. v4.10.0 referenced
      // higherStructure/higherStructureDraw in its result without defining them,
      // so an uncalibrated mobile chart threw and discarded every SVG line.
      const higherRows=bstLwNormalizeBars(req?.higherTimeframeBars);
      const useFiveMinuteCalibration=Math.abs(Number(interval)-300)<1&&higherRows.length>=17;
      const calibrationRows=useFiveMinuteCalibration?higherRows:sourceRows;
      const structureTargetRows=useFiveMinuteCalibration?higherRows:sourceRows;
      const currentStructure=bstLwBuildStructureSeries(sourceRows),currentMeta=currentStructure.meta||{};
      const higherStructure=bstLwResolveHigher5mStructure540(higherRows.length?higherRows:req?.higherTimeframeBars,structureTargetRows,interval);
      const structurePriceFit=useFiveMinuteCalibration?bstLwRasterFitBodyPrice540(calibrationRows,groups):bodyPriceFit;
      const mapHigherSeries=series=>{
        if(!structurePriceFit||!Array.isArray(series))return [];
        const mapped=[];
        const mappedRows=structurePriceFit.rows||calibrationRows;
        for(const row of series){
          const index=bstLwRasterFindBarIndex540(mappedRows,row?.time,interval);
          if(index<structurePriceFit.rowOffset||index<0)continue;
          const groupIndex=structurePriceFit.groupOffset+(index-structurePriceFit.rowOffset),g=groups[groupIndex];
          if(!g||!Number.isFinite(g.cx))continue;
          const rawY=structurePriceFit.intercept+structurePriceFit.slope*Number(row.value);
          if(!Number.isFinite(rawY))continue;
          mapped.push({x:cssX(g.cx),y:cssY(rawY)});
        }
        return mapped.length>=2?[mapped[0],mapped.at(-1)]:[];
      };
      const higherTrendHigh=mapHigherSeries(higherStructure.trendResistance);
      const higherTrendLow=mapHigherSeries(higherStructure.trendSupport);
      const higherHighValue=higherStructure.resistance.at(-1)?.value;
      const higherLowValue=higherStructure.support.at(-1)?.value;
      const higherHighY=structurePriceFit&&Number.isFinite(higherHighValue)?cssY(structurePriceFit.intercept+structurePriceFit.slope*higherHighValue):NaN;
      const higherLowY=structurePriceFit&&Number.isFinite(higherLowValue)?cssY(structurePriceFit.intercept+structurePriceFit.slope*higherLowValue):NaN;
      const higherStructureDraw=structurePriceFit?bstLwDrawStructureSvg(svg,rect.width,rect.height,higherTrendHigh,higherTrendLow,
        Number.isFinite(higherHighY)?{x:0,y:higherHighY}:null,Number.isFinite(higherLowY)?{x:0,y:higherLowY}:null,{
          resistanceColor:'#F4AC45',supportColor:'#43B5F2',trendResistanceColor:'#F4AC45',trendSupportColor:'#43B5F2',
          resistanceLabel:'5m R',supportLabel:'5m S',trendResistanceLabel:'5m TR',trendSupportLabel:'5m TS'
        }):{lines:0,levels:0,trends:0};
      const indicatorsExpected=Math.abs(Number(interval)-60)<1&&req?.indicatorsEnabled!==false;
      const indicatorsOk=!indicatorsExpected||indicatorLines>=3;
      const result={ok:indicatorsOk,indicatorsOk,marksOk:items.length===0||latestSignalMarkerCount>0,
        latestSignalMarkerCount,latestSignalMarkerReason,
        mode:'VISIBLE_CANDLE_BODY_PIXEL_ALIGNED',api:'visible-candle-body-pixels',target:String(req?.target||''),interval,sourceInterval,
        root:{width:Math.round(rect.width),height:Math.round(rect.height)},bars:valid.length,totalBars:valid.length,
        candlesDetected:groups.length,bodyCandles:valid.length,bodyRatio:Number(ratio.toFixed(3)),
        indicatorLines,indicatorPoints,
        sourceHistoryBars:sourceRows.length,
        historySma100Points:historyFeatures?.sma100?.length||0,
        historySma200Points:historyFeatures?.sma200?.length||0,
        bodyPriceFitSource:bodyPriceFit?.source||null,
        bodyPriceFitR2:Number.isFinite(bodyPriceFit?.r2)?Number(bodyPriceFit.r2.toFixed(4)):null,
        bodyPriceFitSampleCount:Number(bodyPriceFit?.sampleCount)||0,
        indicatorCounts:{ema9:ema9.length,ema20:ema20.length,sma100:sma100.length,sma200:sma200.length,bbUpper:upper.length,bbMid:middle.length,bbLower:lower.length},
        structureLines:structure.lines,structureLevels:structure.levels,trendLines:structure.trends,
        structureContext:currentMeta.context||null,structureLevelsDetail:bstLwStructureLevelsSummary540(currentMeta),
        higherTimeframeBars:higherStructure.barCount,higherTimeframeLines:higherStructureDraw.lines,higherTimeframeLevels:higherStructureDraw.levels,higherTimeframeTrends:higherStructureDraw.trends,
        higherTimeframeContext:higherStructure.context||null,higherTimeframeLevelsDetail:higherStructure.levels||bstLwStructureLevelsSummary540(higherStructure.meta||{}),
        projection:{method:'VISIBLE_CANDLE_BODY_AFFINE',x:'actual-candle-center',y:'actual-candle-close-pixel',
          priceAxis:'linear-affine',priceTimeAlignmentRequired:false},
        calibrationFallback:fitFailure||'OHLC_PRICE_FIT_UNAVAILABLE',bodyCalibrationSource:useFiveMinuteCalibration?'VERIFIED_5M':'SOURCE_INTERVAL',maBbVisible:indicatorsExpected,reason:indicatorsOk?'':'VISIBLE_INDICATOR_POINTS_INSUFFICIENT'};
      bstLwRasterCanvasByRoot.set(root,canvas);bstLwRasterRenderCache.set(root,{signature,svg,result});return result;
    }catch(e){return {ok:false,reason:'VISIBLE_CANDLE_PIXEL_RENDER_ERROR',error:String(e?.message||e).slice(0,140)}}
  }
  function bstLwRasterMedian540(values){
    const a=(Array.isArray(values)?values:[]).filter(Number.isFinite).sort((x,y)=>x-y);
    return a.length?a[Math.floor(a.length/2)]:0;
  }
  function bstLwRasterDraw(req,root,bars,items,interval,sourceInterval){
    try{
      // Cross-check the feed's latest prices against the live chart OHLC label
      // before using pixel geometry. A different instrument or stale feed must
      // never receive projected indicator/signal coordinates.
      let quoteClose=NaN;for(let e=root,n=0;e&&n<10;e=e.parentElement,n++){const tx=String(e.innerText||e.textContent||'');const m=tx.match(/\bC\s*([-+]?\d[\d,]*(?:\.\d+)?)/i);if(m){quoteClose=Number(m[1].replace(/,/g,''));break}}
      if(Number.isFinite(quoteClose)){const recent=bars.slice(-4),diff=Math.min(...recent.map(b=>Math.abs(b.c-quoteClose))),range=Math.max(1e-9,...recent.map(b=>b.h-b.l)),tol=Math.max(Math.abs(quoteClose)*.00003,range*1.5,1e-8);if(diff>tol)return {ok:false,reason:'SOURCE_PRICE_NOT_MATCHING_CHART',quoteClose,sourceClose:bars.at(-1)?.c,priceGap:Number(diff.toPrecision(6)),tolerance:Number(tol.toPrecision(6)),bars:bars.length}}
      const canvases=[...root.querySelectorAll('canvas')].filter(c=>c.width>300&&c.height>300&&c.getBoundingClientRect().width>150&&c.getBoundingClientRect().height>200).slice(0,6);
      if(!canvases.length)return {ok:false,reason:'RASTER_CANDLE_CANVAS_NOT_FOUND',bars:bars.length};
      let selected=null;const canvasCandidates=[];
      const recentBars=bars.slice(-4),recentRange=Math.max(1e-9,...recentBars.map(b=>b.h-b.l));
      const liveTolerance=Math.max(Math.abs(quoteClose||0)*.00003,recentRange*1.5,1e-8);
      const liveQuoteMatches=Number.isFinite(quoteClose)&&recentBars.some(b=>Math.abs(b.c-quoteClose)<=liveTolerance);
      for(const canvas of canvases){
        const groups=bstLwRasterReadGroups(canvas);if(!groups||groups.length<5)continue;
        let fit=null,fitMode='OHLC_PIXEL_REGRESSION';
        // First prefer a full OHLC-to-pixel match. This is the only path for
        // scrolled historical windows and gives exact candle/time alignment.
        if(liveQuoteMatches&&groups.length>=5&&bars.length>=groups.length){
          const tailStart=bars.length-groups.length,tail=bars.slice(tailStart),tailFit=bstLwRasterFitWindow(tail,groups);
          if(tailFit){
            const last=groups[groups.length-1];
            const anchorY=last.bodyMode==='BODY'&&Number.isFinite(last.bodyY0)&&Number.isFinite(last.bodyY1)
              ?(last.bodyY0+last.bodyY1)/2:(last.y0+last.y1)/2;
            const quoteY=tailFit.intercept+tailFit.slope*quoteClose;
            if(Number.isFinite(quoteY)&&Math.abs(quoteY-anchorY)<=Math.max(18,canvas.height*.035)){
              fit={...tailFit,start:tailStart+tailFit.start,end:tailStart+tailFit.end,source:'LIVE_RIGHT_EDGE_OHLC',score:tailFit.score};
            }
          }
        }
        if(!fit){fit=bstLwRasterFitWindow(bars,groups);if(fit)fitMode='OHLC_PIXEL_REGRESSION';}
        // Axis labels are allowed only for the live right edge and only after
        // the scale is checked against several actual candle bodies + live close.
        if(!fit&&liveQuoteMatches){
          const rawAxis=bstLwRasterFitFromAxis(root,canvas,bars,groups);
          const verifiedAxis=bstLwRasterVerifyAxisFit540(rawAxis,canvas,bars,groups,quoteClose);
          if(verifiedAxis){fit=verifiedAxis;fitMode='PRICE_AXIS_LABELS_VERIFIED';}
        }
        const bodyCount=groups.filter(g=>g.bodyMode==='BODY'&&Number(g.bodyStrength)>=.16).length;canvasCandidates.push({canvas,groups,fit,fitMode,bodyCount,bodyRatio:bodyCount/Math.max(1,groups.length)});
        if(fit&&(!selected||fit.score<selected.fit.score))selected={canvas,groups,fit,fitMode};
      }
      if(!selected){
        // Do not leave the chart blank merely because feed OHLC cannot be
        // paired with the historical viewport. Select a true candle-body layer
        // by body confidence and derive visual EMA/BB in that exact pixel space.
        const pixelCandidates=canvasCandidates.filter(x=>x.bodyCount>=24&&x.bodyRatio>=.52)
          .sort((a,b)=>(b.bodyCount*b.bodyRatio)-(a.bodyCount*a.bodyRatio));
        const best=pixelCandidates[0],second=pixelCandidates[1];
        if(best&&(!second||(best.bodyCount*best.bodyRatio-second.bodyCount*second.bodyRatio)>=Math.max(3,best.bodyCount*.055))){
          const pixelResult=bstLwRasterDrawBodyAligned540(req,root,best,items,interval,sourceInterval,'PRICE_TIME_ALIGNMENT_FAILED',bars,liveQuoteMatches,quoteClose);
          if(pixelResult.ok)return pixelResult;
        }
        const bestGroups=Math.max(0,...canvasCandidates.map(x=>x.groups.length));
        if(!bestGroups)return {ok:false,reason:'CANDLE_PIXELS_NOT_FOUND',bars:bars.length,candidates:canvases.length};
        bstLwRasterClear(root);
        return {ok:false,reason:'PRICE_TIME_ALIGNMENT_FAILED',alignmentRequired:true,bars:bars.length,
          candles:bestGroups,liveQuoteMatches,axisFitRejected:true,
          pixelCandidates:pixelCandidates.map(x=>({width:x.canvas.width,height:x.canvas.height,groups:x.groups.length,bodyCount:x.bodyCount,bodyRatio:Number(x.bodyRatio.toFixed(3))})),
          canvasCandidates:canvasCandidates.map(x=>({width:x.canvas.width,height:x.canvas.height,groups:x.groups.length,fit:false}))};
      }
      const {canvas,groups,fit,fitMode}=selected;
      const bodyFit={matchedStart:fit.start,matchedEnd:fit.end,median:fit.median,mean:fit.mean,
        r2:fit.r2,directionMatch:fit.directionMatch,anchorErrorPx:fit.anchorErrorPx,fitMode};
      const rect=canvas.getBoundingClientRect();if(rect.width<80||rect.height<100)return {ok:false,reason:'CANDLE_CANVAS_RECT_INVALID'};
      const signature=bstLwRasterSignature({...req,sourceBars:bars,marks:items,higherTimeframeBars:req?.higherTimeframeBars||[]},canvas,groups,rect,'OHLC:'+fit.start+':'+fit.end+':'+Number(fit.slope).toPrecision(8)+':'+Number(fit.intercept).toPrecision(8));
      const cached=bstLwRasterRenderCache.get(root);if(cached&&cached.signature===signature&&cached.svg?.isConnected)return {...cached.result,cached:true};
      const parent=document.body||document.documentElement;if(!parent)return {ok:false,reason:'FRAME_BODY_NOT_READY'};
      let svg=bstLwRasterSvgByRoot.get(root);if(!svg||!svg.isConnected){svg=bstLwRasterSvgEl('svg',{},parent);svg.setAttribute('data-bst488-calibrated-overlay','1');svg.__bstLwOwner540=root;bstLwRasterSvgByRoot.set(root,svg)}bstLwRasterCanvasByRoot.set(root,canvas);
      svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);svg.setAttribute('preserveAspectRatio','none');
      Object.assign(svg.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',overflow:'visible',pointerEvents:'none',zIndex:'2147483000',display:'block',visibility:'visible'});
      const xOf=i=>groups[i-fit.start].cx*rect.width/canvas.width;
      const yOf=price=>(fit.intercept+fit.slope*price)*rect.height/canvas.height;
      const displayStart=Math.max(fit.start,fit.end-499),barsWindow=bars.slice(displayStart,fit.end+1),features=bstLwIndicators(bars,fit.end),featureMaps={};
      for(const [key,arr] of Object.entries(features))if(Array.isArray(arr))featureMaps[key]=new Map(arr.filter(q=>Number.isFinite(Number(q.value))).map(q=>[q.time,q.value]));
      const native=req?.nativeStudiesPresent||{},oneMinuteOnly=Math.abs(Number(interval)-60)<1,defs=[...(oneMinuteOnly&&req?.indicatorsEnabled!==false&&native.ma!==true?[['ema9','#FFD84D',2.8,''],['ema20','#24D8D0',2.6,'']]:[]),...(oneMinuteOnly&&req?.indicatorsEnabled!==false?[['sma100','#FF9F43',2.4,''],['sma200','#B58CFF',2.6,'']]:[]),...(oneMinuteOnly&&req?.indicatorsEnabled!==false&&native.bb!==true&&!req?.hideBb?[['bbUpper','#AFA0FF',1.45,''],['bbMid','#E3DCFF',1.25,'6 4'],['bbLower','#AFA0FF',1.45,'']]:[])];
      let indicatorPoints=0,indicatorLines=0;const indicatorPaths={};
      const candleGaps=groups.slice(1).map((g,i)=>g.cx-groups[i].cx).filter(x=>x>=3&&x<canvas.width*.25).sort((a,b)=>a-b);
      const medianSpacing=candleGaps.length?candleGaps[Math.floor(candleGaps.length/2)]:Math.max(8,canvas.width/Math.max(20,groups.length));
      const smoothGap=medianSpacing*2.15*rect.width/canvas.width;
      if(req?.indicatorsEnabled!==false){for(const [key,color,width,dash] of defs){
        const pts=[];for(let i=displayStart;i<=fit.end;i++){const b=bars[i],v=featureMaps[key].get(b.t);if(!Number.isFinite(v))continue;const x=xOf(i),y=yOf(v);if(Number.isFinite(x)&&Number.isFinite(y)&&y>-80&&y<rect.height+80)pts.push({x,y});}
        const d=bstLwSmoothPath539(pts,smoothGap);
        if(d){indicatorPaths[key]=pts;bstLwRasterSvgEl('path',{d,fill:'none',stroke:'#061522','stroke-width':width+1.35,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash||'','vector-effect':'non-scaling-stroke',opacity:.78},svg);bstLwRasterSvgEl('path',{d,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash||'','vector-effect':'non-scaling-stroke',opacity:key.startsWith('bb')?.9:1},svg);indicatorLines++;indicatorPoints+=pts.length;}
      }}
      if(indicatorPaths.bbUpper?.length>=2&&indicatorPaths.bbLower?.length>=2){
        const top=bstLwSmoothPath539(indicatorPaths.bbUpper,smoothGap);
        const bottom=bstLwSmoothPath539(indicatorPaths.bbLower.slice().reverse(),smoothGap);
        if(top&&bottom){const band=top+' '+bottom+' Z';bstLwRasterSvgEl('path',{d:band,fill:'#A99AFF','fill-opacity':'.055',stroke:'none','pointer-events':'none'},svg);const el=svg.lastElementChild;if(el&&svg.firstChild!==el)svg.insertBefore(el,svg.firstChild);}
      }
      const structureData=bstLwBuildStructureSeries(barsWindow),structureMeta=structureData.meta||{};
      const structureIndex=new Map(barsWindow.map((bar,i)=>[bar.t,i+displayStart]));
      const currentTrendEndpoints=series=>{
        const points=(Array.isArray(series)?series:[]).filter(p=>structureIndex.has(p.time)&&Number.isFinite(Number(p.value)));
        if(points.length<2)return [];
        const first=points[0],last=points.at(-1);
        return [{x:xOf(structureIndex.get(first.time)),y:yOf(first.value)},
          {x:xOf(structureIndex.get(last.time)),y:yOf(last.value)}];
      };
      const trendHigh=currentTrendEndpoints(structureData.trendResistance);
      const trendLow=currentTrendEndpoints(structureData.trendSupport);
      const highLevel=structureMeta.selectedHigh?{x:0,y:yOf(structureMeta.selectedHigh.price)}:null;
      const lowLevel=structureMeta.selectedLow?{x:0,y:yOf(structureMeta.selectedLow.price)}:null;
      const structure=bstLwDrawStructureSvg(svg,rect.width,rect.height,trendHigh,trendLow,highLevel,lowLevel,{
        resistanceLabel:'R',supportLabel:'S'
      });
      const higherStructure=bstLwResolveHigher5mStructure540(req?.higherTimeframeBars,barsWindow,interval);
      const visibleIndex=new Map(barsWindow.map((bar,i)=>[bar.t,i+fit.start]));
      const trendEndpoints=series=>{
        const rows=(Array.isArray(series)?series:[]).filter(row=>visibleIndex.has(row.time));
        if(rows.length<2)return [];
        const a=rows[0],b=rows.at(-1);
        return [{x:xOf(visibleIndex.get(a.time)),y:yOf(a.value)},{x:xOf(visibleIndex.get(b.time)),y:yOf(b.value)}];
      };
      const higherTrendHigh=trendEndpoints(higherStructure.trendResistance),higherTrendLow=trendEndpoints(higherStructure.trendSupport);
      const higherHighLevel=higherStructure.resistance.length?{x:0,y:yOf(higherStructure.resistance.at(-1).value)}:null;
      const higherLowLevel=higherStructure.support.length?{x:0,y:yOf(higherStructure.support.at(-1).value)}:null;
      const higherStructureDraw=bstLwDrawStructureSvg(svg,rect.width,rect.height,higherTrendHigh,higherTrendLow,higherHighLevel,higherLowLevel,{
        resistanceColor:'#F4AC45',supportColor:'#43B5F2',trendResistanceColor:'#F4AC45',trendSupportColor:'#43B5F2',
        resistanceLabel:'5m R',supportLabel:'5m S',trendResistanceLabel:'5m TR',trendSupportLabel:'5m TS'
      });
      const barIndexFor=(time,priceHint,field)=>bstLwPriceTimeIndex(bars,fit.start,fit.end,time,priceHint,field,interval);
      const addBadge=(x,y,label,color,fill)=>{if(!Number.isFinite(x)||!Number.isFinite(y)||y<-30||y>rect.height+30)return false;const g=bstLwRasterSvgEl('g',{},svg);bstLwRasterSvgEl('circle',{cx:x,cy:y,r:7.1,fill:fill||'#102235',stroke:color,'stroke-width':1.7},g);bstLwRasterSvgEl('text',{x,y:y+.35,'text-anchor':'middle','dominant-baseline':'central',fill:color,'font-size':label.length>1?7.6:10.5,'font-weight':'800','font-family':'Arial,sans-serif'},g).textContent=label;return true};
      let markerCount=0,entryCount=0,resultCount=0,offscreenEntryCount=0,offscreenResultCount=0;
      const sourceIndexFor=(time,priceHint,field)=>bstLwPriceTimeIndex(bars,0,bars.length-1,time,priceHint,field,interval);
      for(const m of (Array.isArray(items)?items:[]).slice(-80)){
        if(!['HIGH','LOW'].includes(String(m?.dir||'').toUpperCase()))continue;
        const result=String(m.result||'');
        if(result==='○'||result==='×'||result==='△'){
          const resultPrice=m.exitPrice??m.endOhlc?.c??m.exit,ri=barIndexFor(m.end??m.entry,resultPrice,'c');if(ri>=fit.start&&ri<=fit.end){const b=bars[ri],pad=Math.max((b.h-b.l)*.35,Math.abs(b.c)*.000012),price=result==='○'?b.h+pad:b.l-pad,color=result==='○'?'#42eca0':result==='×'?'#ff5975':'#c8d2df';if(addBadge(xOf(ri),yOf(price),result,color,'#102235')){resultCount++;markerCount++}}else if(sourceIndexFor(m.end??m.entry,resultPrice,'c')>=0)offscreenResultCount++;
        }else{
          const entryPrice=m.entryPrice??m.entryOhlc?.o??m.entryOhlc?.open,ei=barIndexFor(m.entry,entryPrice,'o');if(ei>=fit.start&&ei<=fit.end){const b=bars[ei],pad=Math.max((b.h-b.l)*.22,Math.abs(b.c)*.000008),dir=String(m.dir).toUpperCase(),price=dir==='HIGH'?b.l-pad:b.h+pad,x=xOf(ei),y=yOf(price),glyph=dir==='HIGH'?'▲':'▼',color=dir==='HIGH'?'#35e6a1':'#ff8192';if(addBadge(x,y,glyph,color,'#102235')){entryCount++;markerCount++}}else if(sourceIndexFor(m.entry,entryPrice,'o')>=0)offscreenEntryCount++;
        }
      }
      const offscreenMarkerCount=offscreenEntryCount+offscreenResultCount;
      const indicatorsExpected=req?.indicatorsEnabled!==false&&Math.abs(Number(interval)-60)<1;
      const indicatorsOk=!indicatorsExpected||indicatorLines>=1,marksOk=items.length===0||markerCount>0;
      const mode=!indicatorsExpected?'RASTER_MARKERS_ONLY':'DOM_RASTER_OVERLAY';
      const result={ok:indicatorsOk,indicatorsOk,marksOk,mode,api:'canvas-pixel-calibrated-svg',target:String(req?.target||''),root:{width:Math.round(rect.width),height:Math.round(rect.height)},bars:barsWindow.length,totalBars:bars.length,interval,sourceInterval,candlesDetected:groups.length,matchedStart:fit.start,matchedEnd:fit.end,projection:{method:fit.source||'OHLC_PIXEL_REGRESSION',medianErrorPx:Number(fit.median.toFixed(2)),meanErrorPx:Number(fit.mean.toFixed(2)),r2:Number(fit.r2.toFixed(4)),directionMatch:Number(fit.directionMatch.toFixed(4))},indicatorLines,indicatorPoints,indicatorCounts:{ema9:featureMaps.ema9.size,ema20:featureMaps.ema20.size,sma100:featureMaps.sma100.size,sma200:featureMaps.sma200.size,bbUpper:featureMaps.bbUpper.size,bbMid:featureMaps.bbMid.size,bbLower:featureMaps.bbLower.size},markerCount,entryCount,resultCount,structureLines:structure.lines,structureLevels:structure.levels,trendLines:structure.trends,
        structureContext:structureMeta.context||null,structureLevelsDetail:bstLwStructureLevelsSummary540(structureMeta),
        higherTimeframeBars:higherStructure.barCount,higherTimeframeLines:higherStructureDraw.lines,higherTimeframeLevels:higherStructureDraw.levels,higherTimeframeTrends:higherStructureDraw.trends,
        higherTimeframeContext:higherStructure.context||null,higherTimeframeLevelsDetail:higherStructure.levels||bstLwStructureLevelsSummary540(higherStructure.meta||{}),
        requestedMarks:items.length,offscreenMarkerCount,offscreenEntryCount,offscreenResultCount,maBbVisible:indicatorsExpected,reason:!indicatorsOk?'EMA9_LINE_NOT_RENDERED':!marksOk?'NO_VISIBLE_MARKERS_IN_VIEW':'',indicatorAvailability:{ema9:indicatorsExpected&&featureMaps.ema9.size>=1,ema20:indicatorsExpected&&featureMaps.ema20.size>=1,sma100:indicatorsExpected&&featureMaps.sma100.size>=1,sma200:indicatorsExpected&&featureMaps.sma200.size>=1,bb:indicatorsExpected&&featureMaps.bbUpper.size>=1&&featureMaps.bbMid.size>=1&&featureMaps.bbLower.size>=1},indicatorMinimums:{ema9:9,ema20:20,sma100:100,sma200:200,bb:20}};
      bstLwRasterRenderCache.set(root,{signature,svg,result});return result;
    }catch(e){return {ok:false,reason:'DOM_RASTER_OVERLAY_ERROR',error:String(e?.message||e).slice(0,140)}}
  }
  function bstLwRasterFallback(req,found,bars0,items,target){
    const roots=bstLwVisibleRoots540();
    const exactRoots=roots.filter(root=>bstLwRasterRootHeaderMatches540(root,target));
    const root=exactRoots.length===1?exactRoots[0]:(roots.length===1&&bstLwRasterSymbolMatches(roots[0],target,req?.hostVerification)?roots[0]:null);
    if(!root)return {ok:false,reason:roots.length>1?'RASTER_ROOT_NOT_UNIQUE':(roots.length?'RASTER_SYMBOL_NOT_VERIFIED':'RASTER_ROOT_NOT_FOUND'),target,roots:roots.length,matchedRoots:exactRoots.length,apiCandidates:found.charts.length,bars:bars0.length,hostVerification:req?.hostVerification||null};
    if(bstLwActiveGestures540.has(root)){
      bstLwSetGestureOverlay540(root,false);
      return {ok:false,reason:'CHART_GESTURE_IN_PROGRESS',overlayPreserved:!!bstLwRasterSvgByRoot.get(root)?.isConnected,target};
    }
    if(!bars0.length){bstLwRasterClear(root);return {ok:false,reason:'SOURCE_BARS_EMPTY',target,roots:roots.length};}
    const interval=bstLwInterval(root,bars0,Number(req?.sourceInterval)||60),sourceInterval=Number(req?.sourceInterval)||60;
    if(interval+0.5<sourceInterval){bstLwRasterClear(root);return {ok:false,reason:'SOURCE_INTERVAL_TOO_COARSE',target,interval,sourceInterval,bars:bars0.length};}
    const bars=interval>sourceInterval?bstLwAggregate(bars0,interval):bars0;
    if(bars.length<9){bstLwRasterClear(root);return {ok:false,reason:'INSUFFICIENT_BARS_FOR_EMA9',target,bars:bars.length,requiredForEMA9:9,requiredForEMA20AndBB:20,interval};}
    const result=bstLwRasterDraw(req,root,bars,items,interval,sourceInterval);
    if(!result.ok){
      const transient=new Set(['CANDLE_CANVAS_RECT_INVALID']);
      const existing=bstLwRasterSvgByRoot.get(root);
      if(transient.has(String(result.reason||''))&&existing?.isConnected){bstLwRepositionExisting540(root);return {...result,overlayPreserved:true,overlayRecovery:'WAITING_FOR_STABLE_RESIZE_FRAME'};}
      bstLwRasterClear(root);
    }
    return result;
  }
  async function bstLwApply(req){
    const target=bst31Norm(req?.target||''),sourceBars=bstLwNormalizeBars(req?.sourceBars),baseItems=Array.isArray(req?.marks)?req.marks:[],interval0=Number(req?.sourceInterval)||60,videoSignals=Array.isArray(req?.videoSeries?.signals)?req.videoSeries.signals:[],videoItems=videoSignals.map(q=>({entry:Number(q.entry),entryPrice:Number(q.entryPrice),dir:q.dir,kind:q.kind,prob:q.prob})),items=[...baseItems.filter(m=>!['○','×','△'].includes(String(m?.result||''))),...videoItems];
    const found=bstLwDiscover(),hostVerified=req?.hostVerification?.verified===true&&Number(req?.hostVerification?.rootCount)===1&&bst31Norm(req?.hostVerification?.activeTab||target)===target,matched=found.charts.filter(q=>q.root&&(!target||bst31Norm(bstChartName661(q.chart))===target||bstLwRasterRootHeaderMatches540(q.root,target)||(found.roots===1&&(bst31Norm(bstLocalName661())===target||bst31Norm(q.label).includes(target)||hostVerified))));
    if(!found.roots){
      const fallback=bstLwRasterFallback(req,found,sourceBars,items,target);
      if(fallback.ok||fallback.overlayPreserved)return {...fallback,apiCandidates:found.charts.length,roots:found.roots,scanned:found.scanned,apiReason:'LIGHTWEIGHT_API_DISCOVERY_TEMPORARILY_UNAVAILABLE'};
      return {...fallback,reason:fallback.reason||'LIGHTWEIGHT_ROOT_NOT_FOUND',apiCandidates:found.charts.length,roots:found.roots,scanned:found.scanned,bars:sourceBars.length};
    }
    if(!matched.length){
      // During a currency switch Bubinga briefly tears down/rebuilds its chart
      // facade. Do not delete owned series from every chart on a transient
      // target mismatch; hide only extension-owned lines until the new target
      // is verified. The next matched request reuses and refreshes these series.
      const suspended=bstLwSetFoundOwnedVisible540(found,false);
      const fallback=bstLwRasterFallback(req,found,sourceBars,items,target);
      return {...fallback,apiCandidates:found.charts.length,roots:found.roots,scanned:found.scanned,
        suspended,apiReason:'CHART_SWITCH_TRANSITION',preservedOwnedSeries:true};
    }
    const f=matched[0],chart=f.chart,root=f.root;
    const nativeCandleRead=bstLwNativeSeriesBars540(chart,root);
    const nativeCandleBars=nativeCandleRead?.ok?bstLwNormalizeBars(nativeCandleRead.bars):[];
    // Prefer the native candle series for exact chart timestamps, but do not
    // discard a longer verified Bubinga feed history when the native series is
    // truncated. SMA100/SMA200 need at least 100/200 completed candles.
    const nativeLast=nativeCandleBars.at(-1),feedLast=sourceBars.at(-1);
    const closeTolerance=Math.max(Math.abs(Number(nativeLast?.c||0))*.00005,Math.abs(Number(nativeLast?.h)-Number(nativeLast?.l))*1.5,1e-8);
    const feedMatchesNative=!!nativeLast&&!!feedLast&&Math.abs(Number(feedLast.c)-Number(nativeLast.c))<=closeTolerance&&Math.abs(Number(feedLast.t)-Number(nativeLast.t))<=Math.max(120,interval0*2);
    const preferLongFeedHistory=sourceBars.length>nativeCandleBars.length&&feedMatchesNative;
    const useNativeCandles=nativeCandleBars.length>=20&&(nativeCandleRead.quoteClose!=null||nativeCandleBars.length>=sourceBars.length)&&!preferLongFeedHistory;
    let bars0=useNativeCandles?nativeCandleBars:sourceBars;
    // Bubinga feed and the chart's native candle series can label the same
    // live candle with different interval anchors (open-time vs close-time).
    // When the live close corroborates, align the entire feed timeline to the
    // exact native chart timestamp; otherwise its final MA point can sit one
    // candle away from the visible right edge.
    const liveTimeOffset=Number(nativeLast?.t)-Number(feedLast?.t);
    if(!useNativeCandles&&feedMatchesNative&&Number.isFinite(liveTimeOffset)&&
       Math.abs(liveTimeOffset)>0&&Math.abs(liveTimeOffset)<=Math.max(120,interval0*2)){
      bars0=sourceBars.map(b=>({...b,t:b.t+liveTimeOffset}));
    }
    if(!bars0.length){bstLwSetOwnedVisible540(chart,false);return {ok:false,reason:'SOURCE_BARS_TEMPORARILY_EMPTY',target,api:f.label,nativeCandleRead,preservedOwnedSeries:true};}
    const interval=bstLwInterval(root,bars0,interval0),sourceInterval=interval0;
    if(interval+0.5<sourceInterval){bstLwSetOwnedVisible540(chart,false);return {ok:false,reason:'SOURCE_INTERVAL_TEMPORARILY_COARSE',target,interval,sourceInterval,api:f.label,preservedOwnedSeries:true};}
    const bars=interval>sourceInterval?bstLwAggregate(bars0,interval):bars0;
    if(bars.length<9){bstLwSetOwnedVisible540(chart,false);return {ok:false,reason:'BARS_TEMPORARILY_INSUFFICIENT',target,bars:bars.length,interval,api:f.label,preservedOwnedSeries:true};}
    let state=bstLwOwned.get(chart);if(!state){state={series:{},lastMarks:[],root,interval,api:f.label};bstLwOwned.set(chart,state)}state.root=root;state.interval=interval;
    const features=bstLwIndicators(bars),closeData=bars.map(b=>({time:b.t,value:b.c})),indicatorsEnabled=req?.indicatorsEnabled!==false,native=req?.nativeStudiesPresent||{};
    const oneMinuteOnly=Math.abs(Number(interval)-60)<1,showMaBb=indicatorsEnabled&&oneMinuteOnly;
    const styles={ema9:{color:'#FFE04A',lineWidth:3.0,lineType:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'EMA9'},ema20:{color:'#16E0D0',lineWidth:2.8,lineType:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'EMA20'},sma100:{color:'#FF9F43',lineWidth:2.6,lineType:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'SMA100'},sma200:{color:'#B58CFF',lineWidth:2.8,lineType:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'SMA200'},bbUpper:{color:'#AFA0FF',lineWidth:1.7,lineType:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'BB Upper'},bbMid:{color:'#E3DCFF',lineWidth:1.4,lineType:2,lineStyle:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'BB Middle'},bbLower:{color:'#AFA0FF',lineWidth:1.7,lineType:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'BB Lower'},markers:{color:'rgba(0,0,0,0)',lineVisible:false,lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:'Bubinga markers'}};
    const counts={};for(const k of ['ema9','ema20','sma100','sma200','bbUpper','bbMid','bbLower']){
      const group=k==='ema9'||k==='ema20'?'ma':k==='sma100'||k==='sma200'?'sma':'bb';
      if(!showMaBb||(group==='ma'&&native.ma===true)||(group==='bb'&&(native.bb===true||req?.hideBb))){try{const old=state.series[k];if(old)chart.removeSeries?.(old)}catch(_){}delete state.series[k];if(state.dataCache)delete state.dataCache[k];counts[k]=true;}
      else{
        counts[k]=bstLwAddOrUpdate(chart,state,k,styles[k],features[k]);
        // Long SMA series are refreshed as a complete set so a live-edge
        // candle update cannot leave the final point stale after a rolling
        // history window or timestamp-anchor change.
        if(counts[k]&&(k==='sma100'||k==='sma200')){
          try{state.series[k].setData(features[k]);if(!state.dataCache)state.dataCache={};state.dataCache[k]=features[k];}
          catch(_){counts[k]=false;}
        }
      }
    }
    // Remove legacy video-derived duplicate chart overlays. Strategy analysis
    // remains intact; only the visible chart is kept to EMA9/20 and BB.
    for(const k of ['stBull','stBear','zoneTop','zoneBottom','zoneMid']){
      try{if(state.series[k])chart.removeSeries?.(state.series[k])}catch(_){}
      delete state.series[k];delete state.dataCache?.[k];
    }
    // Draw one confirmed resistance, one support and the two corresponding
    // pivot-to-current trend lines as native chart series. This keeps them
    // anchored through pan/zoom and avoids the separate Drawing API.
    const structureData=bstLwBuildStructureSeries(bars),structureMeta=structureData.meta||{},structureStyles={
      trendResistance:{color:'#FF718B',lineWidth:2,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'Trend Resistance'},
      trendSupport:{color:'#38D6A6',lineWidth:2,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'Trend Support'},
      resistance:{color:'#E58A9D',lineWidth:1.5,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'Resistance'},
      support:{color:'#3FC59B',lineWidth:1.5,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'Support'}
    },structureCounts={};
    for(const k of Object.keys(structureStyles)){
      const d=structureData[k]||[];
      if(d.length>=2)structureCounts[k]=bstLwAddOrUpdate(chart,state,k,structureStyles[k],d);
      else{try{if(state.series[k])chart.removeSeries?.(state.series[k])}catch(_){}delete state.series[k];delete state.dataCache?.[k];structureCounts[k]=false;}
    }
    const structureLines=Object.entries(structureCounts).filter(([,ok])=>ok).length;
    const higherStructure=bstLwResolveHigher5mStructure540(req?.higherTimeframeBars,bars,interval),higherStyles={
      htf5mTrendResistance:{color:'#F4AC45',lineWidth:2.5,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'5m Trend Resistance'},
      htf5mTrendSupport:{color:'#43B5F2',lineWidth:2.5,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'5m Trend Support'},
      htf5mResistance:{color:'#F4AC45',lineWidth:2,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'5m Resistance'},
      htf5mSupport:{color:'#43B5F2',lineWidth:2,lineStyle:2,priceLineVisible:false,lastValueVisible:false,title:'5m Support'}
    },higherCounts={};
    for(const [key,style] of Object.entries(higherStyles)){
      const data=key==='htf5mTrendResistance'?higherStructure.trendResistance:key==='htf5mTrendSupport'?higherStructure.trendSupport:key==='htf5mResistance'?higherStructure.resistance:higherStructure.support;
      const d=Array.isArray(data)?data:[];
      if(d.length>=2)higherCounts[key]=bstLwAddOrUpdate(chart,state,key,style,d);
      else{
        try{if(state.series[key])chart.removeSeries?.(state.series[key])}catch(_){}
        delete state.series[key];delete state.dataCache?.[key];higherCounts[key]=false;
      }
    }
    const higherTimeframeLines=Object.values(higherCounts).filter(Boolean).length;
    const higherTimeframeLevels=Number(higherCounts.htf5mResistance===true)+Number(higherCounts.htf5mSupport===true);
    const higherTimeframeTrends=Number(higherCounts.htf5mTrendResistance===true)+Number(higherCounts.htf5mTrendSupport===true);
    const arrowItems=items;
    let markerSeries=state.series.markers;if(!markerSeries)markerSeries=state.series.markers=bstLwLineSeries(chart,styles.markers);
    let markers=bstLwMakeMarkers(arrowItems,bars,interval),markerCount=0,markerMode='none';
    if(markerSeries){
      try{
        // Reuse the marker base series and update only its changed tail; the old
        // implementation re-sent all 900 close points every 4.5 seconds.
        const baseReady=bstLwAddOrUpdate(chart,state,'markers',styles.markers,closeData);
        const markerSignature=markers.map(m=>[m.time,m.position,m.color,m.shape,m.text].join(':')).join('|');
        let applied=state.lastMarkerSignature===markerSignature&&state.markerApplied===true;
        if(baseReady&&!applied){
          if(typeof markerSeries.setMarkers==='function'){
            markerSeries.setMarkers(markers);applied=true;markerMode='series.setMarkers';
          }else{
            const plugin=window.LightweightCharts?.createSeriesMarkers;
            if(typeof plugin==='function'){
              state.markerPlugin=state.markerPlugin||plugin(markerSeries,markers);
              if(state.markerPlugin&&typeof state.markerPlugin.setMarkers==='function'){
                state.markerPlugin.setMarkers(markers);applied=true;markerMode='createSeriesMarkers';
              }
            }
          }
          if(applied){state.lastMarkerSignature=markerSignature;state.markerApplied=true;}
        }else if(baseReady&&applied)markerMode='cached-markers';
        if(applied)markerCount=markers.length;
        else if(!markerMode||markerMode==='none')markerMode='MARKER_API_UNAVAILABLE';
      }catch(e){markerMode='MARKER_API_ERROR:'+String(e?.message||e).slice(0,80)}
    }
    // Lightweight Charts v5 exposes series marker plugins rather than the v4
    // setMarkers method. Both paths use a dedicated extension-owned series.
    // A verified new-symbol chart is ready: restore the extension-owned
    // series after any temporary switch-transition suspension.
    bstLwSetOwnedVisible540(chart,true);
    const indicatorsOk=showMaBb?Object.entries(counts).every(([,v])=>v===true):true;
    const marksOk=markers.length===0||markerCount===markers.length;
    let offscreenMarkerCount=0;try{const vr=chart.timeScale?.().getVisibleRange?.();if(vr){const from=bstLwTime(vr.from),to=bstLwTime(vr.to);if(Number.isFinite(from)&&Number.isFinite(to))offscreenMarkerCount=markers.filter(m=>m.time<from||m.time>to).length}}catch(_){}
    const ok=indicatorsOk&&marksOk;
    if(!indicatorsOk){
      const nativeFallback=bstLwRasterFallback({...req,indicatorsEnabled:showMaBb,nativeStudiesPresent:{ma:counts.ema9===true&&counts.ema20===true,bb:counts.bbUpper===true&&counts.bbMid===true&&counts.bbLower===true}},found,bars0,items,target);
      if(nativeFallback.ok)return {...nativeFallback,nativeAttempt:{ok:false,reason:'LINE_SERIES_CREATE_FAILED',indicators:counts},nativeFallback:true};
    }
    return {ok,indicatorsOk,marksOk,mode:f.version,api:f.label,target,indicatorsEnabled,root:{width:Math.round(root.getBoundingClientRect().width),height:Math.round(root.getBoundingClientRect().height)},bars:bars.length,sourceBars:sourceBars.length,nativeCandleBars:nativeCandleBars.length,candleSource:useNativeCandles?'NATIVE_CHART_SERIES':'BUBINGA_FEED',candleSeries:nativeCandleRead?.label||'',interval,sourceInterval,indicators:counts,videoIndicators:videoCounts,structureLines,structureLevels:Number(structureCounts.resistance===true)+Number(structureCounts.support===true),trendLines:Number(structureCounts.trendResistance===true)+Number(structureCounts.trendSupport===true),structureCounts,higherTimeframeBars:higherStructure.barCount,higherTimeframeLines,higherTimeframeLevels,higherTimeframeTrends,higherTimeframeSource:'VERIFIED_1M_AGGREGATED_5M',
      structureContext:structureMeta.context||null,structureLevelsDetail:bstLwStructureLevelsSummary540(structureMeta),
      higherTimeframeContext:higherStructure.context||null,higherTimeframeLevelsDetail:higherStructure.levels||bstLwStructureLevelsSummary540(higherStructure.meta||{}),
      videoScore:videoData.latest||{},markerCount,markerMode,requestedMarks:arrowItems.length,visibleCandidateMarks:markers.length,offscreenMarkerCount,
      indicatorDataCounts:Object.fromEntries(Object.entries(features).map(([k,v])=>[k,Array.isArray(v)?v.length:0])),
      indicatorLastPoints:Object.fromEntries(['sma100','sma200','ema9','ema20'].map(k=>[k,features[k]?.length?features[k].at(-1):null])),
      barsFirstTime:bars[0]?.t??null,barsLastTime:bars.at(-1)?.t??null,
      reason:!indicatorsOk?'LINE_SERIES_CREATE_FAILED':!marksOk?'MARKER_API_UNAVAILABLE':''};
  }
  document.addEventListener('bst31-lightweight-overlay-request',()=>{
    try{let req={};try{req=JSON.parse(document.documentElement.getAttribute('data-bst31-lightweight-overlay')||'{}')}catch(_){}
      bstLwLastRequest540=req;bstLwObserveRoots540();void bstLwDrainRequests540(req);
    }catch(e){bstLwPublishResult540({ok:false,reason:'LIGHTWEIGHT_OVERLAY_ERROR',error:String(e?.message||e).slice(0,160)})}
  });

  document.addEventListener('bst31-tv-multibars-request',async()=>{
    const done=x=>{try{document.documentElement.setAttribute('data-bst31-tv-multibars-result',JSON.stringify(x));document.dispatchEvent(new Event('bst31-tv-multibars-result'));}catch(_){}};
    try{
      const all=await bst31Candidates(),target=String(document.documentElement.getAttribute('data-bai-chart-target')||'').trim();
      const items=JSON.parse(document.documentElement.getAttribute("data-bai-chart-marks")||"[]");
      let picked=[];
      if(target){
        // Prefer the exact asset requested by the analysis panel. The previous
        // release inspected only the first six chart facades, which could omit
        // the active Bubinga pane when several TradingView frames were mounted.
        const matched=await bst31TargetCharts(target);
        if(matched.length)picked=matched.slice(0,1);
      }else{
        const sym=new Set();
        for(const f of all){const k=bst31Norm(f.symbol)||String(f.label||'');if(k&&sym.has(k))continue;if(k)sym.add(k);picked.push(f);if(picked.length>=6)break;}
      }
      const rows=[];
      if(!picked.length&&target){
        // Target not found: clear only this extension's owned journal markers
        // instead of painting them on a different asset's chart.
        for(const f of all)await drawJournal(f.c,{symbol:'',resolution:'',bars:[]},[]);
        done({ok:false,at:Date.now(),rows:[],reason:'TARGET_NOT_FOUND',target});
        return;
      }
      for(const f of picked){const r=await bst31BarsFor(f);
        // Always clear stale owned drawings on a failed fetch or symbol switch.
        if(Array.isArray(items))r.markStatus=await drawJournal(f.c,r.ok?r:{symbol:r.symbol,resolution:'',bars:[]},items);
        if(r.ok||r.symbol)rows.push(r);
      }
      done({ok:rows.some(x=>x.ok),at:Date.now(),rows,target});
    }catch(e){done({ok:false,at:Date.now(),rows:[],error:String(e&&e.message||e).slice(0,160)})}
  });

  async function bst31RemoveOwned(chart,store,key){
    const m=bst31Map(store,chart),it=m.get(key);if(!it)return; m.delete(key);
    const ids=Array.isArray(it.ids)?it.ids:(it.id!=null?[it.id]:[]);
    for(const id of ids){try{if(id!=null&&typeof chart.removeEntity==='function')await Promise.resolve(chart.removeEntity(id));}catch(_){}}
  }
  async function bst31CreateLine(chart,z){
    const key=String(z.key||z.label||'LINE'),pts=Array.isArray(z.points)?z.points:[],color=String(z.color||'#f4d03f'),text=String(z.label||key);
    if(!pts.length)return null;
    const ov={linecolor:color,lineColor:color,color,linewidth:Number(z.width||2),lineWidth:Number(z.width||2),linestyle:z.dashed?2:0,lineStyle:z.dashed?2:0,showPrice:!!z.showPrice,showLabel:z.showLabel!==false,textcolor:color,textColor:color,fontsize:10,fontSize:10,extendLeft:!!z.extendLeft,extendRight:!!z.extendRight};
    if(pts.length===1&&['arrow_up','arrow_down','circle'].includes(String(z.marker||''))&&typeof chart.createShape==='function'){
      try{let id=chart.createShape({time:Number(pts[0].time),price:Number(pts[0].price)},{shape:String(z.marker),text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:{...ov,showPrice:false,showLabel:z.showLabel!==false}});if(id&&typeof id.then==='function')id=await id;if(id!=null)return{id,kind:'VIDEO-MARKER'}}catch(_){}
      // A failed marker must never become an unrelated horizontal line.
      return null;
    }
    if(pts.length===1&&typeof chart.createShape==='function'){
      try{let id=chart.createShape({time:Number(pts[0].time),price:Number(pts[0].price)},{shape:'horizontal_line',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:ov});if(id&&typeof id.then==='function')id=await id;if(id!=null)return{id,kind:'HLINE'}}catch(_){}
    }
    if(String(z.shape||'')==='polyline'&&pts.length>=3&&typeof chart.createMultipointShape==='function'){
      // TradingView's multipoint polyline keeps every plotted indicator point;
      // reducing it to the first two points would create a misleading straight
      // trendline instead of mirroring the auxiliary chart.
      try{let id=chart.createMultipointShape(pts.map(q=>({time:Number(q.time),price:Number(q.price)})),{shape:'polyline',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:ov});if(id&&typeof id.then==='function')id=await id;if(id!=null)return{id,kind:'POLYLINE'}}catch(_){}
      // Some embedded TradingView builds reject polyline drawings but still
      // support a native two-anchor trend_line. Preserve the true endpoints.
      try{const ends=pts.length===2?pts:[pts[0],pts.at(-1)];let id=chart.createMultipointShape(ends.map(q=>({time:Number(q.time),price:Number(q.price)})),{shape:'trend_line',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:ov});if(id&&typeof id.then==='function')id=await id;if(id!=null)return{id,kind:'TREND-FALLBACK'}}catch(_){}
      return null;
    }
    if(pts.length>=2&&typeof chart.createMultipointShape==='function'){
      try{let id=chart.createMultipointShape(pts.slice(0,2).map(q=>({time:Number(q.time),price:Number(q.price)})),{shape:'trend_line',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:ov});if(id&&typeof id.then==='function')id=await id;if(id!=null)return{id,kind:'TREND'}}catch(_){}
    }
    return null;
  }
  document.addEventListener('bst31-tv-lines-request',async()=>{
    const done=x=>{try{document.documentElement.setAttribute('data-bst31-tv-lines-result',JSON.stringify(x));document.dispatchEvent(new Event('bst31-tv-lines-result'));}catch(_){}};
    try{
      let req={};try{req=JSON.parse(document.documentElement.getAttribute('data-bst31-tv-lines')||'{}')}catch(_){}
      const target=String(req.target||''),lines=Array.isArray(req.lines)?req.lines:[],sourceRaw=Array.isArray(req.bars)?req.bars:[],all=await bst31Candidates(),charts=await bst31TargetCharts(target);let rendered=0,reason='',alignment=null,lastResolution='';
      const primary=charts[0]||null;
      // Remove only drawings owned by this extension from panes that no longer
      // match the requested instrument. User drawings are never enumerated or removed.
      for(const f of all){if(primary&&f.c===primary.c)continue;const stale=bst31Map(bst31OwnedLines,f.c);for(const k of [...stale.keys()])await bst31RemoveOwned(f.c,bst31OwnedLines,k);}
      if(!primary)reason='TARGET_NOT_FOUND';
      for(const f of charts){
        const m=bst31Map(bst31OwnedLines,f.c),want=f.c===primary?.c?new Set(lines.map(z=>String(z.key||z.label||'LINE'))):new Set();
        for(const k of [...m.keys()])if(!want.has(k))await bst31RemoveOwned(f.c,bst31OwnedLines,k);
        if(f.c!==primary?.c)continue;
        if(!lines.length){reason='NO_LINES_REQUESTED';continue;}
        const chartBars=await bst31BarsFor(f);
        let actualResolution='';try{actualResolution=String(f.c?.resolution?.()||chartBars?.resolution||'')}catch(_){actualResolution=String(chartBars?.resolution||'')}
        lastResolution=actualResolution;
        // v4.6.4: line overlays follow the chart's actual timeframe.
        // The OHLC alignment check below is the safety gate; do not hard-code 1m.
        if(!actualResolution){
          for(const k of [...m.keys()])await bst31RemoveOwned(f.c,bst31OwnedLines,k);
          reason='CHART_RESOLUTION_UNAVAILABLE';continue;
        }
        {
          const src=sourceRaw.map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite));
          if(!chartBars?.ok||!Array.isArray(chartBars.bars)||chartBars.bars.length<12){for(const k of [...m.keys()])await bst31RemoveOwned(f.c,bst31OwnedLines,k);reason='NATIVE_BARS_UNAVAILABLE';continue;}
          const tv=chartBars.bars.map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite));
          const seq=bst3318SeqAlign(src,tv);
          alignment={score:Number(seq?.score),pairs:Number(seq?.pairs)||0,delta:Number(seq?.delta)||0,ok:!!seq?.ok};
          // v4.6.5: tolerate modest sequence-score variation between Bubinga
          // OHLC and the embedded chart. Each actual line anchor is still
          // independently verified against the corresponding native candle.
          if(!seq?.ok||seq.pairs<8||seq.score>2.10){for(const k of [...m.keys()])await bst31RemoveOwned(f.c,bst31OwnedLines,k);reason='OHLC_ALIGNMENT_UNVERIFIED';continue;}
          const aligned=[],verifiedIndex=new Map();
          for(const z of lines){
            const pts=[];
            for(const p of (Array.isArray(z.points)?z.points:[])){
              const si=Number(p.index),price=Number(p.price);
              if(!Number.isInteger(si)||si<0||si>=src.length||!Number.isFinite(price))continue;
              let ti=verifiedIndex.get(si);
              if(!Number.isInteger(ti)){
                const guess=si+Number(seq.delta);
                if(Number.isInteger(guess)&&guess>=0&&guess<tv.length){
                  const score=bst3310OhlcScore({resultOpen:src[si].o,resultHigh:src[si].h,resultLow:src[si].l,resultClose:src[si].c},tv[guess]);
                  if(score<=1.25)ti=guess;
                }
                // Secondary exact-OHLC search is limited to a narrow time window
                // and requires a clear best match; this avoids drawing on a
                // different candle when repeated prices occur.
                if(!Number.isInteger(ti)){
                  const step=bst3335ResolutionSeconds(actualResolution,tv);
                  const maxDt=Number.isFinite(step)?Math.max(3,step*2):120;
                  const ranked=tv.map((b,i)=>({i,b,score:bst3310OhlcScore({resultOpen:src[si].o,resultHigh:src[si].h,resultLow:src[si].l,resultClose:src[si].c},b),dt:Math.abs(b.t-src[si].t)}))
                    .filter(x=>x.dt<=maxDt&&x.score<=0.65).sort((a,b)=>a.score-b.score||a.dt-b.dt);
                  if(ranked.length&&(!ranked[1]||ranked[1].score-ranked[0].score>=0.04))ti=ranked[0].i;
                }
                if(Number.isInteger(ti))verifiedIndex.set(si,ti);
              }
              if(!Number.isInteger(ti)||ti<0||ti>=tv.length)continue;
              const score=bst3310OhlcScore({resultOpen:src[si].o,resultHigh:src[si].h,resultLow:src[si].l,resultClose:src[si].c},tv[ti]);
              if(score>1.25)continue;
              pts.push({time:tv[ti].t,price});
            }
            if(z.shape==='horizontal_line'){
              const latest=pts.at(-1);if(latest)aligned.push({...z,points:[latest]});
            }else if(pts.length>=3){
              aligned.push({...z,shape:'polyline',points:pts.slice(-70)});
            }
          }
          const alignedKeys=new Set(aligned.map(z=>String(z.key||z.label||'LINE')));
          for(const k of [...m.keys()])if(!alignedKeys.has(k))await bst31RemoveOwned(f.c,bst31OwnedLines,k);
          if(!aligned.length){reason='NO_VERIFIED_LINE_POINTS';continue;}
          const beforeDraw=rendered;
          for(const z of aligned){const k=String(z.key||z.label||'LINE'),sig=JSON.stringify([z.points,z.color,z.label,z.width,z.dashed,z.extendLeft,z.extendRight,z.marker,z.showLabel,z.shape]);const old=m.get(k);if(old&&old.sig===sig){rendered++;continue;}if(old)await bst31RemoveOwned(f.c,bst31OwnedLines,k);const made=await bst31CreateLine(f.c,z);if(made){bst31Map(bst31OwnedLines,f.c).set(k,{...made,sig});rendered++;}}
          reason=rendered>beforeDraw?'':'TRADINGVIEW_DRAW_API_UNAVAILABLE';
        }
      }
      done({ok:rendered>0,target,charts:charts.length,rendered,requested:lines.length,reason,alignmentRequired:true,alignment,resolution:lastResolution});
    }catch(e){done({ok:false,error:String(e&&e.message||e).slice(0,160)})}
  });

  async function bst339CleanupSignalArtifacts(chart,keepIds=[]){
    try{
      if(!chart||typeof chart.getAllShapes!=='function')return 0;
      const keep=new Set((Array.isArray(keepIds)?keepIds:[]).filter(x=>x!=null).map(String));
      let all=[];try{all=await Promise.resolve(chart.getAllShapes()||[])}catch(_){return 0}
      let n=0;
      for(const q of Array.isArray(all)?all:[]){
        const id=shapeId311(q);if(id==null||keep.has(String(id)))continue;
        const m=await shapeMeta312(chart,q);if(!m)continue;
        const txt=String(m.txt||'');
        const sigText=/(?:BUY|SELL)候補|[▲▼]\s*(?:BUY|SELL)|(?:BUY|SELL)\s*\d{1,3}%/i.test(txt);
        const sigColor=/#36e67a|#ff5b6e|#00a67d|#d94a52/i.test(txt);
        const arrow=/arrow[_ -]?(?:up|down)|arrowup|arrowdown/i.test(String(m.name||'')+' '+txt);
        if(!sigText&&!(sigColor&&arrow))continue;
        await removeMeta312(chart,m);n++;
      }
      return n;
    }catch(_){return 0}
  }
  function bst3310TvSec(t){
    t=Number(t);if(!Number.isFinite(t)||t<=0)return NaN;
    if(t>1e14)return Math.floor(t/1e6);
    if(t>1e11)return Math.floor(t/1000);
    return Math.floor(t);
  }
  function bst3310OhlcScore(r,q){
    try{
      const ro=Number(r?.resultOpen),rh=Number(r?.resultHigh),rl=Number(r?.resultLow),rc=Number(r?.resultClose);
      const qo=Number(q?.o),qh=Number(q?.h),ql=Number(q?.l),qc=Number(q?.c);
      if(![ro,rh,rl,rc,qo,qh,ql,qc].every(Number.isFinite))return Infinity;
      const span=Math.max(Math.abs(rh-rl),Math.abs(qh-ql),Math.abs(rc)*1e-7,1e-9);
      return (Math.abs(ro-qo)+Math.abs(rh-qh)+Math.abs(rl-ql)+Math.abs(rc-qc))/span;
    }catch(_){return Infinity}
  }
  function bst3315DirPenalty(r,q){
    try{const want=String(r?.actual||'').toUpperCase();if(!['BUY','SELL','DRAW'].includes(want))return 0;const qo=Number(q?.o),qc=Number(q?.c);if(![qo,qc].every(Number.isFinite))return 0;const got=qc>qo?'BUY':qc<qo?'SELL':'DRAW';return got===want?0:4.5;}catch(_){return 0;}
  }
  function bst3315SourceScore(r,q){
    try{
      const sr={resultOpen:Number(r?.signalOpen),resultHigh:Number(r?.signalHigh),resultLow:Number(r?.signalLow),resultClose:Number(r?.signalClose)};
      return bst3310OhlcScore(sr,q);
    }catch(_){return Infinity;}
  }
  function bst3317NormBar(q){try{const v=Number(q?.v??q?.volume);return {t:bst3310TvSec(q?.t),o:Number(q?.o),h:Number(q?.h),l:Number(q?.l),c:Number(q?.c),...(Number.isFinite(v)&&v>=0?{v}:{})}}catch(_){return null}}
  function bst3317Median(a){const z=(a||[]).map(Number).filter(Number.isFinite).sort((x,y)=>x-y);if(!z.length)return NaN;const m=Math.floor(z.length/2);return z.length%2?z[m]:(z[m-1]+z[m])/2}
  function bst3317CalibrateOffset(sourceBars,tvBars){
    try{
      const src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).slice(-80);
      const tv=(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).slice(-240);
      if(src.length<5||tv.length<5)return {ok:false,offset:0,matches:0,reason:'CAL_BARS_SHORT'};
      const hits=[];
      for(const a of src){let best=null,bs=Infinity;for(const b of tv){const dt=b.t-a.t;if(Math.abs(dt)>900)continue;const sc=bst3310OhlcScore({resultOpen:a.o,resultHigh:a.h,resultLow:a.l,resultClose:a.c},b);if(sc<bs){bs=sc;best=b;}}if(best&&bs<=1.35){const raw=best.t-a.t,rounded=Math.round(raw/60)*60;if(Math.abs(rounded)<=900)hits.push({offset:rounded,score:bs});}}
      if(hits.length<3)return {ok:false,offset:0,matches:hits.length,reason:'CAL_MATCH_SHORT'};
      const counts=new Map();for(const h of hits){const k=h.offset;counts.set(k,(counts.get(k)||0)+1)}
      let mode=0,count=0;for(const [k,n] of counts){if(n>count){mode=Number(k);count=n;}}
      const near=hits.filter(h=>Math.abs(h.offset-mode)<=60),med=bst3317Median(near.map(h=>h.offset)),offset=Math.round((Number.isFinite(med)?med:mode)/60)*60;
      const quality=near.length?near.reduce((a,h)=>a+h.score,0)/near.length:99;
      return {ok:count>=3&&quality<=1.5,offset,matches:count,total:hits.length,quality,reason:'TV_BUBINGA_CAL'};
    }catch(_){return {ok:false,offset:0,matches:0,reason:'CAL_ERR'}}
  }
  function bst3318SeqAlign(sourceBars,tvBars){
    try{
      const src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite));
      const tv=(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite));
      if(src.length<10||tv.length<10)return {ok:false,reason:'SEQ_SHORT'};
      // Compare recent CLOSED bars by index, not by timestamp. Bubinga and the embedded
      // chart can stamp the same 1m candle differently, while the candle sequence stays
      // identical. Search a small index offset around the natural array-length offset.
      const base=tv.length-src.length,from=Math.max(0,src.length-42),to=Math.max(from,src.length-2);
      let best=null;
      for(let delta=base-14;delta<=base+14;delta++){
        const scores=[];let dirMismatch=0,pairs=0;
        for(let si=from;si<=to;si++){
          const ti=si+delta;if(ti<0||ti>=tv.length-1)continue;
          const a=src[si],b=tv[ti],sc=bst3310OhlcScore({resultOpen:a.o,resultHigh:a.h,resultLow:a.l,resultClose:a.c},b);
          if(!Number.isFinite(sc))continue;
          const ad=a.c>a.o?1:a.c<a.o?-1:0,bd=b.c>b.o?1:b.c<b.o?-1:0;if(ad&&bd&&ad!==bd)dirMismatch++;
          scores.push(sc);pairs++;
        }
        if(pairs<8)continue;
        scores.sort((a,b)=>a-b);
        const med=scores[Math.floor(scores.length/2)],trim=scores.slice(0,Math.max(3,Math.floor(scores.length*.75))),avg=trim.reduce((x,y)=>x+y,0)/trim.length;
        const score=med*.62+avg*.38+(dirMismatch/pairs)*2.8;
        if(!best||score<best.score)best={delta,score,median:med,avg,pairs,dirMismatch};
      }
      if(!best||best.pairs<8||best.score>2.35)return {ok:false,reason:'SEQ_WEAK',...(best||{})};
      return {ok:true,reason:'SEQ_OK',...best};
    }catch(_){return {ok:false,reason:'SEQ_ERR'}}
  }
  function bst3318SourceResultIndex(r,src){
    try{
      const rt=bst3310TvSec(r?.time);let idx=-1;
      if(Number.isFinite(rt)){let bd=Infinity;for(let i=0;i<src.length;i++){const d=Math.abs(src[i].t-rt);if(d<bd){bd=d;idx=i}}if(bd<=65)return idx;}
      let bs=Infinity,bi=-1;for(let i=Math.max(0,src.length-80);i<src.length;i++){const sc=bst3310OhlcScore(r,src[i])+bst3315DirPenalty(r,src[i]);if(sc<bs){bs=sc;bi=i}}
      return bs<=2.6?bi:-1;
    }catch(_){return -1}
  }
  function bst3318PairScore(r,src,si,tv,ti){
    if(si<0||ti<0||si>=src.length||ti>=tv.length)return Infinity;
    let sc=bst3310OhlcScore(r,tv[ti])+bst3315DirPenalty(r,tv[ti]);
    if(si>0&&ti>0){
      const prev={resultOpen:src[si-1].o,resultHigh:src[si-1].h,resultLow:src[si-1].l,resultClose:src[si-1].c};
      const psc=bst3310OhlcScore(prev,tv[ti-1]);if(Number.isFinite(psc))sc+=psc*.55;
    }
    if(si+1<src.length&&ti+1<tv.length){
      const nxt={resultOpen:src[si+1].o,resultHigh:src[si+1].h,resultLow:src[si+1].l,resultClose:src[si+1].c};
      const nsc=bst3310OhlcScore(nxt,tv[ti+1]);if(Number.isFinite(nsc))sc+=nsc*.25;
    }
    return sc;
  }
  function bst3317ResultPoint(r,tvBars,sourceBars){
    const status=String(r?.status||'').toUpperCase();
    const src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((x,y)=>x.t-y.t);
    const tv=(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((x,y)=>x.t-y.t);
    if(!src.length||!tv.length||!['WIN','LOSS'].includes(status))return null;
    const si=bst3318SourceResultIndex(r,src);if(si<0)return null;
    const seq=bst3318SeqAlign(src,tv);
    let best=null,bestScore=Infinity;
    if(seq.ok){
      const guess=si+seq.delta;
      for(let ti=Math.max(0,guess-2);ti<=Math.min(tv.length-1,guess+2);ti++){
        const sc=bst3318PairScore(r,src,si,tv,ti)+Math.abs(ti-guess)*.35;
        if(sc<bestScore){bestScore=sc;best={ti,bar:tv[ti]};}
      }
      if(best&&bestScore<=4.25){
        const q=best.bar;
        return {time:q.t,channel:status==='LOSS'?'low':'high',price:status==='LOSS'?q.l:q.h,source:'tv-index-sequence',dt:Number.isFinite(Number(r?.time))?Math.abs(q.t-bst3310TvSec(r.time)):null,score:bestScore,index:best.ti,barHigh:q.h,barLow:q.l,indexDelta:seq.delta,seqPairs:seq.pairs,seqScore:seq.score};
      }
    }
    // Conservative fallback: timestamp calibration + paired OHLC context. Never draw
    // when the candle identity is ambiguous.
    const cal=bst3317CalibrateOffset(src,tv),targetSec=bst3310TvSec(r?.time),mapped=targetSec+(cal.ok?Number(cal.offset)||0:0);
    if(!Number.isFinite(mapped))return null;
    for(let ti=0;ti<tv.length;ti++){
      const dt=Math.abs(tv[ti].t-mapped);if(dt>95)continue;
      const sc=bst3318PairScore(r,src,si,tv,ti)+(dt/60)*.2;
      if(sc<bestScore){bestScore=sc;best={ti,bar:tv[ti],dt};}
    }
    if(!best||bestScore>3.35)return null;
    const q=best.bar;
    return {time:q.t,channel:status==='LOSS'?'low':'high',price:status==='LOSS'?q.l:q.h,source:'tv-time-paired',dt:best.dt,score:bestScore,index:best.ti,barHigh:q.h,barLow:q.l,offset:cal.ok?cal.offset:null,calMatches:cal.matches||0};
  }
  function bst3321SignalPoint(s,tvBars,sourceBars){
    try{
      const dir=String(s?.dir||'').toUpperCase(),src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t),tv=(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t);
      if(!src.length||!tv.length||!['BUY','SELL','WAIT'].includes(dir))return null;
      const probe={time:Number(s?.time),resultOpen:Number(s?.signalOpen),resultHigh:Number(s?.signalHigh),resultLow:Number(s?.signalLow),resultClose:Number(s?.signalClose)};
      const above=(q,source,score,extra={})=>{
        const pad=Math.max((Number(q.h)-Number(q.l))*.32,Math.abs(Number(q.h))*.000008,1e-8);
        const isBuy=dir==='BUY';
        return {time:q.t,price:isBuy?q.l-pad:q.h+pad,channel:isBuy?'low':'high',source,score,...extra};
      };
      let si=-1,bd=Infinity,st=bst3310TvSec(s?.time);if(Number.isFinite(st)){for(let i=0;i<src.length;i++){const d=Math.abs(src[i].t-st);if(d<bd){bd=d;si=i}}if(bd>70)si=-1;}
      if(si<0){let bs=Infinity;for(let i=Math.max(0,src.length-100);i<src.length;i++){const sc=bst3310OhlcScore(probe,src[i]);if(sc<bs){bs=sc;si=i}}if(bs>2.9)si=-1;}
      if(si<0)return null;
      const seq=bst3318SeqAlign(src,tv);let best=null,bestScore=Infinity;
      if(seq.ok){const guess=si+seq.delta;for(let ti=Math.max(0,guess-2);ti<=Math.min(tv.length-1,guess+2);ti++){const sc=bst3318PairScore(probe,src,si,tv,ti)+Math.abs(ti-guess)*.28;if(sc<bestScore){bestScore=sc;best={ti,bar:tv[ti]}}}if(best&&bestScore<=4.8)return above(best.bar,'tv-signal-seq',bestScore,{index:best.ti,delta:seq.delta});}
      const cal=bst3317CalibrateOffset(src,tv),mapped=st+(cal.ok?Number(cal.offset)||0:0);if(Number.isFinite(mapped)){for(let ti=0;ti<tv.length;ti++){const dt=Math.abs(tv[ti].t-mapped);if(dt>95)continue;const sc=bst3318PairScore(probe,src,si,tv,ti)+(dt/60)*.2;if(sc<bestScore){bestScore=sc;best={ti,bar:tv[ti],dt}}}if(best&&bestScore<=3.8)return above(best.bar,'tv-signal-cal',bestScore,{index:best.ti,offset:cal.offset});}
      return null;
    }catch(_){return null}
  }
  async function bst31CreateSignal(chart,s,pt=null){
    const dir=String(s?.dir||'').toUpperCase();if(!['BUY','SELL','WAIT'].includes(dir)||typeof chart.createShape!=='function')return null;
    const wait=dir==='WAIT',grade=String(s.quality||'').trim(),strong=grade.includes('強'),medium=grade.includes('中');
    const color=wait?'#f2cf79':strong?'#ffe29a':dir==='BUY'?'#36e67a':'#ff5b6e';
    const t=Number(pt?.time)||Number(s?.time),p=Number(pt?.price)||Number(s?.price);
    if(!Number.isFinite(t)||!Number.isFinite(p))return null;
    const range=Math.max(Number(s?.signalHigh)-Number(s?.signalLow),Math.abs(p)*.00001,1e-8);
    const gap=Math.max(range*.62,Math.abs(p)*.000012,1e-8);
    const arrowPoint={time:t,price:p},labelPoint={time:t,price:dir==='BUY'?p-gap:p+gap};
    const label=wait?'◆ 見送り｜WAIT':(dir==='BUY'?'▲ HIGH':'▼ LOW')+(strong?'  ★ 強':medium?'  ◆ 中':'');
    const fontSize=strong?17:wait?15:15;
    const ids=[];
    const base={lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top'};
    const textStyle={color,textcolor:color,textColor:color,fontsize:fontSize,fontSize,bold:true,showLabel:true,showText:true,backgroundColor:wait?'#332d1d':strong?'#3c321b':'#0c2638',borderColor:color,linewidth:strong?3:2,lineWidth:strong?3:2};
    // The arrow is separate from its caption so the direction stays visible
    // even on mobile builds which suppress text on arrow drawings.
    if(!wait){
      const arrow=dir==='BUY'?'arrow_up':'arrow_down';
      try{
        let id=chart.createShape(arrowPoint,{...base,shape:arrow,text:'',overrides:{color,linecolor:color,lineColor:color,arrowColor:color,linewidth:strong?5:4,lineWidth:strong?5:4,fontsize:strong?17:15,fontSize:strong?17:15,bold:true}});
        if(id&&typeof id.then==='function')id=await id;
        if(id!=null)ids.push(id);
      }catch(_){}
    }
    // Always add a readable text badge above the latest confirmed candle.
    // WAIT is a neutral label, never an up/down trade arrow.
    const labelVariants=[
      {shape:'text',text:label,...base,overrides:textStyle},
      {shape:'text',text:label,lock:true,overrides:textStyle}
    ];
    for(const opt of labelVariants){
      try{
        let id=chart.createShape(labelPoint,opt);if(id&&typeof id.then==='function')id=await id;
        if(id!=null){ids.push(id);break;}
      }catch(_){}
    }
    if(!ids.length)return null;
    return {id:ids[0],ids,anchor:{time:t,price:p,source:pt?.source||'latest-candle-high'}};
  }
  // Only mutate drawings created by this extension.  Guessing ownership by
  // BUY/SELL text or arrow color could destroy a user's TradingView drawings.
  async function bst3324OwnedSignalExists(chart,item){
    const ids=Array.isArray(item?.ids)?item.ids:(item?.id!=null?[item.id]:item!=null?[item]:[]);
    if(!ids.length)return false;
    try{
      if(typeof chart.getAllShapes==='function'){
        const all=await Promise.resolve(chart.getAllShapes());
        if(Array.isArray(all)){
          const have=new Set(all.map(q=>String(typeof q==='string'||typeof q==='number'?q:shapeId311(q))));
          return ids.every(id=>have.has(String(id)));
        }
      }
      if(typeof chart.getShapeById==='function'){
        for(const id of ids)if(!(await Promise.resolve(chart.getShapeById(id))))return false;
        return true;
      }
    }catch(_){return false;}
    // If the build exposes no lookup API, preserve the existing composite marker.
    return true;
  }
  let bst3324SignalQueue=Promise.resolve();
  async function bst3324HandleSignalRequest(req){
    const requestId=String(req.__requestId||'');
    const done=x=>{
      try{
        document.documentElement.setAttribute('data-bst31-tv-signal-result',JSON.stringify({...x,requestId}));
        document.dispatchEvent(new Event('bst31-tv-signal-result'));
      }catch(_){}
    };
    try{
      const target=String(req.target||''),sig=req.signal||null,sourceBars=Array.isArray(req.sourceBars)?req.sourceBars:[];
      const charts=await bst31TargetCharts(target),primary=charts[0]||null;
      let rendered=0,cleaned=0;const anchors=[];
      const key='NEXT:'+bst31Norm(target);
      for(const f of charts){
        const m=bst31Map(bst31OwnedSignals,f.c),old=m.get(key);
        if(f!==primary){
          if(old){await bst31RemoveOwned(f.c,bst31OwnedSignals,key);cleaned++;}
          continue;
        }
        if(!sig){
          if(old){await bst31RemoveOwned(f.c,bst31OwnedSignals,key);cleaned++;}
          continue;
        }
        let tvBars=[];
        try{const br=await bst31BarsFor(f);if(br?.ok&&Array.isArray(br.bars))tvBars=br.bars}catch(_){}
        const pt=bst3321SignalPoint(sig,tvBars,sourceBars);
        const signature=JSON.stringify([Number(pt?.time)||sig.time,Number(pt?.price)||sig.price,sig.dir,Math.round(Number(sig.prob||0)),String(sig.quality||''),String(sig.reason||'')]);
        if(old&&old.sig===signature&&await bst3324OwnedSignalExists(f.c,old)){
          rendered++;if(old.anchor)anchors.push(old.anchor);
          continue;
        }
        if(old){await bst31RemoveOwned(f.c,bst31OwnedSignals,key);cleaned++;}
        const made=await bst31CreateSignal(f.c,sig,pt);
        if(made){m.set(key,{...made,sig:signature});rendered++;if(made.anchor)anchors.push(made.anchor);}
      }
      done({ok:rendered>0||!sig,target,charts:charts.length,rendered,requested:sig?1:0,hasSignal:!!sig,signalDirection:String(sig?.dir||'WAIT'),signalQuality:String(sig?.quality||'待機'),cleaned,latestOnly:true,anchors:anchors.slice(-4),reason:(sig&&rendered===0)?(charts.length?'SIGNAL_CREATE_FAILED':'NO_TARGET_CHART'):''});
    }catch(e){done({ok:false,target:String(req.target||''),error:String(e&&e.message||e).slice(0,160)})}
  }
  document.addEventListener('bst31-tv-signal-request',()=>{
    // Snapshot the attribute synchronously.  It can be overwritten by the next
    // asset before the asynchronous TradingView API has finished responding.
    let req={};try{req=JSON.parse(document.documentElement.getAttribute('data-bst31-tv-signal')||'{}')}catch(_){}
    bst3324SignalQueue=bst3324SignalQueue.catch(()=>{}).then(()=>bst3324HandleSignalRequest(req));
  });


  function bst3323CenterResultScore(r,q){
    const base=bst3310OhlcScore(r,q),dir=bst3315DirPenalty(r,q);
    return Number.isFinite(base)?base+dir*.45:Infinity;
  }
  function bst3323LocalResultScore(r,src,si,tv,ti){
    if(si<0||ti<0||si>=src.length||ti>=tv.length)return Infinity;
    let sc=bst3323CenterResultScore(r,tv[ti]);if(!Number.isFinite(sc))return Infinity;
    const offs=[[-2,.35],[-1,.75],[1,.55],[2,.25]];
    for(const [off,w] of offs){
      const a=src[si+off],b=tv[ti+off];if(!a||!b)continue;
      const z=bst3310OhlcScore({resultOpen:a.o,resultHigh:a.h,resultLow:a.l,resultClose:a.c},b);
      if(Number.isFinite(z))sc+=z*w;
    }
    return sc;
  }
  function bst3322ResultPoint(r,tvBars,sourceBars){
    try{
      const status=String(r?.status||'').toUpperCase();if(!['WIN','LOSS'].includes(status))return null;
      const src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t);
      const tv=(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t);
      if(src.length<3||tv.length<3)return null;
      const si=bst3318SourceResultIndex(r,src);if(si<0)return null;
      const cand=[];
      for(let ti=0;ti<tv.length;ti++){
        const center=bst3323CenterResultScore(r,tv[ti]);if(!Number.isFinite(center)||center>3.1)continue;
        const score=bst3323LocalResultScore(r,src,si,tv,ti);if(Number.isFinite(score))cand.push({ti,score,center,bar:tv[ti]});
      }
      cand.sort((a,b)=>a.score-b.score);
      const best=cand[0]||null,second=cand[1]||null,margin=best&&second?second.score-best.score:Infinity;
      if(best&&(best.score<=1.95&&(best.center<=.78||margin>=.32))){
        const q=best.bar;
        return {time:q.t,channel:status==='LOSS'?'low':'high',price:status==='LOSS'?q.l:q.h,source:'tv-local5-unique',score:best.score,centerScore:best.center,margin,index:best.ti,barHigh:q.h,barLow:q.l,barOpen:q.o,barClose:q.c};
      }
      const seq=bst3318SeqAlign(src,tv);
      if(seq.ok){
        const guess=si+seq.delta;let b=null,bs=Infinity;
        for(let ti=Math.max(0,guess-2);ti<=Math.min(tv.length-1,guess+2);ti++){
          const sc=bst3323LocalResultScore(r,src,si,tv,ti)+Math.abs(ti-guess)*.22;
          if(sc<bs){bs=sc;b={ti,bar:tv[ti]};}
        }
        if(b&&bs<=2.45){
          const q=b.bar;return {time:q.t,channel:status==='LOSS'?'low':'high',price:status==='LOSS'?q.l:q.h,source:'tv-seq-local5',score:bs,index:b.ti,barHigh:q.h,barLow:q.l,barOpen:q.o,barClose:q.c,indexDelta:seq.delta,seqPairs:seq.pairs};
        }
      }
      const cal=bst3317CalibrateOffset(src,tv),rt=bst3310TvSec(r?.time),mapped=rt+(cal.ok?Number(cal.offset)||0:0);
      if(Number.isFinite(mapped)){
        let b=null,bs=Infinity;
        for(let ti=0;ti<tv.length;ti++){
          const dt=Math.abs(tv[ti].t-mapped);if(dt>70)continue;
          const sc=bst3323LocalResultScore(r,src,si,tv,ti)+(dt/60)*.15;
          if(sc<bs){bs=sc;b={ti,bar:tv[ti],dt};}
        }
        if(b&&bs<=2.1){
          const q=b.bar;return {time:q.t,channel:status==='LOSS'?'low':'high',price:status==='LOSS'?q.l:q.h,source:'tv-cal-local5',score:bs,index:b.ti,barHigh:q.h,barLow:q.l,barOpen:q.o,barClose:q.c,offset:cal.offset,calMatches:cal.matches||0,dt:b.dt};
        }
      }
      return null;
    }catch(_){return null}
  }
  function bst3329SourceResultPoint(r,tvBars,sourceBars){
    try{
      if(!['WIN','LOSS'].includes(String(r?.status||'').toUpperCase()))return null;
      const t=bst3310TvSec(r?.time),src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite));
      if(!Number.isFinite(t)||!src.length)return null;
      const q=src.find(b=>Math.abs(b.t-t)<=30);
      if(!q)return null;
      // Fail closed if the expected candle's OHLC does not match the source
      // result. Cross-instrument data can otherwise draw on the wrong chart.
      const score=bst3310OhlcScore(r,q);if(!Number.isFinite(score)||score>0.35)return null;
      const tv=(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(b=>b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite));
      if(tv.length){
        const nearest=tv.reduce((best,b)=>Math.abs(b.t-t)<Math.abs((best?.t??Infinity)-t)?b:best,null);
        if(nearest&&Math.abs(nearest.t-t)<=65){
          const qscore=bst3310OhlcScore(r,nearest);
          // Timestamp and close agree even if the strict sequence matcher
          // couldn't obtain enough neighboring bars.
          if(Number.isFinite(qscore)&&qscore<=1.45)return {time:nearest.t,index:tv.indexOf(nearest),source:'tv-time-ohlc-fallback',score:qscore,channel:r.status==='WIN'?'high':'low'};
        }
        // If we can see conflicting chart bars near the source timestamp, do
        // NOT stamp a marker on potentially different asset data.
        if(nearest&&Math.abs(nearest.t-t)<=65)return null;
      }
      return {time:q.t,source:'verified-feed-time-fallback',channel:r.status==='WIN'?'high':'low',score:score};
    }catch(_){return null;}
  }
  // v3.3.35: outcomes are attached to the CLOSED next candle, never to an
  // arbitrary similar-looking candle elsewhere in the chart. When alignment
  // cannot be verified we skip the on-chart shape (saved result stays intact).
  function bst3335ResultAnchor(r,tvBars,sourceBars,cache){
    try{
      const status=String(r?.status||'').toUpperCase();
      if(!['WIN','LOSS'].includes(status))return null;
      const t=bst3310TvSec(r?.time);
      if(!Number.isFinite(t))return null;
      const src=cache?.src||(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t);
      const si=src.findIndex(q=>Math.abs(q.t-t)<=3);
      if(si<0||bst3310OhlcScore(r,src[si])>0.35)return null;
      // The actual result must be the immediate NEXT source candle.
      const signalTime=bst3310TvSec(r?.signalTime),sourceStep=Math.max(1,Number(r?.intervalSeconds)||60);
      if(Number.isFinite(signalTime)){
        if(!(t>signalTime&&t-signalTime<=Math.max(8,sourceStep*1.55)))return null;
        const prevIndex=src.findIndex(q=>Math.abs(q.t-signalTime)<=3);
        if(prevIndex>=0&&si!==prevIndex+1)return null;
      }
      const tv=cache?.tv||(Array.isArray(tvBars)?tvBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t);
      const make=(index,source,meta={})=>{
        const q=tv[index];return {time:q.t,index,source,channel:status==='WIN'?'high':'low',score:bst3310OhlcScore(r,q),...meta};
      };
      // Some mobile facades expose drawings but no native bar export. Only
      // then use the already-verified source bar's UTC time and exact OHLC.
      if(!tv.length)return {time:src[si].t,source:'source-exact-no-tv-bars',channel:status==='WIN'?'high':'low',score:bst3310OhlcScore(r,src[si])};
      const direct=tv.map((q,i)=>({q,i})).filter(x=>Math.abs(x.q.t-t)<=8);
      if(direct.length){
        const good=direct.filter(x=>bst3310OhlcScore(r,x.q)<=0.7);
        if(good.length===1)return make(good[0].i,'tv-time-exact');
        // A genuine feed can label every 1m candle one minute differently.
        // Do not use that same-time bar unless the OHLC matches; continue only
        // to a multi-bar time-offset calibration, never a global lookalike.
      }
      // TV feed timestamps can be shifted. Require a *well-supported* clock
      // calibration and OHLC confirmation, not a global lookalike scan.
      if(src.length>=10&&tv.length>=10&&typeof bst3317CalibrateOffset==='function'){
        const cal=cache?(cache.cal??(cache.cal=bst3317CalibrateOffset(src,tv))):bst3317CalibrateOffset(src,tv);
        if(cal?.ok&&cal.matches>=8&&Number(cal.quality)<=0.55&&Math.abs(Number(cal.offset))<=900&&Number(cal.offset)!==0){
          const mapped=t+Number(cal.offset),matches=tv.map((q,i)=>({q,i})).filter(x=>Math.abs(x.q.t-mapped)<=8);
          const good=matches.filter(x=>bst3310OhlcScore(r,x.q)<=0.7);
          if(good.length===1){
            const ti=good[0].i,prev=si>0&&ti>0?bst3310OhlcScore({resultOpen:src[si-1].o,resultHigh:src[si-1].h,resultLow:src[si-1].l,resultClose:src[si-1].c},tv[ti-1]):Infinity;
            if(prev<=0.8)return make(ti,'tv-time-calibrated',{offset:cal.offset,calMatches:cal.matches});
          }
        }
      }
      // Only accept an exact predicted sequence index with strongly matching
      // neighboring candles. +/- 1-2 searching caused the visible marker drift.
      if(src.length>=10&&tv.length>=10&&typeof bst3318SeqAlign==='function'){
        const seq=cache?(cache.seq??(cache.seq=bst3318SeqAlign(src,tv))):bst3318SeqAlign(src,tv),ti=si+Number(seq?.delta);
        if(seq?.ok&&seq.pairs>=10&&seq.score<=0.9&&Number.isInteger(ti)&&ti>=0&&ti<tv.length&&Math.abs(tv[ti].t-t)<=300&&bst3310OhlcScore(r,tv[ti])<=0.6){
          const prevOk=si>0&&ti>0&&bst3310OhlcScore({resultOpen:src[si-1].o,resultHigh:src[si-1].h,resultLow:src[si-1].l,resultClose:src[si-1].c},tv[ti-1])<=0.9;
          if(prevOk)return make(ti,'tv-sequence-verified',{seqPairs:seq.pairs,seqScore:seq.score});
        }
      }
      return null;
    }catch(_){return null;}
  }
  function bst3335ResolutionSeconds(value,bars=[]){
    const r=String(value||'').toLowerCase().replace(/\s+/g,'').trim();
    if(['1','1.0','1m','1min','1minute','60s','60sec','60seconds','m1'].includes(r))return 60;
    let m=r.match(/^(\d+(?:\.\d+)?)(?:s|sec|secs|second|seconds)$/);if(m)return Number(m[1]);
    m=r.match(/^(\d+(?:\.\d+)?)(?:m|min|mins|minute|minutes)?$/);if(m)return Number(m[1])*60;
    m=r.match(/^(\d+(?:\.\d+)?)(?:h|hr|hour|hours)$/);if(m)return Number(m[1])*3600;
    // If the chart reports no textual interval, infer it from native candle spacing.
    const ts=(Array.isArray(bars)?bars:[]).map(b=>Number(b?.t)).filter(Number.isFinite).sort((a,b)=>a-b);
    const gaps=[];for(let i=1;i<ts.length;i++){const d=ts[i]-ts[i-1];if(d>=5&&d<=3600)gaps.push(d);}
    if(gaps.length<5)return NaN;gaps.sort((a,b)=>a-b);return gaps[Math.floor(gaps.length/2)];
  }
  function bst3335IsOneMinuteResolution(value){return bst3335ResolutionSeconds(value,[])===60;}
  async function bst338CreateResult(chart,r,bars,sourceBars,point,cache,stackRank=0){
    const status=String(r?.status||'').toUpperCase();const pt=point||bst3335ResultAnchor(r,bars,sourceBars,cache);
    // Do not draw an outcome unless the next candle is verified.
    // Do not use the legacy global OHLC fallback: it could select a different minute.
    if(!pt||!Number.isFinite(Number(pt.time))||!['WIN','LOSS'].includes(status)||typeof chart.createShape!=='function')return null;
    const win=status==='WIN',text=win?'○':'×',color=win?'#45f08a':'#ff5f73';
    const tv=(Array.isArray(bars)?bars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t);
    const idx=Number.isFinite(Number(pt.index))?Number(pt.index):tv.findIndex(q=>q.t===Number(pt.time));
    const src=(Array.isArray(sourceBars)?sourceBars:[]).map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite));
    const q=(idx>=0?tv[idx]:null)||src.find(q=>q.t===Number(pt.time))||null;if(!q)return null;
    const ranges=[];for(let i=Math.max(0,idx-4);i<=Math.min(tv.length-1,idx+4);i++){const z=Math.abs(tv[i].h-tv[i].l);if(Number.isFinite(z)&&z>0)ranges.push(z)}
    ranges.sort((a,b)=>a-b);const med=ranges.length?ranges[Math.floor(ranges.length/2)]:Math.abs(q.h-q.l);
    const pad=Math.max(Math.abs(q.h-q.l)*.10,(Number.isFinite(med)?med:0)*.08,Math.abs(q.c)*1e-7,1e-9);
    const stackGap=Math.max(pad*.90,(Number.isFinite(med)?med:0)*.18,Math.abs(q.h-q.l)*.15);
    const rank=Math.max(0,Math.min(6,Number(stackRank)||0));
    const markerPrice=win?q.h+pad+stackGap*rank:q.l-pad-stackGap*rank;
    const opts={shape:'text',text,lock:true,disableSelection:true,disableSave:true,disableUndo:true,showInObjectsTree:false,zOrder:'top',overrides:{color,linecolor:color,lineColor:color,textcolor:color,textColor:color,fontsize:15,fontSize:15,bold:true,backgroundColor:'rgba(0,0,0,0)',borderColor:'rgba(0,0,0,0)'}};
    try{
      const point={time:Number(q.t),price:Number(markerPrice)};
      let id=chart.createShape(point,opts);if(id&&typeof id.then==='function')id=await id;
      if(id!=null){
        try{const api=chart.getShapeById?.(id);api?.setProperties?.({text,...opts.overrides});api?.setSelectionEnabled?.(false);api?.setSavingEnabled?.(false);api?.setShowInObjectsTreeEnabled?.(false);api?.bringToFront?.();}catch(_){}
        return{id,anchor:{...pt,time:q.t,price:markerPrice,used:'priced-exact-tv-bar'}};
      }
    }catch(_){}
    try{
      const point={time:Number(q.t),channel:win?'high':'low'};
      let id=chart.createShape(point,opts);if(id&&typeof id.then==='function')id=await id;
      if(id!=null)return{id,anchor:{...pt,time:q.t,channel:win?'high':'low',used:'sticked-exact-tv-bar'}};
    }catch(_){}
    return null;
  }
  document.addEventListener('bst31-tv-results-request',async()=>{
    const done=x=>{try{document.documentElement.setAttribute('data-bst31-tv-results-result',JSON.stringify(x));document.dispatchEvent(new Event('bst31-tv-results-result'));}catch(_){}};
    try{
      let req={};try{req=JSON.parse(document.documentElement.getAttribute('data-bst31-tv-results')||'{}')}catch(_){}
      const target=String(req.target||''),enabled=req.enabled!==false,items=Array.isArray(req.results)?req.results:[],sourceBars=Array.isArray(req.sourceBars)?req.sourceBars:[],charts=await bst31TargetCharts(target);let rendered=0,anchors=[],skipped=0,wrongResolution=false;
      // One visual chart per asset.  Extra facades caused duplicate/misaligned markers.
      const primary=charts[0]||null;
      for(const f of charts){
        const m=bst31Map(bst31OwnedResults,f.c);
        if(f!==primary||!enabled){for(const k of [...m.keys()])await bst31RemoveOwned(f.c,bst31OwnedResults,k);continue;}
        let tvBars=[],chartInterval=NaN;try{
          const br=await bst31BarsFor(f);
          if(br?.ok&&Array.isArray(br.bars))tvBars=br.bars;
          chartInterval=bst3335ResolutionSeconds(br?.resolution,tvBars);
        }catch(_){}
        const sourceInterval=Number(req.intervalSeconds)||Number(items.find(x=>Number(x?.intervalSeconds)>0)?.intervalSeconds)||bst3335ResolutionSeconds(req.resolution,sourceBars);
        if(!Number.isFinite(sourceInterval)||!Number.isFinite(chartInterval)||sourceInterval!==chartInterval)wrongResolution=true;
        const cache={src:sourceBars.map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t),tv:tvBars.map(bst3317NormBar).filter(q=>q&&[q.t,q.o,q.h,q.l,q.c].every(Number.isFinite)).sort((a,b)=>a.t-b.t)};
        const want=new Set(),markerStacks=new Map();
        for(const r of items){
          const k=String(r?.key||[r?.time,r?.status].join('|'));if(!k)continue;want.add(k);
          const pt=!wrongResolution?bst3335ResultAnchor(r,tvBars,sourceBars,cache):null;const stackKey=String(pt?.time||'')+'|'+String(r?.status||'');const rank=pt?(markerStacks.get(stackKey)||0):0;if(pt)markerStacks.set(stackKey,rank+1);const signature=JSON.stringify([rank,Number(pt?.time),String(pt?.source||''),String(r?.status||''),Number(r?.resultHigh),Number(r?.resultLow),Number(r?.resultClose),Number.isFinite(Number(pt?.score))?Number(pt.score).toFixed(4):'']);const old=m.get(k);
          if(old&&old.sig===signature&&await bst3324OwnedSignalExists(f.c,old.id)){rendered++;continue;}
          if(old)await bst31RemoveOwned(f.c,bst31OwnedResults,k);
          if(!pt){skipped++;continue;}
          const made=await bst338CreateResult(f.c,r,tvBars,sourceBars,pt,cache,rank);if(made){bst31Map(bst31OwnedResults,f.c).set(k,{...made,sig:signature});rendered++;if(made.anchor)anchors.push({key:k,source:String(made.anchor.source||''),used:String(made.anchor.used||''),dt:Number(made.anchor.dt),score:Number(made.anchor.score),time:Number(made.anchor.time),offset:made.anchor.offset,calMatches:made.anchor.calMatches});}
        }
        for(const k of [...m.keys()])if(!want.has(k))await bst31RemoveOwned(f.c,bst31OwnedResults,k);
      }
      done({ok:!enabled||items.length===0||rendered===items.length,partial:enabled&&rendered>0&&rendered<items.length,target,charts:charts.length,rendered,requested:items.length,skipped,enabled,aligned:skipped===0,anchors:anchors.slice(-8),reason:wrongResolution?'NON_ONE_MINUTE_CHART':skipped>0?'ANCHOR_UNVERIFIED':enabled&&items.length&&rendered<items.length?'RESULT_PARTIAL':''});
    }catch(e){done({ok:false,error:String(e&&e.message||e).slice(0,160)})}
  });

  // v3.2.7: balanced LOWER chart view + physical lower-chart fallback based on v2.10.722.
  // Keep Bubinga's page/card/grid dimensions untouched. Only adjust the
  // TradingView time scale and price scale of ASIA/LATAM.
  const bst326ViewOrig=new WeakMap();
  async function bst326MainPriceScale(chart){
    try{
      let panes=await Promise.resolve(chart.getPanes?.()||[]);panes=Array.isArray(panes)?panes:[];
      const pane=panes[0];if(!pane)return null;
      let ps=null;try{ps=pane.getMainSourcePriceScale?.()||null}catch(_){}
      if(!ps){
        let aa=[];try{aa=await Promise.resolve(pane.getRightPriceScales?.()||[])}catch(_){};aa=Array.isArray(aa)?aa:[];
        ps=aa.find(z=>{try{return z?.hasMainSeries?.()===true}catch(_){return false}})||aa[0]||null;
      }
      return ps||null;
    }catch(_){return null}
  }
    async function bst326ApplyOne3329(f,key,enabled,targetBars,minSpacing,maxSpacing,rightOffset,priceMultiplier,profiles){
      const chart=f.c,ts=typeof chart.getTimeScale==='function'?chart.getTimeScale():null;
      if(!ts||typeof ts.barSpacing!=='function'||typeof ts.setBarSpacing!=='function')return {symbol:key,ok:false,reason:'NO_TIMESCALE',fallback:!!f.fallback};
      const before=Number(ts.barSpacing());let width=0;try{width=Number(ts.width?.())||0}catch(_){}
      let saved=bst326ViewOrig.get(chart);
      if(!saved){
        saved={spacing:Number.isFinite(before)?before:null,rightOffset:null,autoScale:null,priceRange:null};
        try{saved.rightOffset=Number(ts.rightOffset?.())}catch(_){}
        try{const ps=await bst326MainPriceScale(chart);if(ps){saved.autoScale=typeof ps.isAutoScale==='function'?!!ps.isAutoScale():null;const pr=await Promise.resolve(ps.getVisiblePriceRange?.());if(pr&&Number.isFinite(+pr.from)&&Number.isFinite(+pr.to))saved.priceRange={from:+pr.from,to:+pr.to};}}catch(_){}
        bst326ViewOrig.set(chart,saved);
      }
      let priceRatio=null,priceApplied=false,target=null;
      if(enabled){
        target=width>0?Math.max(minSpacing,Math.min(maxSpacing,width/targetBars)):4.2;
        ts.setBarSpacing(target);
        try{ts.usePercentageRightOffset?.().setValue?.(false)}catch(_){}
        try{if(typeof ts.setRightOffset==='function')ts.setRightOffset(rightOffset)}catch(_){}

        const prof=profiles[key]||null,lo=Number(prof?.low),hi=Number(prof?.high);
        const ps=await bst326MainPriceScale(chart);
        let range=null,span=null;
        if(ps&&Number.isFinite(lo)&&Number.isFinite(hi)&&hi>lo&&typeof ps.setVisiblePriceRange==='function'){
          span=hi-lo;const mid=(hi+lo)/2;range={from:mid-span*priceMultiplier/2,to:mid+span*priceMultiplier/2};
          try{ps.setLocked?.(false)}catch(_){};try{ps.setAutoScale?.(false)}catch(_){}
          try{ps.setVisiblePriceRange(range);priceApplied=true;}catch(_){}
        }else if(ps){try{ps.setAutoScale?.(true)}catch(_){} }

        // Mobile TradingView can repaint once after the first change. Reapply
        // the same moderate v722 values once; do not increase the target.
        await new Promise(r=>setTimeout(r,520));
        try{if(Number.isFinite(target))ts.setBarSpacing(target)}catch(_){}
        try{if(typeof ts.setRightOffset==='function')ts.setRightOffset(rightOffset)}catch(_){}
        if(ps&&range){try{ps.setAutoScale?.(false);ps.setVisiblePriceRange(range)}catch(_){} }
        if(ps&&span){try{const chk=await Promise.resolve(ps.getVisiblePriceRange?.());if(chk&&Number.isFinite(+chk.from)&&Number.isFinite(+chk.to))priceRatio=(+chk.to-+chk.from)/span;}catch(_){} }
      }else{
        if(Number.isFinite(saved?.spacing))ts.setBarSpacing(saved.spacing);
        try{if(Number.isFinite(saved?.rightOffset)&&typeof ts.setRightOffset==='function')ts.setRightOffset(saved.rightOffset)}catch(_){}
        try{const ps=await bst326MainPriceScale(chart);if(ps){if(saved?.priceRange&&typeof ps.setVisiblePriceRange==='function'){try{ps.setVisiblePriceRange(saved.priceRange)}catch(_){}}if(saved?.autoScale!=null)try{ps.setAutoScale?.(saved.autoScale)}catch(_){}}}catch(_){}
      }
      const after=Number(ts.barSpacing());
      return {symbol:key,ok:Number.isFinite(after)&&(!enabled||Math.abs(after-target)<=Math.max(.5,target*.1)),before:Number.isFinite(before)?before:null,after:Number.isFinite(after)?after:null,width,enabled,targetBars,priceApplied,priceRatio:Number.isFinite(priceRatio)?priceRatio:null,fallback:!!f.fallback,detectedSymbol:String(f.originalSymbol||f.sym||'')};
    }

  async function bst326ApplyLowerView(req){
    const enabled=!!req?.enabled;
    const targetBars=Math.max(18,Math.min(50,Number(req?.targetBars)||28));
    const minSpacing=Math.max(3.2,Math.min(12,Number(req?.minSpacing)||5.5));
    const maxSpacing=Math.max(minSpacing,Math.min(18,Number(req?.maxSpacing)||14));
    const rightOffset=Math.max(2,Math.min(10,Number(req?.rightOffset)||5));
    const priceMultiplier=Math.max(1.3,Math.min(3.8,Number(req?.priceMultiplier)||2.0));
    const profiles=(req?.profiles&&typeof req.profiles==='object')?req.profiles:{};
    const rows=[];let all=[];
    try{all=await bst31Candidates()}catch(_){all=[]}

    if(req?.physicalSlot==='lower-left'||req?.physicalSlot==='lower-right'){
      const a=[];for(const f of all){
        try{const ts=f.c?.getTimeScale?.();const w=Number(ts?.width?.())||0;if(w>100)a.push({...f,width:w})}catch(_){}
      }
      // A targeted iframe should normally expose one chart. When several
      // proxies refer to the same pane, choose one and leave the top unmodified.
      const byWidth=a.slice().sort((x,y)=>x.width-y.width);
      const physical=byWidth.length===1?byWidth[0]:(byWidth.length>1&&byWidth[0].width<byWidth.at(-1).width*.80?byWidth[0]:null);
      if(physical){
        const f=physical,label=String(f.symbol||f.localName||req.physicalSlot);
        try{
          const z=await bst326ApplyOne3329(f,label,enabled,targetBars,minSpacing,maxSpacing,rightOffset,priceMultiplier,profiles);
          return {ok:!!z.ok,enabled,rows:[{...z,slot:req.physicalSlot}],physical:true,at:Date.now(),candidateCount:a.length};
        }catch(e){return{ok:false,enabled,rows:[{symbol:label,slot:req.physicalSlot,ok:false,reason:String(e?.message||e)}],physical:true,at:Date.now(),candidateCount:a.length}}
      }
      return {ok:false,enabled,rows:[{slot:req.physicalSlot,ok:false,reason:"AMBIGUOUS_CHART"}],at:Date.now()};
    }

    // v3.2.7: ASIA is sometimes exposed by Bubinga/TradingView without a usable
    // symbol string while LATAM is named correctly. v3.2.6 therefore changed
    // only the right-lower chart. Keep the v2.10.722 physical-region idea:
    // left-lower=ASIA, right-lower=LATAM. We first use exact symbols/local title,
    // then identify a missing lower chart by matching its time-scale width to the
    // already identified lower peer. The top BIN chart is normally much wider.
    const cand=[];
    for(const f of all){
      try{
        const sym=String(f.symbol||await bst601ChartSymbol(f.c,f.owner)||'');
        let key=bst664SymbolMatch(sym,'ASIA')?'ASIA':(bst664SymbolMatch(sym,'LATAM')?'LATAM':(bst664SymbolMatch(sym,'BIN IDX')?'BIN IDX':''));
        if(!key){
          try{const local=String(bstLocalName661?.()||'').toUpperCase();if(local==='ASIA'||local==='LATAM'||local==='BIN IDX')key=local;}catch(_){}
        }
        let width=0,spacing=null;
        try{const ts=f.c?.getTimeScale?.();width=Number(ts?.width?.())||0;spacing=Number(ts?.barSpacing?.());}catch(_){}
        cand.push({...f,sym,key,width,spacing:Number.isFinite(spacing)?spacing:null});
      }catch(_){}
    }

    const picked=new Map();
    for(const key of ['ASIA','LATAM']){
      const q=cand.filter(x=>x.key===key).sort((a,b)=>(a.width||Infinity)-(b.width||Infinity))[0];
      if(q)picked.set(key,q);
    }
    // When BIN IDX is shown both at the top and at the lower right, prefer
    // the narrower BIN IDX pane. A single BIN IDX facade is not enough proof
    // to change it: it may be the large primary chart.
    const binCandidates=cand.filter(x=>x.key==='BIN IDX'&&x.width>100).sort((a,b)=>a.width-b.width);
    if(binCandidates.length>=2&&binCandidates[0].width<binCandidates.at(-1).width*.80)picked.set('BIN IDX',binCandidates[0]);
    // If one lower symbol is missing, use the lower peer's chart width as a
    // geometric signature. Exclude anything positively identified as BIN/other
    // lower symbol. This mirrors the v722 fixed lower-left/lower-right mapping
    // without changing Bubinga's DOM/grid/card dimensions.
    for(const key of ['ASIA','LATAM']){
      if(picked.has(key))continue;
      const other=key==='ASIA'?'LATAM':'ASIA',peer=picked.get(other);
      const pool=cand.filter(x=>!['BIN IDX','ASIA','LATAM'].includes(x.key)&&![...picked.values()].some(p=>p.c===x.c));
      if(pool.length){
        let q=null;
        if(peer&&peer.width>0){
          q=pool.slice().sort((a,b)=>Math.abs((a.width||0)-peer.width)-Math.abs((b.width||0)-peer.width))[0];
          // Avoid accidentally selecting a clearly different-size top chart.
          if(q&&q.width>0&&Math.abs(q.width-peer.width)>Math.max(90,peer.width*.42))q=null;
        }
        if(!q&&pool.length===1)q=pool[0];
        if(q){q={...q,key,fallback:true,originalSymbol:q.sym||''};picked.set(key,q);}
      }
    }


    for(const key of ['ASIA','LATAM',...(picked.has('BIN IDX')?['BIN IDX']:[])]){
      const f=picked.get(key);
      if(!f){rows.push({symbol:key,ok:false,reason:'LOWER_CHART_NOT_FOUND'});continue;}
      try{rows.push(await bst326ApplyOne3329(f,key,enabled,targetBars,minSpacing,maxSpacing,rightOffset,priceMultiplier,profiles));}catch(e){rows.push({symbol:key,ok:false,reason:String(e&&e.message||e).slice(0,100),fallback:!!f.fallback});}
    }
    return {ok:rows.some(x=>x.ok),enabled,rows,at:Date.now(),candidateCount:cand.length};
  }
  document.addEventListener('bst31-tv-lowerzoom-request',async()=>{
    const done=x=>{try{document.documentElement.setAttribute('data-bst31-tv-lowerzoom-result',JSON.stringify(x));document.dispatchEvent(new Event('bst31-tv-lowerzoom-result'));}catch(_){}};
    try{let req={};try{req=JSON.parse(document.documentElement.getAttribute('data-bst31-tv-lowerzoom')||'{}')}catch(_){}done(await bst326ApplyLowerView(req))}
    catch(e){done({ok:false,rows:[],error:String(e&&e.message||e).slice(0,160)})}
  });

  try{document.documentElement?.setAttribute('data-bst-native-ready-344','1')}catch(_){}
})();
