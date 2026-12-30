'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const bridge = fs.readFileSync(require.resolve('../native_bridge_v31.js'), 'utf8');
const panel = fs.readFileSync(require.resolve('../signal_monitor_panel.js'), 'utf8');
const aiPanel = fs.readFileSync(require.resolve('../ai_panel.js'), 'utf8');
const frameAgent = fs.readFileSync(require.resolve('../tv_frame_agent.js'), 'utf8');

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
assert.ok(panel.includes("const VERSION = '4.8.7'"));
assert.ok(aiPanel.includes('AI詳細 4.8.7'));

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
const smoothEnd=bridge.indexOf('function bstLwVisibleMarkerIndex',smoothStart);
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



 // Chart pan/zoom must invalidate and reproject the overlay during the gesture.
 const restoreStart=bridge.indexOf('function bstLwScheduleRestore540(root,reason=');
 const restoreEnd=bridge.indexOf('function bstLwObserveRoots540()',restoreStart);
 assert.ok(restoreStart>=0&&restoreEnd>restoreStart,'chart restore scheduler must exist');
 const restoreBlock=bridge.slice(restoreStart,restoreEnd);
 assert.ok(restoreBlock.includes('if(bstLwResizeTimer540)return;'),'gesture redraw must be throttled, not debounced until gesture ends');
 assert.ok(restoreBlock.includes('?72:110'),'gesture redraw target is under 100ms');
 assert.ok(bridge.includes("document.addEventListener('pointermove',bstLwRasterInvalidateFromEvent540"),'mouse/touch drag motion must invalidate chart overlay');
 assert.ok(bridge.includes("document.addEventListener('touchmove',bstLwRasterInvalidateFromEvent540"),'touch pan/pinch must invalidate chart overlay');
 assert.ok(bridge.includes("document.addEventListener('wheel',bstLwRasterInvalidateFromEvent540"),'wheel zoom must invalidate chart overlay');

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

console.log('native_study_api: all tests passed');
