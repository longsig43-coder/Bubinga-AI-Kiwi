'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const bridge = fs.readFileSync(require.resolve('../native_bridge_v31.js'), 'utf8');
const panel = fs.readFileSync(require.resolve('../signal_monitor_panel.js'), 'utf8');
const aiPanel = fs.readFileSync(require.resolve('../ai_panel.js'), 'utf8');
const frameAgent = fs.readFileSync(require.resolve('../tv_frame_agent.js'), 'utf8');

assert.match(bridge, /chart\.createStudy\(name,false,false,candidate,overrides\|\|\{\}\)/,
  'native studies must be created through the chart study API');
assert.match(bridge, /createOne\(chart,nm,\{length:len\},ov\)/,
  'EMA 9/20 must use the documented named length input');
assert.match(bridge, /getStudyInputs\('Bollinger Bands'\)/,
  'BB settings must be derived from the actual built-in study input schema');
assert.match(bridge, /inputMode:'named-object'/,
  'named input object must be the preferred API path');
assert.match(bridge, /how:'study-list'/,
  'native EMA/BB study creation must be read-back verified');
assert.doesNotMatch(bridge, /createOne\(chart,nm,\[len,'close',0\]/,
  'legacy incorrect EMA positional input must not return');
assert.match(panel, /const VERSION = '4.8.2'/,
  'integrated panel version must match the extension package');

assert.match(bridge, /bstNativeMenuAdd778/,
  'standard Bubinga indicator menu fallback must exist');
assert.match(bridge, /function bstMenuConceal778\(menu\)/,
  'Bubinga indicator drawer must be concealed while native studies are selected');
assert.match(bridge, /setProperty\('filter','opacity\(0\)'/,
  'native indicator drawer must remain measurable but visually hidden');
assert.match(bridge, /menu\.input\?\.blur\(\)/,
  'mobile indicator search must be blurred to avoid opening the on-screen keyboard');
assert.match(bridge, /action==='all'\?\['ma','bb'\]/,
  'automatic native additions must be limited to EMA and Bollinger Bands');
assert.match(bridge, /BUBINGA_STANDARD_MENU/,
  'menu fallback results must be tagged as standard Bubinga indicators');
assert.match(bridge, /スクリプト名/,
  'fallback must bind to Bubinga indicator search UI');
assert.match(bridge, /getAttribute\?\.\('placeholder'\)/,
  'indicator drawer must be discovered through the search input placeholder');
assert.match(bridge, /bstMenuWait778\(\[180,300,450,650,850,1000,1000\]\[attempt\]\)/,
  'mobile indicator drawer opening must wait for the UI transition');
assert.match(bridge, /bstMenuIndicatorElements778/,
  'indicator button must be detected by a dedicated safe matcher');
assert.match(bridge, /保存\|レイアウト\|layout\|save\|settings\|設定/,
  'Save/Layout toolbar controls must be excluded from indicator clicks');
assert.match(bridge, /MENU_HOST_TARGET_UNVERIFIED/,
  'menu fallback must refuse an unverified or ambiguous chart target');
assert.match(bridge, /Number\(hostProof\.rootCount\)===1\|\|hostProof\.observedMatch===true\|\|\(hostProof\.activeTabUnique===true&&Number\(hostProof\.rootCount\)>=1\)/, 'fresh exact-symbol native chart evidence must be accepted when mobile exposes multiple chart roots');
assert.match(bridge, /if\(!removingEarly\)\{/,
  'chart-owning iframe must be allowed to operate the Bubinga indicator menu');
assert.doesNotMatch(bridge, /if\(!removingEarly&&window\.top===window\)\{/,
  'menu fallback must not be restricted to the top document when the chart is inside an iframe');
assert.match(aiPanel, /Bubinga標準メニュー追加失敗：/,
  'AI panel must show a failed standard menu attempt');
assert.match(frameAgent, /const cmd=String\(m\.cmd\|\|''\),chartOwner=hasVisibleLightweightRoot532\(\)/,
  'chart-frame commands must detect the actual visible Lightweight Charts owner');
assert.match(frameAgent, /if\(cmd==='STUDY'\)\{if\(chartOwner\)enqueueStudy/,
  'study injection must run only in the frame owning the actual chart');
assert.match(frameAgent, /if\(cmd==='LINES'\)\{if\(chartOwner\)/,
  'chart lines must not be attempted in unrelated nested frames');
assert.match(frameAgent, /if\(cmd==='SIGNAL'\)\{if\(chartOwner\)/,
  'signal drawing must not be attempted in unrelated nested frames');
assert.match(aiPanel, /observedMatch=!!\(observed\?\.row\?\.ok===true&&currencyName430\(observed\.symbol\)===wanted/, 'fresh matching chart reports must verify the active mobile chart when host tab DOM metadata is missing');
assert.match(aiPanel, /visibleRoots=\(doc,depth=0\)/, 'active chart tab and visible chart roots must be scanned across same-origin iframe documents');
assert.match(aiPanel, /uniqueActive=normalizedActive\.length===1&&matches\.length===1&&activeDocs>=1/, 'exactly one active asset tab must be verified before standard study insertion');
const tabHelperStart=aiPanel.indexOf('function nativeTabSymbol535(value){');
const tabHelperEnd=aiPanel.indexOf('function nativeChartHostEvidence535',tabHelperStart);
assert.ok(tabHelperStart>=0&&tabHelperEnd>tabHelperStart,'mobile active-tab symbol parser must exist');
const tabHelperSource=aiPanel.slice(tabHelperStart,tabHelperEnd);
const normalizeName = s => /^BIN\\s*IDX$/i.test(String(s).trim()) ? 'BIN IDX' : String(s).trim().toUpperCase();
const parseTab = new Function('currencyName430','allowed421',tabHelperSource+'; return nativeTabSymbol535;')(normalizeName,new Set(['BIN IDX','ASIA','LATAM','EUR/JPY','GBP/JPY']));
assert.equal(parseTab('BIN IDX 5秒以上 1.87'),'BIN IDX','BIN IDX tab text must ignore payout suffix');
assert.equal(parseTab('LATAM 5秒以上 1.91'),'LATAM','LATAM tab text must ignore payout suffix');
assert.equal(parseTab('GBP/JPY 5秒以上 1.87'),'GBP/JPY','FX pair tab text must ignore payout suffix');
assert.equal(parseTab('unknown label 1.87'),'','unrecognized tab labels must not be accepted as assets');

assert.match(panel, /const ind=tv\|\|lw;/,
  'native indicator failure must not be hidden by the lightweight fallback status');
assert.match(aiPanel, /Bubinga標準メニュー選択済み：/,
  'AI panel must distinguish successful menu selections from failures');

console.log('native_study_api: all tests passed');
