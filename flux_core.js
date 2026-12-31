/*
 * Bubinga Analyzer - Flux Charts inspired confluence module
 * Independent JavaScript implementation based on the publicly documented rules of:
 * - SuperTrend Logistic Regression | Flux Charts
 * - Consolidation Zones Volume Delta | Flux Charts
 *
 * This module does not copy the upstream Pine source. It re-implements the documented
 * concepts for Bubinga OHLC. When Bubinga volume is unavailable, consolidation delta
 * transparently falls back to a price-activity proxy and reports volumeSource='PRICE_PROXY'.
 */
(()=>{
  'use strict';
  if(globalThis.BST3314_FLUX)return;
  const finite=v=>Number.isFinite(Number(v));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:NaN;
  const sigmoid=x=>1/(1+Math.exp(-clamp(x,-30,30)));

  function prepareCandles(candles,{dropLive=true}={}){
    let c=(candles||[]).map((q,i)=>q&&({
      t:finite(q.t)?Number(q.t):i*60000,o:Number(q.o),h:Number(q.h),l:Number(q.l),c:Number(q.c),
      v:finite(q.v??q.volume)?Number(q.v??q.volume):NaN
    })).filter(q=>q&&[q.o,q.h,q.l,q.c].every(finite)&&q.h>=Math.max(q.o,q.c)&&q.l<=Math.min(q.o,q.c)).sort((a,b)=>a.t-b.t);
    const by=new Map();for(const q of c)by.set(q.t,q);c=[...by.values()];
    if(dropLive&&c.length>=3){
      const ds=[];for(let i=Math.max(1,c.length-8);i<c.length;i++){const d=c[i].t-c[i-1].t;if(d>0&&d<3600000)ds.push(d)}
      ds.sort((a,b)=>a-b);const step=ds.length?ds[Math.floor(ds.length/2)]:60000,last=c[c.length-1];
      if(step>=5000&&Date.now()<last.t+step-1200)c=c.slice(0,-1);
    }
    return c;
  }
  function trSeries(c){const a=new Array(c.length).fill(NaN);for(let i=0;i<c.length;i++){const q=c[i];a[i]=i?Math.max(q.h-q.l,Math.abs(q.h-c[i-1].c),Math.abs(q.l-c[i-1].c)):q.h-q.l;}return a}
  function rmaSeries(a,n){const out=new Array(a.length).fill(NaN);if(a.length<n)return out;let s=0;for(let i=0;i<n;i++)s+=Number(a[i])||0;let r=s/n;out[n-1]=r;for(let i=n;i<a.length;i++){r=(r*(n-1)+(Number(a[i])||0))/n;out[i]=r;}return out}
  function atrSeries(c,n=10){return rmaSeries(trSeries(c),n)}
  function smaAt(a,n,i){if(i<n-1)return NaN;let s=0;for(let k=i-n+1;k<=i;k++){const v=Number(a[k]);if(!finite(v))return NaN;s+=v;}return s/n}
  function stdAt(a,n,i){const m=smaAt(a,n,i);if(!finite(m))return NaN;let s=0;for(let k=i-n+1;k<=i;k++){const d=Number(a[k])-m;s+=d*d;}return Math.sqrt(s/n)}
  function rsiSeries(a,n=14){const out=new Array(a.length).fill(NaN);if(a.length<=n)return out;let g=0,l=0;for(let i=1;i<=n;i++){const d=a[i]-a[i-1];if(d>=0)g+=d;else l-=d;}g/=n;l/=n;out[n]=l===0?100:100-100/(1+g/l);for(let i=n+1;i<a.length;i++){const d=a[i]-a[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;out[i]=l===0?100:100-100/(1+g/l);}return out}
  function adxSeries(c,n=14){
    const len=c.length,tr=trSeries(c),pdm=new Array(len).fill(0),mdm=new Array(len).fill(0);
    for(let i=1;i<len;i++){const up=c[i].h-c[i-1].h,dn=c[i-1].l-c[i].l;pdm[i]=(up>dn&&up>0)?up:0;mdm[i]=(dn>up&&dn>0)?dn:0;}
    const atr=rmaSeries(tr,n),ps=rmaSeries(pdm,n),ms=rmaSeries(mdm,n),dx=new Array(len).fill(NaN);
    for(let i=0;i<len;i++){if(!finite(atr[i])||atr[i]===0||!finite(ps[i])||!finite(ms[i]))continue;const p=100*ps[i]/atr[i],m=100*ms[i]/atr[i],d=p+m;dx[i]=d?100*Math.abs(p-m)/d:0;}
    return rmaSeries(dx,n);
  }

  function supertrend(c,{period=10,factor=3}={}){
    const atr=atrSeries(c,period),n=c.length,upper=new Array(n).fill(NaN),lower=new Array(n).fill(NaN),line=new Array(n).fill(NaN),dir=new Array(n).fill(0),flip=new Array(n).fill(false),flipDir=new Array(n).fill('WAIT');
    for(let i=0;i<n;i++){
      if(!finite(atr[i]))continue;const mid=(c[i].h+c[i].l)/2,bu=mid+factor*atr[i],bl=mid-factor*atr[i];
      if(i===0||!finite(upper[i-1])){upper[i]=bu;lower[i]=bl;dir[i]=c[i].c>=mid?1:-1;line[i]=dir[i]>0?lower[i]:upper[i];continue;}
      upper[i]=(bu<upper[i-1]||c[i-1].c>upper[i-1])?bu:upper[i-1];
      lower[i]=(bl>lower[i-1]||c[i-1].c<lower[i-1])?bl:lower[i-1];
      const prev=dir[i-1]||1;
      let d=prev;
      if(prev<0&&c[i].c>upper[i])d=1;
      else if(prev>0&&c[i].c<lower[i])d=-1;
      dir[i]=d;line[i]=d>0?lower[i]:upper[i];flip[i]=d!==prev;flipDir[i]=flip[i]?(d>0?'BUY':'SELL'):'WAIT';
    }
    return {atr,upper,lower,line,dir,flip,flipDir,period,factor};
  }

  function relToAvg(v,arr,n,i,scale=1){const m=smaAt(arr,n,i);if(!finite(v)||!finite(m)||Math.abs(m)<1e-12)return 0;return clamp(((v/m)-1)*scale,-3,3)}
  function featureSeries(c,st,{lookback=14}={}){
    const n=c.length,close=c.map(q=>q.c),body=c.map(q=>Math.abs(q.c-q.o)),uw=c.map(q=>q.h-Math.max(q.o,q.c)),lw=c.map(q=>Math.min(q.o,q.c)-q.l),range=c.map(q=>Math.max(1e-12,q.h-q.l)),vol=c.map(q=>finite(q.v)&&q.v>=0?q.v:NaN),rsi=rsiSeries(close,lookback),atr=atrSeries(c,lookback),out=new Array(n);
    const hasVolume=vol.filter(finite).length>=Math.max(8,Math.floor(n*.4));
    const streak=new Array(n).fill(0);for(let i=1;i<n;i++){const s=c[i].c>c[i].o?1:c[i].c<c[i].o?-1:0;streak[i]=s===0?0:(Math.sign(streak[i-1])===s?streak[i-1]+s:s)}
    const duration=new Array(n).fill(0);for(let i=1;i<n;i++)duration[i]=st.dir[i]===st.dir[i-1]?duration[i-1]+1:1;
    for(let i=0;i<n;i++){
      if(i<lookback){out[i]=null;continue;}
      const b=relToAvg(body[i],body,lookback,i,1),u=relToAvg(uw[i],uw,lookback,i,1),lo=relToAvg(lw[i],lw,lookback,i,1),rg=relToAvg(range[i],range,lookback,i,1);
      const vv=hasVolume?relToAvg(vol[i],vol,lookback,i,1):0;
      const dv=hasVolume&&finite(vol[i])?(c[i].c>c[i].o?1:c[i].c<c[i].o?-1:0):0;
      const mom=clamp(streak[i]/5,-1,1);
      let sb=0,sr=0;for(let k=i-lookback+1;k<=i;k++){sb+=c[k].c-c[k].o;sr+=Math.max(1e-12,c[k].h-c[k].l)}const pre=clamp((sb/sr)*2,-2,2);
      const as=finite(atr[i])&&finite(atr[i-lookback])&&atr[i-lookback]!==0?clamp((atr[i]-atr[i-lookback])/atr[i-lookback],-2,2):0;
      let vt=0;if(hasVolume&&i>=lookback*2-1){const a=smaAt(vol,lookback,i),p=smaAt(vol,lookback,i-lookback);if(finite(a)&&finite(p)&&p!==0)vt=clamp(a/p-1,-2,2)}
      const sd=finite(st.line[i-1])&&finite(st.atr[i])&&st.atr[i]!==0?clamp((c[i].c-st.line[i-1])/st.atr[i],-3,3):0;
      const td=clamp((duration[i]-lookback/2)/(lookback/2),-2,2);
      const rv=finite(rsi[i])?clamp((rsi[i]-50)/50,-1,1):0;
      const basis=smaAt(close,lookback,i),sdv=stdAt(close,lookback,i),bb=finite(basis)&&finite(sdv)&&sdv>0?clamp((close[i]-basis)/(2*sdv),-1.5,1.5):0;
      // Keep all 14 documented slots. Lower wick and volume-trend are disabled by default.
      out[i]=[b,u,0,rg,vv,dv,mom,pre,as,0,sd,td,rv,bb];
    }
    return {features:out,hasVolume,rsi,atr,body,range,vol,duration};
  }

  function resolvedFlipSamples(c,st,fs){
    const flips=[];for(let i=1;i<c.length;i++)if(st.flip[i]&&fs.features[i])flips.push(i);
    const bull=[],bear=[];
    for(let k=0;k<flips.length-1;k++){
      const i=flips[k],j=flips[k+1],d=st.flipDir[i],x=fs.features[i];if(!x)continue;
      const win=d==='BUY'?c[j].c>c[i].c:c[j].c<c[i].c;const row={i,j,x,y:win?1:0,age:flips.length-2-k};(d==='BUY'?bull:bear).push(row);
    }
    return {flips,bull,bear};
  }
  function train(samples,m=14){
    const data=samples.slice(-120);if(data.length<3)return {ok:false,w:new Array(m).fill(0),b:0,samples:data.length,base:null};
    const w=new Array(m).fill(0);let b=0;const lr=.075,l2=.012,epochs=70,decay=.985;
    for(let ep=0;ep<epochs;ep++){
      const gw=new Array(m).fill(0);let gb=0,sw=0;
      for(let idx=0;idx<data.length;idx++){
        const q=data[idx],age=data.length-1-idx,ww=Math.pow(decay,age),z=b+q.x.reduce((s,v,k)=>s+w[k]*Number(v||0),0),p=sigmoid(z),err=(p-q.y)*ww;gb+=err;sw+=ww;for(let k=0;k<m;k++)gw[k]+=err*Number(q.x[k]||0);
      }
      const den=Math.max(sw,1);b=clamp(b-lr*gb/den,-5,5);for(let k=0;k<m;k++)w[k]=clamp(w[k]-lr*(gw[k]/den+l2*w[k]),-4,4);
    }
    const base=data.reduce((s,q)=>s+q.y,0)/data.length;return {ok:true,w,b,samples:data.length,base};
  }
  function predict(model,x){if(!model?.ok||!x)return 50;const z=model.b+x.reduce((s,v,k)=>s+model.w[k]*Number(v||0),0),raw=sigmoid(z)*100,trust=clamp((Number(model.samples)||0)/12,0,1);return clamp(50+(raw-50)*trust,10,90)}

  function latestQualifyingZone(c,atr4,adx){
    const n=c.length,candidates=[];
    // Candle compression method: 5+ bars with small bodies and ranges under ATR(4).
    for(let e=Math.max(5,n-42);e<n;e++){
      let s=e;while(s>=0){const q=c[s],r=q.h-q.l,b=Math.abs(q.c-q.o),a=atr4[s];if(!finite(a)||a<=0||r>a*.95||b/Math.max(r,1e-12)>.48)break;s--;}
      s++;if(e-s+1>=5){const z=c.slice(s,e+1);candidates.push({method:'CANDLES',start:s,end:e,high:Math.max(...z.map(q=>q.h)),low:Math.min(...z.map(q=>q.l)),strength:e-s+1});}
    }
    // ADX low-trend method.
    for(let e=Math.max(7,n-42);e<n;e++){
      let s=e;while(s>=0&&finite(adx[s])&&adx[s]<19)s--;s++;if(e-s+1>=6){const z=c.slice(s,e+1),a=atr4[e];const h=Math.max(...z.map(q=>q.h)),l=Math.min(...z.map(q=>q.l));if(!finite(a)||h-l<=a*3.0)candidates.push({method:'ADX',start:s,end:e,high:h,low:l,strength:e-s+1});}
    }
    // Visual range boundaries method: 8 bars contained in a compact range.
    for(let e=Math.max(7,n-36);e<n;e++){const s=e-7,z=c.slice(s,e+1),h=Math.max(...z.map(q=>q.h)),l=Math.min(...z.map(q=>q.l)),a=atr4[e];if(finite(a)&&a>0&&(h-l)<=a*2.6)candidates.push({method:'RANGE',start:s,end:e,high:h,low:l,strength:8});}
    if(!candidates.length)return null;
    candidates.sort((a,b)=>b.end-a.end||b.strength-a.strength);return candidates[0];
  }
  function zoneContext(c){
    if(c.length<18)return {ok:false,reason:'履歴不足'};
    const atr4=atrSeries(c,4),adx=adxSeries(c,14),z=latestQualifyingZone(c,atr4,adx);if(!z)return {ok:false,reason:'ゾーンなし'};
    let breakIndex=-1,breakoutDir='WAIT';for(let i=z.end+1;i<c.length;i++){if(c[i].c>z.high){breakIndex=i;breakoutDir='BUY';break;}if(c[i].c<z.low){breakIndex=i;breakoutDir='SELL';break;}}
    const end=breakIndex>=0?breakIndex-1:c.length-1,zoneH=Math.max(z.high-z.low,1e-12);let buy=0,sell=0,actualVol=0,totalBars=0;
    for(let i=z.start;i<=Math.max(z.start,end);i++){
      const q=c[i],over=Math.max(0,Math.min(q.h,z.high)-Math.max(q.l,z.low)),overlap=clamp(over/Math.max(q.h-q.l,zoneH*.02),0,1);if(overlap<=0)continue;
      const has=finite(q.v)&&q.v>0,base=has?q.v:Math.max(Math.abs(q.c-q.o),Math.max(q.h-q.l,zoneH*.02));if(has)actualVol++;totalBars++;
      const w=base*overlap;if(q.c>q.o)buy+=w;else if(q.c<q.o)sell+=w;else{buy+=w*.5;sell+=w*.5;}
    }
    const tot=buy+sell,buyPct=tot?buy/tot*100:50,sellPct=100-buyPct,biasDir=buyPct>=58?'BUY':sellPct>=58?'SELL':'WAIT';
    const last=c[c.length-1],active=breakIndex<0,age=breakIndex>=0?c.length-1-breakIndex:c.length-1-z.end;
    return {ok:true,...z,active,breakIndex,breakoutDir,breakAge:age,buyPct,sellPct,biasDir,volumeSource:actualVol>=Math.max(3,totalBars*.5)?'VOLUME':'PRICE_PROXY',height:zoneH,mid:(z.high+z.low)/2,lastClose:last.c,band1Up:z.high+zoneH,band1Down:z.low-zoneH};
  }

  function evaluate(candles){
    const c=prepareCandles(candles);if(c.length<40)return {ok:false,reason:'Flux履歴不足',bars:c.length,supertrend:{ok:false,dir:'WAIT',flipDir:'WAIT',prob:50},zone:{ok:false}};
    const st=supertrend(c,{period:10,factor:3}),fs=featureSeries(c,st,{lookback:14}),samples=resolvedFlipSamples(c,st,fs),bull=train(samples.bull),bear=train(samples.bear),i=c.length-1;
    let lastFlip=-1;for(let k=i;k>=1;k--)if(st.flip[k]){lastFlip=k;break;}
    const dir=st.dir[i]>0?'BUY':st.dir[i]<0?'SELL':'WAIT',flipDir=st.flipDir[i]||'WAIT',model=dir==='BUY'?bull:bear,fx=lastFlip>=0?fs.features[lastFlip]:fs.features[i],prob=predict(model,fx),flipAge=lastFlip>=0?i-lastFlip:null;
    const zone=zoneContext(c),highProb=prob>=60,signalDir=(flipDir!=='WAIT'&&model.ok)?flipDir:'WAIT';
    return {ok:true,bars:c.length,time:c[i].t,supertrend:{ok:true,dir,flipDir,signalDir,prob,highProb,line:st.line[i],factor:3,period:10,samples:model.samples||0,baseRate:model.base==null?null:model.base*100,flipAge,lastFlipTime:lastFlip>=0?c[lastFlip].t:0,hasVolume:fs.hasVolume},zone};
  }

  globalThis.BST3314_FLUX={prepareCandles,supertrend,featureSeries,resolvedFlipSamples,train,predict,zoneContext,evaluate};
})();
