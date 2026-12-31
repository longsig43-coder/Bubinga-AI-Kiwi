'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const bridge = fs.readFileSync(require.resolve('../native_bridge_v31.js'), 'utf8');
const panel = fs.readFileSync(require.resolve('../signal_monitor_panel.js'), 'utf8');
const aiPanel = fs.readFileSync(require.resolve('../ai_panel.js'), 'utf8');
const frameAgent = fs.readFileSync(require.resolve('../tv_frame_agent.js'), 'utf8');
const legacyLinesStart=aiPanel.indexOf('function nativeLines(){');
const legacyLinesEnd=aiPanel.indexOf('// Send the currently qualified live signal',legacyLinesStart);
assert.ok(legacyLinesStart>=0&&legacyLinesEnd>legacyLinesStart);
assert.ok(aiPanel.slice(legacyLinesStart,legacyLinesEnd).includes('lines:[]'),'legacy native line route is cleared');
const currencySwitcher = fs.readFileSync(require.resolve('../currency_switcher.js'), 'utf8');

// Current-timeframe structure is limited to the latest 50 candles.
const currentStructureStart=bridge.indexOf('function bstLwBuildStructureSeries(bars,minBars=30){');
const currentStructureEnd=bridge.indexOf('function bstLwBuild5mStructureSeries540(',currentStructureStart);
assert.ok(currentStructureStart>=0&&currentStructureEnd>currentStructureStart,'current structure builder must be present');
const currentStructureCode=bridge.slice(currentStructureStart,currentStructureEnd);
assert.ok(currentStructureCode.includes('rows=allRows.slice(-50)'),'1m/current trend and level calculations must use at most the latest 50 candles');
assert.ok(currentStructureCode.includes('function bstLwBuildStructureSeries(bars,minBars=30)'),'30 candles are sufficient when fewer than 50 are available');
assert.ok(bridge.includes('bstLwBuildStructureSeries(source,17)'),'5m structure keeps its 17-candle minimum while sharing the 50-candle window');

// Native chart API path.
assert.ok(bridge.includes('chart.createStudy(name,false,false,candidate,overrides||{})'));
assert.ok(bridge.includes('createOne(chart,nm,{length:len},ov)'));
assert.ok(bridge.includes("getStudyInputs('Bollinger Bands')"));
assert.ok(bridge.includes("inputMode:'named-object'"));
assert.ok(bridge.includes("how:'study-list'"));
assert.equal(bridge.includes("createOne(chart,nm,[len,'close',0]"), false);

// Automatic sync must not open/focus the visible Bubinga indicator picker.
const openStart = bridge.indexOf('async function bstMenuOpen778(){');
const openEnd = bridge.indexOf('function bstMenuDismiss778()', openStart);
assert.ok(openStart >= 0 && openEnd > openStart);
const openBlock = bridge.slice(openStart, openEnd);
assert.ok(openBlock.includes('return null;'));
assert.equal(openBlock.includes('bstMenuClickIndicator778'), false);
const menuAddStart = bridge.indexOf('async function bstNativeMenuAdd778(target,action){');
const menuAddEnd = bridge.indexOf("document.addEventListener('bst-native-request-204'", menuAddStart);
assert.ok(menuAddStart >= 0 && menuAddEnd > menuAddStart);
const menuAddBlock = bridge.slice(menuAddStart, menuAddEnd);
assert.ok(menuAddBlock.includes("reason:'NATIVE_API_UNAVAILABLE_MENU_SUPPRESSED'"));
assert.ok(menuAddBlock.includes("method:'MENU_SUPPRESSED'"));
assert.equal(menuAddBlock.includes('bstMenuClickIndicator778'), false);
assert.equal(menuAddBlock.includes('bstNativeMenuAddOne778('), false);
assert.ok(bridge.includes('bstMenuDismiss778();'));

// Only EMA/BB are automatically added; old RSI/Stoch panes are removed.
assert.ok(bridge.includes("const groups=action==='all'?['ma','bb']:[action];"));
assert.ok(bridge.includes("const expected=action==='ma'?2:action==='bb'?1:action==='rsi'?1:action==='stoch'?1:3;"));
assert.ok(bridge.includes(":{ma:2,bb:1};"));
assert.ok(bridge.includes("await removeKinds(f.c,'rsi')"));
assert.ok(bridge.includes("await removeKinds(f.c,'stoch')"));
assert.ok(panel.includes("const VERSION = '4.11.6'"));
assert.ok(aiPanel.includes('AI詳細 4.11.6'));
assert.ok(aiPanel.includes('function nativeFiveMinuteBars527('),'5m data must come from the selected broker feed');
const fiveMinuteAggregationStart=aiPanel.indexOf('function nativeAggregateConfirmedFiveMinuteBars527(');
const fiveMinuteAggregationEnd=aiPanel.indexOf('function nativeFiveMinuteBars527(',fiveMinuteAggregationStart);
assert.ok(fiveMinuteAggregationStart>=0&&fiveMinuteAggregationEnd>fiveMinuteAggregationStart,'verified 1m bars must have a local 5m aggregation fallback');
const aggregate5mFn=new Function(aiPanel.slice(fiveMinuteAggregationStart,fiveMinuteAggregationEnd)+';return nativeAggregateConfirmedFiveMinuteBars527;')();
const minuteBase=1700000100000;
const completeMinuteBars=Array.from({length:100},(_,i)=>({t:minuteBase+i*60000,o:100+i*.01,h:100+i*.01+.08,l:100+i*.01-.08,c:100+i*.01+.02}));
const confirmedFiveMinuteBars=aggregate5mFn(completeMinuteBars,60,minuteBase+100*60000);
assert.equal(confirmedFiveMinuteBars.length,20,'only complete 5x1m buckets must form 5m candles');
assert.equal(confirmedFiveMinuteBars[0].t,minuteBase);
assert.equal(confirmedFiveMinuteBars[0].o,100);
assert.ok(Math.abs(confirmedFiveMinuteBars[0].h-100.12)<1e-9);
assert.equal(confirmedFiveMinuteBars[0].c,100.06);
assert.equal(aggregate5mFn(completeMinuteBars.slice(0,4),60,minuteBase+5*60000).length,0,'incomplete 5m buckets must be rejected');
assert.equal(aggregate5mFn(completeMinuteBars,300,minuteBase+100*60000).length,0,'fallback must never reinterpret non-1m source bars');

assert.ok(aiPanel.includes('getTimeframeBars?.(id,300,now)'),'5m feed request must use a 300-second interval');
assert.ok(aiPanel.includes('b.complete===true'),'only completed 5m candles may be used');
assert.ok(aiPanel.includes('higherTimeframeBars.slice(-3)'),'fast overlay signature must observe the latest completed 5m candles');
assert.ok(bridge.includes('function bstLwBuild5mStructureSeries540('),'confirmed 5m structure projector must exist');
assert.ok(bridge.includes('function bstLwResolveHigher5mStructure540('),'5m renderer suppresses same-timeframe duplicate layer');
assert.ok(bridge.includes("title:'5m Trend Resistance'")&&bridge.includes("title:'5m Trend Support'"));
assert.ok(bridge.includes("title:'5m Resistance'")&&bridge.includes("title:'5m Support'"));
assert.ok(bridge.includes('out.meta.selectedHigh=chosenHigh;out.meta.selectedLow=chosenLow;'),'line pivots remain in their original shape');
assert.ok(bridge.includes('out.meta.levelQuality='),'retest diagnostics are separate from line pivot data');
assert.ok(bridge.includes('catch(_){return {resistance:null,support:null};}'),'diagnostic errors cannot block structure rendering');
assert.ok(bridge.includes('higherTimeframeSource:\'VERIFIED_1M_AGGREGATED_5M\''));
const fiveMinuteStart=bridge.indexOf('function bstLwBuild5mStructureSeries540(');
assert.ok(bridge.includes('bstLwResolveHigher5mStructure540(req?.higherTimeframeBars,bars,interval)'));
assert.ok(bridge.includes('bstLwResolveHigher5mStructure540(req?.higherTimeframeBars,barsWindow,interval)'));
const fiveMinuteEnd=bridge.indexOf('function bstLwRasterSymbolMatches',fiveMinuteStart);
assert.ok(fiveMinuteStart>=0&&fiveMinuteEnd>fiveMinuteStart,'5m structure projector must be isolated for deterministic checks');
const fiveMinuteProjector=new Function('bstLwNormalizeBars','bstLwBuildStructureSeries','bstLwBarPivots','bstLwAtr540','bstLwBuildTrendContext540','bstLwStructureLevelsSummary540',
 bridge.slice(fiveMinuteStart,fiveMinuteEnd)+';return bstLwBuild5mStructureSeries540;')(
 rows=>(Array.isArray(rows)?rows:[]).filter(b=>b&&Number.isFinite(b.t)).sort((a,b)=>a.t-b.t),
 ()=>({meta:{
  selectedHigh:{time:900,price:115},selectedLow:{time:600,price:95},
  trendResistancePair:{a:{index:2,time:600,price:115},b:{index:5,time:1500,price:114.8}},
  trendSupportPair:{a:{index:3,time:900,price:90},b:{index:6,time:1800,price:91}}
 }}),
 ()=>({highs:[],lows:[]}),
 ()=>1,
 rows=>({ready:Array.isArray(rows)&&rows.length>=24,direction:'FLAT',barCount:rows?.length||0}),
 meta=>({resistance:meta.selectedHigh?{touchCount:0}:null,support:meta.selectedLow?{touchCount:0}:null})
);
const trendContextStart=bridge.indexOf('function bstLwBuildTrendContext540(');
const trendContextEnd=bridge.indexOf('function bstLwStructureLevelLabel540',trendContextStart);
assert.ok(trendContextStart>=0&&trendContextEnd>trendContextStart,'5m/current timeframe trend context helper must exist');
const trendContextFn=new Function('bstLwAtr540',
 bridge.slice(trendContextStart,trendContextEnd)+';return bstLwBuildTrendContext540;')(
 rows=>Math.max(.1,rows.at(-1).c*.002)
);
const risingBars=Array.from({length:60},(_,i)=>({t:i*60,c:100+i*.25}));
const fallingBars=Array.from({length:60},(_,i)=>({t:i*60,c:115-i*.25}));
const flatBars=Array.from({length:60},(_,i)=>({t:i*60,c:100+Math.sin(i/3)*.012}));
assert.equal(trendContextFn(risingBars).direction,'UP','rising EMA9/20 spread must be classified as UP');
assert.equal(trendContextFn(fallingBars).direction,'DOWN','falling EMA9/20 spread must be classified as DOWN');
assert.equal(trendContextFn(flatBars).direction,'FLAT','near-zero EMA9/20 spread must be classified as FLAT');
assert.equal(trendContextFn(risingBars.slice(0,23)).ready,false,'trend context waits for at least 24 bars');
const levelInfoStart=bridge.indexOf('function bstLwStructureLevelInfo540(');
const levelInfoEnd=bridge.indexOf('function bstLwBuildTrendContext540',levelInfoStart);
assert.ok(levelInfoStart>=0&&levelInfoEnd>levelInfoStart,'retest strength helper must exist');
const levelInfoFn=new Function(bridge.slice(levelInfoStart,levelInfoEnd)+';return bstLwStructureLevelInfo540;')();
const retestBars=Array.from({length:24},(_,i)=>({h:i===3||i===8||i===14||i===20?110:105,l:95,c:100}));
const levelInfo=levelInfoFn(retestBars,{price:110,index:3},'high',2,100);
assert.equal(levelInfo.touchCount,4,'separated visits to the same resistance count as four retests');
assert.equal(levelInfo.strength,'MEDIUM','four retests must be labelled medium strength');
assert.equal(levelInfo.barsSinceTouch,3,'latest retest age must be reported');
assert.ok(bridge.includes("higherTimeframeContext:higherStructure.context||null"));
assert.ok(bridge.includes("structureContext:structureMeta.context||null"));
assert.ok(bridge.includes("title:'5m Resistance'")&&bridge.includes("title:'5m Support'"));
assert.ok(bridge.includes('out.meta.selectedHigh=chosenHigh;out.meta.selectedLow=chosenLow;'));
assert.ok(bridge.includes('out.meta.levelQuality='));
assert.ok(aiPanel.includes('higherTimeframeContext')&&aiPanel.includes('方向比較中'));
assert.ok(aiPanel.includes('節目接触：現在足 R '),'line panel must report clustered retests and relative strength');

const bodyFitStart=bridge.indexOf('function bstLwRasterFitBodyPrice540(');
const bodyFitEnd=bridge.indexOf('function bstLwRasterFindBarIndex540',bodyFitStart);
assert.ok(bodyFitStart>=0&&bodyFitEnd>bodyFitStart,'body fallback price calibration helper must exist');
const bodyFitFn=new Function('bstLwNormalizeBars','bstLwPixelCloseFromCandle540',
 bridge.slice(bodyFitStart,bodyFitEnd)+';return bstLwRasterFitBodyPrice540;')(
 rows=>Array.isArray(rows)?rows:[],
 group=>group?.bodyDir==='HIGH'?group.bodyY0:group?.bodyDir==='LOW'?group.bodyY1:NaN
);
const alignedBodyBars=Array.from({length:48},(_,i)=>({t:i*60,o:100+i*.12,h:100+i*.12+.25,l:100+i*.12-.25,c:100+i*.12+Math.sin(i/2)*.28}));
const alignedBodyGroups=alignedBodyBars.map((b,i)=>{
 const closeY=900-b.c*2.6;
 return {bodyMode:'BODY',bodyDir:'HIGH',bodyY0:closeY,bodyY1:closeY+6,y0:closeY-2,y1:closeY+8,cx:10+i*8};
});
const bodyPriceFit=bodyFitFn(alignedBodyBars,alignedBodyGroups);
assert.ok(bodyPriceFit&&bodyPriceFit.r2>.99,'visible candle body prices must calibrate onto the pixel axis');
assert.equal(bodyPriceFit.sampleCount,48);
assert.equal(bodyFitFn(alignedBodyBars,alignedBodyGroups.map((g,i)=>({...g,bodyY0:g.bodyY0+(i%3===0?35:-22)}))),null,
 'unreliable candle/body alignment must not project 5m price levels');
const bodyRenderStart=bridge.indexOf('function bstLwRasterDrawBodyAligned540(');
const bodyRenderEnd=bridge.indexOf('function bstLwRasterMedian540',bodyRenderStart);
assert.ok(bodyRenderStart>=0&&bodyRenderEnd>bodyRenderStart);
const bodyRender=bridge.slice(bodyRenderStart,bodyRenderEnd);
assert.ok(bodyRender.includes('const higherRows=bstLwNormalizeBars(req?.higherTimeframeBars)'));
assert.ok(bodyRender.includes('const useFiveMinuteCalibration=Math.abs(Number(interval)-300)<1&&higherRows.length>=17'));
assert.ok(bodyRender.includes('const bodyPriceFit=bstLwRasterFitBodyPrice540(calibrationRows,groups)'));
assert.ok(bodyRender.includes('const mappedRows=bodyPriceFit.rows||calibrationRows'));
assert.ok(bodyRender.includes('const higherStructure=bstLwResolveHigher5mStructure540('));
assert.ok(bodyRender.includes('const higherStructureDraw=bodyPriceFit?bstLwDrawStructureSvg'));
assert.ok(bodyRender.includes('higherTimeframeLines:higherStructureDraw.lines'));
assert.ok(bridge.includes("bstLwRasterDrawBodyAligned540(req,root,best,items,interval,sourceInterval,'PRICE_TIME_ALIGNMENT_FAILED',bars)"),
 'pixel fallback must receive chart OHLC for verified 5m price projection');

const fiveMinuteBars=Array.from({length:30},(_,i)=>({t:i*300,o:100,h:102,l:89+i/3,c:101}));
const minuteChartBars=Array.from({length:151},(_,i)=>({t:i*60,o:100,h:102,l:98,c:101}));
const projected5m=fiveMinuteProjector(fiveMinuteBars,minuteChartBars);
assert.equal(projected5m.barCount,30);
assert.equal(projected5m.ready,true);
assert.equal(projected5m.resistance[0].time,minuteChartBars.at(-50).t);
assert.equal(projected5m.resistance.at(-1).time,9000);
assert.equal(projected5m.trendResistance[0].time,minuteChartBars.at(-50).t);
assert.equal(projected5m.trendResistance.at(-1).time,9000);
const fiveMinuteFallbackProjector=new Function('bstLwNormalizeBars','bstLwBuildStructureSeries','bstLwBarPivots','bstLwAtr540','bstLwBuildTrendContext540','bstLwStructureLevelsSummary540',
 bridge.slice(fiveMinuteStart,fiveMinuteEnd)+';return bstLwBuild5mStructureSeries540;')(
 rows=>(Array.isArray(rows)?rows:[]).filter(b=>b&&Number.isFinite(b.t)).sort((a,b)=>a.t-b.t),
 ()=>({meta:{}}),
 ()=>({highs:[
  {index:2,time:600,price:104.9,prominence:2},
  {index:13,time:3900,price:104.35,prominence:3}
 ],lows:[
  {index:4,time:1200,price:95.2,prominence:2},
  {index:15,time:4500,price:95.75,prominence:3}
 ]}),
 ()=>1,
 rows=>({ready:rows.length>=24,barCount:rows.length,direction:'FLAT'}),
 ()=>({resistance:null,support:null})
);
const fallback5mBars=Array.from({length:20},(_,i)=>({t:i*300,o:100,h:105-i*.05,l:95+i*.05,c:100}));
const fallback5m=fiveMinuteFallbackProjector(fallback5mBars,fallback5mBars);
assert.equal(fallback5m.barCount,20);
assert.ok(fallback5m.ready,'5m structure should render from 17 completed candles');
assert.ok(fallback5m.resistance.length>=2&&fallback5m.support.length>=2,'missing selected levels must fall back to real 5m swing extremes');
assert.ok(fallback5m.trendResistance.length>=2&&fallback5m.trendSupport.length>=2,'valid fallback 5m pivots remain visible');
assert.ok(fallback5m.meta.trendResistancePair.b.price<=fallback5m.meta.trendResistancePair.a.price,'5m resistance must not slope upward');
assert.ok(fallback5m.meta.trendSupportPair.b.price>=fallback5m.meta.trendSupportPair.a.price,'5m support must not slope downward');

const invalidFallbackProjector=new Function('bstLwNormalizeBars','bstLwBuildStructureSeries','bstLwBarPivots','bstLwAtr540','bstLwBuildTrendContext540','bstLwStructureLevelsSummary540',
 bridge.slice(fiveMinuteStart,fiveMinuteEnd)+';return bstLwBuild5mStructureSeries540;')(
 rows=>(Array.isArray(rows)?rows:[]).filter(b=>b&&Number.isFinite(b.t)).sort((a,b)=>a.t-b.t),
 ()=>({meta:{}}),
 ()=>({highs:[{index:2,time:600,price:104,prominence:2},{index:13,time:3900,price:105,prominence:3}],
      lows:[{index:4,time:1200,price:96,prominence:2},{index:15,time:4500,price:95,prominence:3}]}),
 ()=>1,
 rows=>({ready:rows.length>=24,barCount:rows.length,direction:'FLAT'}),
 ()=>({resistance:null,support:null})
);
const invalidFallbackBars=Array.from({length:20},(_,i)=>({t:i*300,o:100,h:104+i*.05,l:96-i*.05,c:100}));
const invalidFallback5m=invalidFallbackProjector(invalidFallbackBars,invalidFallbackBars);
assert.equal(invalidFallback5m.trendResistance.length,0,'upward resistance fallback is rejected');
assert.equal(invalidFallback5m.trendSupport.length,0,'downward support fallback is rejected');

const resolverStart=bridge.indexOf('function bstLwResolveHigher5mStructure540(');
const resolverEnd=bridge.indexOf('function bstLwRasterSymbolMatches',resolverStart);
assert.ok(resolverStart>=0&&resolverEnd>resolverStart);
const higherResolver=new Function('bstLwNormalizeBars','bstLwBuild5mStructureSeries540',
 bridge.slice(resolverStart,resolverEnd)+';return bstLwResolveHigher5mStructure540;')(
 rows=>(Array.isArray(rows)?rows:[]).slice(-50),
 (higher,chart)=>({trendResistance:[{time:1,value:10},{time:2,value:9}],trendSupport:[],resistance:[],support:[],barCount:higher.length,ready:true})
);
const sameFiveMinute=higherResolver(fiveMinuteBars,fiveMinuteBars,300);
assert.equal(sameFiveMinute.suppressed,'ACTIVE_CHART_ALREADY_5M');
assert.equal(sameFiveMinute.trendResistance.length,0,'5m chart has no duplicate 5m layer');
const oneMinuteWithFiveMinute=higherResolver(fiveMinuteBars,minuteChartBars,60);
assert.equal(oneMinuteWithFiveMinute.trendResistance.length,2,'1m chart retains separate 5m layer');

assert.ok(Math.abs(projected5m.trendResistance.at(-1).value-(114.8+(9000-1500)*(-.2)/900))<1e-9);
assert.equal(projected5m.support[0].time,minuteChartBars.at(-50).t);
assert.equal(projected5m.trendSupport[0].time,minuteChartBars.at(-50).t);
assert.equal(fiveMinuteProjector(fiveMinuteBars.slice(0,16),minuteChartBars).ready,false);


// Chart operations are routed only to the iframe owning the visible chart.
assert.ok(frameAgent.includes("const cmd=String(m.cmd||''),chartOwner=hasVisibleLightweightRoot532()"));
assert.ok(frameAgent.includes("if(cmd==='STUDY'){if(chartOwner)enqueueStudy"));

// Mobile Bubinga tab labels append payout text; only the leading symbol is used.
const tabHelperStart = aiPanel.indexOf('function nativeTabSymbol535(value){');
const tabHelperEnd = aiPanel.indexOf('function nativeChartHostEvidence535', tabHelperStart);
assert.ok(tabHelperStart >= 0 && tabHelperEnd > tabHelperStart);
const tabHelperSource = aiPanel.slice(tabHelperStart, tabHelperEnd);
const normalizeName = s => /^BIN\\s*IDX$/i.test(String(s).trim()) ? 'BIN IDX' : String(s).trim().toUpperCase();
const parseTab = new Function('currencyName430','allowed421',tabHelperSource+'; return nativeTabSymbol535;')(normalizeName,new Set(['BIN IDX','ASIA','LATAM','EUR/JPY','GBP/JPY']));
assert.equal(parseTab('BIN IDX 5秒以上 1.87'),'BIN IDX');
assert.equal(parseTab('LATAM 5秒以上 1.91'),'LATAM');
assert.equal(parseTab('GBP/JPY 5秒以上 1.87'),'GBP/JPY');

assert.equal(parseTab('unknown label 1.87'),'');

// Visual smoothing is geometric only: use shape-preserving cubic curves in both directions.
const smoothStart=bridge.indexOf('function bstLwSmoothPath539(points,maxGapPx=Infinity){');
const smoothEnd=bridge.indexOf('function bstLwRasterDraw(req,root',smoothStart);
assert.ok(smoothStart>=0&&smoothEnd>smoothStart,'monotone cubic SVG smoother must exist');
const smoothFn=new Function(bridge.slice(smoothStart,smoothEnd)+'; return bstLwSmoothPath539;')();
const smoothForward=smoothFn([{x:0,y:10},{x:10,y:18},{x:20,y:15},{x:30,y:26}],Infinity);
const smoothReverse=smoothFn([{x:30,y:26},{x:20,y:15},{x:10,y:18},{x:0,y:10}],Infinity);
assert.ok(smoothForward.includes('C')&&smoothReverse.includes('C'),'smooth path must use cubic curves for both band directions');
assert.ok(bridge.includes('bstLwSmoothPath539(pts,smoothGap)'),'OHLC indicator lines must use cubic smoothing');
assert.ok(bridge.includes('bstLwSmoothPath539(indicatorPaths.bbUpper,smoothGap)'),'Bollinger upper band fill must use the same smooth geometry');
assert.ok(bridge.includes('Date.now()-old.at<720'),'pixel candle cache must refresh within 720ms');
assert.ok(frameAgent.includes('now-lastLightweightAt540<650'),'unchanged/rapid overlay requests must be coalesced safely');
assert.ok(frameAgent.includes('payload.sourceBars.slice(-3)'),'fast overlay refresh key must include latest candle data');
assert.ok(aiPanel.includes('setInterval(()=>requestLightweightOverlayFast527(false),1000)'),'live indicator refresh must run at 1-second cadence');
assert.ok(aiPanel.includes('BubingaLivePreview.current(d,Date.now())'),'forming 1-minute candle must be used for low-latency right-edge updates');



 // Unverified pixel-only fallback code is intentionally removed.
 assert.equal(bridge.includes('function bstLwRasterDrawPixelIndicators'),false);
 assert.equal(bridge.includes('function bstLwPixelStructure'),false);
 assert.equal(bridge.includes('function bstLwVisibleMarkerIndex'),false);
 assert.equal(bridge.includes('bstLwRasterDrawPixelIndicators('),false);
 assert.equal(bridge.includes("selected=canvasCandidates.filter(x=>x.groups.length>=5)"),false);
 assert.ok(bridge.includes("reason:'PRICE_TIME_ALIGNMENT_FAILED'"),'misaligned overlays must fail closed');
 assert.ok(bridge.includes('bstLwRasterVerifyAxisFit540(rawAxis,canvas,bars,groups,quoteClose)'),'axis fit must be checked against actual candle bodies');
 assert.ok(bridge.includes("source:'PRICE_AXIS_LABELS_VERIFIED'"),'axis mapping must be independently verified');
 assert.ok(bridge.includes("data-bst488-calibrated-overlay"),'only current calibrated overlays may survive reinjection');

 // When strict OHLC/price-axis calibration is unavailable, draw from the
// actual visible candle bodies in the same canvas coordinate system.
assert.ok(bridge.includes('function bstLwRasterDrawBodyAligned540('),'visible candle aligned fallback must exist');
assert.ok(bridge.includes("canvasCandidates.filter(x=>x.bodyCount>=24&&x.bodyRatio>=.52)"),'fallback must require enough confidently detected candle bodies');
assert.ok(bridge.includes("bstLwRasterDrawBodyAligned540(req,root,best,items,interval,sourceInterval,'PRICE_TIME_ALIGNMENT_FAILED',bars)"),'failed strict alignment must try the visible candle coordinate fallback');
assert.ok(bridge.includes(".slice(0,6);"),'scan up to six canvas layers to find the real candle layer');
assert.ok(bridge.includes("mode:'VISIBLE_CANDLE_BODY_PIXEL_ALIGNED'"),'fallback must publish a distinct diagnostic mode');
assert.ok(bridge.includes("method:'VISIBLE_CANDLE_BODY_AFFINE'"),'fallback must identify its affine candle-coordinate projection');
assert.ok(bridge.includes("svg.setAttribute('data-bst489-candle-overlay','1')"),'the candle-aligned overlay must be tagged for cleanup/reposition');
const bodyCloseStart=bridge.indexOf('function bstLwPixelCloseFromCandle540(group){');
const bodyCloseEnd=bridge.indexOf('function bstLwRasterDrawBodyAligned540',bodyCloseStart);
assert.ok(bodyCloseStart>=0&&bodyCloseEnd>bodyCloseStart,'candle close pixel mapper must exist');
const bodyCloseFn=new Function(bridge.slice(bodyCloseStart,bodyCloseEnd)+'; return bstLwPixelCloseFromCandle540;')();
assert.equal(bodyCloseFn({bodyMode:'BODY',bodyDir:'HIGH',bodyY0:112,bodyY1:128}),112,'bull candle close is the upper body edge');
assert.equal(bodyCloseFn({bodyMode:'BODY',bodyDir:'LOW',bodyY0:212,bodyY1:229}),229,'bear candle close is the lower body edge');
assert.ok(Number.isNaN(bodyCloseFn({bodyMode:'WICK',bodyDir:'HIGH',y0:10,y1:30})),'ambiguous wick groups must be rejected');
const featureStart=bridge.indexOf('function bstLwIndicators(bars,endAt=null){');
const featureEnd=bridge.indexOf('function bstLwTime(value)',featureStart);
assert.ok(featureStart>=0&&featureEnd>featureStart,'EMA/BB-only calculation block must exist');
const featureBlock=bridge.slice(featureStart,featureEnd);
assert.equal(featureBlock.includes('stBull'),false,'unused SuperTrend overlay calculation is removed');
assert.equal(featureBlock.includes('zoneTop'),false,'unused Consolidation Zone overlay calculation is removed');
assert.equal(bridge.includes('bstLwResampleVideo'),false,'unused video overlay resampler is removed');
const defsStart=bridge.indexOf('const native=req?.nativeStudiesPresent||{},defs=[');
const defsEnd=bridge.indexOf(';\n      let indicatorPoints=0',defsStart);
assert.ok(defsStart>=0&&defsEnd>defsStart);
const defsBlock=bridge.slice(defsStart,defsEnd);
assert.equal(defsBlock.includes('stBull'),false,'chart line set is limited to EMA and BB');
assert.equal(defsBlock.includes('zoneTop'),false,'chart line set excludes consolidation zones');

assert.ok(bridge.includes('const prominenceFloor=Math.max(3,medianBody*.22);'),'structure pivots must tolerate small but visible swings');
assert.ok(bridge.includes("addFallbackPivots(structureGroups,pivotHigh,'y0','high')"),'resistance trend pivots must have a visible-candle fallback');
assert.ok(bridge.includes("addFallbackPivots(structureGroups,pivotLow,'y1','low')"),'support trend pivots must have a visible-candle fallback');
assert.ok(bridge.includes("||pivotHigh.slice().sort((a,b)=>a.y-b.y)[0]"),'resistance level must fall back to a visible confirmed high');
assert.ok(bridge.includes("||pivotLow.slice().sort((a,b)=>b.y-a.y)[0]"),'support level must fall back to a visible confirmed low');
assert.ok(bridge.includes('if(dx<minimumDx||Number(b.index)<=Number(a.index)||lastX<=Number(b.x))continue'),'pixel trend pairs must retain a minimum candle spacing and extend toward the latest candle');

// Exercise axis mapping verification with aligned and deliberately shifted data.
 const axisStart=bridge.indexOf('function bstLwRasterVerifyAxisFit540(');
 const axisEnd=bridge.indexOf('function bstLwRasterSvgEl',axisStart);
 assert.ok(axisStart>=0&&axisEnd>axisStart,'axis fit verifier must exist');
 const axisVerify=new Function(bridge.slice(axisStart,axisEnd)+'; return bstLwRasterVerifyAxisFit540;')();
 const axisBars=[],axisGroups=[],axisIntercept=3300,axisSlope=-3000;
 for(let i=0;i<12;i++){
   const o=1+i*.004,c=o+(i%2===0?.002:-.002),hi=Math.max(o,c)+.001,lo=Math.min(o,c)-.001;
   const bullish=c>=o,top=Math.max(o,c),bottom=Math.min(o,c);
   axisBars.push({t:1000+i*60,o,h:hi,l:lo,c});
   axisGroups.push({bodyMode:'BODY',bodyDir:bullish?'HIGH':'LOW',dir:bullish?'HIGH':'LOW',
     bodyY0:axisIntercept+axisSlope*top,bodyY1:axisIntercept+axisSlope*bottom});
 }
 const axisFit={start:0,end:11,intercept:axisIntercept,slope:axisSlope,median:1,mean:1,r2:.99,directionMatch:1};
 assert.ok(axisVerify(axisFit,{height:400},axisBars,axisGroups,axisBars.at(-1).c),'accurate axis mapping must pass');
 assert.equal(axisVerify({...axisFit,intercept:axisIntercept+300},{height:400},axisBars,axisGroups,axisBars.at(-1).c),null,'shifted axis mapping must be rejected');

 // During drag/pinch hide the raster layer; read canvas pixels once after release.
 const restoreStart=bridge.indexOf('function bstLwScheduleRestore540(root,reason=');
 const restoreEnd=bridge.indexOf('function bstLwObserveRoots540()',restoreStart);
 assert.ok(restoreStart>=0&&restoreEnd>restoreStart,'chart restore scheduler must exist');
 const restoreBlock=bridge.slice(restoreStart,restoreEnd);
 assert.ok(restoreBlock.includes('if(bstLwActiveGestures540.has(root))return;'));
 assert.ok(restoreBlock.includes('bstLwRasterPixelCache.delete(canvas)'));
 assert.ok(bridge.includes("document.addEventListener('pointerdown',bstLwRasterInvalidateFromEvent540"));
 assert.ok(bridge.includes("document.addEventListener('pointermove',bstLwRasterInvalidateFromEvent540"));
 assert.ok(bridge.includes("document.addEventListener('pointerup',bstLwRasterInvalidateFromEvent540"));
 assert.ok(bridge.includes("document.addEventListener('touchstart',bstLwRasterInvalidateFromEvent540"));
 assert.ok(bridge.includes("document.addEventListener('touchmove',bstLwRasterInvalidateFromEvent540"));
 assert.ok(bridge.includes("bstLwScheduleRestore540(root,'gesture-end',100,false)"));
 assert.ok(bridge.includes("bstLwScheduleRestore540(root,'wheel-zoom',135,true)"));
 assert.ok(bridge.includes('Never read the full canvas during a live drag'));

 // The active direction arrow is below the current candle for BUY and above for SELL.
 const pointStart=bridge.indexOf('function bst3321SignalPoint(s,tvBars,sourceBars){');
 const pointEnd=bridge.indexOf('async function bst31CreateSignal',pointStart);
 assert.ok(pointStart>=0&&pointEnd>pointStart);
 const pointBlock=bridge.slice(pointStart,pointEnd);
 assert.ok(pointBlock.includes("isBuy?q.l-pad:q.h+pad"),'BUY/HIGH must anchor below candle; SELL/LOW above candle');
 const createStart=bridge.indexOf('async function bst31CreateSignal(chart,s,pt=null){');
 const createEnd=bridge.indexOf('async function bst3324OwnedSignalExists',createStart);
 const createBlock=bridge.slice(createStart,createEnd);
 assert.ok(createBlock.includes("dir==='BUY'?p-gap:p+gap"),'signal caption must stay on the same side as the arrow');

 // The panel only emits a live arrow when the next-entry window and live candle are verified.
 const liveStart=aiPanel.indexOf('function nativeSignalPayload(displayDirection){');
 const liveEnd=aiPanel.indexOf('function nativeMonitorMarks527',liveStart);
 assert.ok(liveStart>=0&&liveEnd>liveStart);
 const liveBlock=aiPanel.slice(liveStart,liveEnd);
 assert.ok(liveBlock.includes('entryAt===currentStart'),'signal must be tied to the current entry candle');
 assert.ok(liveBlock.includes('now-currentStart<=windowMs'),'signal must be limited to the live entry window');
 assert.ok(liveBlock.includes('markerBar.t!==currentStart'),'signal must not use stale or unrelated candles');
 assert.ok(liveBlock.includes('current:true,result:\'PENDING\''),'current signal must use the unique live-marker slot');
 assert.ok(liveBlock.includes('BubingaLivePreview.current(d,now)'),'current signal needs a fresh live candle');
 assert.ok(aiPanel.includes('setInterval(()=>requestLiveSignalFast527(false),1000)'),'live signal eligibility must be reevaluated every second');


 // Currency-switch mask must always be released if post-mask setup diagnostics fail.
 const guardInitStart=currencySwitcher.indexOf('const guard=window.__b51Stealth.begin(');
 const guardInitEnd=currencySwitcher.indexOf('let failure=null,closed=true',guardInitStart);
 assert.ok(guardInitStart>=0&&guardInitEnd>guardInitStart,'transparent switch guard initialization must be bounded');
 const guardInit=currencySwitcher.slice(guardInitStart,guardInitEnd);
 assert.ok(guardInit.includes('let ctx=null;'),'switch setup must use an explicitly initialized transaction context');
 assert.ok(guardInit.includes('try{guard.dispose()}catch(cleanupError)'),'any setup failure after installing the mask must release it');
 assert.ok(guardInit.includes('catch(e){'),'post-mask setup must have a protected error path');
 // A temporary chart-root mismatch while switching currencies must not delete
 // all previously-owned chart series. Suspend them and restore after a match.
 assert.ok(bridge.includes('function bstLwSetOwnedVisible540(chart,visible){'),'owned chart series need reversible visibility suspension');
 const applyStart=bridge.indexOf('async function bstLwApply(req){');
 const noMatchStart=bridge.indexOf('if(!matched.length){',applyStart);
 const noMatchEnd=bridge.indexOf('const f=matched[0],chart=f.chart,root=f.root;',noMatchStart);
 assert.ok(applyStart>=0&&noMatchStart>applyStart&&noMatchEnd>noMatchStart);
 const noMatchBlock=bridge.slice(noMatchStart,noMatchEnd);
 assert.ok(noMatchBlock.includes('bstLwSetFoundOwnedVisible540(found,false)'),'switch transition must suspend old extension overlays');
 assert.equal(noMatchBlock.includes('bstLwClearOwned('),false,'temporary target mismatch must not destructively remove owned series');
 assert.ok(bridge.includes("reason:'SOURCE_BARS_TEMPORARILY_EMPTY'"),'temporary empty OHLC must preserve owned series');
 assert.ok(bridge.includes("reason:'BARS_TEMPORARILY_INSUFFICIENT'"),'briefly incomplete OHLC must preserve owned series');
 assert.ok(bridge.includes('bstLwSetOwnedVisible540(chart,true);'),'verified replacement chart must restore its owned indicators');


 // Legacy indicator-menu cleanup must never hide arbitrary ancestors. The
 // previous search-input walk could reach the entire chart host and blank
 // Bubinga after a currency switch.
 const dismissStart=bridge.indexOf('function bstMenuDismiss778(){');
 const dismissEnd=bridge.indexOf('function bstMenuSetSearch778',dismissStart);
 assert.ok(dismissStart>=0&&dismissEnd>dismissStart,'menu dismiss routine must exist');
 const dismissBlock=bridge.slice(dismissStart,dismissEnd);
 assert.ok(dismissBlock.includes("method:'NO_MENU_DOM_MUTATION'"),'legacy menu dismissal must be inert');
 assert.equal(dismissBlock.includes("style.setProperty('display'"),false,'must not set display:none on picker ancestors');
 assert.equal(dismissBlock.includes("style.setProperty('visibility'"),false,'must not hide chart or terminal ancestors');
 assert.equal(dismissBlock.includes("setAttribute('aria-hidden'"),false,'must not aria-hide arbitrary page containers');
 assert.equal(dismissBlock.includes("new KeyboardEvent('keydown'"),false,'study refresh must not dispatch Escape into the broker page');

console.log('native_study_api: all tests passed');


// All visible chart indicators are rendered on a maximum 50-candle window.
// Their EMA/BB calculations retain the complete warm-up history.
const indicatorWindowStart=bridge.indexOf('function bstLwIndicators(bars,endAt=null){');
const indicatorWindowEnd=bridge.indexOf('function bstLwTime(',indicatorWindowStart);
assert.ok(indicatorWindowStart>=0&&indicatorWindowEnd>indicatorWindowStart,'50-candle indicator builder must exist');
const indicatorWindowFn=new Function(bridge.slice(indicatorWindowStart,indicatorWindowEnd)+';return bstLwIndicators;')();
const indicatorWindowBars=Array.from({length:120},(_,i)=>({
  t:1700000000+i*60,o:100+i*.07,h:100+i*.07+.12,l:100+i*.07-.12,c:100+i*.07+.03
}));
const indicatorWindowResult=indicatorWindowFn(indicatorWindowBars);
for(const key of ['ema9','ema20','bbUpper','bbMid','bbLower']){
  assert.equal(indicatorWindowResult[key].length,50,key+' must render no more than 50 candle points');
  assert.equal(indicatorWindowResult[key][0].time,indicatorWindowBars[70].t,key+' must start at the 50th-from-last candle');
  assert.equal(indicatorWindowResult[key].at(-1).time,indicatorWindowBars.at(-1).t,key+' must reach the latest candle');
}
const historicalIndicatorResult=indicatorWindowFn(indicatorWindowBars,89);
for(const key of ['ema9','ema20','bbUpper','bbMid','bbLower']){
  assert.equal(historicalIndicatorResult[key].length,50,key+' historical viewport must also be capped at 50 points');
  assert.equal(historicalIndicatorResult[key][0].time,indicatorWindowBars[40].t,key+' historical viewport must begin 50 candles before its end');
  assert.equal(historicalIndicatorResult[key].at(-1).time,indicatorWindowBars[89].t);
}
const shortIndicatorResult=indicatorWindowFn(indicatorWindowBars.slice(0,30));
assert.equal(shortIndicatorResult.ema9.length,22,'EMA9 keeps its 9-candle warm-up on a shorter history');
assert.equal(shortIndicatorResult.ema20.length,11,'EMA20 keeps its 20-candle warm-up on a shorter history');
assert.equal(shortIndicatorResult.bbUpper.length,11,'Bollinger Bands keep their 20-candle warm-up on a shorter history');
assert.ok(bridge.includes('const indicatorStart=Math.max(0,closePoints.length-50)'),'pixel fallback EMA/BB lines must be limited to the last 50 visible candles');
assert.ok(bridge.includes('const structureGroups=groups.slice(-50)'),'pixel fallback structure lines must use the same 50-candle display window');
assert.ok(bridge.includes('const displayStart=Math.max(fit.start,fit.end-49)'),'calibrated raster fallback must use the latest 50 displayed candles');
assert.ok(bridge.includes('features=bstLwIndicators(bars,fit.end)'),'historical raster windows must calculate indicators through their own end candle');
assert.ok(bridge.includes('const source=bstLwNormalizeBars(Array.isArray(higherBars)?higherBars:[]).slice(-50)'),'5m structure calculations must use only their latest 50 completed bars');
assert.ok(bridge.includes('const target=bstLwNormalizeBars(Array.isArray(chartBars)?chartBars:[]).slice(-50)'),'5m structure projections must span only 50 active-chart candles');
const longFiveMinuteSource=Array.from({length:90},(_,i)=>({t:i*300,o:100+i*.05,h:102+i*.05,l:98+i*.05,c:100+i*.05}));
const longFiveMinuteTarget=Array.from({length:120},(_,i)=>({t:i*60,o:100+i*.03,h:101+i*.03,l:99+i*.03,c:100+i*.03}));
const longFiveMinuteProjection=fiveMinuteProjector(longFiveMinuteSource,longFiveMinuteTarget);
assert.equal(longFiveMinuteProjection.barCount,50,'5m structure calculation input must be capped at 50 bars');
for(const key of ['trendResistance','trendSupport','resistance','support']){
  assert.ok(longFiveMinuteProjection[key].length<=50,key+' 5m projection must contain no more than 50 active-chart points');
  assert.ok(longFiveMinuteProjection[key].every(q=>q.time>=longFiveMinuteTarget[70].t),key+' 5m projection must start within the latest 50 active-chart candles');
}



// 1m trend lines must follow market structure and be projected to the latest candle.
const currentBuilderStart=bridge.indexOf('function bstLwBuildStructureSeries(bars,minBars=30){');
const currentBuilderEnd=bridge.indexOf('function bstLwBuild5mStructureSeries540(',currentBuilderStart);
const currentBuilderCode=bridge.slice(currentBuilderStart,currentBuilderEnd);
const currentBuilderFn=new Function(
 'bstLwBarPivots','bstLwAtr540','bstLwStructureLevelInfo540','bstLwBuildTrendContext540',
 currentBuilderCode+';return bstLwBuildStructureSeries;'
)(
 ()=>({
  highs:[8,23,38].map(i=>({index:i,time:i*60,price:110-i*.1,prominence:2})),
  lows:[8,23,38].map(i=>({index:i,time:i*60,price:90+i*.1,prominence:2}))
 }),
 ()=>1,()=>null,
 rows=>({ready:rows.length>=24,barCount:rows.length,direction:'FLAT'})
);
const syntheticMinuteBars=Array.from({length:50},(_,i)=>({
 t:i*60,o:100,h:110-i*.1-.2,l:90+i*.1+.2,c:100
}));
for(const i of [8,23,38]){
 syntheticMinuteBars[i].h=110-i*.1;
 syntheticMinuteBars[i].l=90+i*.1;
}
const validMinuteStructure=currentBuilderFn(syntheticMinuteBars);
assert.ok(validMinuteStructure.meta.trendResistancePair,'1m resistance trendline should be found from falling pivot highs');
assert.ok(validMinuteStructure.meta.trendSupportPair,'1m support trendline should be found from rising pivot lows');
assert.ok(validMinuteStructure.meta.trendResistancePair.b.price<validMinuteStructure.meta.trendResistancePair.a.price,
 '1m resistance trendline must not slope upward');
assert.ok(validMinuteStructure.meta.trendSupportPair.b.price>validMinuteStructure.meta.trendSupportPair.a.price,
 '1m support trendline must not slope downward');
const brokenMinuteBars=syntheticMinuteBars.map(b=>({...b}));
for(let i=44;i<50;i++)brokenMinuteBars[i].h=116;
assert.equal(currentBuilderFn(brokenMinuteBars).trendResistance.length,0,
 '1m resistance line must disappear after repeated candle highs break above it');

const pixelTrendStart=bridge.indexOf('function bstLwChoosePixelTrendPair540(');
const pixelTrendEnd=bridge.indexOf('function bstLwRasterDrawBodyAligned540(',pixelTrendStart);
assert.ok(pixelTrendStart>=0&&pixelTrendEnd>pixelTrendStart,'pixel trendline selector must exist');
const pixelTrendFn=new Function(bridge.slice(pixelTrendStart,pixelTrendEnd)+';return bstLwChoosePixelTrendPair540;')();
const pixelTrendGroups=Array.from({length:50},(_,i)=>({
 x:i*10,highY:20+i*.5+3,lowY:160-i*.5-3
}));
const pixelHighPivots=[10,25,40].map(i=>({x:i*10,y:20+i*.5,prominence:8,index:i}));
const pixelLowPivots=[10,25,40].map(i=>({x:i*10,y:160-i*.5,prominence:8,index:i}));
const selectedPixelHigh=pixelTrendFn(pixelHighPivots,pixelTrendGroups,'high',3,16);
const selectedPixelLow=pixelTrendFn(pixelLowPivots,pixelTrendGroups,'low',3,16);
assert.equal(selectedPixelHigh.length,2,'pixel resistance trendline should be selected');
assert.equal(selectedPixelLow.length,2,'pixel support trendline should be selected');
assert.equal(selectedPixelHigh[1].x,pixelTrendGroups.at(-1).x,'pixel resistance line must extend to latest candle');
assert.equal(selectedPixelLow[1].x,pixelTrendGroups.at(-1).x,'pixel support line must extend to latest candle');
assert.ok(selectedPixelHigh[1].y>selectedPixelHigh[0].y,'pixel resistance line must slope down in price coordinates');
assert.ok(selectedPixelLow[1].y<selectedPixelLow[0].y,'pixel support line must slope up in price coordinates');
const wrongPixelHigh=pixelHighPivots.map(p=>({...p,y:p.y-(p.index-10)*.8}));
assert.equal(pixelTrendFn(wrongPixelHigh,pixelTrendGroups,'high',3,16).length,0,'pixel resistance must reject upward-sloping highs');
const brokenPixelGroups=pixelTrendGroups.map((g,i)=>i>=45?{...g,highY:0}:g);
assert.equal(pixelTrendFn(pixelHighPivots,brokenPixelGroups,'high',3,16).length,0,'pixel resistance must reject repeated breaks above its projected line');
assert.ok(bridge.includes("bstLwChoosePixelTrendPair540(pivotHigh,trendGroups,'high'"));
assert.ok(bridge.includes("bstLwChoosePixelTrendPair540(pivotLow,trendGroups,'low'"));
assert.ok(bridge.includes('const structureIndex=new Map(barsWindow.map((bar,i)=>[bar.t,i+displayStart]))'),
 'OHLC pixel trendline must map series points by candle time');
