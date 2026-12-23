/*
 * Bubinga Analyzer - RCI + DMI confluence module
 * Re-implements the public technical rules demonstrated in the user-provided
 * video without copying any proprietary indicator source code.
 *
 * Video-compatible settings:
 *   RCI period = 8
 *   RCI signal smoothing = 5
 *   RCI boundary = +/-80
 *   DMI/ADX period = 3
 *   DI confirmation level = 30
 *
 * Signal semantics (next closed candle only):
 *   BUY/HIGH: RCI was below -80, crosses above its signal line, then recovers
 *             to -80 or above, AND +DI >= 30.
 *   SELL/LOW: RCI was above +80, crosses below its signal line, then falls
 *             to +80 or below, AND -DI >= 30.
 */
(()=>{
  'use strict';
  if(globalThis.BST336_RCIDMI)return;
  const finite=v=>Number.isFinite(Number(v));
  const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:NaN;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  function prepareCandles(candles,{dropLive=true}={}){
    try{
      const L=globalThis.BST33_LDC;
      if(L?.prepareCandles)return L.prepareCandles(candles,{dropLive});
    }catch(_){}
    let c=(candles||[]).map((q,i)=>q&&({t:finite(q.t)?Number(q.t):i*60000,o:Number(q.o),h:Number(q.h),l:Number(q.l),c:Number(q.c)}))
      .filter(q=>q&&[q.o,q.h,q.l,q.c].every(finite)&&q.h>=Math.max(q.o,q.c)&&q.l<=Math.min(q.o,q.c)).sort((a,b)=>a.t-b.t);
    if(dropLive&&c.length>=3){
      const ds=[];for(let i=Math.max(1,c.length-8);i<c.length;i++){const d=c[i].t-c[i-1].t;if(d>0&&d<3600000)ds.push(d)}
      ds.sort((a,b)=>a-b);const step=ds.length?ds[Math.floor(ds.length/2)]:60000,last=c[c.length-1];
      if(step>=5000&&Date.now()<last.t+step-1200)c=c.slice(0,-1);
    }
    return c;
  }

  function averageRanks(values){
    const pairs=values.map((v,i)=>({v:Number(v),i})).sort((a,b)=>a.v-b.v);
    const ranks=new Array(values.length).fill(NaN);
    let p=0;while(p<pairs.length){let q=p+1;while(q<pairs.length&&pairs[q].v===pairs[p].v)q++;const rank=((p+1)+q)/2;for(let k=p;k<q;k++)ranks[pairs[k].i]=rank;p=q;}
    return ranks;
  }
  function rciAt(closes,n,i){
    if(i<n-1)return NaN;const w=closes.slice(i-n+1,i+1);if(w.some(v=>!finite(v)))return NaN;
    const priceRanks=averageRanks(w);let d2=0;
    for(let k=0;k<n;k++){const timeRank=k+1,d=timeRank-priceRanks[k];d2+=d*d;}
    const den=n*(n*n-1);return den?100*(1-6*d2/den):NaN;
  }
  function rciSeries(closes,n=8){const out=new Array(closes.length).fill(NaN);for(let i=n-1;i<closes.length;i++)out[i]=rciAt(closes,n,i);return out;}
  function smaSeries(a,n){const out=new Array(a.length).fill(NaN);let s=0,count=0;const q=[];for(let i=0;i<a.length;i++){const v=Number(a[i]);q.push(v);if(finite(v)){s+=v;count++;}if(q.length>n){const old=q.shift();if(finite(old)){s-=old;count--;}}if(q.length===n&&count===n)out[i]=s/n;}return out;}

  function rmaSeries(a,n){
    const out=new Array(a.length).fill(NaN);if(a.length<n)return out;let start=-1;
    for(let i=0;i<=a.length-n;i++){const z=a.slice(i,i+n);if(z.every(finite)){start=i+n-1;let r=mean(z);out[start]=r;for(let k=start+1;k<a.length;k++){const v=Number(a[k]);if(!finite(v))continue;r=(r*(n-1)+v)/n;out[k]=r;}break;}}
    return out;
  }
  function dmiSeries(c,n=3){
    const len=c.length,tr=new Array(len).fill(NaN),plusDM=new Array(len).fill(0),minusDM=new Array(len).fill(0);
    for(let i=0;i<len;i++){
      if(i===0){tr[i]=c[i].h-c[i].l;continue;}
      const up=c[i].h-c[i-1].h,dn=c[i-1].l-c[i].l;
      plusDM[i]=(up>dn&&up>0)?up:0;minusDM[i]=(dn>up&&dn>0)?dn:0;
      tr[i]=Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c));
    }
    const atr=rmaSeries(tr,n),pdm=rmaSeries(plusDM,n),mdm=rmaSeries(minusDM,n),plusDI=new Array(len).fill(NaN),minusDI=new Array(len).fill(NaN),dx=new Array(len).fill(NaN),adx=new Array(len).fill(NaN);
    for(let i=0;i<len;i++){
      if(!finite(atr[i])||atr[i]===0||!finite(pdm[i])||!finite(mdm[i]))continue;
      const p=100*pdm[i]/atr[i],m=100*mdm[i]/atr[i];plusDI[i]=p;minusDI[i]=m;const den=p+m;dx[i]=den?100*Math.abs(p-m)/den:0;
    }
    const adxSm=rmaSeries(dx,n);for(let i=0;i<len;i++)adx[i]=adxSm[i];
    return {plusDI,minusDI,adx};
  }

  function signalSeries(rci,signal,boundary=80){
    const out=new Array(rci.length).fill('WAIT');
    let oversoldArmed=false,oversoldCross=false,overboughtArmed=false,overboughtCross=false;
    for(let i=1;i<rci.length;i++){
      const cur=rci[i],prev=rci[i-1],sg=signal[i],ps=signal[i-1];if(![cur,prev,sg,ps].every(finite))continue;
      if(cur<-boundary){oversoldArmed=true;overboughtArmed=false;overboughtCross=false;}
      if(cur>boundary){overboughtArmed=true;oversoldArmed=false;oversoldCross=false;}
      const crossUp=prev<=ps&&cur>sg,crossDown=prev>=ps&&cur<sg;
      if(oversoldArmed&&crossUp)oversoldCross=true;
      if(overboughtArmed&&crossDown)overboughtCross=true;
      if(oversoldArmed&&oversoldCross&&cur>=-boundary){out[i]='BUY';oversoldArmed=false;oversoldCross=false;}
      else if(overboughtArmed&&overboughtCross&&cur<=boundary){out[i]='SELL';overboughtArmed=false;overboughtCross=false;}
    }
    return out;
  }

  function build(c,{rciPeriod=8,signalPeriod=5,boundary=80,dmiPeriod=3,diLevel=30}={}){
    const closes=c.map(q=>q.c),rci=rciSeries(closes,rciPeriod),signal=smaSeries(rci,signalPeriod),rciDir=signalSeries(rci,signal,boundary),dmi=dmiSeries(c,dmiPeriod);
    const tradeDir=new Array(c.length).fill('WAIT');
    for(let i=0;i<c.length;i++){
      if(rciDir[i]==='BUY'&&finite(dmi.plusDI[i])&&dmi.plusDI[i]>=diLevel)tradeDir[i]='BUY';
      else if(rciDir[i]==='SELL'&&finite(dmi.minusDI[i])&&dmi.minusDI[i]>=diLevel)tradeDir[i]='SELL';
    }
    return {c,closes,rci,signal,rciDir,tradeDir,...dmi,settings:{rciPeriod,signalPeriod,boundary,dmiPeriod,diLevel}};
  }

  function statsAt(ctx,lastIndex){
    let signals=0,wins=0,losses=0,draws=0,buy=0,sell=0;
    for(let i=0;i<Math.min(lastIndex,ctx.c.length-1);i++){
      const dir=ctx.tradeDir[i];if(dir==='WAIT')continue;const n=ctx.c[i+1];if(!n)continue;const actual=n.c>n.o?'BUY':n.c<n.o?'SELL':'DRAW';signals++;if(dir==='BUY')buy++;else sell++;if(actual==='DRAW')draws++;else if(actual===dir)wins++;else losses++;
    }
    const decisive=wins+losses;return {signals,wins,losses,draws,buy,sell,winRate:decisive?wins/decisive*100:null};
  }
  function evaluate(candles,opts={}){
    const c=prepareCandles(candles);if(c.length<20)return {ok:false,tradeDir:'WAIT',rciDir:'WAIT',reason:'RCI/DMI履歴不足',bars:c.length,settings:{rciPeriod:8,signalPeriod:5,boundary:80,dmiPeriod:3,diLevel:30},stats:{signals:0,wins:0,losses:0,draws:0,winRate:null}};
    const ctx=build(c,opts),i=c.length-1,rci=ctx.rci[i],sig=ctx.signal[i],p=ctx.plusDI[i],m=ctx.minusDI[i],adx=ctx.adx[i],rciDir=ctx.rciDir[i],tradeDir=ctx.tradeDir[i],stats=statsAt(ctx,i);
    const confirmValue=tradeDir==='BUY'?p:tradeDir==='SELL'?m:Math.max(finite(p)?p:0,finite(m)?m:0);
    let reason='RCIサイン待ち';if(rciDir==='BUY'&&tradeDir==='WAIT')reason=`RCI HIGH / +DI ${finite(p)?p.toFixed(1):'--'}<${ctx.settings.diLevel}`;else if(rciDir==='SELL'&&tradeDir==='WAIT')reason=`RCI LOW / -DI ${finite(m)?m.toFixed(1):'--'}<${ctx.settings.diLevel}`;else if(tradeDir==='BUY')reason=`RCI HIGH + +DI≥${ctx.settings.diLevel}`;else if(tradeDir==='SELL')reason=`RCI LOW + -DI≥${ctx.settings.diLevel}`;
    return {ok:true,tradeDir,rciDir,rci,signal:sig,plusDI:p,minusDI:m,adx,confirmValue,reason,stats,bars:c.length,time:c[i]?.t||0,settings:ctx.settings};
  }

  globalThis.BST336_RCIDMI={prepareCandles,rciAt,rciSeries,smaSeries,dmiSeries,signalSeries,build,evaluate,clamp};
})();
