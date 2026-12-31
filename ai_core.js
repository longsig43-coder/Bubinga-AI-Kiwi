/* Bubinga AI 4.5.4: 17-method causal ensemble + confirmed MTF/market structure/divergence. No orders. */
(function(root){
'use strict';
if(typeof module!=='undefined'&&module.exports){require('./rci_dmi_core.js');require('./lorentzian_core.js');require('./flux_core.js');}
const STEP=60000, HISTORY_BARS=1500, avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
function normalize(rows,stepMs=STEP){
 if(!Array.isArray(rows))throw Error('ローソク足は配列で指定してください');
 if(rows.length>20000)throw Error('最大20,000本まで読み込めます');
 const m=new Map();
 for(const r of rows){
  if(!r||typeof r!=='object')throw Error('ローソク足の行が不正です');
  let t=r.t??r.time??r.timestamp;
  if(typeof t==='string'&&!/^\d+(\.\d+)?$/.test(t)){if(!/(Z|[+-]\d\d:\d\d)$/.test(t))throw Error('日時にはZまたはタイムゾーンを付けてください');t=Date.parse(t);}else{t=Number(t);if(t<1e11)t*=1000;}
  const volume=Number(r.v??r.volume??r.vol??r.tickVolume),b={t,o:Number(r.o??r.open),h:Number(r.h??r.high),l:Number(r.l??r.low),c:Number(r.c??r.close),...(Number.isFinite(volume)&&volume>=0?{v:volume}:{})};
  if(![b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)||t<=0||t%stepMs!==0||b.l<=0||b.h<Math.max(b.o,b.c)||b.l>Math.min(b.o,b.c)||b.h<b.l)throw Error('OHLCまたは指定時間足の開始時刻が不正です');
  const prev=m.get(t);if(prev&&JSON.stringify(prev)!==JSON.stringify(b))throw Error('同じ日時に異なる足があります');m.set(t,b);
 }
 return [...m.values()].sort((a,b)=>a.t-b.t);
}
// The cloud shown at candle i was projected 26 bars earlier. Using the
// current bar's future-projected span for a current cloud test is incorrect.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function ichimokuAt(b,i){
 const mid=(end,len)=>{if(end<len-1)return NaN;let hi=-Infinity,lo=Infinity;for(let n=end-len+1;n<=end;n++){hi=Math.max(hi,b[n].h);lo=Math.min(lo,b[n].l);}return (hi+lo)/2;};
 const tenkan=mid(i,9),kijun=mid(i,26),projectedA=(tenkan+kijun)/2;
 const source=i-26,spanA=source>=25?(mid(source,9)+mid(source,26))/2:NaN,spanB=mid(source,52);
 const cloudState=Number.isFinite(spanA)&&Number.isFinite(spanB)?b[i].c>Math.max(spanA,spanB)?'ABOVE':b[i].c<Math.min(spanA,spanB)?'BELOW':'INSIDE':'NEUTRAL';
 return {tenkan,kijun,spanA,spanB,projectedA,cloudState};
}
function rmaSeries(values,n){
 const out=new Array(values.length).fill(NaN);
 if(values.length<n)return out;
 let seed=0;
 for(let i=0;i<n;i++){if(!Number.isFinite(values[i]))return out;seed+=values[i];}
 let value=seed/n;out[n-1]=value;
 for(let i=n;i<values.length;i++){
  if(!Number.isFinite(values[i]))continue;
  value=(value*(n-1)+values[i])/n;out[i]=value;
 }
 return out;
}
function trendContext(b){
 const tr=b.map((x,i)=>i?Math.max(x.h-x.l,Math.abs(x.h-b[i-1].c),Math.abs(x.l-b[i-1].c)):x.h-x.l);
 const atr10=rmaSeries(tr,10),dmi14=root.BST336_RCIDMI.dmiSeries(b,14);
 const ema9=[],ema20=[],ema50=[];let e9=b[0]?.c??NaN,e20=e9,e50=e9;
 for(let i=0;i<b.length;i++){
  const c=b[i].c;
  if(i){e9+=(c-e9)*2/10;e20+=(c-e20)*2/21;e50+=(c-e50)*2/51;}
  ema9.push(e9);ema20.push(e20);ema50.push(e50);
 }
 const supertrend=new Array(b.length).fill(NaN),supertrendDir=new Array(b.length).fill(0);
 let finalUpper=NaN,finalLower=NaN,previousDir=-1;
 for(let i=0;i<b.length;i++){
  const atr=atr10[i];if(!Number.isFinite(atr)||atr<=0)continue;
  const hl2=(b[i].h+b[i].l)/2,basicUpper=hl2+3*atr,basicLower=hl2-3*atr;
  const upper=!Number.isFinite(finalUpper)?basicUpper:(basicUpper<finalUpper||b[i-1]?.c>finalUpper?basicUpper:finalUpper);
  const lower=!Number.isFinite(finalLower)?basicLower:(basicLower>finalLower||b[i-1]?.c<finalLower?basicLower:finalLower);
  const dir=!Number.isFinite(finalUpper)?-1:previousDir===-1?(b[i].c>upper?1:-1):(b[i].c<lower?-1:1);
  finalUpper=upper;finalLower=lower;previousDir=dir;
  supertrendDir[i]=dir;supertrend[i]=dir===1?lower:upper;
 }
 const chop14=new Array(b.length).fill(NaN);
 for(let i=13;i<b.length;i++){
  let sum=0,hi=-Infinity,lo=Infinity;
  for(let j=i-13;j<=i;j++){sum+=tr[j];hi=Math.max(hi,b[j].h);lo=Math.min(lo,b[j].l);}
  const range=hi-lo;
  chop14[i]=range>0&&sum>0?100*Math.log10(sum/range)/Math.log10(14):100;
 }
 return {atr10,ema9,ema20,ema50,supertrend,supertrendDir,chop14,dmi14};
}
function features(b,stepMs=STEP){
 const reversal=root.BST336_RCIDMI.build(b),tc=trendContext(b);
 let e12,e26,e9,ag=0,al=0;const out=[],ks=[];
 for(let i=0;i<b.length;i++){
  const c=b[i].c,delta=i?c-b[i-1].c:0;
  e12=i?e12+(c-e12)*2/13:c;e26=i?e26+(c-e26)*2/27:c;
  const macd=e12-e26;e9=i?e9+(macd-e9)*.2:macd;
  if(i>0&&i<=14){ag+=Math.max(0,delta)/14;al+=Math.max(0,-delta)/14;}
  else if(i>14){ag=(ag*13+Math.max(0,delta))/14;al=(al*13+Math.max(0,-delta))/14;}
  let k=50;
  if(i>=13){let lo=Infinity,hi=-Infinity;for(let j=i-13;j<=i;j++){lo=Math.min(lo,b[j].l);hi=Math.max(hi,b[j].h);}k=hi>lo?clamp(100*(c-lo)/(hi-lo),0,100):50;}
  ks.push(k);const d=ks.slice(Math.max(0,i-2),i+1).reduce((a,v)=>a+v,0)/Math.min(3,i+1);
  if(i<49){out.push(null);continue;}
  const c20=b.slice(i-19,i+1).map(x=>x.c),ma20=avg(c20),ma50=avg(b.slice(i-49,i+1).map(x=>x.c));
  const sd=Math.sqrt(avg(c20.map(x=>(x-ma20)**2)));
  const atr=avg(b.slice(i-13,i+1).map((x,j)=>Math.max(x.h-x.l,Math.abs(x.h-b[i-14+j].c),Math.abs(x.l-b[i-14+j].c))));
  const rsi=ag+al===0?50:al===0?100:100-100/(1+ag/al),a=Math.max(atr,Math.abs(c)*1e-9,1e-9);
  const ichimoku=ichimokuAt(b,i),adx=Number(reversal.adx[i]),volRatio=atr/Math.max(c,1e-9);
  const ema9x=tc.ema9[i],ema20=tc.ema20[i],ema50=tc.ema50[i],supertrend=tc.supertrend[i],supertrendDir=tc.supertrendDir[i];
  const adx14=Number(tc.dmi14.adx[i]),plusDI14=Number(tc.dmi14.plusDI[i]),minusDI14=Number(tc.dmi14.minusDI[i]),chop14=Number(tc.chop14[i]);
  const emaBull=ema9x>ema20&&ema20>ema50&&ema20>tc.ema20[Math.max(0,i-3)];
  const emaBear=ema9x<ema20&&ema20<ema50&&ema20<tc.ema20[Math.max(0,i-3)];
  const emaRibbonDir=emaBull?1:emaBear?-1:0;
  const diDir=Number.isFinite(plusDI14)&&Number.isFinite(minusDI14)?(plusDI14>minusDI14?1:plusDI14<minusDI14?-1:0):0;
  const cloudDir=ichimoku.cloudState==='ABOVE'?1:ichimoku.cloudState==='BELOW'?-1:0;
  const macdDir=macd>e9?1:macd<e9?-1:0;
  const stDir=supertrendDir>0?1:supertrendDir<0?-1:0;
  const trendScore=emaRibbonDir+stDir+diDir+cloudDir+macdDir;
  let trendZone='TRANSITION';
  if(Number.isFinite(adx14)&&Number.isFinite(chop14)){
   if(adx14>=25&&chop14<55&&trendScore>=3)trendZone='STRONG_UP';
   else if(adx14>=25&&chop14<55&&trendScore<=-3)trendZone='STRONG_DOWN';
   else if(adx14>=20&&chop14<61.8&&trendScore>=2)trendZone='UP';
   else if(adx14>=20&&chop14<61.8&&trendScore<=-2)trendZone='DOWN';
   else if(adx14<20&&chop14>=61.8)trendZone='RANGE';
  }
  // Synthetic indexes can have tiny ATR/price despite many genuine price changes.
  // Compare the current ATR with the *prior* local ATR distribution, and reject
  // stagnant / quote-repeated candles using independently observed close moves.
  const previousAtr=out.slice(Math.max(49,i-90),i).filter(x=>x&&x.atr>0).map(x=>x.atr).sort((a,b)=>a-b);
  const typicalAtr=previousAtr.length?previousAtr[Math.floor(previousAtr.length/2)]:atr;
  const relativeAtr=typicalAtr>0?atr/typicalAtr:0;
  let movingCloses=0;
  for(let j=Math.max(1,i-19);j<=i;j++)if(Math.abs(b[j].c-b[j-1].c)>Math.max(atr*.025,Math.abs(c)*1e-10))movingCloses++;
  const volQuality={ok:atr>0&&relativeAtr>=.22&&movingCloses>=3,relativeAtr,movingCloses,typicalAtr};
  const bbWidth=4*sd/Math.max(ma20,1e-9);
  // Video strategy: 1σ levels define trend pullbacks; 2σ remains for legacy reversals.
  const bb1Upper=ma20+sd,bb1Lower=ma20-sd;
  const priorWidths=out.slice(Math.max(49,i-60),i).filter(x=>x&&Number.isFinite(x.bbWidth)).map(x=>x.bbWidth);
  const bbwRank=priorWidths.length?100*priorWidths.filter(x=>x<=bbWidth).length/priorWidths.length:NaN;
  const squeezeRecent=out.slice(Math.max(49,i-8),i).some(x=>x&&Number.isFinite(x.bbwRank)&&x.bbwRank<=20);
  const prevFeature=out[i-1];
  const bbwExpanding=!!prevFeature&&Number.isFinite(prevFeature.bbWidth)&&bbWidth>prevFeature.bbWidth*1.05;
  const squeezeBreakout=squeezeRecent&&bbwExpanding&&Number.isFinite(prevFeature?.upper)&&c>prevFeature.upper&&b[i].c>b[i].o?'HIGH':
   squeezeRecent&&bbwExpanding&&Number.isFinite(prevFeature?.lower)&&c<prevFeature.lower&&b[i].c<b[i].o?'LOW':'WAIT';
  const rsiRegimeVote=trendZone.includes('UP')&&rsi>=52&&rsi<=70&&rsi>(out[i-1]?.rsi??rsi)&&c>ema20?'HIGH':
   trendZone.includes('DOWN')&&rsi<=48&&rsi>=30&&rsi<(out[i-1]?.rsi??rsi)&&c<ema20?'LOW':'WAIT';
  const vals=[(c-ma20)/a,(ma20-ma50)/a,(rsi-50)/25,(macd-e9)/a,(c-b[i-5].c)/(a*5),(b[i].c-b[i].o)/a,(b[i].h-b[i].l)/a,sd/a,
    (Number.isFinite(adx)?adx-25:0)/20,(k-50)/25,ichimoku.cloudState==='ABOVE'?1:ichimoku.cloudState==='BELOW'?-1:0,clamp(volRatio*1000,0,5)];
  out.push({rciDmi:reversal.tradeDir[i],rci8:reversal.rci[i],plusDI:reversal.plusDI[i],minusDI:reversal.minusDI[i],adx,
   ma20,ma50,upper:ma20+2*sd,lower:ma20-2*sd,bb1Upper,bb1Lower,rsi,macd,macdSignal:e9,atr,stochK:k,stochD:d,ichimoku,volRatio,volQuality,bbWidth,bbwRank,squeezeRecent,squeezeBreakout,
   ema9:ema9x,ema20,ema50,emaRibbonDir,atr10:tc.atr10[i],supertrend,supertrendDir,adx14,plusDI14,minusDI14,chop14,trendScore,trendZone,rsiRegimeVote,
   vector:vals.map(x=>clamp(x,-8,8))});
 }
 applyConfirmedContext(b,out,stepMs);
 return out;
}
// Higher-timeframe trend uses only complete, contiguous groups. A group is
// exposed only after its final component bar has closed. evaluate() supplies
// completed source bars only, so unfinished higher-interval values cannot leak.
function confirmedHigherTimeframe(b,minutes,stepMs=STEP){
 const span=minutes*stepMs,groups=[];let i=0;
 while(i<b.length){
  const start=Math.floor(b[i].t/span)*span,end=start+span;
  let j=i,o=b[i].o,h=-Infinity,l=Infinity,c=b[i].c,count=0,valid=b[i].t===start;
  while(j<b.length&&b[j].t<end){
   const q=b[j];if(q.t!==start+count*stepMs){valid=false;break;}
   if(!count)o=q.o;h=Math.max(h,q.h);l=Math.min(l,q.l);c=q.c;count++;j++;
  }
  if(valid&&count===minutes&&b[j-1]?.t===end-stepMs)groups.push({t:start,end,o,h,l,c});
  i=Math.max(i+1,j);
 }
 const trend=[];let fast=NaN,slow=NaN;const slowHistory=[],trHistory=[];
 for(let k=0;k<groups.length;k++){
  const q=groups[k].c,prior=groups[k-1];
  if(k===0)fast=slow=q;else{fast+=(q-fast)*2/10;slow+=(q-slow)*2/22;}
  const tr=prior?Math.max(groups[k].h-groups[k].l,Math.abs(groups[k].h-prior.c),Math.abs(groups[k].l-prior.c)):groups[k].h-groups[k].l;
  trHistory.push(tr);slowHistory.push(slow);
  const atr=trHistory.slice(-14).reduce((a,v)=>a+v,0)/Math.min(14,trHistory.length);
  const slope=slowHistory.length>=4?slowHistory.at(-1)-slowHistory.at(-4):0;
  const separation=atr>0?Math.abs(fast-slow)/atr:0;
  let dir=0;
  if(k>=21&&Number.isFinite(atr)&&atr>0&&separation>=.10&&Math.abs(slope)>=atr*.06){
   if(fast>slow&&slope>0&&q>fast)dir=1;
   else if(fast<slow&&slope<0&&q<fast)dir=-1;
  }
  trend.push({end:groups[k].end,dir,fast,slow,atr,slope,separation});
 }
 const out=new Array(b.length).fill(0);let pointer=0,last=0;
 for(let k=0;k<b.length;k++){
  while(pointer<trend.length&&trend[pointer].end<=b[k].t+stepMs){last=trend[pointer].dir;pointer++;}
  out[k]=last;
 }
 return out;
}
// Two-left/two-right pivots are only published at their confirmation bar.
// Structure breaks, support/resistance and RSI divergence are therefore causal.
function applyConfirmedContext(b,out,stepMs=STEP){
 const mtf3=confirmedHigherTimeframe(b,3,stepMs),mtf5=confirmedHigherTimeframe(b,5,stepMs);
 const highs=[],lows=[];let priorStructure=0,bullDivUntil=-1,bearDivUntil=-1;
 for(let i=0;i<b.length;i++){
  const pivot=i-2;
  if(pivot>=2){
   const from=pivot-2,to=pivot+2,window=b.slice(from,to+1),ph=b[pivot].h,pl=b[pivot].l;
   const maxH=Math.max(...window.map(x=>x.h)),minL=Math.min(...window.map(x=>x.l));
   const highIndex=window.findIndex(x=>x.h===maxH),lowIndex=window.findIndex(x=>x.l===minL);
   if(ph===maxH&&highIndex===2&&window.filter(x=>x.h===maxH).length===1){
    const item={index:pivot,confirmedAt:i,price:ph,rsi:out[pivot]?.rsi};
    const prev=highs.at(-1);
    if(prev&&Number.isFinite(item.rsi)&&Number.isFinite(prev.rsi)&&item.price>prev.price&&item.rsi<prev.rsi-3)bearDivUntil=i+3;
    highs.push(item);if(highs.length>8)highs.shift();
   }
   if(pl===minL&&lowIndex===2&&window.filter(x=>x.l===minL).length===1){
    const item={index:pivot,confirmedAt:i,price:pl,rsi:out[pivot]?.rsi};
    const prev=lows.at(-1);
    if(prev&&Number.isFinite(item.rsi)&&Number.isFinite(prev.rsi)&&item.price<prev.price&&item.rsi>prev.rsi+3)bullDivUntil=i+3;
    lows.push(item);if(lows.length>8)lows.shift();
   }
  }
  const h1=highs.at(-1),h0=highs.at(-2),l1=lows.at(-1),l0=lows.at(-2);
  let structureDir=0;
  if(h1&&h0&&l1&&l0){
   const swingMin=Math.max(Number(out[i]?.atr)||0,1e-12)*.12;
   if(h1.price-h0.price>swingMin&&l1.price-l0.price>swingMin)structureDir=1;
   else if(h0.price-h1.price>swingMin&&l0.price-l1.price>swingMin)structureDir=-1;
  }
  const prevClose=i?b[i-1].c:NaN;let structureEvent='NONE';
  if(h1&&i>0&&b[i].c>h1.price&&prevClose<=h1.price)structureEvent=priorStructure<0?'CHOCH_UP':'BOS_UP';
  else if(l1&&i>0&&b[i].c<l1.price&&prevClose>=l1.price)structureEvent=priorStructure>0?'CHOCH_DOWN':'BOS_DOWN';
  if(structureEvent==='BOS_UP'||structureEvent==='CHOCH_UP')structureDir=1;
  else if(structureEvent==='BOS_DOWN'||structureEvent==='CHOCH_DOWN')structureDir=-1;
  if(structureDir)priorStructure=structureDir;
  const bullishDivergence=i<=bullDivUntil,bearishDivergence=i<=bearDivUntil;
  const z=out[i];if(!z)continue;
  const nearResistance=Number.isFinite(h1?.price)&&h1.price>=b[i].c&&h1.price-b[i].c<=z.atr*.22;
  const nearSupport=Number.isFinite(l1?.price)&&l1.price<=b[i].c&&b[i].c-l1.price<=z.atr*.22;
  const structureVote=structureDir>0&&!(nearResistance&&structureEvent!=='BOS_UP')?'HIGH':
   structureDir<0&&!(nearSupport&&structureEvent!=='BOS_DOWN')?'LOW':'WAIT';
  z.mtf3Dir=mtf3[i];z.mtf5Dir=mtf5[i];z.mtfConsensusDir=mtf3[i]!==0&&mtf3[i]===mtf5[i]?mtf3[i]:0;
  z.marketStructure=structureDir>0?'BULLISH':structureDir<0?'BEARISH':'MIXED';
  z.structureEvent=structureEvent;z.structureVote=structureVote;
  z.supportLevel=Number.isFinite(l1?.price)?l1.price:NaN;
  z.resistanceLevel=Number.isFinite(h1?.price)?h1.price:NaN;
  z.nearSupport=nearSupport;z.nearResistance=nearResistance;
  z.bullishDivergence=bullishDivergence;z.bearishDivergence=bearishDivergence;
  z.divergenceVote=bullishDivergence&&!bearishDivergence?'HIGH':bearishDivergence&&!bullishDivergence?'LOW':'WAIT';
  z.vector.push(mtf3[i],mtf5[i],structureDir,bullishDivergence?1:bearishDivergence?-1:0);
 }
}
// Target: next minute open to that minute close (h=1), or h-th close.
// A training label can only be used if its exit candle is already closed.
function predict(b,f,i,h=1){
 if (!f[i]) return null;
 const near = [], query = f[i].vector;
 let training = 0;
 for (let j=Math.max(49,i-600); j+h<=i; j++) {
   if (!f[j]) continue;
   training++;
   const vector=f[j].vector;
   const cutoff=near.length===31 ? near[30].dist : Infinity;
   let dist=0;
   for (let k=0; k<vector.length && dist<cutoff; k++)
     dist+=(FEATURE_WEIGHTS[k]??1)*Math.log1p(Math.abs(vector[k]-query[k]));
   if (dist>=cutoff) continue;
   let pos=near.length;
   while (pos>0 && near[pos-1].dist>dist) pos--;
   near.splice(pos,0,{dist,j,d:Math.sign(b[j+h].c-b[j+1].o)});
   if (near.length>31) near.pop();
 }
 if (training<100) return null;
 const up=near.filter(x=>x.d>0).length,down=near.filter(x=>x.d<0).length;
 const direction=up>down?'HIGH':down>up?'LOW':'WAIT';
 const support=Math.max(up,down)/near.length;
 const z=f[i],trend=z.ema20===z.ema50?'WAIT':z.ema20>z.ema50?'HIGH':'LOW';
 const momentum=z.macd===z.macdSignal?'WAIT':z.macd>z.macdSignal?'HIGH':'LOW';
 const candidate=support>=.61&&direction===trend&&direction===momentum&&z.atr>0?direction:'WAIT';
 return {direction,candidate,trend,momentum,support,up,down,ties:31-up-down,k:31,training,nearest:near.map(x=>x.j)};
}
// Confirmed-candle reactions only. A band/MA touch alone is never a vote.
// Both votes use the *same* information set for live and walk-forward tests.
function bounceVotes(b,f,i){
 const z=f[i],prev=f[i-1],bar=b[i],last=b[i-1],blank={bb:'WAIT',ma:'WAIT'};
 if(!z||!prev||!bar||!last||!(z.atr>0)||!(prev.atr>0))return blank;
 const atr=z.atr,range=Math.max(bar.h-bar.l,Math.abs(bar.c)*1e-10);
 const bottom=Math.max(0,Math.min(bar.o,bar.c)-bar.l)/range;
 const top=Math.max(0,bar.h-Math.max(bar.o,bar.c))/range;
 const bullish=bar.c>bar.o || (bar.c>(bar.h+bar.l)/2&&bottom>=.28);
 const bearish=bar.c<bar.o || (bar.c<(bar.h+bar.l)/2&&top>=.28);
 const lowerTouch=bar.l<=z.lower+.12*atr||last.l<=prev.lower+.12*prev.atr;
 const upperTouch=bar.h>=z.upper-.12*atr||last.h>=prev.upper-.12*prev.atr;
 // Two consecutive closes outside a band signal a possible breakout/walk, not a bounce.
 const lowerWalk=bar.c<z.lower|| (last.c<prev.lower&&b[i-2]?.c<f[i-2]?.lower);
 const upperWalk=bar.c>z.upper|| (last.c>prev.upper&&b[i-2]?.c>f[i-2]?.upper);
 // Video-derived continuation setup: choose trend first, then wait for a
 // confirmed rejection at the inner (1σ) Bollinger band. No intrabar signals.
 const emaUp=z.ema9>z.ema20&&z.ema20>=prev.ema20;
 const emaDown=z.ema9<z.ema20&&z.ema20<=prev.ema20;
 const trendUp=z.ema20>z.ema50+.12*atr && z.ema20>prev.ema20 && emaUp &&
  Number.isFinite(z.adx14)&&z.adx14>=18&&Number.isFinite(z.chop14)&&z.chop14<60;
 const trendDown=z.ema20<z.ema50-.12*atr && z.ema20<prev.ema20 && emaDown &&
  Number.isFinite(z.adx14)&&z.adx14>=18&&Number.isFinite(z.chop14)&&z.chop14<60;
 const oneSigmaUp=Number.isFinite(z.bb1Lower)&&bar.l<=z.bb1Lower+.16*atr&&
  bar.l>=z.bb1Lower-.55*atr&&bar.c>z.bb1Lower&&bullish&&bar.c>last.c&&
  z.rsi>=prev.rsi&&z.rsi>=42&&z.rsi<=68;
 const oneSigmaDown=Number.isFinite(z.bb1Upper)&&bar.h>=z.bb1Upper-.16*atr&&
  bar.h<=z.bb1Upper+.55*atr&&bar.c<z.bb1Upper&&bearish&&bar.c<last.c&&
  z.rsi<=prev.rsi&&z.rsi>=32&&z.rsi<=58;
 let bb='WAIT';
 if(trendUp&&oneSigmaUp)bb='HIGH';
 else if(trendDown&&oneSigmaDown)bb='LOW';
 // Preserve legacy 2σ reversal only when no confirmed opposing trend exists.
 if(bb==='WAIT'&&!trendDown&&lowerTouch&&!lowerWalk&&bar.c>=z.lower&&bullish&&
    (bottom>=.23 || (last.l<=prev.lower+.12*prev.atr&&bar.c>last.c))&&
    z.rsi>=prev.rsi&&z.rsi<=58)bb='HIGH';
 else if(bb==='WAIT'&&!trendUp&&upperTouch&&!upperWalk&&bar.c<=z.upper&&bearish&&
    (top>=.23 || (last.h>=prev.upper-.12*prev.atr&&bar.c<last.c))&&
    z.rsi<=prev.rsi&&z.rsi>=42)bb='LOW';
 // MA20 (BB middle line) and MA50 act as dynamic pullback levels.
 // Reject price that has actually closed through the tested support/resistance.
 const maLevels=[['ema20','ema20'],['ema50','ema50']];
 let ma='WAIT';
 for(const [current,previous] of maLevels){
  const level=z[current],old=prev[previous];
  const nearLower=bar.l<=level+.18*atr&&bar.l>=level-.85*atr;
  const priorLower=last.l<=old+.18*prev.atr&&last.l>=old-.85*prev.atr;
  const nearUpper=bar.h>=level-.18*atr&&bar.h<=level+.85*atr;
  const priorUpper=last.h>=old-.18*prev.atr&&last.h<=old+.85*prev.atr;
  if(trendUp&&(nearLower||priorLower)&&bar.c>level&&bullish&&
     (bottom>=.16||priorLower&&bar.c>last.c)&&z.rsi>=43){ma='HIGH';break;}
  if(trendDown&&(nearUpper||priorUpper)&&bar.c<level&&bearish&&
     (top>=.16||priorUpper&&bar.c<last.c)&&z.rsi<=57){ma='LOW';break;}
 }
 return {bb,ma};
}
// Eight independent method votes; raw voting never sees a candle after i.
const METHOD_NAMES=['RCI・DMI','kNN類似','順張り','高安突破','BB反発','MA反発','足の勢い','ストキャス・一目','Supertrend','EMAリボン','トレンドゾーン','BBスクイーズ突破','RSIレジーム','3分足トレンド','5分足トレンド','市場構造','RSIダイバージェンス'];
const FEATURE_WEIGHTS=[1.25,1.20,1,1.15,.9,.85,.8,1,1.1,.95,1.05,.8,.8,.8,.9,.65];
function rawVotesFor(b,f,i,h=1){
 const p=predict(b,f,i,h);if(!p||!f[i]||!f[i-1])return {p,votes:Object.fromEntries(METHOD_NAMES.map(n=>[n,'WAIT']))};
 const z=f[i],prev=f[i-1],bar=b[i],older=b.slice(Math.max(0,i-12),i),bounce=bounceVotes(b,f,i);
 const high=Math.max(...older.map(v=>v.h)),low=Math.min(...older.map(v=>v.l));
 const body=bar.c-bar.o,up=body>0,down=body<0;
 const crossUp=prev.stochK<=prev.stochD&&z.stochK>z.stochD&&z.stochK<35;
 const crossDown=prev.stochK>=prev.stochD&&z.stochK<z.stochD&&z.stochK>65;
 const ich=z.ichimoku?.cloudState;
 const stochIchi=crossUp&&ich!=='BELOW'&&ich!=='NEUTRAL'?'HIGH':crossDown&&ich!=='ABOVE'&&ich!=='NEUTRAL'?'LOW':'WAIT';
 const trendZoneVote=z.trendZone==='STRONG_UP'||z.trendZone==='UP'?'HIGH':z.trendZone==='STRONG_DOWN'||z.trendZone==='DOWN'?'LOW':'WAIT';
 const supertrendVote=z.supertrendDir>0&&bar.c>z.supertrend?'HIGH':z.supertrendDir<0&&bar.c<z.supertrend?'LOW':'WAIT';
 const emaRibbonVote=z.emaRibbonDir>0&&bar.c>z.ema9?'HIGH':z.emaRibbonDir<0&&bar.c<z.ema9?'LOW':'WAIT';
 const votes={
  'RCI・DMI':z.rciDmi==='BUY'?'HIGH':z.rciDmi==='SELL'?'LOW':'WAIT',
  'kNN類似':p.candidate,
  '順張り':p.trend===p.momentum&&Math.abs(z.ema20-z.ema50)>=.1*z.atr?p.trend:'WAIT',
  '高安突破':older.length>=6&&bar.c>high&&up?'HIGH':older.length>=6&&bar.c<low&&down?'LOW':'WAIT',
  'BB反発':bounce.bb,'MA反発':bounce.ma,
  '足の勢い':Math.abs(body)>=.55*z.atr&&Number.isFinite(z.adx)&&z.adx>=15?(up?'HIGH':down?'LOW':'WAIT'):'WAIT',
  'ストキャス・一目':stochIchi,
  'Supertrend':supertrendVote,
  'EMAリボン':emaRibbonVote,
  'トレンドゾーン':trendZoneVote,
  'BBスクイーズ突破':z.squeezeBreakout||'WAIT',
  'RSIレジーム':z.rsiRegimeVote||'WAIT',
  '3分足トレンド':z.mtf3Dir>0?'HIGH':z.mtf3Dir<0?'LOW':'WAIT',
  '5分足トレンド':z.mtf5Dir>0?'HIGH':z.mtf5Dir<0?'LOW':'WAIT',
  '市場構造':z.structureVote||'WAIT',
  'RSIダイバージェンス':z.divergenceVote||'WAIT'
 };
 return {p,votes};
}
function emptyMethodCounts(){return Object.fromEntries(METHOD_NAMES.map(n=>[n,{wins:0,losses:0}]));}
function weightsFromCounts(stats,payout){
 const breakeven=1/(1+payout),out={};
 for(const name of METHOD_NAMES){const s=stats[name],n=s.wins+s.losses,wr=n?s.wins/n:null;
   const muted=n>=15&&wr<breakeven-.05;
   out[name]={wins:s.wins,losses:s.losses,winRate:wr,weight:muted?0:n<15?1:clamp(1+(wr-breakeven)*4,.5,1.8),muted};}
 return out;
}
function recordMethodCounts(stats,votes,outcome,sign){
 // Ties are treated as losses, not dropped from weighting.
 for(const name of METHOD_NAMES){const v=votes[name];if(v!=='HIGH'&&v!=='LOW')continue;
   const correct=outcome!==0&&(v==='HIGH'?outcome>0:outcome<0);
   stats[name][correct?'wins':'losses']+=sign;
 }
}
function computeMethodWeights(b,f,endIdx,h=1,payout=.8){
 const stats=emptyMethodCounts();
 for(let j=Math.max(150,endIdx-600);j+h<=endIdx;j++){
   const raw=rawVotesFor(b,f,j,h),d=Math.sign(b[j+h].c-b[j+1].o);
   recordMethodCounts(stats,raw.votes,d,1);
 }
 return weightsFromCounts(stats,payout);
}
function classifyStrength451(weightedScore,highScore,lowScore,votes){
 const absScore=Math.abs(weightedScore);
 const dir=weightedScore>0?'HIGH':weightedScore<0?'LOW':'WAIT';
 const agreeCount=dir==='WAIT'?0:Object.values(votes||{}).filter(v=>v===dir).length;
 const totalWeight=Math.max(1,highScore+lowScore);
 const ratio=dir==='HIGH'?highScore/totalWeight:dir==='LOW'?lowScore/totalWeight:0.5;
 const rawPct=50+(ratio-0.5)*60+Math.min(absScore,4.0)*3.5;
 const confidencePct=Math.round(Math.max(50,Math.min(95,rawPct)));
 if(absScore>=4.0&&agreeCount>=4){
  return {candidate:dir,level:'STRONG',levelLabel:'強',confidencePct,agreeCount};
 }
 if(absScore>=1.35&&agreeCount>=3){
  return {candidate:dir,level:'MEDIUM',levelLabel:'中',confidencePct,agreeCount};
 }
 return {candidate:'WAIT',level:'NONE',levelLabel:'待機',confidencePct,agreeCount};
}
function weightedFromRaw(raw,z,weights){
 if(!raw.p)return null;
 let highScore=0,lowScore=0;
 for(const [name,dir] of Object.entries(raw.votes)){const w=weights[name]?.weight||0;
  if(dir==='HIGH')highScore+=w;else if(dir==='LOW')lowScore+=w;}
 const weightedScore=Number((highScore-lowScore).toFixed(2));
 const volOk=!!z?.volQuality?.ok;
 const st=classifyStrength451(weightedScore,highScore,lowScore,raw.votes);
 const candidate=!volOk?'WAIT':st.candidate;
 return {...raw.p,candidate,strengthLevel:volOk?st.level:'NONE',strengthLabel:volOk?st.levelLabel:'待機',confidencePct:st.confidencePct,agreeCount:st.agreeCount,votes:raw.votes,methodWeights:weights,weightedScore,highScore:Number(highScore.toFixed(2)),lowScore:Number(lowScore.toFixed(2)),volOk};
}
function ensemblePrediction(b,f,i,h=1,payout=.8){
 const raw=rawVotesFor(b,f,i,h);if(!raw.p)return null;
 return weightedFromRaw(raw,f[i],computeMethodWeights(b,f,i,h,payout));
}
function candidateReasons(pred, indicator) {
 if (!pred) return ['類似パターンの学習例を蓄積中'];
 const reasons = [];
 const votes = Math.max(pred.up, pred.down);
 const required = Math.ceil(.61 * pred.k);
 if (votes < required) reasons.push('類似例の票数不足：'+votes+'/'+pred.k+'票（必要'+required+'票）');
 if (pred.direction === 'WAIT') reasons.push('類似例の上方向・下方向が同票');
 else if (pred.direction !== pred.trend || pred.direction !== pred.momentum)
   reasons.push('方向が不一致：AI '+pred.direction+'・MA '+pred.trend+'・MACD '+pred.momentum);
 if (indicator && indicator.atr === 0) reasons.push('直近の値幅がゼロ');
 return reasons;
}
function wilson(w,n){if(!n)return 0;const z=1.96,p=w/n;return (p+z*z/(2*n)-z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n);}
// Count *resolved* results in expiry order. A tie is a loss, and an unresolved
// result does not change either consecutive-run counter.
function streakSummary(records=[]){
 const ordered=(Array.isArray(records)?records:[]).filter(x=>x&&Number.isFinite(Number(x.expiry)))
  .map((x,i)=>({...x,_order:i})).sort((a,b)=>Number(a.expiry)-Number(b.expiry)||a._order-b._order);
 let currentLoss=0,maxLoss=0,currentWin=0,maxWin=0,wins=0,losses=0;
 for(const record of ordered){
  const outcome=record.result||record.label;
  if(outcome==='WIN'||outcome==='○'){
   wins++;currentWin++;currentLoss=0;maxWin=Math.max(maxWin,currentWin);
  }else if(outcome==='LOSS'||outcome==='TIE'||outcome==='×'){
   losses++;currentLoss++;currentWin=0;maxLoss=Math.max(maxLoss,currentLoss);
  }
 }
 return {n:wins+losses,wins,losses,currentLoss,maxLoss,currentWin,maxWin};
}
// One plain trend reading for the screen: five independent-looking checks, majority of 3+.
function trendDirection(z){
 const sign=v=>Number(v)>0?1:Number(v)<0?-1:0;
 const parts=z?[['EMA',sign(z.ema9-z.ema20)],['ST',sign(z.supertrendDir)],['DI',sign(z.plusDI14-z.minusDI14)],['3分',sign(z.mtf3Dir)],['5分',sign(z.mtf5Dir)]]:[];
 const score=parts.reduce((a,p)=>a+p[1],0);
 return {dir:score>=3?'UP':score<=-3?'DOWN':'FLAT',score,parts};
}
// Selective mode: skip weak-trend candles, then require the recent results of
// the same filtered candidates to be at or above break-even.
const GATE_WINDOW=60, GATE_MIN=30;
const regimeOk=z=>!!z&&z.adx14>=20&&z.chop14<55;
function gateState(history,breakEven){
 const last=history.slice(-GATE_WINDOW),n=last.length,rate=n?last.reduce((a,v)=>a+v,0)/n:null;
 return {n,rate,need:breakEven,open:n>=GATE_MIN&&rate>=breakEven};
}
function barsKey(b){
 let x=2166136261;
 for(const q of b)for(const v of [q.t,q.o,q.h,q.l,q.c]){x^=(v*100000)|0;x=Math.imul(x,16777619);x^=(v/4294967296)|0;}
 const last=b.at(-1);
 return b.length+':'+(x>>>0)+':'+b[0]?.t+':'+last?.t+':'+last?.c;
}
const modelCache=new Map();
function modelFor(b,h,payout,ensemble,gateOn,stepMs=STEP){
 const key=[stepMs,h,payout,ensemble,gateOn,barsKey(b)].join('|');
 const hit=modelCache.get(key);
 if(hit){modelCache.delete(key);modelCache.set(key,hit);return hit;}
 const f=features(b,stepMs),i=b.length-1,breakEven=1/(1+payout);
 let wins=0,losses=0,ties=0,lastSelected=-1;const records=[];
 const filterCounts={evaluated:0,scorePass:0,volBlocked:0,regimeBlocked:0,gateBlocked:0,overlapBlocked:0,accepted:0};
 let pred=null;
 const stats=emptyMethodCounts(),rawByIndex=new Map(),rolling=[];
 const history=[],pending=[];
 for(let j=150;j<=i;j++){
  let p;
  if(ensemble){
   // Settle training predictions only after the last outcome candle is closed.
   const settled=j-h,old=rawByIndex.get(settled);
   if(old){const outcome=Math.sign(b[settled+h].c-b[settled+1].o);
     recordMethodCounts(stats,old.votes,outcome,1);rolling.push({j:settled,votes:old.votes,outcome});rawByIndex.delete(settled);
   }
   while(rolling.length&&rolling[0].j<j-600){const expired=rolling.shift();recordMethodCounts(stats,expired.votes,expired.outcome,-1);}
   const raw=rawVotesFor(b,f,j,h);rawByIndex.set(j,raw);
   p=weightedFromRaw(raw,f[j],weightsFromCounts(stats,payout));
  }else{p=predict(b,f,j,h);}
  // The gate only ever sees candidates whose expiry candle is already closed.
  while(pending.length&&pending[0].k+h<=j){
   const c=pending.shift(),d=Math.sign(b[c.k+h].c-b[c.k+1].o);
   history.push((c.dir==='HIGH'&&d>0)||(c.dir==='LOW'&&d<0)?1:0);
  }
  let skipped=null;
  if(ensemble&&gateOn&&p){
   const gate=gateState(history,breakEven),rawCandidate=p.candidate;
   const regime=regimeOk(f[j]);
   if(rawCandidate!=='WAIT'&&regime)pending.push({k:j,dir:rawCandidate});
   if(rawCandidate!=='WAIT')skipped=!regime?'regime':!gate.open?'gate':null;
   p={...p,rawCandidate,candidate:skipped?'WAIT':rawCandidate,skipped,gate,
      confidencePct:gate.n>=GATE_MIN?Math.round(gate.rate*100):null};
  }else if(ensemble&&p){p={...p,confidencePct:null};}
  if(j===i)pred=p;
  if(j+h>=b.length||!p)continue;
  filterCounts.evaluated++;
  if(ensemble){
   if(Math.abs(p.weightedScore)>=1.35)filterCounts.scorePass++;
   if(Math.abs(p.weightedScore)>=1.35&&!p.volOk)filterCounts.volBlocked++;
   if(skipped==='regime')filterCounts.regimeBlocked++;
   if(skipped==='gate')filterCounts.gateBlocked++;
  }else if(p.candidate!=='WAIT')filterCounts.scorePass++;
  if(p.candidate==='WAIT')continue;
  if(j<=lastSelected){filterCounts.overlapBlocked++;continue;}
  filterCounts.accepted++;
  const d=Math.sign(b[j+h].c-b[j+1].o),win=(p.candidate==='HIGH'&&d>0)||(p.candidate==='LOW'&&d<0);
  if(d===0)ties++;else if(win)wins++;else losses++;
  records.push({intervalSeconds:stepMs/1000,proof:b[j].c,at:b[j+1].t,expiry:b[j+h].t+stepMs,direction:p.candidate,entry:b[j+1].o,exit:b[j+h].c,result:d===0?'TIE':win?'WIN':'LOSS'});
  lastSelected=j+h-1;
 }
 const n=wins+losses+ties,lower=wilson(wins,n);
 const result={f,pred,wins,losses,ties,n,lower,breakEven,records,filterCounts,streaks:streakSummary(records)};
 modelCache.set(key,result);if(modelCache.size>16)modelCache.delete(modelCache.keys().next().value);
 return result;
}
function externalConfluence(b,intervalSeconds=60){
 // The imported analyzer's ML/Flux rules were designed for 1-minute candles.
 // They are deliberately advisory only until independently walk-forward tested
 // against this extension's own 17-method candidate journal.
 if(Number(intervalSeconds)!==60)return {applicable:false,reason:'1分足のみ対象',lorentzian:null,flux:null};
 const out={applicable:true,reason:'補助確認（主判定・勝率ゲートには未加算）',lorentzian:null,flux:null};
 try{out.lorentzian=globalThis.BST33_LDC?.evaluate?.(b)||null;}catch(e){out.lorentzian={ok:false,error:String(e?.message||e)};}
 try{out.flux=globalThis.BST3314_FLUX?.evaluate?.(b)||null;}catch(e){out.flux={ok:false,error:String(e?.message||e)};}
 return out;
}
function evaluate(rows,opts={}){
 const now=opts.now??Date.now(),h=Number(opts.horizon??1),payout=Number(opts.payout??.8),intervalSeconds=Number(opts.intervalSeconds??60),stepMs=intervalSeconds*1000;
 if(![1,3,5].includes(h)||!Number.isFinite(payout)||payout<=0||payout>2||!Number.isFinite(stepMs)||stepMs<1000||stepMs>86400000)throw Error('判定時間・足間隔または純利益倍率が不正です');
 const ensemble=opts.strategy==='ensemble',strict=!ensemble||opts.strict===true,gateOn=ensemble&&opts.gate!==false;
 const raw=normalize(rows,stepMs),minute=Math.floor(now/stepMs)*stepMs;
 const all=raw.filter(x=>x.t+stepMs<=now);
 // Never bridge missing candles. Keep only the continuous latest segment.
 let start=0;for(let i=1;i<all.length;i++)if(all[i].t-all[i-1].t!==stepMs)start=i;
 const b=all.slice(start).slice(-HISTORY_BARS),last=b.at(-1),i=b.length-1,reasons=[];
 const {f,pred,wins,losses,ties,n,lower,breakEven,records,filterCounts,streaks}=modelFor(b,h,payout,ensemble,gateOn,stepMs);
 // Ties count as losses in conservative research statistics.
 if(b.length<120)reasons.push('連続した確定足が不足：'+b.length+'/120本');
 if(start)reasons.push('欠損前の履歴を除外しました');
 if(!last||last.t!==minute-stepMs)reasons.push('直近の確定足が未到着／データが古い');
 if(raw.some(x=>x.t>minute))reasons.push('未来の時刻を検出');
 if(opts.dataInvalid)reasons.push('取得エラー／接続を確認してください');
 if(opts.symbolMismatch)reasons.push('本体に選択銘柄のチャートを確認できないためライブ判定を保留（独立チャートの過去分析は継続）');
 if(opts.quoteOnly||opts.historyReady===false)reasons.push('実OHLC履歴の確認待ち');
 if(now-minute>10000)reasons.push('毎分開始10秒以内の判定受付を終了');
 if(pred?.skipped==='regime')reasons.push('トレンドが弱い相場（ADX20未満またはCHOP55以上）のため見送り');
 else if(pred?.skipped==='gate')reasons.push(pred.gate.n<GATE_MIN?'直近実績を蓄積中：'+pred.gate.n+'/'+GATE_MIN+'件':'直近'+pred.gate.n+'件の勝率 '+(pred.gate.rate*100).toFixed(1)+'% が基準 '+(pred.gate.need*100).toFixed(1)+'% 未満のため停止中');
 else if(!pred||pred.candidate==='WAIT')reasons.push(...(ensemble&&pred?
   [!pred.volOk?'ボラティリティ・価格変動が普段より不足（固定価格比では判定しません）':'17手法の重み付き上下スコア差1.35未満、または同方向3票未満（中シグナル基準未達）']:candidateReasons(pred,f[i])));
 if(strict&&n<50)reasons.push('時間順検証の候補が不足：'+n+'/50件');
 else if(strict&&lower<=breakEven)reasons.push('検証勝率の95%下限が損益分岐を超えていません');
 if(opts.newsRequired){
  if(!opts.newsAt||now-opts.newsAt>15*60000||opts.newsAt>now)reasons.push('経済情報が未取得／15分以上経過');
  else if((opts.events||[]).some(e=>Number(e.Importance)>=3&&Math.abs(eventTime(e.Date)-now)<=15*60000))reasons.push('重要経済指標の前後15分（全世界・保守的フィルター）');
 }
 const checks={
  data:b.length>=120&&!!last&&last.t===minute-stepMs&&!raw.some(x=>x.t>minute)&&!opts.dataInvalid&&!opts.symbolMismatch&&!opts.quoteOnly&&opts.historyReady!==false,
  timing:now-minute<=Math.min(10000,stepMs),
  model:!!pred&&pred.candidate!=='WAIT',
  sample:n>=50,
  performance:n>=50&&lower>breakEven,
  news:!opts.newsRequired||(!!opts.newsAt&&now-opts.newsAt<=15*60000&&opts.newsAt<=now&&!(opts.events||[]).some(e=>Number(e.Importance)>=3&&Math.abs(eventTime(e.Date)-now)<=15*60000))
 };
 const stage=!checks.data?'DATA':!checks.news?'NEWS':!checks.model?'MODEL':strict&&!checks.sample?'SAMPLE':strict&&!checks.performance?'PERFORMANCE':!checks.timing?'TIMING':'READY';
 return {signal:stage==='READY'?pred.candidate:'WAIT',stage,checks,reasons,pred,indicators:f[i]||null,confluence:opts.includeConfluence===false?null:externalConfluence(b,intervalSeconds),bars:b,series:f,count:b.length,asOf:last?.t??null,entryAt:minute,expiryAt:minute+h*stepMs,intervalSeconds,stats:{wins,losses,ties,n,winRate:n?wins/n:null,lower,breakEven,net:wins*payout-losses-ties,records,filterCounts,streaks,from:records[0]?.at??null,to:records.at(-1)?.expiry??null,windowBars:b.length},trend:trendDirection(f[i]),gateOn,horizon:h};
}
function eventTime(s){if(typeof s!=='string')return NaN;return Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(s)?s:s+'Z');}
function parse(text){
 const s=text.trim();if(s.startsWith('[')||s.startsWith('{')){const v=JSON.parse(s);return normalize(Array.isArray(v)?v:v.bars);}
 const lines=s.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()),headers=lines.shift().split(',').map(x=>x.trim().toLowerCase());
 if(!headers.some(x=>['t','time','timestamp'].includes(x)))throw Error('CSVにはtime,open,high,low,closeヘッダーが必要です');
 return normalize(lines.map(line=>Object.fromEntries(line.split(',').map((x,i)=>[headers[i],x.trim()]))));
}
const api={classifyStrength451,trendDirection,gateState,bounceVotes,rawVotesFor,computeMethodWeights,ensemblePrediction,candidateReasons,streakSummary,normalize,features,predict,evaluate,wilson,parse,eventTime,FEATURE_WEIGHTS,confirmedHigherTimeframe,applyConfirmedContext};root.BubingaAI=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
