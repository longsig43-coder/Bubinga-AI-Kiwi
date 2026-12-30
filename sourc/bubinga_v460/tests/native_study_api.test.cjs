'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const bridge = fs.readFileSync(require.resolve('../native_bridge_v31.js'), 'utf8');
const panel = fs.readFileSync(require.resolve('../signal_monitor_panel.js'), 'utf8');
const aiPanel = fs.readFileSync(require.resolve('../ai_panel.js'), 'utf8');
const frameAgent = fs.readFileSync(require.resolve('../tv_frame_agent.js'), 'utf8');

// Native chart API path: study creation uses named inputs and reads back the study.
assert.match(bridge, /chart\\.createStudy\\(name,false,false,candidate,overrides\\|\\|\\{\\}\\)/);
assert.match(bridge, /createOne\\(chart,nm,\\{length:len\\},ov\\)/);
assert.match(bridge, /getStudyInputs\\('Bollinger Bands'\\)/);
assert.match(bridge, /inputMode:'named-object'/);
assert.match(bridge, /how:'study-list'/);
assert.equal(bridge.includes("createOne(chart,nm,[len,'close',0]"), false);

// The visible Bubinga picker must never be opened by an automatic sync.
const openStart = bridge.indexOf('async function bstMenuOpen778(){');
const openEnd = bridge.indexOf('function bstMenuDismiss778()', openStart);
assert.ok(openStart >= 0 && openEnd > openStart);
assert.doesNotMatch(bridge.slice(openStart, openEnd), /bstMenuClickIndicator778|\.click\\(/);
assert.match(bridge, /reason:'NATIVE_API_UNAVAILABLE_MENU_SUPPRESSED'/);
assert.match(bridge, /method:'MENU_SUPPRESSED'/);
assert.match(bridge, /bstMenuDismiss778\\(\\);/);
const fallbackStart = bridge.indexOf('async function bstNativeMenuAddOne778');
const fallbackEnd = bridge.indexOf("document.addEventListener('bst-native-request-204'", fallbackStart);
assert.ok(fallbackStart >= 0 && fallbackEnd > fallbackStart);
assert.doesNotMatch(bridge.slice(fallbackStart, fallbackEnd), /bstMenuOpen778\\(\\)|bstMenuClickResult778\\(/);

// Only EMA and Bollinger Bands are part of the normal automatic set.
// Remove RSI and Stochastic studies left by older builds.
assert.match(bridge, /const groups=action==='all'\\?\\['ma','bb'\\]:\\[action\\];/);
assert.match(bridge, /if\\(action==='all'\\)\\{\\s*try\\{await removeKinds\\(f\\.c,'rsi'\\)\\}catch\\(_\\)\\{\\}\\s*try\\{await removeKinds\\(f\\.c,'stoch'\\)\\}/);
assert.match(panel, /const VERSION = '4\\.8\\.4'/);
assert.match(aiPanel, /AI詳細 4\\.8\\.4/);

// Chart work is routed only to the iframe that owns the visible chart.
assert.match(frameAgent, /const cmd=String\\(m\\.cmd\\|\\|''\\),chartOwner=hasVisibleLightweightRoot532\\(\\)/);
assert.match(frameAgent, /if\\(cmd==='STUDY'\\)\\{if\\(chartOwner\\)enqueueStudy/);

// Mobile tab text includes payout suffixes; extract only the instrument token.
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

console.log('native_study_api: all tests passed');
