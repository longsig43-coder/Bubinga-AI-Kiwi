/*
 * Bubinga Analyzer - Lorentzian ML confluence module
 * Independent JavaScript implementation inspired by the open-source
 * "Machine Learning: Lorentzian Classification" indicator by Justin Dehorty.
 * Upstream indicator: https://www.tradingview.com/script/WhBzgfDu-Machine-Learning-Lorentzian-Classification/
 * Upstream license: Mozilla Public License 2.0.
 *
 * Important adaptation for this project:
 * - The original indicator classifies movement across the next 4 bars.
 * - Binary analysis here targets the NEXT candle, so the primary KNN labels
 *   historical samples by the following candle body (close vs open).
 * - A 4-bar classifier is retained only as a trend/context vote.
 * - All calculations are causal: a historical sample is used only after its
 *   future label is already known. The current still-open candle is excluded.
 */
(()=>{
  'use strict';
  if(globalThis.BST33_LDC)return;
  const finite=v=>Number.isFinite(Number(v));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:NaN;

  function emaSeries(a,n){
    const out=new Array(a.length).fill(NaN);if(!a.length)return out;
    const k=2/(n+1);let e=NaN;
    for(let i=0;i<a.length;i++){
      const v=Number(a[i]);if(!finite(v))continue;
      e=finite(e)?v*k+e*(1-k):v;out[i]=e;
    }
    return out;
  }
  function smaAt(a,n,i){if(i<n-1)return NaN;let s=0,c=0;for(let k=i-n+1;k<=i;k++){const v=Number(a[k]);if(!finite(v))return NaN;s+=v;c++;}return c?s/c:NaN}
  function rsiSeries(a,n=14){
    const out=new Array(a.length).fill(NaN);if(a.length<=n)return out;
    let gain=0,loss=0;
    for(let i=1;i<=n;i++){const d=a[i]-a[i-1];if(d>=0)gain+=d;else loss-=d;}
    gain/=n;loss/=n;out[n]=loss===0?100:100-100/(1+gain/loss);
    for(let i=n+1;i<a.length;i++){
      const d=a[i]-a[i-1],g=Math.max(d,0),l=Math.max(-d,0);
      gain=(gain*(n-1)+g)/n;loss=(loss*(n-1)+l)/n;out[i]=loss===0?100:100-100/(1+gain/loss);
    }
    return out;
  }
  function trSeries(c){const out=new Array(c.length).fill(NaN);for(let i=0;i<c.length;i++){const q=c[i];if(i===0)out[i]=q.h-q.l;else{const p=c[i-1];out[i]=Math.max(q.h-q.l,Math.abs(q.h-p.c),Math.abs(q.l-p.c));}}return out}
  function rmaSeries(a,n){
    const out=new Array(a.length).fill(NaN);if(a.length<n)return out;let s=0;
    for(let i=0;i<n;i++)s+=a[i];let r=s/n;out[n-1]=r;
    for(let i=n;i<a.length;i++){r=(r*(n-1)+a[i])/n;out[i]=r;}return out;
  }
  function atrSeries(c,n=14){return rmaSeries(trSeries(c),n)}
  function adxSeries(c,n=20){
    const len=c.length,tr=trSeries(c),plusDM=new Array(len).fill(0),minusDM=new Array(len).fill(0);
    for(let i=1;i<len;i++){
      const up=c[i].h-c[i-1].h,dn=c[i-1].l-c[i].l;
      plusDM[i]=(up>dn&&up>0)?up:0;minusDM[i]=(dn>up&&dn>0)?dn:0;
    }
    const atr=rmaSeries(tr,n),pdm=rmaSeries(plusDM,n),mdm=rmaSeries(minusDM,n),dx=new Array(len).fill(NaN),out=new Array(len).fill(NaN);
    for(let i=0;i<len;i++){
      if(!finite(atr[i])||atr[i]===0||!finite(pdm[i])||!finite(mdm[i]))continue;
      const p=100*pdm[i]/atr[i],m=100*mdm[i]/atr[i],den=p+m;dx[i]=den?100*Math.abs(p-m)/den:0;
    }
    let seed=[];for(let i=0;i<len;i++){if(finite(dx[i])){seed.push({i,v:dx[i]});if(seed.length===n)break;}}
    if(seed.length<n)return out;let adx=seed.reduce((s,x)=>s+x.v,0)/n,idx=seed[seed.length-1].i;out[idx]=adx;
    for(let i=idx+1;i<len;i++){if(!finite(dx[i]))continue;adx=(adx*(n-1)+dx[i])/n;out[i]=adx;}
    return out;
  }
  function cciSeries(c,n=20){
    const tp=c.map(q=>(q.h+q.l+q.c)/3),out=new Array(c.length).fill(NaN);
    for(let i=n-1;i<c.length;i++){
      const m=smaAt(tp,n,i);let dev=0;for(let k=i-n+1;k<=i;k++)dev+=Math.abs(tp[k]-m);dev/=n;out[i]=dev?((tp[i]-m)/(.015*dev)):0;
    }return out;
  }
  function waveTrendSeries(c,n1=10,n2=11){
    const ap=c.map(q=>(q.h+q.l+q.c)/3),esa=emaSeries(ap,n1),absDev=ap.map((v,i)=>finite(esa[i])?Math.abs(v-esa[i]):NaN),d=emaSeries(absDev,n1),ci=ap.map((v,i)=>finite(esa[i])&&finite(d[i])&&d[i]!==0?(v-esa[i])/(.015*d[i]):0),wt1=emaSeries(ci,n2),out=new Array(c.length).fill(NaN);
    for(let i=0;i<c.length;i++){const wt2=smaAt(wt1,4,i);if(finite(wt1[i])&&finite(wt2))out[i]=wt1[i]-wt2;}return out;
  }
  function squash(v,scale=100){return finite(v)?50+50*Math.tanh(Number(v)/scale):NaN}
  function build(c){
    const close=c.map(q=>q.c),r14=rsiSeries(close,14),r9=rsiSeries(close,9),wt=waveTrendSeries(c,10,11),cci=cciSeries(c,20),adx=adxSeries(c,20),atr1=atrSeries(c,1),atr10=atrSeries(c,10),atr14=atrSeries(c,14),ema20=emaSeries(close,20),ema50=emaSeries(close,50);
    const features=c.map((_,i)=>[
      r14[i],
      squash(wt[i],45),
      squash(cci[i],135),
      adx[i],
      r9[i]
    ]);
    return {c,close,features,r14,r9,wt,cci,adx,atr1,atr10,atr14,ema20,ema50,warmup:52};
  }
  function lorentzian(a,b){let d=0;for(let k=0;k<Math.min(a.length,b.length);k++){if(!finite(a[k])||!finite(b[k]))return Infinity;d+=Math.log1p(Math.abs(a[k]-b[k]));}return d}
  function labelAt(c,j,horizon,mode){
    if(mode==='body'){
      const n=c[j+horizon];if(!n)return 0;return n.c>n.o?1:n.c<n.o?-1:0;
    }
    const n=c[j+horizon];if(!n)return 0;return n.c>c[j].c?1:n.c<c[j].c?-1:0;
  }
  function knnAt(ctx,i,{horizon=1,mode='body',neighbors=8,maxBack=2000}={}){
    if(i<ctx.warmup||i-horizon<=ctx.warmup)return {ok:false,prediction:0,dir:'WAIT',prob:50,neighbors:0,weighted:0};
    const f=ctx.features[i];if(!f||f.some(v=>!finite(v)))return {ok:false,prediction:0,dir:'WAIT',prob:50,neighbors:0,weighted:0};
    const start=Math.max(ctx.warmup,i-maxBack),cand=[];
    // 4-bar chronological spacing mirrors the intent of the original ANN search.
    for(let j=start;j<=i-horizon;j++){
      if(((j-start)&3)!==1)continue;
      const fj=ctx.features[j];if(!fj||fj.some(v=>!finite(v)))continue;
      const lab=labelAt(ctx.c,j,horizon,mode);if(!lab)continue;
      const d=lorentzian(f,fj);if(!finite(d))continue;cand.push({j,d,lab});
    }
    cand.sort((a,b)=>a.d-b.d);const nn=cand.slice(0,neighbors);if(!nn.length)return {ok:false,prediction:0,dir:'WAIT',prob:50,neighbors:0,weighted:0};
    const prediction=nn.reduce((s,x)=>s+x.lab,0);let ws=0,wv=0;for(const x of nn){const w=1/(1+x.d);ws+=w;wv+=w*x.lab;}
    const weighted=ws?wv/ws:0,dir=prediction>0?'BUY':prediction<0?'SELL':'WAIT',prob=50+Math.min(.5,Math.abs(weighted)/2)*100;
    return {ok:true,prediction,dir,prob:clamp(prob,50,92),neighbors:nn.length,weighted,avgDistance:mean(nn.map(x=>x.d)),matches:nn};
  }
  function rqAt(src,i,h=8,r=8,start=25){
    const terms=start+2;if(i<terms-1)return NaN;let num=0,den=0;
    for(let lag=0;lag<terms;lag++){
      const v=src[i-lag];if(!finite(v))continue;const w=Math.pow(1+(lag*lag)/(h*h*2*r),-r);num+=v*w;den+=w;
    }return den?num/den:NaN;
  }
  function kernelAt(ctx,i){
    const now=rqAt(ctx.close,i,8,8,25),prev=rqAt(ctx.close,i-1,8,8,25),prev2=rqAt(ctx.close,i-2,8,8,25);
    if(!finite(now)||!finite(prev))return {dir:'WAIT',value:now,slope:0,flip:false};
    const slope=now-prev,old=finite(prev2)?prev-prev2:0,dir=slope>0?'BUY':slope<0?'SELL':'WAIT';return {dir,value:now,slope,flip:finite(prev2)&&Math.sign(slope)!==0&&Math.sign(old)!==0&&Math.sign(slope)!==Math.sign(old)};
  }
  function filtersAt(ctx,i){
    const vol=finite(ctx.atr1[i])&&finite(ctx.atr10[i])?ctx.atr1[i]>ctx.atr10[i]:true;
    const a=ctx.atr14[i],e20=ctx.ema20[i],e50=ctx.ema50[i];
    // Practical causal proxy for the original regime filter: require some
    // directional separation, but keep it deliberately soft for 1-minute data.
    const regime=(!finite(a)||a===0||!finite(e20)||!finite(e50))?true:Math.abs(e20-e50)/a>=0.08;
    const adx=ctx.adx[i];return {volatility:vol,regime,adx:finite(adx)?adx:null,adxPass:true,pass:vol&&regime};
  }
  function evaluateAtContext(ctx,i){
    const next=knnAt(ctx,i,{horizon:1,mode:'body',neighbors:8}),trend4=knnAt(ctx,i,{horizon:4,mode:'delta',neighbors:8}),kernel=kernelAt(ctx,i),filters=filtersAt(ctx,i);
    let tradeDir='WAIT';if(next.ok&&next.dir!=='WAIT'&&kernel.dir===next.dir&&filters.pass)tradeDir=next.dir;
    let earlyFlip=false;
    if(i>=ctx.warmup+5&&next.ok&&next.dir!=='WAIT'){
      const dirs=[];for(let z=Math.max(ctx.warmup,i-4);z<=i;z++){const q=knnAt(ctx,z,{horizon:1,mode:'body',neighbors:8});dirs.push(q.dir);}
      let lastChange=-99,changes=0;for(let z=1;z<dirs.length;z++)if(dirs[z]!=='WAIT'&&dirs[z-1]!=='WAIT'&&dirs[z]!==dirs[z-1]){changes++;lastChange=z;}
      earlyFlip=changes>=2||(changes===1&&lastChange>=dirs.length-3);
    }
    return {ok:next.ok,next,trend4,kernel,filters,tradeDir,earlyFlip,index:i,time:ctx.c[i]?.t||0};
  }
  function prepareCandles(candles,{dropLive=true}={}){
    let c=(candles||[]).map((q,i)=>q&&({t:finite(q.t)?Number(q.t):i*60000,o:Number(q.o),h:Number(q.h),l:Number(q.l),c:Number(q.c),...(finite(q.v??q.volume)?{v:Number(q.v??q.volume)}:{})})).filter(q=>q&&[q.o,q.h,q.l,q.c].every(finite)&&q.h>=Math.max(q.o,q.c)&&q.l<=Math.min(q.o,q.c)).sort((a,b)=>a.t-b.t);
    const by=new Map();for(const q of c)by.set(q.t,q);c=[...by.values()];
    if(dropLive&&c.length>=3){const ds=[];for(let i=Math.max(1,c.length-8);i<c.length;i++){const d=c[i].t-c[i-1].t;if(d>0&&d<3600000)ds.push(d);}ds.sort((a,b)=>a-b);const step=ds.length?ds[Math.floor(ds.length/2)]:60000,last=c[c.length-1];if(step>=5000&&Date.now()<last.t+step-1200)c=c.slice(0,-1);}
    return c;
  }
  function backtestContext(ctx,{limit=96}={}){
    const end=ctx.c.length-2,start=Math.max(ctx.warmup+12,end-limit+1);let signals=0,wins=0,losses=0,draws=0,rawSignals=0,early=0;
    for(let i=start;i<=end;i++){
      const q=evaluateAtContext(ctx,i);if(q.next.ok&&q.next.dir!=='WAIT')rawSignals++;if(q.earlyFlip)early++;
      if(q.tradeDir==='WAIT')continue;const n=ctx.c[i+1],act=n.c>n.o?'BUY':n.c<n.o?'SELL':'DRAW';signals++;if(act==='DRAW')draws++;else if(act===q.tradeDir)wins++;else losses++;
    }
    const decided=wins+losses;return {signals,wins,losses,draws,rawSignals,earlyFlips:early,winRate:decided?wins/decided*100:null,wlRatio:losses?wins/losses:(wins?Infinity:null)};
  }
  function evaluate(candles){
    const c=prepareCandles(candles);if(c.length<60)return {ok:false,dir:'WAIT',tradeDir:'WAIT',reason:'ML履歴不足',bars:c.length};
    const ctx=build(c),i=c.length-1,q=evaluateAtContext(ctx,i),stats=backtestContext(ctx,{limit:100});
    const align=q.next.dir!=='WAIT'&&q.next.dir===q.kernel.dir;
    return {ok:q.next.ok,dir:q.next.dir,tradeDir:q.tradeDir,prediction:q.next.prediction,prob:q.next.prob,neighbors:q.next.neighbors,weighted:q.next.weighted,trend4:q.trend4.dir,trend4Prediction:q.trend4.prediction,kernelDir:q.kernel.dir,kernelValue:q.kernel.value,kernelSlope:q.kernel.slope,kernelFlip:q.kernel.flip,filterPass:q.filters.pass,volatilityPass:q.filters.volatility,regimePass:q.filters.regime,adx:q.filters.adx,earlyFlip:q.earlyFlip,alignment:align,stats,bars:c.length,time:q.time};
  }
  function evaluateAt(candles,i){const c=prepareCandles(candles,{dropLive:false}),ctx=build(c),idx=Math.min(Math.max(0,Number(i)|0),c.length-1);return evaluateAtContext(ctx,idx)}
  globalThis.BST33_LDC={evaluate,evaluateAt,prepareCandles,build,knnAt,kernelAt,filtersAt};
})();
