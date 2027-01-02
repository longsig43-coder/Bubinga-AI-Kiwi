/* Bubinga Signal Desk + Integrated Currency Switcher v4.12.38 */
(function (g) {
  'use strict';
  if (typeof document === 'undefined' || window.top !== window || g.BAI_SIGNAL_MONITOR ||
      document.getElementById('bai-app') || !g.BubingaSignalMonitor) return;

  const VERSION = '4.12.38';
  const STORAGE_KEY = 'bai_signal_monitor_v1';
  const OTC_KEY = 'bai_allow_otc_broker_429';
  const SYMBOLS = ['GBP/JPY', 'USD/JPY', 'EUR/USD', 'EUR/JPY', 'AUD/JPY', 'LATAM', 'BIN IDX', 'ASIA'];
  const ALL_PAIRS = ['LATAM', 'BIN IDX', 'ASIA', 'GBP/JPY', 'USD/JPY', 'EUR/USD', 'EUR/JPY', 'AUD/JPY', 'AUD/USD', 'GBP/USD', 'USD/CAD', 'USD/CHF', 'NZD/USD'];
  const ANALYSIS_SET = new Set(SYMBOLS);
  // Keep the three Bubinga index assets visible even when the strong-only filter is enabled.
  const CORE_INDEX_SYMBOLS = new Set(['LATAM', 'BIN IDX', 'ASIA']);

  const engine = g.BubingaSignalMonitor.create({now: Date.now(), maxRecords: 1000});
  const host = document.createElement('div');
  host.id = 'bai-signal-monitor-host';
  document.documentElement.appendChild(host);
  const view = host.attachShadow({mode: 'closed'});

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const canonical = value => {
    const s = String(value ?? '').normalize('NFKC').trim().toUpperCase().replace(/\s+/g, ' ').replace(/\s*\(OTC\)$/, ' OTC');
    return /^BIN\s*IDX$/.test(s) ? 'BIN IDX' : s;
  };

  const ui = {
    open: true, collapsed: false, enabled: true, tab: 'watch', strongOnly: false,
    showExtraPairs: false,
    historySymbol: '', historyHorizon: '', historyLimit: 20,
    x: null, y: null, width: 420, height: 680, sizeStep: 1
  };

  let context = null, references = [], actions = {}, restored = false, saveTimer = null;
  let storageStatus = '読込中', lastError = '', clearArmed = false, drag = null;
  let saveInFlight = false, savePending = false, writeBlocked = false;
  let lastRowsHTML = '', lastExtraHTML = '', lastHistoryHTML = '', lastDetailHTML = '', lastStatsHTML = '';
  let latestState = null, latestAiSummary = null, latestNativeChartStatus = null;
  const latestNativeChartStatuses = Object.create(null);

  // Currency switcher state
  let currencyService = null, currencyState = null, currencyPending = false;
  let currencyNotice = '', currencyNoticeError = false, lastCurrencyFailure = null;
  let otcTouched = false;
  const currencyBusy = () => currencyPending || !!currencyState?.busy;

  view.innerHTML = `<style>
  :host{all:initial;font:14px/1.5 system-ui,-apple-system,"Noto Sans JP",sans-serif;color:#ecf3fc;color-scheme:dark}
  *,*::before,*::after{box-sizing:border-box}
  button,input,select{font:inherit}
  button,select{min-height:40px;border:1px solid #34475d;border-radius:10px;background:#152436;color:#ecf3fc;padding:7px 10px}
  button{cursor:pointer;touch-action:manipulation}
  button:hover:not(:disabled){background:#20354b}
  button:focus-visible,select:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:3px solid #73e7cb;outline-offset:2px}
  button:disabled{cursor:default;opacity:.5}
  button[aria-selected=true],button[aria-pressed=true]{border-color:#62d8bc;background:#183c39;color:#a9ffe8}
  select{width:100%;min-width:0}
  .hidden,[hidden]{display:none!important}
  .launch{position:fixed;right:8px;bottom:8px;z-index:2147483647;background:#133c37;border-color:#428b7e;box-shadow:0 5px 20px #0009;font-size:12px;font-weight:750;padding:8px 12px}
  .launch .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#7cd8be;margin-right:6px}
  .launch.paused .dot{background:#e8bd72}
  .desk{position:fixed;right:8px;bottom:8px;width:420px;min-width:270px;min-height:320px;max-width:calc(100vw - 16px);max-height:calc(100vh - 20px);z-index:2147483647;border:1px solid #3b596f;border-radius:16px;overflow:hidden;background:#0b1521;box-shadow:0 16px 55px #000b;display:flex;flex-direction:column;isolation:isolate}
  header{display:flex;gap:5px;align-items:center;padding:7px 8px;border-bottom:1px solid #2a3a4f;background:#111f2e;flex:none}
  #drag{flex:1;min-width:0;padding:2px 5px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;font-weight:750}
  #drag:active{cursor:grabbing}
  #drag{white-space:nowrap;overflow:hidden}#drag>small{display:none!important}#drag>span{font-size:13px}
  #drag small{display:block;letter-spacing:.1em;font-size:9px;color:#9aaec4;font-weight:500}
  #drag span{font-size:15px}
  header button{padding:4px 9px;min-width:36px;min-height:36px;background:#17293b}
  header .sizeBtn{min-width:34px;padding:4px 5px;font-size:12px;font-weight:800}
  .body{flex:1 1 auto;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:10px;min-height:0}
  .tabs{display:flex;gap:4px;padding:6px 8px;background:#101c2a;flex:none;border-bottom:1px solid #203244}
  .tabs button{flex:1;font-size:11px;padding:5px 4px;min-height:36px}
  .muted{font-size:11px;color:#a7b9cb}
  .row{display:flex;gap:6px;align-items:center}
  .row>*{min-width:0}
  .spread{justify-content:space-between}
  .topline{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;padding:8px 10px;border-radius:11px;background:#102235;border:1px solid #263f56}
  .timer{font:800 30px/1.1 ui-monospace,SFMono-Regular,monospace;letter-spacing:-.05em;color:#eff8ff}
  .winBadge{display:inline-block;margin-top:3px;padding:2px 7px;border-radius:6px;font-size:10px;font-weight:800}
  .winBadge.open{background:#154938;color:#83f5c8;border:1px solid #3ea884}
  .winBadge.wait{background:#233244;color:#b8cbe0;border:1px solid #3c526b}
  .cycleTrack{height:5px;width:100%;margin-top:5px;border-radius:99px;background:#26394b;overflow:hidden;position:relative}
  .cycleTrack:before{content:'';position:absolute;left:0;top:0;bottom:0;width:16.6667%;background:#28694f;opacity:.9}
  .cycleTrack>i{display:block;position:relative;height:100%;width:0;background:#e4bd72;border-radius:99px;transition:width .18s linear}
  .cycleTrack.open>i{background:#78edbd}
  .decisionGuide{border:2px solid #705e3f;border-radius:12px;padding:10px 11px;margin:0 0 9px;background:#292315}
  .decisionGuide.ENTRY{border-color:#49c99a;background:#10382d}
  .decisionGuide.CANDIDATE{border-color:#c49b51;background:#302817}
  .decisionGuide.WAIT{border-color:#60758a;background:#172637}
  .decisionGuide .guideTitle{display:block;font-size:17px;line-height:1.3;font-weight:900}
  .decisionGuide .guideBody{display:block;font-size:11px;line-height:1.5;color:#d2deea;margin-top:4px}
  .decisionGuide.ENTRY .guideTitle{color:#83f5c8}
  .decisionGuide.CANDIDATE .guideTitle{color:#ffda91}
  .decisionGuide.WAIT .guideTitle{color:#e0eaf4}
  .miniCount{display:flex;gap:5px}
  .miniCount div{min-width:46px;text-align:center;border:1px solid #263d51;border-radius:9px;padding:4px 6px;background:#122438}
  .miniCount small{display:block;font-size:9px;color:#a2b6ca}
  .miniCount b{font-size:18px}
  .miniCount .green{color:#6ee8bd}
  .miniCount .amber{color:#efc47c}
  .brokerBar{padding:8px 10px;border-radius:10px;background:#12283c;border:1px solid #335570;margin-bottom:8px}
  .brokerActual{font-size:13px;font-weight:800;color:#b8ffe4;overflow-wrap:anywhere}
  .brokerActual.unknown{color:#ffe0a1}
  .brokerStatus{font-size:11px;color:#bfd2e4;margin-top:2px;overflow-wrap:anywhere}
  .brokerNotice{font-size:11px;color:#9df5d3;margin-top:3px;overflow-wrap:anywhere}
  .brokerNotice.error{color:#ffb9ad}
  .period{display:flex;gap:5px;margin:7px 0}
  .period button{flex:1;min-height:38px;font-size:12px;padding:4px}
  .current{border:1px solid #355067;border-radius:12px;padding:10px;background:#102235;margin:8px 0}
  .current.HIGH{border-color:#338c71;background:#102e29}
  .current.LOW{border-color:#a05069;background:#321c29}
  .current.HOLD,.current.BASELINE{border-color:#705e3f}
  .phase{display:inline-flex;gap:4px;border-radius:6px;background:#ffffff0b;border:1px solid #ffffff22;padding:2px 6px;font-size:10px;font-weight:800}
  .phase.ENTRY{color:#8af6ce}
  .phase.STANDBY{color:#f8d491}
  .phase.HOLD,.phase.BASELINE,.phase.PAUSED{color:#ebc78e}
  .direction{font-size:25px;line-height:1.25;font-weight:850;margin:5px 0}
  .HIGH{color:#6ee8bd}
  .LOW{color:#ff90aa}
  .WAIT{color:#d4dfeb}
  .reason{font-size:12px;line-height:1.5;color:#c2d1df;overflow-wrap:anywhere;margin:4px 0}
  .pill{font-size:10px;white-space:nowrap;border-radius:5px;padding:2px 5px;background:#ffffff0b;color:#cbd8e5}
  .strong{color:#ffe4a2;border:1px solid #d4a64a;background:#3b3119;font-weight:800}.medium{color:#9ff7db;border:1px solid #3c8c74;background:#163830;font-weight:800}.pctBadge{color:#e6f4ff;border:1px solid #486c8c;background:#1a3147;font-weight:800}
  .currentTimes{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:6px;border-top:1px solid #ffffff15}
  .currentTimes span{display:block;font-size:10px;color:#9fb4c9}
  .currentTimes b{font-size:12px;font-variant-numeric:tabular-nums;color:#ecf3fc}
  .controls{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}
  .controls button{flex:1;font-size:11px;min-width:85px;min-height:36px;padding:5px 6px}
  .controls .quietBtn{background:#102030}
  #cancelBroker{background:#6b3544;border-color:#d88e9e}
  .line{height:1px;background:#28394b;margin:10px 0}
  h2{font-size:13px;color:#d9e6f3;margin:10px 0 5px}
  p{margin:5px 0}
  label.check{display:inline-flex;align-items:center;gap:5px;min-height:36px;font-size:12px;color:#cfdeea}
  input[type=checkbox]{width:17px;height:17px;accent-color:#69d7b8}
  /* Unified Currency + Trade Timing Cards */
  .assets{display:grid;gap:6px;max-height:46vh;overflow-y:auto;overscroll-behavior:contain;padding-right:2px}
  .asset{width:100%;display:flex;gap:8px;justify-content:space-between;align-items:center;text-align:left;min-height:60px;padding:8px 10px;background:#122032;border:1px solid #2b435a;border-radius:11px}
  .asset.selected{border-color:#72f0c3;background:#163832;box-shadow:inset 0 0 0 1px #4bc99c55}
  .asset.hasSignalHIGH{border-color:#359a7b}
  .asset.hasSignalLOW{border-color:#a8536d}
  .assetMain{flex:1;min-width:0}
  .assetTitleRow{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
  .assetName{font-size:13px;font-weight:800;color:#f2f8ff}
  .tagBroker{font-size:9px;font-weight:800;padding:1px 5px;border-radius:4px;background:#1f5c47;color:#9effd8;border:1px solid #49b38c}
  .tagId{font-size:9px;padding:1px 5px;border-radius:4px;background:#1b3044;color:#a8c1d8}
  .tagId.missing{background:#3a282c;color:#f2b6be}
  .asset small{display:block;line-height:1.45;font-size:10px;font-weight:400;color:#9eb3c8;margin-top:2px;overflow-wrap:anywhere}
  /* Prominent Trade Timing Arrow Badge right next to currency */
  .timingBox{flex:none;min-width:94px;padding:5px 7px;border-radius:9px;text-align:center;border:1px solid #2d4257;background:#0e1b29}
  .timingBox.HIGH{background:#123c31;border-color:#44bd96;color:#7cf5c6}
  .timingBox.HIGH.STRONG{background:#0f4f3c;border-color:#68f7c4;color:#a8ffe0;box-shadow:0 0 10px #44bd9655}
  .timingBox.LOW{background:#3d1b29;border-color:#c45c7a;color:#ff94ae}
  .timingBox.LOW.STRONG{background:#521c31;border-color:#ff789c;color:#ffc2d2;box-shadow:0 0 10px #ff789c55}
  .timingBox.ENTRY{box-shadow:0 0 0 2px #7cf5c666}
  .timingArrow{display:block;font-size:16px;font-weight:900;line-height:1.15;letter-spacing:.02em}
  .timingSub{display:block;font-size:9px;font-weight:700;margin-top:2px;opacity:.92}
  .extraPairs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:6px}
  .extraPair{min-height:44px;padding:4px;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .extraPair[aria-current="true"]{border-color:#7af0c4;background:#225340}
  .extraPair small{font-size:9px;color:#b8cbe0}
  .otcOption{display:flex;align-items:flex-start;gap:6px;font-size:11px;line-height:1.45;margin:8px 0;padding:7px;background:#162b3e;border-radius:9px;border:1px solid #2b455d}
  .otcOption input{width:17px;height:17px;flex:none;margin:2px 0;accent-color:#6cdfbe}
  .toolsGrid{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px}
  .toolsGrid button{font-size:11px;min-height:36px}
  #initIdsBtn{width:100%;background:#1f4e5a;border-color:#4b93a6;font-weight:700;margin-top:6px}
  .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:8px 0}
  .stat{border:1px solid #283c50;border-radius:8px;background:#101f30;padding:7px}
  .stat b{display:block;color:#eef6fd;font-size:18px;font-variant-numeric:tabular-nums}
  .stat small{display:block;color:#9fb3c6;font-size:10px}
  .miniJournal{margin:7px 0 8px;padding:7px 8px;border:1px solid #2a4358;border-radius:10px;background:#0d1d2b}
  .oldChartFrame{width:100%;min-height:92px;max-height:190px;overflow:hidden;border:1px solid #253d52;border-radius:8px;background:#081522;display:flex;align-items:center;justify-content:center}
  #oldChartPreview{display:block;width:100%;height:auto;max-height:190px;object-fit:contain;background:#081522}
  .oldChartPlaceholder{font-size:10px;color:#8fa6bb;padding:22px 8px;text-align:center}
  .miniJournalHead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px}
  .miniJournalHead b{font-size:11px;color:#d9e8f5}
  .miniJournalHead small,.nativeChartStatus{font-size:9px;color:#9db4c9}
  .lastTen{display:flex;gap:4px;margin:4px 0 6px;min-height:48px;overflow-x:auto;overflow-y:hidden;padding:2px 0 5px;scrollbar-width:thin}
  .markItem{flex:0 0 34px;min-width:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:1px solid #2a4055;border-radius:7px;background:#122235;padding:3px 2px}
  .markItem .dirMark{font-size:10px;line-height:1;color:#b6cae0;font-weight:900}
  .markItem .outcome{display:flex;width:23px;height:23px;align-items:center;justify-content:center;border-radius:50%;font-size:15px;font-weight:900;background:#26394e;color:#d4dfeb}
  .markItem .outcome.WIN{background:#123b2d;color:#6ff0b8;border:1px solid #3ea984}
  .markItem .outcome.LOSS{background:#421e2d;color:#ff91a8;border:1px solid #ba5872}
  .markItem .outcome.TIE{background:#443925;color:#f0d493;border:1px solid #a4864e}
  .markItem .outcome.PENDING{background:#29394b;color:#c6d4e1}
  .markItem time{font-size:7px;color:#8fa6bb;white-space:nowrap}
  .nativeChartToggle{display:flex;align-items:center;gap:5px;min-height:27px;font-size:10px;color:#cfe0ed}
  .nativeChartToggle input{width:15px;height:15px;accent-color:#62d8bc}
  .nativeChartStatus{line-height:1.35;min-height:12px}
  .lastTen .MISSING{color:#99afc3}
  .historyFilters{display:grid;grid-template-columns:1.5fr 1fr;gap:6px;margin:8px 0}
  .history{display:grid;gap:6px}
  .record{border:1px solid #2c4255;border-radius:10px;padding:9px;background:#101f30}
  .record b{font-size:12px}
  .record time{font-size:10px;color:#9db2c6}
  .result{border-radius:6px;padding:2px 6px;font-size:10px;font-weight:750;background:#26394e}
  .result.WIN{background:#153d2e;color:#83efbf}
  .result.LOSS{background:#422637;color:#ffa2b7}
  .result.TIE{background:#473a25;color:#f7d48c}
  .result.MISSING{color:#c3ceda}
  .record .prices{font-size:11px;margin-top:4px;font-variant-numeric:tabular-nums}
  .empty{border:1px dashed #3b5269;border-radius:10px;padding:14px 10px;font-size:12px;color:#afc3d7;text-align:center}
  .explain{border:1px solid #2b4358;border-radius:11px;background:#112132;padding:10px;margin:8px 0}
  .explain h2{margin-top:0}
  .explain ol{padding-left:20px;margin:6px 0;font-size:12px}
  .explain li{margin:5px 0}
  .explain p{font-size:12px;color:#b8cbdc}
  .foot{padding:7px 44px 7px 10px;border-top:1px solid #26384c;font-size:10px;color:#91a9be;background:#0f1c2a;flex:none;overflow-wrap:anywhere;min-height:34px}
  .resizeGrip{position:absolute;right:4px;bottom:4px;z-index:5;width:34px;height:28px;min-height:28px;min-width:34px;padding:0;border-radius:8px;background:#1b3448;border-color:#4b6b83;color:#c8e8f4;font-size:16px;line-height:1;touch-action:none;cursor:nwse-resize;user-select:none;-webkit-user-select:none}
  .referenceStatus{margin:0 0 6px;padding:6px 8px;border:1px solid #2a4055;border-radius:8px;background:#0e1d2b;color:#a9bfd3;font-size:10px;line-height:1.45}
  .notice{color:#edc785}
  .clearBox{border:1px solid #8b566a;border-radius:9px;padding:9px;margin-top:8px}
  .full{width:100%;margin-top:7px}
  .modeLine{font-size:10px;color:#9fb5c9;line-height:1.5;margin:4px 0}
  @media(max-width:380px){.body{padding:8px}.timer{font-size:26px}.direction{font-size:22px}.timingBox{min-width:84px;padding:4px 5px}.timingArrow{font-size:14px}}

  /* v4.5.18: panel size and location are managed by JavaScript presets/dragging */
  .desk{width:min(520px,calc(100vw - 16px));height:min(780px,82vh);min-height:360px}
  .body{padding:9px}
  .topline{padding:7px 9px;margin-bottom:6px}
  .timer{font-size:27px}
  .brokerBar{padding:6px 8px;margin-bottom:6px}
  .brokerStatus{font-size:10px;line-height:1.35}
  .brokerNotice{font-size:10px;line-height:1.35}
  .assets{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .asset{min-height:78px;display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;gap:5px;padding:7px 8px}
  .assetMain{width:100%}
  .assetTitleRow{gap:4px;flex-wrap:nowrap}
  .assetName{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .tagBroker,.tagId{font-size:8px;padding:1px 4px;white-space:nowrap}
  .asset small{font-size:9px;line-height:1.25;max-height:2.5em;overflow:hidden}
  .timingBox{width:100%;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:4px 6px}
  .timingArrow{font-size:12px;white-space:nowrap}
  .timingSub{font-size:8px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .referenceStatus{font-size:9px;padding:4px 7px;margin-bottom:5px}
  .row.spread h2{margin:5px 0}
  .current{padding:8px;margin:6px 0}
  .direction{font-size:22px}
  .currentTimes{padding-top:4px;gap:5px}
  .controls{margin:6px 0}
  .controls button{min-height:32px}
  #currentStatsTitle,#currentStats{display:none}
  #toggleExtraPairs{margin-top:5px}
  .period{margin:5px 0}
  .modeLine{font-size:9px}
  .tabs{gap:3px;padding:5px}
  .tabs button{font-size:10px;min-height:34px}
  @media(max-width:420px){
    .body{padding:9px}
    .topline{gap:6px;padding:8px 9px}
    .timer{font-size:28px}
    .miniCount div{min-width:44px;padding:4px 5px}
    .miniCount b{font-size:17px}
    .asset{min-height:88px;padding:8px;gap:6px}
    .assetName{font-size:12px}
    .asset small{font-size:10px;line-height:1.35;max-height:2.7em}
    .timingArrow{font-size:13px}
    .timingSub{font-size:9px}
    .tagBroker,.tagId{font-size:9px;padding:1px 4px}
    .tabs button{font-size:11px;padding:5px 3px;min-height:38px}
    .controls button{font-size:10px;min-height:34px}
    .referenceStatus{font-size:10px;line-height:1.35;white-space:normal}
    .aiSummary{padding:10px}
    .aiSummary small{font-size:10px}
    .aiSummary strong{font-size:24px}
    .aiSummary .pct{font-size:19px}
    .aiSummary p{font-size:10px;line-height:1.45}
  }
  @media(max-width:330px){
    .assets{grid-template-columns:1fr}
    .asset{min-height:62px;flex-direction:row;align-items:center}
    .timingBox{width:auto;min-width:104px;display:block}
  }

  /* v4.5.18: user-controlled floating panel. Position/size are assigned by place(). */
  .desk{position:fixed;border-radius:15px;touch-action:pan-y}
  .launch{left:8px;right:auto;bottom:8px}
  .desk header{order:0;padding:6px 7px;gap:4px;min-height:44px}
  #drag{touch-action:none;cursor:grab}
  #drag small{font-size:8px}#drag span{font-size:13px}
  header .sizeBtn{display:inline-flex!important;align-items:center;justify-content:center;min-width:30px;min-height:30px;padding:2px 5px;font-size:11px}
  .sizeLevel{display:inline-flex;align-items:center;justify-content:center;min-width:22px;color:#8fe6d1;font-size:10px;font-weight:800}
  .body{order:1;padding:7px;overflow-x:hidden}.tabs{order:2;padding:4px;gap:3px}.tabs button{min-height:32px;font-size:10px;padding:3px 2px}
  .brokerBar{padding:5px 7px;margin-bottom:6px}.brokerStatus{font-size:9px;line-height:1.25}.brokerNotice{font-size:9px;line-height:1.25}.brokerActual{font-size:11px}
  .brokerBar #cancelBroker{min-height:24px!important;font-size:9px!important}
  .topline{padding:6px 7px;margin-bottom:6px;gap:5px}.timer{font-size:26px}.winBadge{font-size:9px}.miniCount{gap:3px}.miniCount div{min-width:38px;padding:3px}.miniCount small{font-size:8px}.miniCount b{font-size:16px}
  .currencyHead{display:flex;align-items:center;justify-content:space-between;gap:5px;margin:4px 0}.currencyHead h2{margin:0;font-size:12px}
  #referenceStatus{font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:3px 0}
  .assets{display:flex;gap:5px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:2px 1px 6px;-webkit-overflow-scrolling:touch}
  .asset{flex:0 0 118px;width:118px;min-height:78px;display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;gap:5px;padding:6px;scroll-snap-align:start}
  .assetMain{width:100%}.assetTitleRow{gap:3px;flex-wrap:nowrap}.assetName{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tagBroker,.tagId{font-size:8px;padding:0 3px}
  .asset small{font-size:8px;line-height:1.2;max-height:2.4em;overflow:hidden}.timingBox{width:100%;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:3px;padding:4px}.timingArrow{font-size:11px;white-space:nowrap}.timingSub{font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .aiSummary{border:1px solid #34758b;border-radius:13px;background:linear-gradient(135deg,#0d2d40,#102337);padding:11px;margin:7px 0;box-shadow:inset 0 1px 0 #ffffff0a}
  .aiSummaryHead{display:flex;justify-content:space-between;align-items:center;gap:9px}
  .aiSummaryMain{min-width:0;flex:1}
  .aiSummary small{display:block;font-size:10px;color:#b5cbdc;line-height:1.35}
  .aiSummary strong{display:block;font-size:25px;line-height:1.2;margin-top:3px;letter-spacing:.01em}
  .aiSummaryMetric{flex:0 0 auto;min-width:68px;text-align:right;border-left:1px solid #ffffff20;padding-left:9px}
  .aiSummary .pct{font-size:22px;line-height:1.2;font-weight:900;color:#f5d27e;white-space:nowrap}
  .aiSummaryFoot{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:7px}
  .summaryStatus,.summaryGrade{display:inline-flex;align-items:center;border-radius:6px;padding:3px 7px;font-size:10px;font-weight:800}
  .summaryStatus.ready{background:#104a3a;color:#a9ffe0;border:1px solid #3a9d7a}
  .summaryStatus.pending{background:#302b21;color:#f2d89a;border:1px solid #927643}
  .summaryGrade.strong{background:#493b1b;color:#ffe5a3;border:1px solid #c5a354}
  .summaryGrade.medium{background:#153d36;color:#a9f6db;border:1px solid #3c927b}
  .summaryGrade.none{background:#1b2d40;color:#c1d1e0;border:1px solid #42586e}
  .summaryDisclaimer{margin-left:auto;color:#93aabe;font-size:9px!important}
  .aiSummary p{margin:7px 0 0;font-size:11px;line-height:1.45;color:#d0deeb;overflow-wrap:anywhere}
  .aiSummary .HIGH{color:#65e2af}.aiSummary .LOW{color:#ff8796}.aiSummary .WAIT{color:#f1ce81}
  .aiSummary #aiSummaryDirection.STRONG{color:#ffe29a;text-shadow:0 0 12px #ffcc6655}
  .aiSummary #aiSummaryDirection.MEDIUM{color:#a5f3d8}
  .aiSummary #aiSummaryDirection.WAIT{color:#f1ce81}
  .topline{align-items:center}
  .timer{font-size:32px}
  .currencyHead h2{font-size:14px}
  .referenceStatus{font-size:10px;line-height:1.4;white-space:normal}
  .assets{display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:3px 1px 8px;-webkit-overflow-scrolling:touch}
  .asset{flex:0 0 176px;width:176px;min-height:94px;padding:9px;gap:7px;scroll-snap-align:start}
  .assetName{font-size:13px}
  .asset small{font-size:10px;line-height:1.35;max-height:2.7em}
  .timingArrow{font-size:13px}
  .timingSub{font-size:9px}
  #current,#modeLine,#currentStatsTitle,#currentStats{display:none!important}
  .period{margin:4px 0}.period button{min-height:29px;font-size:10px;padding:3px}.controls{margin:5px 0;gap:4px}.controls button{min-width:0;min-height:29px;font-size:9px;padding:3px 4px}
  #toggleExtraPairs{min-height:28px!important;font-size:9px!important;margin-top:2px}.line{margin:6px 0}h2{font-size:11px;margin:5px 0}#lossGuardBanner{display:none!important}
  @media(max-width:480px){
    .body{padding:9px}
    .tabs button{font-size:10px;min-height:36px;padding:4px 3px}
    .asset{flex-basis:176px;width:176px;min-height:94px;padding:9px}
    .assetName{font-size:13px}
    .asset small{font-size:10px;line-height:1.35;max-height:2.7em}
    .tagBroker,.tagId{font-size:9px;padding:1px 4px}
    .timingArrow{font-size:13px}
    .timingSub{font-size:9px}
    .timer{font-size:30px}
    .aiSummary{padding:10px}
    .aiSummary small{font-size:10px}
    .aiSummary strong{font-size:24px}
    .aiSummary .pct{font-size:21px}
    .aiSummary p{font-size:11px;line-height:1.45}
    .miniJournal{padding:7px}
    .oldChartFrame{min-height:84px;max-height:150px}
    #oldChartPreview{max-height:150px}
    .markItem{flex-basis:35px;min-width:35px}
  }
  @media(max-width:350px){.asset{flex-basis:108px;width:108px}.sizeLevel{min-width:17px}}

  </style>

  <button type="button" id="launch" class="launch" aria-label="通貨切替・サイン監視を開く"><span class="dot"></span>通貨切替・サイン監視</button>
  <section class="desk" id="desk" aria-label="通貨切替・サイン監視統合パネル" hidden>
    <header>
      <div id="drag" role="button" tabindex="0" aria-label="ここをドラッグして統合パネルを移動">
        <small>BUBINGA · AI KIWI</small>
        <span>AIトレード</span> <small style="display:inline;letter-spacing:0">v${VERSION}</small>
      </div>
      <button id="smaller" class="sizeBtn" type="button" title="1段階小さく">A−</button>
      <span id="sizeLevel" class="sizeLevel" aria-live="polite" title="現在のパネルサイズ">M</span>
      <button id="larger" class="sizeBtn" type="button" title="1段階大きく">A＋</button>
      <button id="collapse" type="button" aria-expanded="true">−</button>
      <button id="close" type="button">×</button>
    </header>
    <nav class="tabs" role="tablist">
      <button id="tab-watch" type="button" role="tab" aria-selected="true" data-tab="watch">通貨一覧</button>
      <button id="tab-history" type="button" role="tab" aria-selected="false" data-tab="history">履歴</button>
      <button id="tab-id" type="button" role="tab" aria-selected="false" data-tab="id">設定</button>
      <button id="tab-about" type="button" role="tab" aria-selected="false" data-tab="about">ルール</button>
    </nav>
    <div class="body" id="body">
      <section id="watch" role="tabpanel">
        <div class="brokerBar"><div class="row spread"><div id="brokerActual" class="brokerActual unknown">本体の通貨：確認中</div><button type="button" id="cancelBroker" style="min-height:28px;padding:2px 8px;font-size:11px" disabled>中止</button></div><div id="brokerStatus" class="brokerStatus">切替機能を確認中</div><div id="brokerNotice" class="brokerNotice" hidden></div><div id="lossGuardBanner" class="brokerNotice">連敗による自動停止：OFF（記録のみ）</div></div>
        <div class="aiSummary" id="aiSummary" aria-live="polite">
          <div class="aiSummaryHead">
            <div class="aiSummaryMain">
              <small>現在のAI判定 · <span id="aiSummarySymbol">銘柄確認中</span></small>
              <strong id="aiSummaryDirection" class="WAIT">判定待ち</strong>
            </div>
            <div class="aiSummaryMetric"><small>方向一致指数</small><div class="pct" id="aiSummaryPct">—</div></div>
          </div>
          <div class="aiSummaryFoot"><span id="aiSummaryStatus" class="summaryStatus pending">本体照合待ち</span><span id="aiSummaryGrade" class="summaryGrade">強度：判定中</span><small class="summaryDisclaimer">指数は勝率ではありません</small></div>
          <p id="aiSummaryReason">AI分析データを受信しています。</p>
        </div>
        <div class="topline">
          <div><div class="muted">次の1分足判定まで</div><div id="timer" class="timer">--:--</div><div id="winBadge" class="winBadge wait">待機中</div><div id="cycleTrack" class="cycleTrack" role="progressbar" aria-label="1分足の経過時間" aria-valuemin="0" aria-valuemax="60" aria-valuenow="0"><i id="cycleProgress"></i></div></div>
          <div class="miniCount"><div><small>ENTRY</small><b id="entryCount" class="green">0</b></div><div><small>候補</small><b id="standbyCount" class="amber">0</b></div></div>
        </div>
        <div id="decisionGuide" class="decisionGuide WAIT" role="status" aria-live="polite"><strong id="decisionTitle" class="guideTitle">判定を確認中</strong><span id="decisionBody" class="guideBody">ENTRY成立・候補・見送りをここに大きく表示します。</span></div>
        <div class="currencyHead"><h2>銘柄別の方向候補</h2><label class="check"><input id="strongOnly" type="checkbox">★強のみ</label></div>
        <p id="referenceStatus" class="referenceStatus">履歴・サイン候補を受信中…</p><div id="assets" class="assets"></div>
        <div class="period" aria-label="サインの判定時間"><button type="button" data-horizon="1" aria-pressed="true">1分</button><button type="button" data-horizon="3" aria-pressed="false">3分</button><button type="button" data-horizon="5" aria-pressed="false">5分</button></div>
        <div class="miniJournal" aria-label="直近の売買サイン結果・本体チャート連携">
          <div class="miniJournalHead"><b>直近サイン履歴・本体チャート連携</b><small id="journalMiniSummary">同期待ち</small></div>
          <div id="lastTen" class="lastTen"><span class="muted">記録を待っています</span></div>
          <label class="nativeChartToggle"><input id="nativeChartDrawToggle" type="checkbox" checked> 本体チャート表示：BUY/SELL矢印のみ</label>
          <label class="nativeChartToggle"><input id="nativeStudyDrawToggle" type="checkbox" checked> 本体チャートに方向線を表示（EMA9/20/100/200・SuperTrend）</label>
          <div class="controls" style="margin-top:4px"><button type="button" id="syncNativeNow" class="quietBtn" style="min-height:30px;font-size:11px">標準EMA・BB／矢印を再同期</button></div>
          <div id="nativeChartStatus" class="nativeChartStatus">1分足・同一通貨・価格照合後に本体チャートへ直接描画します。</div>
        </div>
        <div id="current" class="current HOLD" role="status" aria-live="polite"></div><div id="modeLine" class="modeLine"></div>
        <h2 id="currentStatsTitle">銘柄成績</h2><div id="currentStats" class="stats"></div>
        <div class="controls"><button type="button" id="pause">記録を一時停止</button><button type="button" id="analysis" class="quietBtn">AI詳細設定</button></div>
        <div style="margin-top:5px"><button type="button" id="toggleExtraPairs" class="full quietBtn" style="min-height:30px;font-size:10px">その他の通貨を表示 ▾</button><div id="extraPairsBox" hidden><div id="extraPairs" class="extraPairs"></div></div></div>
      </section>

      <section id="history" role="tabpanel" hidden>
        <h2>この端末で記録したサイン</h2>
        <div class="historyFilters">
          <select id="historySymbol"><option value="">全銘柄</option>${SYMBOLS.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select>
          <select id="historyHorizon"><option value="">全判定時間</option><option value="1">1分</option><option value="3">3分</option><option value="5">5分</option></select>
        </div>
        <label class="check"><input id="historyStrong" type="checkbox">★強サインのみ</label>
        <div id="historyStats" class="stats"></div>
        <p id="denominator" class="muted"></p>
        <div id="records" class="history"></div>
        <button type="button" id="more" class="full" hidden>さらに20件</button>
        <div class="controls"><button type="button" id="csv">履歴CSV</button><button type="button" id="json">履歴JSON</button></div>
        <button type="button" id="clear" class="full">この監視機能の履歴を消去</button>
        <div id="clearBox" class="clearBox" hidden>
          <p class="muted">サイン監視の履歴をすべて消去します。通貨IDは消えません。</p>
          <div class="controls"><button type="button" id="confirmClear">消去する</button><button type="button" id="cancelClear">やめる</button></div>
        </div>
      </section>

      <section id="id" role="tabpanel" hidden>
        <h2>通貨ID管理・OTC設定</h2>
        <p id="idCounts" class="referenceStatus">ID保存情報を確認中</p>
        <label class="otcOption">
          <input id="allowOtc429" type="checkbox">
          <span>通常銘柄がない場合、OTCへの切替を許可<br><small>同じ通貨ペアのOTCだけが対象です。OTCの間は通常銘柄のAI判定を保留します。</small></span>
        </label>
        <button id="initIdsBtn" type="button">初回ID取得（一覧は透明）</button>
        <p id="initialHint" class="muted">未取得の通常銘柄を順次表示してIDを確認します。</p>
        <div class="toolsGrid">
          <button id="readIds" type="button">ID再読取</button>
          <button id="inspect" type="button">一覧確認（透明）</button>
          <button id="inspectFull" type="button">全範囲確認（透明）</button>
          <button id="backup" type="button">IDバックアップ</button>
          <button id="restore" type="button">ID復元</button>
          <button id="copyCurrencyLog" type="button">通貨ログコピー</button>
        </div>
        <div class="controls" style="margin-top:10px">
          <button type="button" id="refresh">価格取得を更新</button>
          <button type="button" id="diagnostic">監視ログ書出</button>
          <button type="button" id="resetPosition">位置・サイズ戻す</button>
        </div>
      </section>

      <section id="about" role="tabpanel" hidden>
        <div class="explain">
          <h2>統合パネルの使い方</h2>
          <ol>
            <li>「通貨・サイン監視」タブの各銘柄ボタン右側に、現在のトレードタイミング（<b>▲ HIGH</b> / <b>▼ LOW</b> / <b>― 待機</b>）が表示されます。</li>
            <li>毎分 <b>00〜10秒</b> がエントリーサイン確認帯（緑色表示）、11〜59秒が次の確定足までの待機時間です。</li>
            <li>狙いたい矢印が出ている銘柄をタップすると、本体チャートとAI分析が自動で切り替わります。</li>
          </ol>
        </div>
        <div class="explain">
          <h2>ENTRY と 候補（STANDBY）</h2>
          <p><b>ENTRY</b>：毎分00〜10秒に確定足と基準価格を確認できた本番サインです。</p>
          <p><b>候補（STANDBY）</b>：直近の確定足から算出した方向候補です。次の00秒で条件を満たすとENTRYになります。</p>
          <p><b>◆中 / ★強 とパーセント表示</b>：17手法の重み付きスコア差 ±1.35以上（3票一致）で<b>[中]</b>、±4.0以上（4票一致）で<b>[強]</b>が点灯します。条件に届かない方向候補は<b>[候補]</b>です。表示パーセントは方向一致指数であり、実測勝率ではありません。実測勝率は履歴欄の銘柄成績を確認してください。</p>
        </div>
      </section>
    </div>
    <div id="footer" class="foot" role="status">履歴を読み込んでいます</div>
    <button id="resizeGrip" class="resizeGrip" type="button" title="ドラッグしてサイズ変更">⤢</button>
  </section>`;

  const $ = selector => view.querySelector(selector);
  const desk = $('#desk');
  const time = value => Number.isFinite(value) && value > 0 ? new Date(value).toLocaleTimeString('ja-JP', {timeZone:'Asia/Tokyo', hour12:false}) : '--:--:--';
  const dateTime = value => Number.isFinite(value) && value > 0 ? new Date(value).toLocaleString('ja-JP', {timeZone:'Asia/Tokyo', hour12:false}) : '--';
  const price = value => Number.isFinite(value) ? String(Number(value.toPrecision(10))) : '未取得';
  const resultName = {WIN:'的中',LOSS:'不的中',TIE:'同値',PENDING:'判定待ち',MISSING:'欠損'};
  const mark = {WIN:'○',LOSS:'×',TIE:'＝',PENDING:'…',MISSING:'?'};

  function viewport() {
    const v = window.visualViewport;
    return {x:v?.offsetLeft || 0,y:v?.offsetTop || 0,w:v?.width || window.innerWidth || 360,h:v?.height || window.innerHeight || 720};
  }
  function place() {
    if (!ui.open) return;
    const v=viewport(),maxWidth=Math.max(180,v.w-16),maxHeight=Math.max(90,v.h-20);
    // Keep the phone panel large enough for legible cards and labels, even when
    // an older saved S-size layout was narrower than the current mobile UI.
    const minWidth=Math.min(280,maxWidth),minHeight=Math.min(420,maxHeight);
    const width=Math.max(minWidth,Math.min(Number.isFinite(ui.width)?ui.width:420,maxWidth));
    const height=Math.max(minHeight,Math.min(Number.isFinite(ui.height)?ui.height:680,maxHeight));
    ui.width=width;ui.height=height;
    desk.style.width=width+'px';desk.style.maxWidth=maxWidth+'px';desk.style.maxHeight=maxHeight+'px';
    desk.style.minWidth=minWidth+'px';desk.style.minHeight=ui.collapsed?'0px':minHeight+'px';
    desk.style.height=ui.collapsed?'auto':height+'px';
    const actualHeight=ui.collapsed?Math.min(Number(desk.offsetHeight)||68,110):height;
    const clamp=(n,min,max)=>Math.max(min,Math.min(n,Math.max(min,max)));
    // Default position: bottom-right
    const defaultX = v.x + v.w - width - 8;
    // On phones keep the broker's green/red trade controls visible below the panel.
    const bottomClearance=v.w<=700?Math.min(160,v.h*.14):8;
    const defaultY = v.y + v.h - actualHeight - bottomClearance;
    const x=clamp(Number.isFinite(ui.x)?ui.x:defaultX,v.x+8,v.x+v.w-width-8);
    const y=clamp(Number.isFinite(ui.y)?ui.y:defaultY,v.y+8,v.y+v.h-actualHeight-8);
    desk.style.left=x+'px';desk.style.top=y+'px';desk.style.right='auto';desk.style.bottom='auto';
    $('#resizeGrip').hidden=ui.collapsed;
  }

  const SIZE_STEPS = [
    {label:'S',w:.46,h:.46,mobileW:.84,mobileH:.34},
    {label:'M',w:.60,h:.60,mobileW:.92,mobileH:.38},
    {label:'L',w:.74,h:.74,mobileW:.96,mobileH:.48},
    {label:'XL',w:.90,h:.88,mobileW:.98,mobileH:.64}
  ];
  const sizeForViewport=(preset,v)=>v.w<=700?{w:preset.mobileW,h:preset.mobileH}:preset;
  function updateSizeLevel(){
    const label=ui.sizeStep>=0?SIZE_STEPS[ui.sizeStep]?.label||'M':'自由';
    const level=$('#sizeLevel');if(level)level.textContent=label;
    $('#smaller').disabled=ui.sizeStep===0;
    $('#larger').disabled=ui.sizeStep===SIZE_STEPS.length-1;
    $('#smaller').title=ui.sizeStep===0?'最小サイズです':'1段階小さく';
    $('#larger').title=ui.sizeStep===SIZE_STEPS.length-1?'最大サイズです':'1段階大きく';
  }
  function nearestSizeStep(){
    const v=viewport();let best=1,bestScore=Infinity;
    SIZE_STEPS.forEach((preset,index)=>{const dims=sizeForViewport(preset,v),score=Math.abs(ui.width/v.w-dims.w)+Math.abs(ui.height/v.h-dims.h);if(score<bestScore){bestScore=score;best=index;}});
    return best;
  }
  function setSizeStep(step,save=true){
    const index=Math.max(0,Math.min(SIZE_STEPS.length-1,Number(step)||0));
    const v=viewport(),preset=sizeForViewport(SIZE_STEPS[index],v);
    ui.sizeStep=index;ui.width=Math.round(v.w*preset.w);ui.height=Math.round(v.h*preset.h);
    place();updateSizeLevel();if(save)persist();
  }

  // Currency service connection
  function connectCurrency() {
    const api = g.BAI_CURRENCY_SWITCHER;
    if (currencyService === api && currencyService) return currencyService;
    if (!api || typeof api.getState !== 'function' || typeof api.switchTo !== 'function') return null;
    currencyService = api;
    try {
      currencyState = api.getState();
      api.subscribe?.(next => {
        if (next && typeof next === 'object') {
          currencyState = next;
          render();
        }
      });
    } catch (e) {
      currencyNotice = '通貨切替接続エラー：' + String(e?.message || e);
      currencyNoticeError = true;
    }
    return currencyService;
  }
  function refreshCurrencyState() {
    try {
      const api = connectCurrency();
      if (api) currencyState = api.getState();
    } catch (_) {}
  }
  function setCurrencyNotice(msg, err = false) {
    currencyNotice = String(msg || '').slice(0, 300);
    currencyNoticeError = err;
    render();
  }
  function verifiedCurrent(name, reply, allowOtc = false) {
    const current = reply?.current || currencyState?.current, latest = currencyState?.current;
    const otc = reply?.otcSubstitute === true, expected = name + (otc ? ' OTC' : '');
    if (otc && !allowOtc) return null;
    if (reply?.ok !== true || currencyState?.ready !== true || currencyState?.busy !== false || !current || !latest ||
        current.mode !== 'TURBO' || !/^\d+$/.test(String(current.slot)) || canonical(current.p) !== expected ||
        canonical(latest.p) !== expected || String(current.id) !== String(latest.id)) return null;
    return {p: current.p, id: String(current.id), slot: String(current.slot), mode: current.mode};
  }
  async function switchCurrencyAndAnalysis(name) {
    if (ANALYSIS_SET.has(name)) {
      safeAction('selectSymbol', name);
    }
    if (!ALL_PAIRS.includes(name) || currencyBusy()) return;
    const api = connectCurrency();
    if (!api || currencyState?.ready !== true) {
      setCurrencyNotice(currencyState?.status || '通貨ID読込完了後に本体切替できます', true);
      return;
    }
    const allowOtc = $('#allowOtc429')?.checked === true;
    currencyPending = true; currencyNotice = ''; currencyNoticeError = false; render();
    try {
      const reply = await api.switchTo(name, {allowOtc});
      refreshCurrencyState();
      const cur = verifiedCurrent(name, reply, allowOtc);
      if (!cur) throw Error(reply?.reason || '本体の通貨一致を確認できません');
      const otc = reply.otcSubstitute === true;
      setCurrencyNotice(otc
        ? `切替完了：${canonical(cur.p)} #${cur.id}（OTC代替中）`
        : `切替完了：${name} #${cur.id}${ANALYSIS_SET.has(name) ? '' : '（本体のみ・AI対象外）'}`);
      lastCurrencyFailure = null;
      if (!otc && ANALYSIS_SET.has(name)) {
        document.dispatchEvent(new CustomEvent('bai-currency-selection-confirmed', {
          detail: {version: VERSION, symbol: name, current: cur}
        }));
      }
    } catch (e) {
      setCurrencyNotice('切替未確認：' + String(e?.message || e), true);
      lastCurrencyFailure = {at: new Date().toISOString(), target: name, reason: String(e?.message || e)};
    } finally {
      currencyPending = false; refreshCurrencyState(); render();
    }
  }
  async function runCurrencyTask(method, full = false) {
    if (currencyBusy()) return;
    if (method === 'initialize' && / OTC$/.test(canonical(currencyState?.current?.p))) {
      setCurrencyNotice('初回ID取得は通常銘柄に戻してから実行してください', true);
      return;
    }
    const api = connectCurrency();
    if (!api || currencyState?.ready !== true || typeof api[method] !== 'function') {
      setCurrencyNotice('通貨切替機能の準備完了後に実行してください', true);
      return;
    }
    currencyPending = true; currencyNotice = ''; currencyNoticeError = false; render();
    try {
      const reply = await api[method](full);
      refreshCurrencyState();
      if (reply?.ok !== true) throw Error(reply?.reason || '処理を確認できません');
      setCurrencyNotice(method === 'initialize' ? '初回ID取得が完了しました' : method === 'readIds' ? 'ID再読取が完了しました' : '一覧確認が完了しました');
    } catch (e) {
      setCurrencyNotice('操作停止：' + String(e?.message || e), true);
    } finally {
      currencyPending = false; refreshCurrencyState(); render();
    }
  }

  function blockRecordingAfterSaveFailure(error) {
    writeBlocked = true; savePending = false;
    storageStatus = '保存失敗・新規記録保留';
    lastError = '履歴保存失敗：' + String(error?.message || error || '原因不明');
    latestState = null;
    try {engine.suspend({now:Date.now(),reason:lastError});} catch (_) {}
    render();
  }
  function flushSave() {
    saveTimer = null;
    if (!restored || writeBlocked || saveInFlight || !savePending) return;
    savePending = false; saveInFlight = true;
    const payload={schemaVersion:2,ui:{open:ui.open,collapsed:ui.collapsed,enabled:ui.enabled,tab:ui.tab,strongOnly:ui.strongOnly,historySymbol:ui.historySymbol,historyHorizon:ui.historyHorizon,x:ui.x,y:ui.y,width:ui.width,height:ui.height,sizeStep:ui.sizeStep},engine:engine.exportState()};
    try {
      if (!g.chrome?.storage?.local?.set) throw Error('保存APIを利用できません');
      storageStatus = '保存中';
      chrome.storage.local.set({[STORAGE_KEY]:payload},()=>{
        saveInFlight = false;
        const error=chrome.runtime?.lastError;
        if (error) {blockRecordingAfterSaveFailure(error);return;}
        storageStatus='保存済み';lastError='';renderFooter();
        if(savePending)persist();
      });
    } catch(e) {saveInFlight=false;blockRecordingAfterSaveFailure(e);}
  }
  function persist() {
    if (!restored || writeBlocked) return;
    savePending = true;
    if (saveInFlight) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer=setTimeout(flushSave,250);
  }
  function commit(delta, updateSelection=true) {
    if (delta?.newRecords?.length || delta?.settledRecords?.length) persist();
    if (updateSelection && delta?.state) latestState=delta.state;
    render();
    return delta;
  }
  function failClosed(error) {
    lastError='監視エラー：'+String(error?.message||error);
    if(context){context.allowed=false;context.dataValid=false;context.reason=lastError;}
    latestState=null;
    try {engine.suspend({now:Date.now(),reason:lastError});} catch (_) {}
    render();
    return null;
  }
  function historyFilter() {
    return {now:Date.now(),...(ui.historySymbol?{symbol:ui.historySymbol}:{}),...(ui.historyHorizon?{horizon:Number(ui.historyHorizon)}:{}),strongOnly:ui.strongOnly};
  }
  function statsHTML(stats) {
    const resolved=stats?.resolved||0;
    return `<div class="stat"><small>的中率</small><b>${resolved && Number.isFinite(stats.winRate)?(stats.winRate*100).toFixed(1)+'%':'--'}</b></div><div class="stat"><small>判定済み</small><b>${resolved}<small>件</small></b></div><div class="stat"><small>的中 / 不的中 / 同値</small><b style="font-size:13px">${stats?.wins||0} / ${stats?.losses||0} / ${stats?.ties||0}</b></div>`;
  }
  function displayState(now) {
    if (!restored) return {phase:'HOLD',reason:lastError||'保存履歴を読込中です',direction:'WAIT'};
    if (writeBlocked) return {phase:'HOLD',reason:lastError||'履歴の保存に失敗したため新規記録を保留しています',direction:'WAIT'};
    if (!ui.enabled) return {phase:'PAUSED',reason:'新規記録を一時停止しています',direction:'WAIT'};
    if (document.hidden) return {phase:'HOLD',reason:'ページ復帰後の新しい確定足から再開します',direction:'WAIT'};
    if (!context || now-context.now>6000) return {phase:'HOLD',reason:'AIのデータ更新と銘柄照合を待っています',direction:'WAIT'};
    if (context.offline) return {phase:'HOLD',reason:'オフラインデータは対象外です',direction:'WAIT'};
    if (!context.allowed || !context.dataValid) return {phase:'HOLD',reason:context.reason||'銘柄・ID・価格履歴の確認待ちです',direction:'WAIT'};
    const state=latestState;
    if (!state || state.symbol!==context.symbol || String(state.assetId)!==String(context.assetId) || state.horizon!==context.horizon) {
      return {phase:'BASELINE',reason:'次の新しい確定足から記録します',direction:'WAIT'};
    }
    if (state.phase==='ENTRY' && now-state.entryAt>10000) return {...state,phase:state.direction==='HIGH'||state.direction==='LOW'?'STANDBY':'WAIT',direction:state.direction,reason:'直前シグナル保持：受付終了／次の確定シグナル待ち（現在エントリー受付中ではありません）'};
    return state;
  }
  function renderFooter() {
    const status=!restored&&!lastError?'履歴を読込中':storageStatus;
    $('#footer').textContent=`統合パネル v${VERSION} ｜ ${status}${lastError?' ｜ '+lastError:''}`;
    $('#footer').classList.toggle('notice',!!lastError);
  }

  function renderNativeChartStatus532(){
    const el=$('#nativeChartStatus');if(!el)return;
    const parts=[];
    const lw=latestNativeChartStatuses.lightweight, tv=latestNativeChartStatuses.indicator;
    const ind=tv||lw;
    const marks=latestNativeChartStatuses.marks;
    const lines=latestNativeChartStatuses.lines;
    if(ind){
      const d=ind.details||{};
      let label;
      if(d.indicatorEngine==='BUBINGA_STANDARD_MENU'){
        const trace=Array.isArray(d.menuTrace)?d.menuTrace:[];
        const failed=trace.find(x=>x.ok!==true);
        if(ind.ok===true){
          const n=d.nativeStudiesPresent||{};
          label='Bubinga標準メニュー選択済み（描画確認待ち）：'+
            (n.ma?'EMA2本':'EMA未確認')+' / '+(n.bb?'BB':'BB未確認');
        }else{
          const reason=String(ind.reason||'MENU_SELECTION_INCOMPLETE');
          const friendly={
            INDICATOR_SEARCH_FIELD_NOT_FOUND:'検索欄（スクリプト名）を検出できません',
            INDICATOR_MENU_NOT_IN_FRAME:'この画面フレームに標準メニューがありません',
            INDICATOR_MENU_OR_SEARCH_NOT_FOUND:'標準メニューを開けません',
            SEARCH_INPUT_REJECTED:'標準メニューの検索欄へ入力できません',
            MENU_HOST_TARGET_UNVERIFIED:'対象チャートを一意に特定できません',
            MENU_SELECTION_INCOMPLETE:'標準インジケーターの項目選択が完了しませんでした',
            INDICATOR_BUTTON_NOT_FOUND:'チャート上部の「インジケーター」ボタンを検出できません',
            AMBIGUOUS_INDICATOR_BUTTON:'インジケーター候補が複数あり誤操作防止のため中止しました'
          };
          label='Bubinga標準メニュー追加失敗：'+(friendly[reason]||reason);
          const button=d.indicatorButton||{};
          if(button.reason)label+=' / ボタン検出 '+String(button.reason);
          if(failed?.query)label+='（検索語 '+String(failed.query).slice(0,28)+'）';
        }
      }else if(ind.ok===true){
        const count=Number(d.indicatorLines||0), native=d.nativeStudiesPresent||{};
        label=native.ma&&native.bb?'TradingView指標 EMA9/20/100/200・BB 表示':native.ma?'TradingView EMA9/20/100/200 表示'+(count?' / 補助線 '+count+'本':''):native.bb?'TradingView BB 表示'+(count?' / 補助線 '+count+'本':''):'指標 EMA9/20/100/200・BB 表示'+(count?'（'+count+'線）':'');
      }else label='指標描画：'+String(ind.reason||'結果確認待ち');
      parts.push(label);
    }
    if(marks)parts.push('サイン：'+String(marks.status|| (marks.ok?'表示':'待機')).replace(/^.*?：/,'').slice(0,90));
    if(lines)parts.push('ライン：'+String(lines.status|| (lines.ok?'表示':'待機')).replace(/^.*?：/,'').slice(0,70));
    if(parts.length)el.textContent=parts.join(' ｜ ').slice(0,320);
  }
  function renderAiSummary(){
    const d=latestAiSummary,now=Date.now();
    const symbol=$('#aiSummarySymbol'),direction=$('#aiSummaryDirection'),pct=$('#aiSummaryPct'),reason=$('#aiSummaryReason');
    const status=$('#aiSummaryStatus'),gradeEl=$('#aiSummaryGrade');
    if(!symbol||!direction||!pct||!reason)return;
    if(!d||now-Number(d.updatedAt||0)>12000){
      symbol.textContent='データ確認待ち';direction.textContent='判定待ち';direction.className='WAIT';
      pct.textContent='—';reason.textContent='17手法AIの最新データを待っています。';
      if(status){status.textContent='本体照合待ち';status.className='summaryStatus pending';}
      if(gradeEl){gradeEl.textContent='強度：判定中';gradeEl.className='summaryGrade none';}
      return;
    }
    symbol.textContent=`${d.symbol||'--'} · ${d.horizon||1}分`;
    const signal=['HIGH','LOW'].includes(d.direction)?d.direction:'WAIT';
    const grade=String(d.strengthLabel||'');
    const gradeTag=signal==='WAIT'?'':grade==='強'?' ★強':grade==='中'?' ◆中':'';
    direction.className=signal+(grade==='強'?' STRONG':grade==='中'?' MEDIUM':'');
    direction.textContent=(signal==='HIGH'?'▲ HIGH':signal==='LOW'?'▼ LOW':'見送り')+gradeTag;
    const p=d.confidencePct==null?NaN:Number(d.confidencePct);
    pct.textContent=signal!=='WAIT'&&Number.isFinite(p)?`${Math.round(p)}/100`:'—';
    if(status){status.textContent=d.liveReady?'本体銘柄・価格照合済み':'本体照合待ち・売買保留';status.className='summaryStatus '+(d.liveReady?'ready':'pending');}
    if(gradeEl){
      gradeEl.textContent=signal==='WAIT'?'強度：条件未成立':grade==='強'?'★ 強シグナル':grade==='中'?'◆ 中シグナル':'強度：条件未成立';
      gradeEl.className='summaryGrade '+(grade==='強'&&signal!=='WAIT'?'strong':grade==='中'&&signal!=='WAIT'?'medium':'none');
    }
    const ref=['HIGH','LOW'].includes(d.referenceDirection)?`参考方向 ${d.referenceDirection==='HIGH'?'▲ HIGH':'▼ LOW'}。`:'';
    const guard=d.liveReady?'':'ライブ条件が未確認です。売買せず待機してください。 ';
    reason.textContent=`${guard}${ref}${d.stage||''}${d.reason?'｜'+d.reason:''}${d.trend?'｜'+d.trend:''}`;
  }
  window.addEventListener('message',event=>{
    if(event.source!==window)return;const msg=event.data;if(msg?.__BAI_UNIFIED_BRIDGE__!=='4.5.45'||!msg.data||typeof msg.data!=='object')return;
    if(msg.kind==='AI_SUMMARY'){
      const d=msg.data;if(!SYMBOLS.includes(String(d.symbol||''))||![1,3,5].includes(Number(d.horizon)))return;
      latestAiSummary={symbol:String(d.symbol),horizon:Number(d.horizon),direction:['HIGH','LOW'].includes(d.direction)?d.direction:'WAIT',referenceDirection:['HIGH','LOW'].includes(d.referenceDirection)?d.referenceDirection:'WAIT',strengthLabel:String(d.strengthLabel||''),confidencePct:Number.isFinite(Number(d.confidencePct))?Number(d.confidencePct):null,stage:String(d.stage||'').slice(0,80),reason:String(d.reason||'').slice(0,180),trend:String(d.trend||'').slice(0,50),liveReady:d.liveReady===true,updatedAt:Number(d.updatedAt)||Date.now()};renderAiSummary();return;
    }
    if(msg.kind==='NATIVE_DRAW_STATE'){
      const enabled=msg.data.enabled===true;$('#nativeChartDrawToggle').checked=enabled;
      if(msg.data.status&&!latestNativeChartStatus)$('#nativeChartStatus').textContent=String(msg.data.status).slice(0,180);
      renderNativeChartStatus532();
      return;
    }
    /* v4.5.22: AI_CHART_PREVIEW removed */
    if(msg.kind==='NATIVE_MARK_STATUS'){
      const d=msg.data||{};if(d.symbol&&context?.symbol&&canonical(d.symbol)!==canonical(context.symbol))return;
      if(d.status&&!latestNativeChartStatus)$('#nativeChartStatus').textContent=String(d.status).slice(0,220);
      renderNativeChartStatus532();
      return;
    }
    // v4.5.25: relay the actual TradingView API result into the visible panel.
    // Previously the result was only written into ai_panel's separate UI, so
    // this panel stayed at "同期中…" even after success or failure.
    if(msg.kind==='NATIVE_CHART_STATUS'){
      const d=msg.data||{};
      if(d.target&&context?.symbol&&canonical(d.target)!==canonical(context.symbol))return;
      latestNativeChartStatus={target:String(d.target||context?.symbol||''),channel:String(d.channel||'overlay'),ok:d.ok===true,reason:String(d.reason||''),status:String(d.status||''),details:d.details&&typeof d.details==='object'?d.details:null,updatedAt:Date.now()};
      latestNativeChartStatuses[latestNativeChartStatus.channel]=latestNativeChartStatus;
      renderNativeChartStatus532();
      return;
    }
  });

  function render() {
    const now=Date.now(),state=displayState(now);
    const working=currencyBusy(),cReady=!!currencyService&&currencyState?.ready===true,curBroker=currencyState?.current;
    const actualBroker=curBroker?canonical(curBroker.p):'';
    const verifiedMap=new Map((currencyState?.verified||[]).map(row=>[canonical(row.name),String(row.assetId)]));

    $('#launch').classList.toggle('paused',!ui.enabled);
    $('#launch').setAttribute('aria-expanded',String(ui.open));
    $('#launch').hidden=ui.open;
    $('#launch').innerHTML=`<span class="dot"></span>${working?'切替中…':actualBroker?'通貨・監視｜'+actualBroker:'通貨切替・サイン監視'}`;
    desk.hidden=!ui.open;
    $('#body').hidden=ui.collapsed;$('.tabs').hidden=ui.collapsed;
    $('#collapse').textContent=ui.collapsed?'＋':'−';$('#collapse').setAttribute('aria-expanded',String(!ui.collapsed));
    if (!ui.open) {renderFooter();return;}

    for (const tab of ['watch','history','id','about']) {
      $('#'+tab).hidden=ui.tab!==tab;$('#tab-'+tab).setAttribute('aria-selected',String(ui.tab===tab));
    }

    // Broker bar update
    $('#brokerActual').textContent=curBroker?`本体の通貨：${actualBroker} #${curBroker.id} / ${curBroker.mode}`:'本体の通貨：未確認';
    $('#brokerActual').className='brokerActual'+(curBroker?'':' unknown');
    $('#brokerStatus').textContent=currencyState?.status||(currencyService?'保存情報の確認中':'通貨切替機能に未接続');
    $('#brokerNotice').textContent=currencyNotice;$('#brokerNotice').hidden=!currencyNotice;
    $('#brokerNotice').className='brokerNotice'+(currencyNoticeError?' error':'');
    $('#cancelBroker').disabled=!working||!currencyService;

    $('#strongOnly').checked=ui.strongOnly;$('#historyStrong').checked=ui.strongOnly;
    $('#historySymbol').value=ui.historySymbol;$('#historyHorizon').value=ui.historyHorizon;
    $('#pause').textContent=ui.enabled?'記録を一時停止':'記録を再開';
    renderAiSummary();

    if (ui.tab==='watch') {
      const seconds=Math.ceil((60000-now%60000)/1000);
      const msInMin=now%60000;
      const secInMin=Math.floor(msInMin/1000);
      const isWinOpen=msInMin<=10000;
      $('#timer').textContent='00:'+String(seconds).padStart(2,'0');
      const badge=$('#winBadge');
      badge.className='winBadge '+(isWinOpen?'open':'wait');
      badge.textContent=isWinOpen?`端末時計基準・サイン確認帯（00〜10秒／残り${Math.max(0,Math.ceil((10000-msInMin)/1000))}秒）`:`待機帯（次の確認帯まで ${Math.max(1,60-secInMin)}秒）`;
      const cycleTrack=$('#cycleTrack'),cycleProgress=$('#cycleProgress');
      const elapsedSeconds=(now%60000)/1000;
      cycleTrack.className='cycleTrack '+(isWinOpen?'open':'wait');
      cycleProgress.style.width=(elapsedSeconds/60*100).toFixed(1)+'%';
      cycleTrack.setAttribute('aria-valuenow',String(Math.floor(elapsedSeconds)));

      for (const h of [1,3,5]) view.querySelector('[data-horizon="'+h+'"]').setAttribute('aria-pressed',String((context?.horizon||1)===h));
      const candidate=['HIGH','LOW'].includes(state.candidate)?state.candidate:'WAIT';
      const isEntry=state.phase==='ENTRY' && ['HIGH','LOW'].includes(state.direction);
      const retained=state.phase==='STANDBY' && ['HIGH','LOW'].includes(state.direction) &&
        (candidate==='WAIT' || String(state.reason||'').includes('直前シグナル'));
      const direction=isEntry?state.direction:retained?state.direction:state.phase==='STANDBY'?candidate:'WAIT';
      const phaseNames={HOLD:'確認待ち',BASELINE:'次の確定待ち',STANDBY:retained?'直前シグナル保持':'候補待機',ENTRY:'ENTRY',WAIT:'見送り',PAUSED:'記録停止'};
      const displayDirection=direction==='HIGH'?'▲ HIGH':direction==='LOW'?'▼ LOW':phaseNames[state.phase]||'確認待ち';
      const guide=$('#decisionGuide');
      if(isEntry){
        guide.className='decisionGuide ENTRY';
        $('#decisionTitle').textContent=`ENTRY成立：${direction==='HIGH'?'▲ HIGH（上方向）':'▼ LOW（下方向）'}`;
        $('#decisionBody').textContent=`${context?.symbol||'選択銘柄'} の${context?.horizon||1}分判定。端末時計基準の確認帯に確定した参考サインです。実際の注文受付可否はBubinga本体で確認してください。`;
      }else if(retained){
        guide.className='decisionGuide CANDIDATE';
        $('#decisionTitle').textContent=`直前シグナル保持：${direction==='HIGH'?'▲ HIGH（上方向）':'▼ LOW（下方向）'} ／ 受付終了`;
        $('#decisionBody').textContent='これは直前に確定した方向の参考表示です。現在のエントリー受付時間は終了しています。次の新しいENTRY判定を待ってください。';
      }else if(state.phase==='STANDBY'&&['HIGH','LOW'].includes(candidate)){
        guide.className='decisionGuide CANDIDATE';
        $('#decisionTitle').textContent=`方向候補あり：${candidate==='HIGH'?'▲ HIGH（上方向）':'▼ LOW（下方向）'} ／ まだENTRYではありません`;
        $('#decisionBody').textContent=isWinOpen?'確認帯の時間内ですが、確定ENTRY条件は未成立です。見切り発注せず、確定判定を待ってください。':'次の毎分00〜10秒の確認帯まで待機してください。今は候補だけで先に入らないでください。';
      }else if(state.phase==='PAUSED'){
        guide.className='decisionGuide WAIT';$('#decisionTitle').textContent='監視停止中';$('#decisionBody').textContent='記録・サイン監視を再開するまで新しいENTRY判定は行いません。';
      }else if(state.phase==='HOLD'||state.phase==='BASELINE'){
        guide.className='decisionGuide WAIT';$('#decisionTitle').textContent='データ確認中・取引見送り';$('#decisionBody').textContent=state.reason||'銘柄・価格・連続した確定足の確認が終わるまで待機してください。';
      }else{
        guide.className='decisionGuide WAIT';$('#decisionTitle').textContent=isWinOpen?'確認帯の時間内ですが、シグナル未成立':'シグナルなし・次の判定待ち';$('#decisionBody').textContent=isWinOpen?'今は買い・売りの条件がそろっていません。今回は見送りです。':'次の足が確定してから再判定します。方向候補だけで先に入らないでください。';
      }
      const curPct=Number.isFinite(state.confidencePct)?state.confidencePct:null;
      const curBadge=direction==='WAIT'
        ?(curPct!==null?`<span class="pill pctBadge">方向一致指数 ${curPct}%</span>`:'')
        :(state.strong?`<span class="pill strong">★強 ${curPct!==null?curPct+'%':''}</span>`:state.medium?`<span class="pill medium">◆中 ${curPct!==null?curPct+'%':''}</span>`:`<span class="pill pctBadge">候補 ${curPct!==null?curPct+'%':''}</span>`);
      const detail=`<div class="row spread"><b>${esc(context?.symbol||'銘柄未確認')} <span class="pill">${context?.horizon||1}分</span></b><span class="phase ${esc(state.phase)}">${esc(phaseNames[state.phase]||state.phase)}</span></div><div class="row spread"><div class="direction ${direction}">${displayDirection}</div>${curBadge}</div><p class="reason">${esc(state.reason||'新しい確定足の判定を待っています')}</p><div class="currentTimes"><div><span>${isEntry?'サインの基準開始':'直近の確定足'}</span><b>${time(isEntry?state.entryAt:state.asOf)}</b></div><div><span>${isEntry?'参考判定期限':'銘柄ID'}</span><b>${isEntry?time(state.expiryAt):esc(context?.assetId||'未確認')}</b></div></div>`;
      const box=$('#current');box.className='current '+(direction!=='WAIT'?direction:state.phase);
      if (detail!==lastDetailHTML) {box.innerHTML=detail;lastDetailHTML=detail;}
      const settings=context?.settings||{};
      $('#modeLine').textContent=`17手法（既存8＋追加5＋3分/5分・構造・RSI） ｜ 連敗停止 OFF ｜ 成績フィルター ${settings.strict?'ON':'OFF'} ｜ 経済情報 ${settings.newsRequired?'ON':'OFF'}`;
      $('#entryCount').textContent=isEntry?'1':'0';

      const rows=SYMBOLS.map(symbol=>references.find(r=>r.symbol===symbol)||{symbol,ok:false,candidate:'WAIT',reason:'価格・履歴の取得待ち',diagnostic:null});
      const isFresh=row=>row.ok && Number.isFinite(row.updatedAt) && now-row.updatedAt>=0 && now-row.updatedAt<=90000;
      const freshCount=rows.filter(isFresh).length;
      const historyCount=rows.filter(r=>r.diagnostic?.feedOk===true&&r.diagnostic?.historyReady===true&&r.diagnostic?.stale!==true).length;
      const allSnap=engine.snapshot({now});
      const lg=allSnap.lossGuard||{locked:false,consecutiveLosses:0,remainingMs:0};
      const lgEl=$('#lossGuardBanner');
      if(lgEl){
        lgEl.hidden=false;
        lgEl.className='brokerNotice';
        lgEl.textContent=`連敗による自動停止：OFF ｜ 現在 ${lg.consecutiveLosses||0}連敗（記録のみ・シグナル停止なし）`;
      }
      const symStatsMap=new Map(SYMBOLS.map(s=>[s,engine.snapshot({now,symbol:s}).stats]));
      $('#referenceStatus').textContent=`履歴準備 ${historyCount}/${SYMBOLS.length} ｜ サイン評価 ${freshCount}/${SYMBOLS.length} ｜ 本体：${actualBroker||'未確認'}`;
      $('#standbyCount').textContent=String(rows.filter(r=>isFresh(r)&&['HIGH','LOW'].includes(r.candidate)).length);

      let visible=rows.filter(r=>CORE_INDEX_SYMBOLS.has(r.symbol)||!ui.strongOnly||(r.strong===true&&isFresh(r)));
      visible.sort((a,b)=>{
        const coreA=CORE_INDEX_SYMBOLS.has(a.symbol)?1:0,coreB=CORE_INDEX_SYMBOLS.has(b.symbol)?1:0;
        if(coreA!==coreB)return coreB-coreA;
        const sa=(isFresh(a)&&['HIGH','LOW'].includes(a.candidate))?(a.strong?3:2):0;
        const sb=(isFresh(b)&&['HIGH','LOW'].includes(b.candidate))?(b.strong?3:2):0;
        if(sb!==sa)return sb-sa;
        const wa=symStatsMap.get(a.symbol),wb=symStatsMap.get(b.symbol);
        const wra=(wa&&wa.resolved>=3&&Number.isFinite(wa.winRate))?wa.winRate:0.6;
        const wrb=(wb&&wb.resolved>=3&&Number.isFinite(wb.winRate))?wb.winRate:0.6;
        if(Math.abs(wrb-wra)>=0.05)return wrb-wra;
        const pa=Number(a.confidencePct||0),pb=Number(b.confidencePct||0);
        if(pb!==pa)return pb-pa;
        return SYMBOLS.indexOf(a.symbol)-SYMBOLS.indexOf(b.symbol);
      });
      const html=visible.length?visible.map(row=>{
        const selected=row.symbol===context?.symbol;
        const onBroker=!!curBroker && actualBroker===row.symbol;
        const assetId=verifiedMap.get(row.symbol);
        const fresh=isFresh(row),diag=row.diagnostic||{};
        const liveOverride=selected && isEntry;
        const dir=liveOverride?state.direction:(fresh&&['HIGH','LOW'].includes(row.candidate)?row.candidate:'WAIT');
        const strongFlag=liveOverride?state.strong:row.strong;
        const mediumFlag=liveOverride?state.medium:row.medium;
        const pctRaw=liveOverride?(state.confidencePct??row.confidencePct):row.confidencePct;
        const pctVal=pctRaw==null?'--':pctRaw;
        const lvTag=dir==='WAIT'?'':(strongFlag?'[強]':mediumFlag?'[中]':'[候補]');
        const arrowText=dir==='HIGH'?`▲ HIGH ${lvTag}`:dir==='LOW'?`▼ LOW ${lvTag}`:'― 待機';
        const bars=Number(diag.barCount)||0;
        const ageSec=Number.isFinite(row.updatedAt)?Math.max(0,Math.floor((now-row.updatedAt)/1000)):null;
        const feedText=fresh
          ?`LIVE ${ageSec===null?'時刻不明':ageSec+'秒前'}${diag.feedOk===true?'・価格OK':''}`
          :(row.ok?'STALE・更新停止':'FEED待ち');
        const historyText=diag.historyReady===true&&diag.stale!==true?'履歴OK':`履歴準備中(${bars}本)`;
        const timingSub=dir==='WAIT'
          ?(fresh?`方向条件未成立 ｜ スコア差 ${Number(row.weightedScore||0)>=0?'+':''}${Number(row.weightedScore||0).toFixed(2)}`:'履歴確認中')
          :`方向スコア ${pctVal}/100 ｜ ${liveOverride?'ENTRY成立・本体注文は未確認':(isWinOpen?'確認帯内・ENTRY未成立':'受付終了・次回確認帯待ち')}`;

        const stSym=symStatsMap.get(row.symbol);
        const wrText=(stSym&&stSym.resolved>0&&Number.isFinite(stSym.winRate))?` ｜ 参考的中率${(stSym.winRate*100).toFixed(0)}%・検証${stSym.resolved}件`:'';
        const lowWrWarn=(stSym&&stSym.resolved>=4&&Number.isFinite(stSym.winRate)&&stSym.winRate<0.55);
        const simpleStatus=`${feedText} ｜ ${historyText} ｜ ${!fresh?(row.reason||'方向判定停止'):(dir==='WAIT'?'方向一致待ち':`${lg.locked?'[ロック中] ':lowWrWarn?'[参考的中率低め] ':''}${strongFlag?'★強シグナル':mediumFlag?'◆中シグナル':'方向候補（強度条件未達）'}`)}${wrText}`;
        return `<button class="asset${selected?' selected':''}${dir!=='WAIT'?' hasSignal'+dir:''}" type="button" data-symbol="${esc(row.symbol)}" ${working?'disabled':''}>
          <div class="assetMain">
            <div class="assetTitleRow">
              <span class="assetName">${esc(row.symbol)}</span>
              ${onBroker?'<span class="tagBroker">本体表示中</span>':''}
              ${assetId?`<span class="tagId">#${esc(assetId)}</span>`:'<span class="tagId missing">ID未確認</span>'}
            </div>
            <small>${esc(simpleStatus)}</small>
          </div>
          <div class="timingBox ${dir}${strongFlag&&dir!=='WAIT'?' STRONG':''}${liveOverride?' ENTRY':''}">
            <span class="timingArrow">${arrowText}</span>
            <span class="timingSub">${timingSub}</span>
          </div>
        </button>`;
      }).join(''):'<div class="empty">現在、★強の条件を満たすサイン候補はありません。</div>';
      if (html!==lastRowsHTML) {$('#assets').innerHTML=html;lastRowsHTML=html;}

      // Extra 5 broker-only pairs
      const extraList=ALL_PAIRS.filter(p=>!ANALYSIS_SET.has(p));
      const extraHtml=extraList.map(name=>{
        const id=verifiedMap.get(name),onBroker=!!curBroker&&actualBroker===name;
        return `<button type="button" class="extraPair" data-extra-symbol="${esc(name)}" aria-current="${onBroker}" ${working||!cReady?'disabled':''}><b>${esc(name)}</b><small>${id?'#'+esc(id):'ID未確認'}</small></button>`;
      }).join('');
      if (extraHtml!==lastExtraHTML) {$('#extraPairs').innerHTML=extraHtml;lastExtraHTML=extraHtml;}
      $('#extraPairsBox').hidden=!ui.showExtraPairs;
      $('#toggleExtraPairs').textContent=ui.showExtraPairs?'本体のみ5銘柄を隠す ▴':'本体のみ5銘柄を表示（AI対象外） ▾';

      const snap=engine.snapshot({now,symbol:context?.symbol||'__none__',horizon:context?.horizon||1,strongOnly:ui.strongOnly});
      const stats=statsHTML(snap.stats);
      if (stats!==lastStatsHTML) {$('#currentStats').innerHTML=stats;lastStatsHTML=stats;}
      $('#currentStatsTitle').textContent=(context?.symbol||'この銘柄')+'・'+(context?.horizon||1)+'分の記録'+(ui.strongOnly?'（★強）':'');
      const recent=(snap.records||[]).slice(0,10).reverse();
      $('#lastTen').innerHTML=recent.length?recent.map(r=>{
        const dir=r.direction==='HIGH'?'▲':r.direction==='LOW'?'▼':'・';
        return `<div class="markItem" title="${esc(dateTime(r.entryAt)+' '+(r.direction||'')+' '+resultName[r.result])}"><span class="dirMark">${dir}</span><span class="outcome ${esc(r.result)}">${mark[r.result]||'?'}</span><time>${esc(time(r.entryAt))}</time></div>`;
      }).join(''):'<span class="muted" style="width:auto;background:none;align-self:center">この通貨・判定時間の記録はまだありません</span>';
      $('#journalMiniSummary').textContent=`${recent.length}件 · ${context?.symbol||'未選択'} · ${context?.horizon||1}分`;
    }

    if (ui.tab==='id') {
      const ids=currencyState?.ids,missing=(ids?.missing||[]).map(canonical);
      const otcCurrent=/ OTC$/.test(actualBroker);
      $('#idCounts').textContent=ids?`表示確認 ${ids.displayVerified} / ID候補 ${ids.candidateIds} / 照合可能 ${ids.usableForValidation}${missing.length?' ｜ 未確認: '+missing.join('・'):''}`:'ID保存情報を確認中';
      for (const id of ['initIdsBtn','readIds','inspect','inspectFull','backup','restore']) $('#'+id).disabled=working||!cReady;
      $('#initIdsBtn').disabled=working||!cReady||otcCurrent;
      $('#allowOtc429').disabled=working||!cReady;
      $('#copyCurrencyLog').disabled=!currencyService;
    }

    if (ui.tab==='history') renderHistory();
    renderFooter();place();updateSizeLevel();
  }

  function renderHistory() {
    const snap=engine.snapshot(historyFilter()),stats=snap.stats||{},records=snap.records||[];
    $('#historyStats').innerHTML=statsHTML(stats);
    $('#denominator').textContent=`的中率の分母 ${stats.resolved||0}件 ｜ 判定待ち ${stats.pending||0}件 ｜ 欠損 ${stats.missing||0}件`;
    const html=records.length?records.slice(0,ui.historyLimit).map(r=>`<article class="record"><div class="row spread"><b>${esc(r.symbol)} · ${r.horizon}分 ${r.strong?'★':''}</b><span class="result ${esc(r.result)}">${esc(resultName[r.result]||r.result)}</span></div><div class="row spread"><strong class="${esc(r.direction)}">${r.direction==='HIGH'?'▲ HIGH':'▼ LOW'}</strong><time>${esc(dateTime(r.entryAt))}</time></div><div class="prices">基準 ${price(r.entry)} → 期限 ${r.exit===null?'未確定':price(r.exit)} ｜ ${time(r.expiryAt)}</div></article>`).join(''):'<div class="empty">この条件の記録はまだありません。</div>';
    if (html!==lastHistoryHTML) {$('#records').innerHTML=html;lastHistoryHTML=html;}
    $('#more').hidden=records.length<=ui.historyLimit;
    $('#clearBox').hidden=!clearArmed;
    $('#csv').disabled=!records.length;$('#json').disabled=!records.length;
  }
  function download(filename,body,type) {
    const url=URL.createObjectURL(new Blob([body],{type}));
    const a=document.createElement('a');a.href=url;a.download=filename;document.documentElement.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  function csvCell(value) {
    let s=value===null||value===undefined?'':String(value);
    if (typeof value==='string' && /^[\s\u0000-\u001f]*[=+\-@]/.test(s)) s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  function exportCSV() {
    const records=engine.snapshot(historyFilter()).records;
    const fields=['id','symbol','assetId','horizon','direction','strong','asOf','entryAt','expiryAt','entry','exit','detectedAt','settledAt','result','weightedScore','agreement','source','reason'];
    const lines=[fields.map(csvCell).join(','),...records.map(r=>fields.map(k=>csvCell(r[k])).join(','))];
    download('Bubinga_Signal_History.csv','\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8');
  }
  function safeAction(name,...args) {
    try {const result=actions[name]?.(...args);if(result?.catch)result.catch(e=>{lastError=String(e.message||e);renderFooter();});}
    catch(e){lastError=String(e.message||e);renderFooter();}
  }
  function open() {ui.open=true;render();place();persist();}
  function close() {ui.open=false;render();persist();$('#launch').focus?.();}
  function openCurrencyTab() {ui.open=true;ui.collapsed=false;ui.tab='watch';render();place();persist();}

  function ingestData(input) {
    if (!restored || writeBlocked || !input || !SYMBOLS.includes(input.symbol)) return null;
    try {
      return commit(engine.observe({symbol:input.symbol,assetId:input.assetId,horizon:1,result:null,
        bars:input.bars||[],now:Number.isFinite(input.now)?input.now:Date.now(),allowed:false,
        dataValid:input.dataValid===true,source:input.source||''}),false);
    } catch(error) {return failClosed(error);}
  }
  function observe(input) {
    if (!input || typeof input!=='object') return null;
    context={...input,now:Number.isFinite(input.now)?input.now:Date.now(),horizon:[1,3,5].includes(Number(input.horizon))?Number(input.horizon):1,
      assetId:input.assetId==null?'':String(input.assetId),allowed:input.allowed===true,dataValid:input.dataValid===true};
    if (!restored || writeBlocked) {render();return null;}
    try {
      if (!input.result || input.offline || !SYMBOLS.includes(input.symbol)) {
        engine.suspend({now:context.now,reason:input.reason||'ライブ判定の準備待ちです'});latestState=null;
        render();return null;
      }
      return commit(engine.observe({...context,allowed:context.allowed&&ui.enabled&&!document.hidden,
        reason:!ui.enabled?'記録を一時停止しています':context.reason}));
    } catch(error) {return failClosed(error);}
  }
  function getDiagnostics() {
    const snap=engine.snapshot({now:Date.now()});
    return {version:VERSION,ready:restored,recording:ui.enabled&&!writeBlocked,writeBlocked,saveInFlight,open:ui.open,storageStatus,lastError,
      selected:context?{symbol:context.symbol,assetId:context.assetId,horizon:context.horizon,allowed:context.allowed,dataValid:context.dataValid,offline:!!context.offline,reason:context.reason||'',updatedAt:context.now}:null,
      currency:{current:currencyState?.current||null,lastFailure:lastCurrencyFailure,service:currencyService?.diagnostics?.()||null},
      panel:{width:ui.width,height:ui.height,x:ui.x,y:ui.y,collapsed:ui.collapsed},
      display:displayState(Date.now()),stats:snap.stats,recordCount:snap.records.length,method:snap.meta,
      chartOverlay:latestNativeChartStatuses.lightweight?{...latestNativeChartStatuses.lightweight,channels:{...latestNativeChartStatuses}}:(latestNativeChartStatus?{...latestNativeChartStatus,channels:{...latestNativeChartStatuses}}:null)};
  }
  const api={version:VERSION,observe,ingestData,open,close,openCurrency:openCurrencyTab,getDiagnostics,
    setReferenceRows(rows){references=(Array.isArray(rows)?rows:[]).filter(r=>r&&SYMBOLS.includes(r.symbol)).map(r=>({...r,
      diagnostic:r.diagnostic&&typeof r.diagnostic==='object'?{...r.diagnostic}:null}));render();},
    connect(callbacks){actions={...actions,...callbacks};},
    snapshot(filter){return engine.snapshot({now:Date.now(),...filter});},
    exportState(){return engine.exportState();}};
  g.BAI_SIGNAL_MONITOR=api;

  $('#launch').onclick=()=>ui.open?close():open();$('#close').onclick=close;
  $('#collapse').onclick=()=>{ui.collapsed=!ui.collapsed;render();persist();};
  $('#pause').onclick=()=>{ui.enabled=!ui.enabled;engine.suspend({now:Date.now(),reason:ui.enabled?'再開後の新しい確定足を待ちます':'記録を一時停止しています'});latestState=null;render();persist();};
  $('#analysis').onclick=()=>{safeAction('openAnalysis');};
  $('#refresh').onclick=()=>safeAction('refresh');
  $('#toggleExtraPairs').onclick=()=>{ui.showExtraPairs=!ui.showExtraPairs;render();};
  $('#cancelBroker').onclick=()=>{if(currencyBusy()&&currencyService){try{currencyService.cancel();setCurrencyNotice('切替中止を要求しました');}catch(_){}}};
  $('#allowOtc429').onchange=()=>{otcTouched=true;try{chrome.storage.local.set({[OTC_KEY]:$('#allowOtc429').checked===true});}catch(_){}};
  $('#initIdsBtn').onclick=()=>runCurrencyTask('initialize');
  $('#readIds').onclick=()=>runCurrencyTask('readIds');
  $('#inspect').onclick=()=>runCurrencyTask('inspect',false);
  $('#inspectFull').onclick=()=>runCurrencyTask('inspect',true);
  $('#backup').onclick=()=>{if(currencyBusy())return;try{const txt=connectCurrency()?.backup();if(txt)navigator.clipboard?.writeText(txt).then(()=>setCurrencyNotice('IDバックアップをコピーしました')).catch(()=>g.prompt?.('IDバックアップ',txt));}catch(e){setCurrencyNotice(String(e?.message||e),true);}};
  $('#restore').onclick=()=>{if(currencyBusy())return;try{const api=connectCurrency(),txt=g.prompt?.('IDバックアップJSONを貼り付けてください');if(!api||!txt)return;const rep=api.restore(txt);refreshCurrencyState();setCurrencyNotice(rep?.ok?'IDを復元しました':(rep?.reason||'復元に失敗しました'),!rep?.ok);}catch(e){setCurrencyNotice(String(e?.message||e),true);}};
  $('#copyCurrencyLog').onclick=()=>{try{const txt=JSON.stringify(getDiagnostics().currency,null,2);navigator.clipboard?.writeText(txt).then(()=>setCurrencyNotice('通貨ログをコピーしました')).catch(()=>g.prompt?.('通貨ログ',txt));}catch(_){}};

  $('#nativeChartDrawToggle').onchange=e=>{
    const enabled=e.target.checked===true;
    $('#nativeChartStatus').textContent=enabled?'本体チャートへの表示を要求中。銘柄・1分足・価格照合後に反映します。':'本体チャートへのBUY/SELL矢印表示をOFFにしました。';
    try{window.postMessage({__BST31:true,kind:'NATIVE_DRAW_SET',enabled},location.origin);}catch(_){ }
  };
  if($('#nativeStudyDrawToggle'))$('#nativeStudyDrawToggle').onchange=e=>{
    const enabled=e.target.checked===true;
    const st=$('#nativeChartStatus');
    if(st)st.textContent=enabled
      ?'TradingViewへEMA9/20/100/200の追加を要求中…'
      :'本体チャートのインジケータ表示をOFFにしました。';
    try{window.postMessage({__BST31:true,kind:'NATIVE_STUDY_SET',enabled},location.origin);}catch(_){}
  };
  if($('#syncNativeNow'))$('#syncNativeNow').onclick=()=>{
    const st=$('#nativeChartStatus');
    if(st)st.textContent='本体チャートのインジケータ・矢印を手動再同期しています…';
    try{window.postMessage({__BST31:true,kind:'NATIVE_FORCE_RESYNC'},location.origin);}catch(_){}
  };
  // v4.5.45: synchronize the checked-by-default indicator toggle into the
  // analysis controller after all content scripts are mounted.
  setTimeout(()=>{try{window.postMessage({__BST31:true,kind:'NATIVE_STUDY_SET',enabled:$('#nativeStudyDrawToggle')?.checked!==false},location.origin);}catch(_){}},900);

  $('#strongOnly').onchange=e=>{ui.strongOnly=e.target.checked;render();persist();};
  $('#historyStrong').onchange=e=>{ui.strongOnly=e.target.checked;ui.historyLimit=20;render();persist();};
  $('#historySymbol').onchange=e=>{ui.historySymbol=SYMBOLS.includes(e.target.value)?e.target.value:'';ui.historyLimit=20;render();persist();};
  $('#historyHorizon').onchange=e=>{ui.historyHorizon=['1','3','5'].includes(e.target.value)?e.target.value:'';ui.historyLimit=20;render();persist();};
  $('#more').onclick=()=>{ui.historyLimit+=20;render();};
  $('#csv').onclick=exportCSV;
  $('#json').onclick=()=>download('Bubinga_Signal_History.json',JSON.stringify(engine.snapshot(historyFilter()),null,2),'application/json');
  $('#diagnostic').onclick=()=>download('Bubinga_Signal_Diagnostic.json',JSON.stringify(getDiagnostics(),null,2),'application/json');
  $('#clear').onclick=()=>{clearArmed=true;render();};$('#cancelClear').onclick=()=>{clearArmed=false;render();};
  $('#confirmClear').onclick=()=>{if(!clearArmed)return;engine.clearHistory({now:Date.now()});latestState=null;clearArmed=false;lastHistoryHTML='';lastStatsHTML='';render();persist();};
  $('#resetPosition').onclick=()=>{ui.x=null;ui.y=null;setSizeStep(1);place();persist();};
  $('#smaller').onclick=()=>setSizeStep((ui.sizeStep<0?nearestSizeStep():ui.sizeStep)-1);
  $('#larger').onclick=()=>setSizeStep((ui.sizeStep<0?nearestSizeStep():ui.sizeStep)+1);

  view.addEventListener('click',event=>{
    const tab=event.target.closest?.('[data-tab]')?.getAttribute('data-tab');
    if (['watch','history','id','about'].includes(tab)) {ui.tab=tab;render();persist();return;}
    const horizon=Number(event.target.closest?.('[data-horizon]')?.getAttribute('data-horizon'));
    if ([1,3,5].includes(horizon)) {safeAction('selectHorizon',horizon);return;}
    const symbol=event.target.closest?.('[data-symbol]')?.getAttribute('data-symbol');
    if (SYMBOLS.includes(symbol)) {
      void switchCurrencyAndAnalysis(symbol);
      return;
    }
    const extraSymbol=event.target.closest?.('[data-extra-symbol]')?.getAttribute('data-extra-symbol');
    if (ALL_PAIRS.includes(extraSymbol)) {
      void switchCurrencyAndAnalysis(extraSymbol);
    }
  });

  document.addEventListener('bai-currency-panel-open',()=>openCurrencyTab());
  document.addEventListener('bai-currency-selection-confirmed',event=>{
    const detail=event?.detail;
    if(!detail?.symbol)return;
    refreshCurrencyState();
    if(detail.current?.id){
      setCurrencyNotice(`連動切替確認：${canonical(detail.symbol)} #${detail.current.id}`);
    }
    render();
  });

  const handle=$('#drag');
  handle.addEventListener('pointerdown',event=>{
    if (event.button!==undefined&&event.button!==0) return;
    const rect=desk.getBoundingClientRect();
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};
    handle.setPointerCapture?.(event.pointerId);event.preventDefault?.();
  });
  handle.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;ui.x=drag.left+event.clientX-drag.x;ui.y=drag.top+event.clientY-drag.y;place();});
  const endDrag=event=>{if(!drag||event.pointerId!==drag.id)return;drag=null;ui.x=parseFloat(desk.style.left);ui.y=parseFloat(desk.style.top);persist();};
  handle.addEventListener('pointerup',endDrag);handle.addEventListener('pointercancel',endDrag);handle.addEventListener('lostpointercapture',endDrag);
  handle.addEventListener('keydown',event=>{
    const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[event.key];
    if (!delta) return;event.preventDefault();const rect=desk.getBoundingClientRect();ui.x=rect.left+delta[0];ui.y=rect.top+delta[1];place();persist();
  });

  let resizeDrag=null;
  const resizeHandle=$('#resizeGrip');
  resizeHandle.addEventListener('pointerdown',event=>{
    if(event.button!==undefined&&event.button!==0)return;
    resizeDrag={id:event.pointerId,x:event.clientX,y:event.clientY,width:parseFloat(desk.style.width)||ui.width,height:parseFloat(desk.style.height)||ui.height};ui.sizeStep=-1;updateSizeLevel();
    resizeHandle.setPointerCapture?.(event.pointerId);event.preventDefault?.();event.stopPropagation?.();
  });
  resizeHandle.addEventListener('pointermove',event=>{
    if(!resizeDrag||event.pointerId!==resizeDrag.id)return;
    ui.width=Math.max(190,resizeDrag.width+event.clientX-resizeDrag.x);
    ui.height=Math.max(250,resizeDrag.height+event.clientY-resizeDrag.y);
    place();
  });
  const endResize=event=>{if(!resizeDrag||event.pointerId!==resizeDrag.id)return;resizeDrag=null;ui.width=parseFloat(desk.style.width)||ui.width;ui.height=parseFloat(desk.style.height)||ui.height;persist();};
  resizeHandle.addEventListener('pointerup',endResize);resizeHandle.addEventListener('pointercancel',endResize);resizeHandle.addEventListener('lostpointercapture',endResize);

  for(const type of ['click','pointerdown','pointerup','touchstart','touchend'])view.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);window.visualViewport?.addEventListener('scroll',place);
  document.addEventListener('visibilitychange',()=>{
    engine.suspend({now:Date.now(),reason:'ページ復帰後の新しい確定足を待ちます'});latestState=null;
    if(context)context.now=0;render();
  });
  setInterval(()=>{
    if(!restored)return;
    try {
      refreshCurrencyState();
      const delta=engine.tick({now:Date.now()});
      if(delta?.settledRecords?.length)persist();
      if(!document.hidden)render();
    } catch(error) {failClosed(error);}
  },1000);

  function restore(value) {
    let restoredChanges=null;
    try {
      if(value!=null&&(typeof value!=='object'||![1,2].includes(value.schemaVersion)))throw Error('保存形式を確認できません');
      if(value?.schemaVersion===1||value?.schemaVersion===2){
        const saved=value.ui||{};
        for(const key of ['open','collapsed','enabled','strongOnly'])if(typeof saved[key]==='boolean')ui[key]=saved[key];
        if(['watch','history','id','about'].includes(saved.tab))ui.tab=saved.tab;
        if(SYMBOLS.includes(saved.historySymbol))ui.historySymbol=saved.historySymbol;
        if(['1','3','5'].includes(saved.historyHorizon))ui.historyHorizon=saved.historyHorizon;
        for(const key of ['x','y'])if(Number.isFinite(saved[key]))ui[key]=saved[key];
        if(Number.isFinite(saved.width))ui.width=Math.max(190,Math.min(1200,saved.width));
        if(Number.isFinite(saved.height))ui.height=Math.max(250,Math.min(1600,saved.height));
        ui.sizeStep=Number.isInteger(saved.sizeStep)&&saved.sizeStep>=-1&&saved.sizeStep<4?saved.sizeStep:-1;
        if(value.schemaVersion===1&&ui.sizeStep>=0){
          const v=viewport(),preset=sizeForViewport(SIZE_STEPS[ui.sizeStep],v);
          ui.width=Math.round(v.w*preset.w);ui.height=Math.round(v.h*preset.h);
          ui.x=null;ui.y=null;
        }
        if(value.engine){
          restoredChanges=engine.restoreState(value.engine,{now:Date.now()});
          if(restoredChanges?.reason)throw Error(restoredChanges.reason);
        }
      }
      storageStatus='読込完了';
    } catch(e){storageStatus='履歴読込エラー・記録保留';lastError=String(e.message||e);restored=false;latestState=null;render();return;}
    restored=true;latestState=null;
    if(value==null)setSizeStep(1,false);
    render();updateSizeLevel();
    if(restoredChanges?.settledRecords?.length)persist();
  }
  try {
    if(!g.chrome?.storage?.local?.get)throw Error('保存APIを利用できません');
    chrome.storage.local.get([STORAGE_KEY,OTC_KEY],values=>{
      const error=chrome.runtime?.lastError;
      if(!otcTouched && $('#allowOtc429')) $('#allowOtc429').checked=values?.[OTC_KEY]===true;
      if(error){storageStatus='履歴読込エラー・記録保留';lastError=String(error.message||error);restored=false;render();return;}
      restore(values?.[STORAGE_KEY]);
    });
  } catch(e){storageStatus='履歴読込エラー・記録保留';lastError=String(e.message||e);restored=false;render();}
  connectCurrency();
  render();
})(globalThis);
