'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const bridge = fs.readFileSync(require.resolve('../native_bridge_v31.js'), 'utf8');
const panel = fs.readFileSync(require.resolve('../signal_monitor_panel.js'), 'utf8');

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
assert.match(panel, /const VERSION = '4\.7\.3'/,
  'integrated panel version must match the extension package');

console.log('native_study_api: all tests passed');
