(()=>{
'use strict';
if(window.top!==window||globalThis.__BAI_PANEL__)return;globalThis.__BAI_PANEL__=true;
const A=globalThis.BubingaAI,U=globalThis.BAI_UI_HELPERS||{},FX=U.PAIR_PRESETS||[],W421=U.WATCHLIST_421||[{id:'GBP/JPY',label:'GBP/JPY'},{id:'USD/JPY',label:'USD/JPY'},{id:'EUR/USD',label:'EUR/USD'},{id:'EUR/JPY',label:'EUR/JPY'},{id:'AUD/JPY',label:'AUD/JPY'},{id:'LATAM',label:'Latman'},{id:'BIN IDX',label:'Bix'},{id:'ASIA',label:'Asia'}],allowed421=new Set(W421.map(x=>x.id)),standalone=!!document.getElementById('bai-app'),host=document.createElement('div');
host.id='bai-shadow-host';if(!standalone)host.classList?.add?.('bai-unified-default');(standalone?document.getElementById('bai-app'):document.documentElement).appendChild(host);
const root=host.attachShadow({mode:'closed'}),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
root.innerHTML=`<style>
:host{all:initial;font:14px/1.6 system-ui,sans-serif;color:#edf5ff}*{box-sizing:border-box}button,input,select{font:inherit}button,select,input{min-height:44px;border:1px solid #354766;border-radius:10px;padding:9px;background:#17243b;color:#f1f6ff}button{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #68ddd0}a{color:#8ae5dc}.launch{position:fixed;bottom:22px;right:12px;z-index:2147483647;background:#124f4a;box-shadow:0 4px 20px #0008}.panel{position:fixed;right:8px;bottom:78px;width:440px;max-width:calc(100vw - 16px);max-height:88vh;overflow:auto;overscroll-behavior:contain;z-index:2147483646;border:1px solid #354766;border-radius:18px;background:#0c1526;box-shadow:0 16px 48px #0009;padding:18px}.standalone{position:static;width:860px;max-width:100%;max-height:none;margin:0 auto;box-shadow:none}.head{display:flex;justify-content:space-between;align-items:center;gap:8px}.eyebrow{color:#74ded1;letter-spacing:.12em;font-size:11px}h1{font-size:22px;margin:2px 0 12px}h2{font-size:15px;margin:15px 0 8px}p{margin:8px 0}.muted{color:#a4b2c9;font-size:12px}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.row>*{flex:1;min-width:0}.card{background:#142139;border:1px solid #263653;padding:14px;border-radius:13px;margin-top:12px}.signal{font-size:34px;font-weight:800;letter-spacing:.03em}.HIGH{color:#65e2af}.LOW{color:#ff8796}.WAIT{color:#f1ce81}.metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px}.metrics div{background:#101b2f;border-radius:9px;padding:9px}.metrics b{display:block;font-size:17px;color:#eef5ff}canvas{width:100%;height:220px;background:#0d182b;border-radius:10px}details{margin-top:12px}summary{cursor:pointer;min-height:44px;padding:10px 0}input[type=file]{width:100%;font-size:12px}label{display:block;margin:7px 0}input[type=checkbox]{min-height:20px;width:20px;vertical-align:middle}ul{padding-left:20px}.note{border-left:3px solid #f1ce81;padding-left:10px}.hidden{display:none!important}#newslist p{border-bottom:1px solid #27364f;padding-bottom:8px}.badge{color:#f1ce81;font-weight:700}#search,#key{width:100%}@media(max-width:380px){.panel{padding:12px}.signal{font-size:28px}}

.panel{padding:0;overflow:hidden;display:flex;flex-direction:column;transform-origin:top left;isolation:isolate}
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;background:#14263e;border-bottom:1px solid #354766;flex:none}
.dragbar{flex:1;min-width:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;background:#1e3955;font-weight:700}
.dragbar:active{cursor:grabbing}.toolbar button{padding:5px 8px;font-size:12px;min-height:44px}.panelbody{overflow:auto;overscroll-behavior:contain;min-height:0;padding:16px;-webkit-overflow-scrolling:touch}
.standalone .toolbar{display:none}.standalone .panelbody{overflow:visible}.panel.standalone{overflow:visible}
#forecast{display:block;font-size:1.15em}#candidate{margin-bottom:8px}#connection{overflow-wrap:anywhere}#countdown{font-weight:700;color:#b8d7f5;margin-top:6px}#streakLine{font-size:12px;font-weight:700;color:#f7c5a0;margin:7px 0;overflow-wrap:anywhere}#savedStreak{font-weight:700;margin:8px 0}
.trendZone{margin:8px 0;padding:9px 11px;border:1px solid #52667d;border-radius:10px;background:#15263a;color:#dce9f7;font-size:12px;font-weight:800;line-height:1.45}
.trendZone.STRONG_UP,.trendZone.UP{border-color:#3b9d7b;background:#10372e;color:#9effd8}
.trendZone.STRONG_DOWN,.trendZone.DOWN{border-color:#b35470;background:#3b1d2a;color:#ffb2c3}
.trendZone.RANGE{border-color:#a88748;background:#382f1b;color:#f7d99c}
.trendZone.TRANSITION{border-color:#58718d;background:#172a40;color:#d4e2f2}

.miniHud{position:fixed;top:auto;left:8px;right:auto;bottom:68px;transform:none;touch-action:none;z-index:2147483647;background:rgba(8,23,39,.96);color:#fff;border:1px solid #47758e;border-radius:12px;padding:7px 10px;min-height:48px;width:min(360px,calc(100vw - 18px));display:flex;flex-direction:column;gap:4px;align-items:stretch;font-size:11px;font-weight:700;box-shadow:0 7px 22px #0008;white-space:nowrap;backdrop-filter:blur(6px)}
.miniHudTop,.miniHudMeta{display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}.hudGrip{flex:0 0 auto;color:#92b6d0;font-size:15px;cursor:grab}.miniHudTop span{overflow:hidden;text-overflow:ellipsis}.miniHudTrack{height:8px;display:flex;overflow:hidden;border-radius:7px;background:#27384b;border:1px solid #455e75}.miniHudTrack #hudBullBar{display:block;width:50%;background:#31d69a}.miniHudTrack #hudBearBar{display:block;width:50%;background:#ff6f86}.miniHudMeta{font-size:10px;color:#c5d8e8}.miniHudMeta span{overflow:hidden;text-overflow:ellipsis}
.miniHud .HIGH{color:#65e2af}.miniHud .LOW{color:#ff8796}.miniHud .WAIT{color:#e3c789}.miniHud .STRONG{color:#ffe29a;text-shadow:0 0 8px #ffcc6655}.miniHud .MEDIUM{color:#a5f3d8}
.alertBanner{position:fixed;left:50%;top:8px;transform:translate(-50%,-180%);transition:transform .25s ease;z-index:2147483647;pointer-events:none;max-width:95vw;background:#17273d;color:#f4f8ff;padding:10px 15px;border-radius:12px;border:2px solid #40668b;font-size:14px;font-weight:700;text-align:center;box-shadow:0 10px 25px #0008}
.alertBanner.show{transform:translate(-50%,0)}.alertBanner.HIGH{border-color:#65e2af}.alertBanner.LOW{border-color:#ff8796}
.alertPrefs{display:flex;flex-wrap:wrap;gap:8px}.alertPrefs label{font-size:12px;display:inline-flex;align-items:center;gap:4px;margin:0}.alertPrefs input{min-height:18px;width:18px}
.chartPanel{position:fixed;left:8px;top:25vh;width:500px;max-width:none;max-height:70vh;z-index:2147483647;display:flex;flex-direction:column;border:1px solid #55789d;border-radius:13px;background:#0b182b;color:#edf5ff;box-shadow:0 14px 36px #000b;transform-origin:top left;overflow:hidden}.chartToolbar{display:flex;gap:5px;align-items:center;padding:6px;background:#1a3754;flex:none}.chartToolbar button{min-height:38px;padding:4px 6px;font-size:12px}.chartDrag{flex:1;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.chartBody{overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:10px;min-height:0}.chartBody h2{margin:3px 0}.chartBody canvas{height:220px;max-width:100%}.chartQuick{position:fixed;left:8px;bottom:8px;z-index:2147483645;background:#1c456d;padding:6px 10px;min-height:39px;font-size:12px;box-shadow:0 4px 14px #0009}.chartPanel .row{gap:4px}.chartPanel .row button{font-size:11px;min-height:36px;padding:5px}.chartPanel .muted{font-size:11px}.chartPanel p{margin:6px 0}
 .chartToolbar{flex-wrap:wrap}.chartResize{position:absolute;right:1px;bottom:1px;width:28px;height:28px;min-height:28px;padding:0;border:0;border-radius:7px 0 0 0;background:rgba(87,147,169,.7);color:#fff;font-size:17px;line-height:1;touch-action:none;cursor:nwse-resize;z-index:3}
@media(max-width:480px){.chartResize{width:30px;height:30px;min-height:30px}}

/* v4.5.21 one-panel mode: keep calculations alive, hide legacy floating windows by default. */
/* Improved chart legibility: taller plot and a larger independently resizable chart window. */
:host(.bai-unified-default) .panel,:host(.bai-unified-default) .chartPanel,:host(.bai-unified-default) .chartQuick,:host(.bai-unified-default) .alertBanner,:host(.bai-unified-default) #toggle{display:none!important}
/* Both floating tools stay independent: one analysis view and one chart. */
.panel{border-color:#3b6a84;box-shadow:0 12px 38px #000c}
.chartPanel{border-color:#5b8eb7;box-shadow:0 12px 38px #000c}
.toolbar{gap:4px;padding:5px;background:#142d43}
.toolbar button{min-height:34px;font-size:11px;padding:4px 6px;border-radius:7px}
.chartToolbar{gap:4px;padding:5px;background:#183f5b}
.chartToolbar button{min-height:34px;font-size:11px;padding:4px 6px;border-radius:7px}
.chartDrag{min-width:70px;font-weight:700}
#arrange,#chartArrange{color:#9bf5df;border-color:#418b82;font-weight:700}
#chartQuick{border:1px solid #3a7d95;border-radius:12px}
.panelbody{padding:12px}
.panelbody h1{font-size:19px;margin-bottom:6px}
.panelbody .card{padding:11px;margin-top:8px}
.panelbody .signal{font-size:27px;line-height:1.15}
.chartBody{padding:8px}
.chartBody canvas{height:420px}
#layoutHint{font-size:10px;line-height:1.25;color:#9ed5c9;padding:2px 6px;background:#102d37}
.dualSummary{display:flex;gap:6px;align-items:center;justify-content:space-between;background:#10273b;border-bottom:1px solid #385f78;padding:6px 9px;font-weight:700;font-size:11px;flex:none;white-space:nowrap;overflow:hidden}
.dualSummary .label{color:#8bd8cb;max-width:30%;text-overflow:ellipsis;overflow:hidden}
.dualSummary .primary{font-size:16px;line-height:1.2}.dualSummary .secondary{color:#bac9df;font-size:10px;max-width:45%;overflow:hidden;text-overflow:ellipsis}
.dualSummary .HIGH{color:#65e2af}.dualSummary .LOW{color:#ff8796}.dualSummary .WAIT{color:#f1ce81}

@media(max-width:480px){.toolbar button{font-size:10px;padding:3px 5px;min-height:33px}.chartToolbar button{font-size:10px;padding:3px 4px;min-height:33px}.miniHud{width:min(320px,calc(100vw - 18px));max-width:320px;overflow:hidden}.panelbody{padding:9px}.panelbody .card{padding:9px}.panelbody .signal{font-size:24px}}


/* Multi-asset scanner and independent walk-forward family comparisons. */
.marketTools{margin:10px 0;background:#10283c;border:1px solid #376079;padding:9px;border-radius:11px}
.marketTools .row{gap:6px}.marketTools button{font-size:12px;min-height:37px;padding:5px 9px}.marketTools input[type="search"]{width:100%;min-height:37px;padding:6px}
.marketBoard{max-height:280px;overflow:auto;display:grid;grid-template-columns:1fr;gap:6px;margin-top:6px}
.marketAsset{display:flex;gap:7px;align-items:center;justify-content:space-between;text-align:left;background:#14263b;border:1px solid #344e70;border-radius:8px;min-height:48px;padding:6px 8px;width:100%}
.marketAsset strong{font-size:12px}.marketAsset small{display:block;line-height:1.4;font-size:10px;color:#abc3da}
.marketAsset .marketResult{white-space:nowrap;font-size:12px;font-weight:800}
.marketAsset.active{border-color:#6de4ca;background:#1b3747}
.familyGrid{display:grid;grid-template-columns:1fr;gap:7px}
.familyCard{border:1px solid #344a6a;background:#13243b;border-radius:9px;padding:9px}
.familyCard .familyHead{display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:700}
.familyCard small{color:#b3c6dc;display:block}
.familyCard .familyStats{font-size:12px;margin-top:4px}
.familyCard .familyStats strong{font-size:14px}

.feedQuality{display:block;border:1px solid #38617b;background:#102a3b;padding:7px 9px;border-radius:9px;font-size:12px;font-weight:700;line-height:1.5;margin:6px 0}
.feedQuality.ok{border-color:#2a9e7a;color:#a5f5d3}.feedQuality.warn{border-color:#bc8751;color:#f4d19a}
/* v4.1.7: high-contrast time-aligned markers and explicit, non-automated entry window. */
.tradeGuide{margin:10px 0;padding:12px;border:2px solid #4a6789;border-radius:12px;background:#0b2032}
.tradeGuide .tradePhase{font-size:19px;font-weight:900;line-height:1.4;color:#f3d687}
.tradeGuide.READY{border-color:#66e5ad;background:#10352d}.tradeGuide.READY .tradePhase{color:#72ffc6}
.tradeGuide.CLOSED{border-color:#58708c}.tradeGuide.CLOSED .tradePhase{color:#dce7f7}
.tradeGuide.WAIT,.tradeGuide.DATA{border-color:#ad8c55}
.tradeSlots{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px}
.tradeSlots>div{background:#142e48;border-radius:7px;padding:7px 9px}
.tradeSlots small{display:block;color:#bad2eb;font-size:11px}
.tradeSlots strong{font-size:17px;color:#fff;font-variant-numeric:tabular-nums}
.tradeFoot{font-size:11px;color:#c5d4e5;margin-top:7px}
.markLegend{display:flex;flex-wrap:wrap;gap:6px;font-size:11px;margin:6px 0;color:#dae7ff}
.markLegend span{display:inline-flex;align-items:center;gap:5px;background:#15263f;padding:4px 7px;border-radius:7px}
.markLegend b{display:inline-flex;width:20px;height:20px;align-items:center;justify-content:center;border-radius:50%;color:white;font-size:14px;background:#614c9d;border:2px solid #a18cf8}
.markLegend .won{background:#086a4c;border-color:#5cf6ad}.markLegend .lost{background:#8a293e;border-color:#ff8398}
#visibleMarkList{font-size:11px;line-height:1.5;max-height:115px;overflow:auto;background:#101e32;border:1px solid #304b6c;border-radius:8px;margin-top:6px;padding:6px}
#visibleMarkList .record{display:flex;justify-content:space-between;gap:8px;padding:3px 2px;border-bottom:1px solid #2c3950}
#visibleMarkList .record:last-child{border:0}
#visibleMarkList strong{color:#dce8ff}
#scannerBoard .unverified{border-style:dashed;opacity:.85}
@media(max-width:480px){.tradeGuide{padding:8px}.tradeSlots strong{font-size:14px}}

.currencyNative{margin:8px 0;padding:8px;border:1px solid #3f687d;border-radius:10px;background:#102537}.currencyNative .currencyStatusRow{display:flex;gap:6px;align-items:center}.currencyNative #currencySwitchStatus{flex:1;font-size:12px;line-height:1.5;overflow-wrap:anywhere}.currencyNative #openCurrencyPanel{flex:none;min-height:36px;padding:5px 8px;font-size:11px}.currencyNative .currencyWarning{color:#ffd0a4}.marketAsset:disabled{opacity:.55;cursor:default}
.hudTrend{display:block;text-align:center;font-size:22px;font-weight:900;line-height:1.3;border-radius:8px;background:#27384b;color:#e3c789}
.miniHud .hudTrend.HIGH{background:#0f5a41;color:#b9ffe2}.miniHud .hudTrend.LOW{background:#6b1f35;color:#ffd0da}
.hudChips{display:flex;gap:4px}.hudChips span{flex:1;text-align:center;border-radius:5px;background:#1d2e43;font-size:11px}
</style><button class="launch" id="toggle">AI詳細 4.12.45</button><section class="panel ${standalone?'standalone':''}" aria-label="ブビンガAI分析">
<div class="toolbar"><button id="move" class="dragbar" aria-label="パネルをドラッグで移動。矢印キーでも移動">⠿ 移動</button><button id="size" aria-label="パネルを3段階で縮小">通常</button><button id="reset" aria-label="位置と大きさを戻す">戻す</button><button id="arrange" type="button" aria-label="パネルとチャートを重ならないように整列">整列</button><button id="hud-control" aria-label="ミニHUD表示を切り替える">HUD ON</button><button id="chartOpen" type="button">チャート表示</button><button id="signalMonitorOpen" type="button">サイン監視</button><button id="returnUnified" type="button">統合画面へ戻る</button><button id="close" aria-label="パネルを閉じる">×</button></div><div class="dualSummary" aria-live="off"><span id="dualSymbol" class="label">BIN IDX・1分</span><strong id="dualSignal" class="primary WAIT">見送り</strong><span id="dualResults" class="secondary">勝率 -- ／ 連敗 --</span></div><div id="layoutHint">分析＋チャート 同時表示・どちらも移動できます</div><div class="panelbody">
<div class="head"><div><div class="eyebrow">BUBINGA · AI RESEARCH</div><h1>ブビンガ 銘柄分析</h1></div></div>
<p class="muted">v4.12.45 / 1分足MA・BB、5分足構造線、最新足シグナル</p>
<div class="row"><select id="symbol" aria-label="銘柄"><option>BIN IDX</option><option>ASIA</option><option>LATAM</option><option>CSV / JSON</option></select><select id="horizon" aria-label="判定時間"><option value="1">1分判定</option><option value="3">3分判定</option><option value="5">5分判定</option></select></div>
<div class="alertPrefs"><label><input id="autoFollow" type="checkbox" checked> 本体の銘柄に自動追従（分析で手動選択すると解除）</label><label><input id="alertSound" type="checkbox" checked> 通知音</label><label><input id="alertVibration" type="checkbox" checked> 振動</label><label><input id="alertBanner" type="checkbox" checked> バナー</label></div>

<div id="symbolMatch" class="muted" role="status">画面銘柄の照合待ち</div><div id="feedQuality" class="feedQuality" role="status">ID・履歴・ライブ価格を確認中</div><div id="catalogStatus" class="muted" role="status">画面カタログの受信待ち</div><div id="priceHealth" class="muted" role="status">価格配信を確認中</div><div id="connection" class="muted" role="status">${standalone?'ファイル分析モード。自動取得はKiwi拡張版で使用できます。':'ブビンガ実OHLCの取得待ち。ログイン後、チャートを表示してください。'}</div>
<div class="card" aria-live="polite"><div id="mode" class="badge"></div><strong id="forecast"></strong><div class="muted">総合シグナル判定</div><div id="signal" class="signal WAIT">見送り</div><div id="stage" class="badge"></div><div id="trendZone" class="trendZone TRANSITION" role="status">相場ゾーン：確定足を確認中</div><div id="tradeGuide" class="tradeGuide WAIT" role="status" aria-live="off"><div class="tradePhase" id="tradePhase">受付時刻と方向を確認中</div><div class="tradeSlots"><div><small id="entryLabel">参考開始</small><strong id="entryClock">--:--:--</strong></div><div><small id="expiryLabel">判定期限</small><strong id="expiryClock">--:--:--</strong></div></div><div id="tradeFoot" class="tradeFoot">▲▼と本体の受付・判定期限を照合してください。</div></div><div id="candidate" class="muted"></div><details><summary>17手法の投票詳細を見る</summary><div id="votes"></div></details><div id="streakLine" aria-live="off"></div><div id="lastsignal" class="muted"></div><div id="checklist" class="muted"></div><div id="timing" class="muted"></div><div id="countdown"></div><div id="reasons">履歴の取得待ち</div><p class="muted">ブビンガ側の判定期限とは連動しません。取引画面の期限も確認してください。</p></div>
<div id="chartContent"><h2>独立チャート（補助表示）</h2><p id="liveprice" aria-live="off"></p><label><input type="checkbox" id="past" checked> 過去検証の矢印・○×・勝率を表示</label><div class="row"><button id="olderpage">前の80本</button><button id="newerpage">次の80本</button><button id="latestpage">最新</button></div><label class="muted">チャートの表示範囲 <select id="windowBars"><option value="20">20本（○×を大きく）</option><option value="40">40本（通常）</option><option value="80">80本（全体を見る）</option></select></label><div id="period" class="muted"></div><div id="visibleMarks" class="muted" role="status">表示中の足にあるシグナルを確認中</div><div class="markLegend"><span><b>▲</b> 発生足・紫＝過去検証</span><span><b class="won">○</b> 的中・期限足</span><span><b class="lost">×</b> 不的中・期限足</span></div><div id="visibleMarkList">表示範囲の直近結果を確認中</div> <div id="nativeStatus" class="muted">本体チャート：SuperTrend LR・売買矢印を自動表示</div><label class="muted"><input type="checkbox" id="nativeDraw" checked> 本体チャートへBUY/SELL矢印を表示（○×は表示しない）</label><div id="nativeStudyStatus" class="muted">本体チャート指標：EMA9/20/100/200・BB(20,2)・トレンド線・支持抵抗線（RSI/ストキャスなし）</div><div id="nativeLineStatus" class="muted">本体チャート線：価格系列の照合待ち</div><div id="chartHealth" class="muted" role="status">更新時刻を確認中</div><div id="candleHealth" class="muted" role="status">ローソク足の値幅を確認中</div><canvas id="chart" width="720" height="420" aria-label="選択期間の拡大ローソク足・EMA・Supertrend・トレンドゾーン・3分/5分足・支持抵抗"></canvas><p class="muted">EMA9 / EMA20 / MA20 / MA50 / Supertrend / BB ±2σ / 3分・5分足ゾーン / 支持・抵抗</p>
<p class="muted">独立チャートは上段に▲▼（発生足）、下段に○×（判定期限足）。各印は該当する足の真上／真下に時刻をそろえて配置します。紫枠は過去検証、白枠は端末記録、○は緑、×は赤です。過去検証は価格条件で再計算し、経済情報・受付時間・成績フィルターは再現しません。3分・5分は判定期間の重複を除きます。</p><label>チャートの記録<select id="markmode"><option value="signal">成立シグナル ▲▼</option><option value="reference">参考予想を記録・表示 △▽</option></select></label><p id="markhelp" class="muted"></p><p class="muted">方向は発生足、○ 的中・× 不的中は期限の足。同値は×。判定は対象期間の始値と終値を比較します。</p></div><div id="savedStreak" class="muted"></div><details id="journal"><summary>選択中の記録履歴</summary><div id="markhistory"></div></details><div id="indicators" class="metrics"></div>
<h2>時間順の候補検証</h2><p id="olderstate" class="muted"></p><p id="testwindow" class="muted"></p><div id="stats" class="metrics"></div><p class="muted">次足始値→判定足終値で検証（毎分0〜10秒の通知時点の実約定価格ではありません）。同値は保守的に損失扱い。実約定・実取引の勝率ではありません。表示時点の価格ずれは含みません。</p>
<details><summary>設定・データ読込・書き出し</summary>
<label><input id="gate" type="checkbox"> 厳選モード（弱い相場と、直近の成績が損益分岐未満の時は見送る）</label><label><input id="strict" type="checkbox"> 過去検証の件数・成績も成立条件にする</label><label>純利益倍率（例：払戻1.80倍なら0.80）<input id="payout" type="number" min="0.01" max="2" step=".01" value=".80"></label>
<p class="muted">判定は毎分開始10秒まで。総合判定は既存8手法＋追加5指標＋上位足・市場構造・RSIダイバージェンスの17手法を直近実績で重み付けし、差1.35以上・同方向3票以上で成立します。成績条件をONにすると過去50候補以上かつ勝率の95%下限が損益分岐を上回る場合に限定します。精度保証はありません。</p>
<label>1分足CSV / JSONを読み込む<input type="file" id="file" accept=".csv,.json,text/csv,application/json"></label>
<p class="muted">CSV: time,open,high,low,close。timeは足の開始時刻（秒/msまたはタイムゾーン付きISO）。読込データは実時間シグナルにしません。</p>
<div class="row"><button id="demo">デモを試す</button><button id="refresh">再取得</button></div><div class="row"><button id="export">OHLC保存</button><button id="report">検証結果保存</button><button id="diagnostic">詳細診断ログ保存</button></div>
<p id="filemessage" class="muted" role="status"></p></details>
<details><summary>経済指標・ニュース検索</summary>
<p class="muted">Trading Economics APIを使用します。契約・APIキーが必要です。ニュースは参考表示、重要指標は全世界を対象に見送り判断へ使用します。BIN IDX等との直接の連動性は未確認です。</p>
<label><input id="newsrequired" type="checkbox"> 経済指標フィルターを有効にする</label>
<input id="key" type="password" autocomplete="off" placeholder="Trading Economics APIキー" aria-label="経済情報APIキー">
<button id="savekey">キーを保存／空欄で削除</button><button id="newsfetch">経済情報を取得</button>
<p id="newsstatus" class="muted">未設定：価格分析のみ</p>
<input id="search" type="search" placeholder="取得記事を検索（例：Japan / inflation）" aria-label="ニュース検索"><h2>経済指標（実績・予想）</h2><div id="eventslist" class="muted"></div><h2>ニュース</h2><div id="newslist"></div>
<p><a href="https://tradingeconomics.com/calendar" target="_blank" rel="noopener noreferrer">経済カレンダーを開く</a></p></details>
<p class="muted note">研究用の予想支援です。利益・勝率は保証しません。売買ボタンは操作しません。まずデモ口座で確認してください。</p>
</div></section>
<section id="chartPanel" class="chartPanel hidden" aria-label="独立チャート（補助表示）"><div class="chartToolbar"><button type="button" id="chartMove" class="chartDrag">⠿ 移動</button><button type="button" id="chartSize">100%</button><button type="button" id="chartReset">戻す</button><button type="button" id="chartArrange">整列</button><button type="button" id="chartClose">×</button></div><div class="chartBody" id="chartBody"></div><button type="button" id="chartResize" class="chartResize" aria-label="チャートパネルのサイズ変更" title="ドラッグしてサイズ変更">◢</button></section><button type="button" id="chartQuick" class="chartQuick">📈 チャート</button>
<button id="miniHud" class="miniHud" type="button" title="⠿をドラッグして移動／タップで詳細を開閉" aria-label="⠿をドラッグして移動。タップで詳細を開閉"><span class="miniHudTop"><span class="hudGrip" aria-hidden="true">⠿</span><span id="hudSymbol">BIN IDX</span><span id="hudSec">--s</span></span><span id="hudTrend" class="hudTrend WAIT">確認中</span><span id="hudChips" class="hudChips"></span><span class="miniHudTop"><span id="hudSignal" class="WAIT">サイン待ち</span><span id="hudRate">実績 --</span></span></button>
<div id="signalBanner" class="alertBanner" role="status" aria-live="polite"></div>`;
const $=s=>root.querySelector(s),panel=$('.panel'),chartPanel=$('#chartPanel');if(!chartPanel.style)chartPanel.style={};
let currencyService430=null,currencyState430=null,currencyMessage430='',currencySelected430=$('#symbol').value;
let currencyVerifiedSignature430='',currencySyncing430=false,currencyStateRevision430='',currencyRenderQueued430=false;
let restoredSettings430={};
const currencyIdConflicts430=new Map();
if(standalone&&$('#currencyNativeBox'))$('#currencyNativeBox').hidden=true;
$('#chartBody')?.appendChild?.($('#chartContent'));
if(standalone){$('#toggle').hidden=true;$('#chartQuick').hidden=true;chartPanel.style.position='relative';chartPanel.style.left='auto';chartPanel.style.top='auto';chartPanel.style.width='min(100%,680px)';chartPanel.style.maxHeight='none';chartPanel.style.margin='14px auto';chartPanel.style.transform='none';chartPanel.classList.remove?.('hidden');}

$('#toggle').onclick=()=>{panel.classList.toggle('hidden');place();chartPlace();};
$('#close').onclick=()=>{panel.classList.add('hidden');chartPlace();};
$('#returnUnified').onclick=()=>{host.classList.add('bai-unified-default');panel.classList.add('hidden');chartPanel.classList.add('hidden');};
let hudVisible=true,alertTimer=0,audioArmed=false;const alertedKeys=new Set();
function toggleMiniHud(){
 if(host.classList?.contains?.('bai-unified-default')){host.classList.remove('bai-unified-default');panel.classList.remove('hidden');}
 else host.classList?.add?.('bai-unified-default');
 place();chartPlace();placeHud();
}
const detailOpen=()=>standalone||(!host.classList?.contains?.('bai-unified-default')&&!panel.classList.contains('hidden'));
$('#hud-control').onclick=()=>{hudVisible=!hudVisible;$('#miniHud').classList.toggle('hidden',!hudVisible);$('#hud-control').textContent=hudVisible?'HUD ON':'HUD OFF';$('#toggle').classList.toggle('hidden',hudVisible);saveSettings();};
// Android requires a user gesture for WebAudio; do not repeatedly create a
// blocked AudioContext on every polling cycle.
root.addEventListener?.('pointerdown',()=>{audioArmed=true;},{passive:true});
window.addEventListener?.('pointerdown',()=>{audioArmed=true;},{once:true,passive:true});
function notifySignal(sym,h,entry,dir,score){
 if(!['HIGH','LOW'].includes(dir)||standalone)return;
 const key=[sym,h,entry,dir].join('|');if(alertedKeys.has(key))return;
 alertedKeys.add(key);if(alertedKeys.size>256)alertedKeys.delete(alertedKeys.values().next().value);
 if($('#alertBanner').checked){const banner=$('#signalBanner');banner.textContent=`${sym} ${h}分 ${dir==='HIGH'?'▲ HIGH':'▼ LOW'} ／ スコア差 ${score}`;
   banner.className='alertBanner show '+dir;clearTimeout(alertTimer);alertTimer=setTimeout(()=>banner.classList.remove('show'),4500);}
 if($('#alertVibration').checked)try{navigator.vibrate?.([120,60,120]);}catch(_){}
 if($('#alertSound').checked&&audioArmed)try{
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   const ctx=new AC(),osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(dir==='HIGH'?880:523.25,ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(dir==='HIGH'?1174.66:392,ctx.currentTime+.18);
   gain.gain.setValueAtTime(.10,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);
   osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.26);
   osc.onended=()=>{void ctx.close().catch(()=>{});};
 }catch(_){}
}
function setHud(sym,signal,now,r){
 $('#miniHud').classList.toggle('hidden',!hudVisible);$('#toggle').classList.toggle('hidden',hudVisible);
 const trend=r?.checks?.data?r.trend:null,dir=trend?.dir;
 $('#hudSymbol').textContent=sym;
 $('#hudTrend').textContent=dir==='UP'?'▲ 上昇':dir==='DOWN'?'▼ 下降':dir==='FLAT'?'◆ 方向なし':'データ確認中';
 $('#hudTrend').className='hudTrend '+(dir==='UP'?'HIGH':dir==='DOWN'?'LOW':'WAIT');
 $('#hudChips').innerHTML=(trend?.parts||[]).map(([k,v])=>'<span class="'+(v>0?'HIGH':v<0?'LOW':'WAIT')+'">'+k+(v>0?'▲':v<0?'▼':'－')+'</span>').join('');
 const skipped=r?.pred?.skipped,grade=String(r?.pred?.strengthLabel||'');
 const gradeTag=signal==='WAIT'?'':grade==='強'?' ★強':grade==='中'?' ◆中':'';
 $('#hudSignal').textContent=signal==='HIGH'?'サイン ▲ HIGH'+gradeTag:signal==='LOW'?'サイン ▼ LOW'+gradeTag:skipped==='regime'?'見送り：弱い相場':skipped==='gate'?'見送り：実績不足':'見送り';
 $('#hudSignal').className=signal+(grade==='強'?' STRONG':grade==='中'?' MEDIUM':'');
 const g=r?.pred?.gate;
 $('#hudRate').textContent=g?(g.n>=30?'実績 '+(g.rate*100).toFixed(0)+'% / 基準 '+(g.need*100).toFixed(0)+'%':'実績蓄積中 '+g.n+'/30'):'厳選OFF';
 const sec=Math.floor(now%60000/1000);$('#hudSec').textContent=sec<=10?`受付 ${10-sec}s`:`次まで ${60-sec}s`;
}

// Position is measured in layout CSS pixels, using the visual viewport bounds.
const scales=[1,.85,.70,.55];let layout={size:0,x:null,y:null},drag=null,layoutTouched=false;
let chartOpen=true,nativeOptIn=true,dualMode='tiled',chartReady=false;
function viewport(){const v=window.visualViewport;return {x:v?.offsetLeft||0,y:v?.offsetTop||0,w:v?.width||window.innerWidth||360,h:v?.height||window.innerHeight||640};}
const miniHud=$('#miniHud');let hudLayout={x:null,y:null},hudDrag=null,hudSuppressClick=false;
function placeHud(){
 if(standalone||!miniHud)return;
 const v=viewport(),margin=8,w=miniHud.offsetWidth||Math.min(320,v.w-16),h=miniHud.offsetHeight||80;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const maxX=v.x+v.w-w-margin,maxY=v.y+v.h-h-margin;
 const x=clamp(Number.isFinite(hudLayout.x)?hudLayout.x:v.x+margin,v.x+margin,maxX);
 const y=clamp(Number.isFinite(hudLayout.y)?hudLayout.y:v.y+v.h-h-68,v.y+margin,maxY);
 hudLayout.x=x;hudLayout.y=y;
 Object.assign(miniHud.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto',transform:'none'});
}
function persistHudLayout(){
 try{chrome.storage.local.set({bai_hud_layout:{x:hudLayout.x,y:hudLayout.y}})}catch(_){}
}
miniHud.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false||e.button>0)return;
 hudDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:hudLayout.x,top:hudLayout.y,moved:false};
 try{miniHud.setPointerCapture(e.pointerId)}catch(_){}
});
miniHud.addEventListener('pointermove',e=>{
 if(!hudDrag||e.pointerId!==hudDrag.id)return;
 const dx=e.clientX-hudDrag.x,dy=e.clientY-hudDrag.y;
 if(!hudDrag.moved&&Math.hypot(dx,dy)<4)return;
 hudDrag.moved=true;e.preventDefault();
 hudLayout.x=hudDrag.left+dx;hudLayout.y=hudDrag.top+dy;placeHud();
});
function finishHudDrag(e){
 if(!hudDrag||e.pointerId!==hudDrag.id)return;
 const moved=hudDrag.moved;hudDrag=null;
 if(moved){persistHudLayout();hudSuppressClick=true;setTimeout(()=>{hudSuppressClick=false},450);}
}
miniHud.addEventListener('pointerup',finishHudDrag);
miniHud.addEventListener('pointercancel',finishHudDrag);
miniHud.addEventListener('lostpointercapture',finishHudDrag);
miniHud.addEventListener('click',()=>{if(hudSuppressClick){hudSuppressClick=false;return;}toggleMiniHud();});
try{
 chrome.storage.local.get(['bai_hud_layout'],r=>{
  const saved=r?.bai_hud_layout;
  if(Number.isFinite(saved?.x))hudLayout.x=saved.x;
  if(Number.isFinite(saved?.y))hudLayout.y=saved.y;
  placeHud();
 });
}catch(_){placeHud();}

function persistLayout(){layoutTouched=true;try{chrome.storage.local.set({bai_layout:layout,bai_dual_mode:dualMode});}catch(_){}}
function dualVisible(){return chartReady&&!standalone&&dualMode==='tiled'&&chartOpen&&
 !panel.classList.contains?.('hidden')&&!chartPanel.classList.contains?.('hidden');}
function applyTiledLayout(){
 const v=viewport(),gap=10,m=8,usableH=Math.max(220,v.h-85),wide=v.w>=760;
 const sc=scales[layout.size],cs=chartScales[chartLayout.size];
 let pw,cw,ph,ch,px,cx,py,cy;
 if(wide){
  pw=Math.max(240,Math.min(440,Math.round((v.w-2*m-gap)*.405)));
  cw=Math.max(170,v.w-2*m-gap-pw);
  ph=ch=Math.max(205,Math.min(700,Math.round(usableH*.86)));
  px=v.x+m;cx=px+pw+gap;py=cy=v.y+m;
 }else{
  pw=cw=Math.max(180,v.w-2*m);
  ph=Math.max(160,Math.floor(usableH*.44));
  ch=Math.max(170,Math.floor(usableH*.50));
  if(ph+ch+gap>usableH){const ratio=(usableH-gap)/(ph+ch);ph=Math.floor(ph*ratio);ch=Math.floor(ch*ratio);}
  px=cx=v.x+m;py=v.y+m;cy=py+ph+gap;
 }
 // Every window has its own scroll container and scale; their rectangles do not overlap.
 panel.style.width=pw+'px';panel.style.maxWidth='none';panel.style.height=ph+'px';
 panel.style.maxHeight=ph+'px';panel.style.transform='scale('+sc+')';
 panel.style.left=px+'px';panel.style.top=py+'px';panel.style.right='auto';panel.style.bottom='auto';
 chartPanel.style.width=cw+'px';chartPanel.style.height=ch+'px';
 chartPanel.style.maxHeight=ch+'px';chartPanel.style.transform='scale('+cs+')';
 chartPanel.style.left=cx+'px';chartPanel.style.top=cy+'px';chartPanel.style.right='auto';chartPanel.style.bottom='auto';
 $('#size').textContent=layout.size?'縮小'+layout.size+' · '+Math.round(sc*100)+'%':'通常 · 100%';
 $('#chartSize').textContent=Math.round(cs*100)+'%';
 $('#layoutHint').textContent=wide?'横並び・分析とチャートを同時表示｜移動で自由配置':'上下並び・分析とチャートを同時表示｜各画面はスクロール可';
}
function place(){
 if(standalone)return;
 if(dualVisible()){applyTiledLayout();return;}
 const v=viewport(),scale=scales[layout.size],margin=8;
 const width=Number.isFinite(layout.w)?Math.min(layout.w,Math.max(160,(v.w-2*margin)/scale)):
  Math.min(440,Math.max(160,(v.w-margin*2)/scale));
 panel.style.width=width+'px';panel.style.maxWidth='none';panel.style.height=Number.isFinite(layout.h)?layout.h+'px':'';
 panel.style.maxHeight=Math.max(70,(v.h-96)/scale)+'px';panel.style.transform='scale('+scale+')';
 panel.style.right='auto';panel.style.bottom='auto';
 const w=width*scale,h=Math.min(panel.offsetHeight*scale,v.h-16);
 const clamp=(n,min,max)=>Math.min(Math.max(min,max),Math.max(min,n));
 layout.x=clamp(Number.isFinite(layout.x)?layout.x:v.x+v.w-w-margin,v.x+margin,v.x+v.w-w-margin);
 layout.y=clamp(Number.isFinite(layout.y)?layout.y:v.y+v.h-h-78,v.y+margin,v.y+v.h-h-margin);
 panel.style.left=layout.x+'px';panel.style.top=layout.y+'px';
 $('#size').textContent=layout.size?'縮小'+layout.size+' · '+Math.round(scale*100)+'%':'通常 · 100%';
 $('#layoutHint').textContent='自由配置｜「整列」で同時表示に戻せます';
}
function enterFreeMode(){
 if(!dualVisible())return;
 const a=panel.getBoundingClientRect?.(),b=chartPanel.getBoundingClientRect?.();
 layout={...layout,x:a?.left??parseFloat(panel.style.left),y:a?.top??parseFloat(panel.style.top),w:parseFloat(panel.style.width),h:parseFloat(panel.style.height)};
 chartLayout={...chartLayout,x:b?.left??parseFloat(chartPanel.style.left),y:b?.top??parseFloat(chartPanel.style.top),w:parseFloat(chartPanel.style.width),h:parseFloat(chartPanel.style.height)};
 dualMode='free';place();chartPlace();persistLayout();saveChartLayout();
}
function arrange(){dualMode='tiled';if(!chartOpen)setChartOpen(true);else{place();chartPlace();saveChartLayout();persistLayout();}drawPreview(true);}
$('#arrange').onclick=arrange;
$('#chartArrange').onclick=arrange;
$('#size').onclick=()=>{layout.size=(layout.size+1)%4;place();persistLayout();};
$('#reset').onclick=()=>{layout={size:0,x:null,y:null};if(chartOpen)dualMode='tiled';place();persistLayout();};
const handle=$('#move');
handle.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button>0)return;e.preventDefault();enterFreeMode();place();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:layout.x,top:layout.y};try{handle.setPointerCapture(e.pointerId);}catch(_){};});
handle.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();layout.x=drag.left+e.clientX-drag.x;layout.y=drag.top+e.clientY-drag.y;place();});
function finishDrag(e){if(!drag||e.pointerId!==drag.id)return;drag=null;persistLayout();}
handle.addEventListener('pointerup',finishDrag);handle.addEventListener('pointercancel',finishDrag);handle.addEventListener('lostpointercapture',finishDrag);
handle.addEventListener('keydown',e=>{const d={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!d)return;e.preventDefault();enterFreeMode();place();layout.x+=d[0];layout.y+=d[1];place();persistLayout();});
if(!standalone&&typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>place());observer.observe(panel);}
window.addEventListener?.('resize',()=>{place();chartPlace();placeHud();});window.visualViewport?.addEventListener('resize',()=>{place();chartPlace();placeHud();});window.visualViewport?.addEventListener('scroll',()=>{place();chartPlace();placeHud();});
if(!standalone){try{chrome.storage.local.get(['bai_layout'],r=>{if(layoutTouched)return;const v=r.bai_layout;if(v){layout={size:[0,1,2,3].includes(v.size)?v.size:0,x:Number.isFinite(v.x)?v.x:null,y:Number.isFinite(v.y)?v.y:null,w:Number.isFinite(v.w)?v.w:null,h:Number.isFinite(v.h)?v.h:null};}place();});}catch(_){};place();}

// v4.2.0: analysis and chart stay visible together, without moving the broker chart.
const chartScales=[1,.80,.65];let chartLayout={size:0,x:null,y:null,w:null,h:null},chartTouched=false;chartReady=true;
 $('#nativeDraw').checked=true;
function chartPlace(){
  if(standalone)return;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(Math.max(lo,hi),n));
  if(dualVisible()){applyTiledLayout();return;}
  const v=viewport(),scale=chartScales[chartLayout.size],margin=8;
  const width=Number.isFinite(chartLayout.w)?Math.min(chartLayout.w,Math.max(180,(v.w-2*margin)/scale)):
   Math.min(460,Math.max(180,v.w-margin*2));
  chartPanel.style.position='fixed';chartPanel.style.width=width+'px';chartPanel.style.height=Number.isFinite(chartLayout.h)?chartLayout.h+'px':'';
  chartPanel.style.maxHeight=Math.max(220,Math.min(v.h*.60/scale,650))+'px';
  chartPanel.style.transform='scale('+scale+')';chartPanel.style.bottom='auto';chartPanel.style.right='auto';
  const w=width*scale,h=Math.min(chartPanel.offsetHeight*scale,v.h-16);
  chartLayout.x=clamp(Number.isFinite(chartLayout.x)?chartLayout.x:v.x+margin,v.x+margin,v.x+v.w-w-margin);
  chartLayout.y=clamp(Number.isFinite(chartLayout.y)?chartLayout.y:v.y+v.h-h-60,v.y+margin,v.y+v.h-h-margin);
  chartPanel.style.left=chartLayout.x+'px';chartPanel.style.top=chartLayout.y+'px';
  $('#chartSize').textContent=Math.round(scale*100)+'%';
 }
 function saveChartLayout(){chartTouched=true;if(!standalone)try{chrome.storage.local.set({bai_chart_layout:{...chartLayout,open:chartOpen,uiModeVersion:'4.5.7'},bai_dual_mode:dualMode})}catch(_){}}
function setChartOpen(open){
 chartOpen=!!open;chartPanel.classList.toggle('hidden',!chartOpen);
 $('#chartOpen').textContent=chartOpen?'チャート閉じる':'チャート表示';
 $('#chartQuick').textContent=chartOpen?'📉 チャート閉じる':'📈 チャート表示';
 place();chartPlace();
 if(chartOpen)drawPreview(true);
 saveChartLayout();
}
$('#chartOpen').onclick=()=>setChartOpen(!chartOpen);
$('#chartQuick').onclick=()=>setChartOpen(!chartOpen);
$('#chartClose').onclick=()=>setChartOpen(false);
$('#chartSize').onclick=()=>{chartLayout.size=(chartLayout.size+1)%3;chartPlace();saveChartLayout();drawPreview(true);};
$('#chartReset').onclick=()=>{chartLayout={size:chartLayout.size,x:null,y:null,w:null,h:null};if(dualMode==='tiled'){place();chartPlace();}else chartPlace();saveChartLayout();};
const chartHandle=$('#chartMove'),chartResizeHandle=$('#chartResize');let chartDrag=null;
function beginChartPointer(e,mode,target){
 if(e.isPrimary===false||e.button>0||standalone)return;e.preventDefault();
 enterFreeMode();chartPlace();
 const factor=chartScales[chartLayout.size]||1;
 chartDrag={id:e.pointerId,mode:mode==='resize'?'floatResize':'floatMove',x:e.clientX,y:e.clientY,left:chartLayout.x,top:chartLayout.y,
  w:parseFloat(chartPanel.style.width)||460,h:chartPanel.offsetHeight||300,factor};
 try{target.setPointerCapture(e.pointerId)}catch(_){}
}
function moveChartPointer(e){
 if(!chartDrag||e.pointerId!==chartDrag.id)return;e.preventDefault();const dx=e.clientX-chartDrag.x,dy=e.clientY-chartDrag.y;
 if(chartDrag.mode==='floatMove'){chartLayout.x=chartDrag.left+dx;chartLayout.y=chartDrag.top+dy;chartPlace();}
 else{chartLayout.w=Math.max(180,chartDrag.w+dx/chartDrag.factor);chartLayout.h=Math.max(170,chartDrag.h+dy/chartDrag.factor);chartPlace();}
}
function stopChartDrag(e){if(!chartDrag||e.pointerId!==chartDrag.id)return;chartDrag=null;saveChartLayout();}
chartHandle.addEventListener('pointerdown',e=>beginChartPointer(e,'move',chartHandle));
chartResizeHandle.addEventListener('pointerdown',e=>beginChartPointer(e,'resize',chartResizeHandle));
for(const target of [chartHandle,chartResizeHandle]){
 target.addEventListener('pointermove',moveChartPointer);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,stopChartDrag);
}
chartHandle.addEventListener('keydown',e=>{const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!delta)return;e.preventDefault();enterFreeMode();chartLayout.x+=delta[0];chartLayout.y+=delta[1];chartPlace();saveChartLayout();});
window.addEventListener?.('resize',chartPlace);window.visualViewport?.addEventListener('resize',chartPlace);
if(!standalone)try{chrome.storage.local.get(['bai_chart_layout','bai_dual_mode'],r=>{
 if(chartTouched)return;
 const o=r.bai_chart_layout;
 if(o){chartLayout={size:[0,1,2].includes(o.size)?o.size:0,x:Number.isFinite(o.x)?o.x:null,y:Number.isFinite(o.y)?o.y:null,w:Number.isFinite(o.w)?o.w:null,h:Number.isFinite(o.h)?o.h:null};
  chartOpen=['4.1.5','4.1.6','4.1.9','4.2.0','4.2.1','4.2.3','4.2.4','4.2.5','4.2.9','4.3.0','4.3.1','4.3.2','4.3.3','4.3.4','4.3.5','4.5.2','4.5.3','4.5.4','4.5.5','4.5.7'].includes(o.uiModeVersion)?o.open!==false:true;}
 if(r.bai_dual_mode==='free'&&['4.1.6','4.1.9','4.2.0','4.2.1','4.2.3','4.2.4','4.2.5','4.2.9','4.3.0','4.3.1','4.3.2','4.3.3','4.3.4','4.3.5','4.5.2','4.5.3','4.5.4','4.5.5','4.5.7'].includes(o?.uiModeVersion))dualMode='free';
 else dualMode='tiled';
 chartPanel.classList.toggle('hidden',!chartOpen);
 $('#chartOpen').textContent=chartOpen?'チャート閉じる':'チャート表示';
 $('#chartQuick').textContent=chartOpen?'📉 チャート閉じる':'📈 チャート表示';
 place();chartPlace();if(chartOpen)drawPreview(true);
 });}catch(_){}

// v4.2.9 observation is retained. Native selection belongs to the new panel.
let brokerSnapshot428=null,brokerSnapshotTarget428='';
function brokerState428(name){
 const value=brokerSnapshot428;
 return value&&brokerSnapshotTarget428===name&&Date.now()-value.at<16000?value:null;
}
function refreshBrokerStatus428(){
 if(standalone||document.hidden)return;
 const helper=globalThis.BAI_BROKER_SWITCH_429,name=$('#symbol')?.value;
 if(!helper?.observe||!allowed421.has(name))return;
 let next;try{next=helper.observe(name);}catch{return;}
 if(!next||typeof next!=='object')return;
 brokerSnapshot428=next;brokerSnapshotTarget428=name;
 cachedKey='';showNativeChartState420();render();
}
const marks=new Map(), outcomes=new Map();
const prefix='bai_mark:', resultPrefix='bai_result:';
let markRevision=0, historyKey='', saveWarning='';
function restoreMark(key,value){
 if(!value)return;
 if(key.startsWith(prefix))marks.set(key.slice(prefix.length),value);
 else if(key.startsWith(resultPrefix))outcomes.set(key.slice(resultPrefix.length),value);
 else return;
 markRevision++;
}
function storeMark(key,value){
 restoreMark(key,value);
 chrome.storage.local.set({[key]:value},()=>{
   if(chrome.runtime.lastError)saveWarning='端末への記録保存に失敗しました';
 });
}
function finishMarks(asset,bars,now){
 const pending=[...marks].filter(([id,m])=>m.asset===asset&&!outcomes.has(id)&&m.expiry<=now);
 if(!pending.length)return;
 for(const [id,m] of pending){
   const intervalSeconds=Number(m.intervalSeconds)||60,stepMs=intervalSeconds*1000;
   const normalized=A.normalize(bars,stepMs);
   const byTime=new Map(normalized.filter(b=>b.t+stepMs<=now).map(b=>[b.t,b]));
   const h=Number(m.h),expiry=Number(m.expiry),entry=Number(m.entryAt);
   if(![1,3,5].includes(h)||expiry-entry!==h*stepMs||!['HIGH','LOW'].includes(m.dir))continue;
   let complete=true;
   for(let step=0;step<h;step++)if(!byTime.has(entry+step*stepMs)){complete=false;break;}
   if(!complete)continue;
   const first=byTime.get(entry),last=byTime.get(expiry-stepMs),delta=last.c-first.o;
   const win=m.dir==='HIGH'?delta>0:delta<0;
   storeMark(resultPrefix+id,{label:win?'○':'×',tie:delta===0,open:first.o,close:last.c,expiry,entryOhlc:{t:first.t,o:first.o,h:first.h,l:first.l,c:first.c},endOhlc:{t:last.t,o:last.o,h:last.h,l:last.l,c:last.c}});
 }
}
function chartMarks(asset,h,kind="signal"){
 return [...marks].filter(([,m])=>m.asset===asset&&m.h===h&&(m.kind||"signal")===kind).sort((a,b)=>a[1].entryAt-b[1].entryAt);
}
function markMode(){return $('#markmode').value==='reference'?'reference':'signal';}
function savedStreak(asset,h,kind=markMode()){
 const ordered=chartMarks(asset,h,kind).map(([id,m])=>({expiry:m.expiry,result:outcomes.get(id)?.label}));
 return A.streakSummary(ordered);
}
function referenceDirection(result,data,now){
 if(data.offline||!data.assetId||!result.checks.data||now<result.entryAt||now-result.entryAt>10000)return null;
 const dir=result.pred?.direction;
 return dir==='HIGH'||dir==='LOW'?dir:null;
}
let pageEnd=null;
function windowBars(){return [20,40,80].includes(Number($('#windowBars').value))?Number($('#windowBars').value):20;}
function pastMarkers(r,start,end){
 const step=Number(r.intervalSeconds)||60;return r.stats.records.filter(rec=>rec.at<=end && rec.expiry-step*1000>=start).map(rec=>({
   kind:'past',entry:rec.at/1000,end:rec.expiry/1000-step,dir:rec.direction,
   result:rec.result==='WIN'?'○':rec.result==='TIE'?'△':'×',proof:rec.proof,
   entryPrice:Number.isFinite(Number(rec.entry))?Number(rec.entry):null,exitPrice:Number.isFinite(Number(rec.exit))?Number(rec.exit):null
 }));
}
function notifyUnifiedNativeState(enabled,status=''){
 try{window.postMessage({__BAI_UNIFIED_BRIDGE__:'4.5.45',kind:'NATIVE_DRAW_STATE',data:{enabled:enabled===true,status:String(status||'')}},'*')}catch(_){}
}
function notifyUnifiedChartStatus(data={}){
 try{
  const clean={target:String(data.target||''),channel:String(data.channel||'overlay'),status:String(data.status||'').slice(0,320),ok:data.ok===true,reason:String(data.reason||'').slice(0,120)};
  if(data.details&&typeof data.details==='object'){
   const allowed=['api','mode','error','bars','totalBars','sourceBars','interval','sourceInterval','candlesDetected','indicatorLines','indicatorPoints','indicatorCounts','markerCount','entryCount','resultCount','requestedMarks','visibleCandidateMarks','offscreenMarkerCount','offscreenEntryCount','offscreenResultCount','matchedStart','matchedEnd','projection','roots','apiCandidates','scanned','cleared','markerMode','indicators','indicatorsEnabled','marksOk','indicatorsOk','indicatorAvailability','indicatorMinimums','nativeStudiesPresent','indicatorEngine','nativeCandleBars','candleSource','candleSeries','structureLines','structureLevels','trendLines','structureCounts','structureContext','structureLevelsDetail','higherTimeframeBars','higherTimeframeLines','higherTimeframeLevels','higherTimeframeTrends','higherTimeframeContext','higherTimeframeLevelsDetail','videoIndicators','videoScore','videoArrowCount','videoSeriesPoints','nativePath','priceGap','tolerance','quoteClose','sourceClose','candles','candidates','requiredForEMA9','requiredForEMA20AndBB','reason'];
   const details={};for(const k of allowed)if(data.details[k]!==undefined)details[k]=data.details[k];clean.details=details;
  }
  window.postMessage({__BAI_UNIFIED_BRIDGE__:'4.5.45',kind:'NATIVE_CHART_STATUS',data:clean},'*');
 }catch(_){}
}
function nativeMarks(){
 const name=$('#symbol').value,d=getData();
 if(!d.assetId||d.offline)return [];
 const saved=chartMarks(keyFor(name,d.assetId),Number($('#horizon').value),markMode()).slice(-600).filter(([,m])=>!['○','×','△'].includes(String((outcomes.get(m.entryAt?([keyFor(name,d.assetId),Number($('#horizon').value),m.entryAt].join('|')):'')||{}).label||''))).map(([id,m])=>{
   const outcome=outcomes.get(id)||{};
   return {id,kind:m.kind||'signal',symbol:name,assetId:String(d.assetId),entry:m.entryAt/1000,end:m.expiry/1000-60,
     dir:m.dir,result:outcome.tie?'△':(outcome.label||''),proof:m.proof,proofOhlc:m.proofOhlc||null,entryOhlc:m.entryOhlc||outcome.entryOhlc||null,endOhlc:m.endOhlc||outcome.endOhlc||null,
     entryPrice:Number.isFinite(Number(m.entryOhlc?.o??outcome.entryOhlc?.o??outcome.open))?Number(m.entryOhlc?.o??outcome.entryOhlc?.o??outcome.open):null,
     exitPrice:Number.isFinite(Number(m.endOhlc?.c??outcome.endOhlc?.c??outcome.close))?Number(m.endOhlc?.c??outcome.endOhlc?.c??outcome.close):null,verify:Array.isArray(m.verify)?m.verify:null};
 });
 const r=lastResult&&analysisSymbol===name&&lastResult.count?lastResult:null;
 // Keep persisted marks drawable even when the live analysis result is not currently mounted.
 if(!r)return saved;
 const times=new Set(saved.map(m=>m.entry));
 const history=$('#past').checked?pastMarkers(r,r.bars[0].t,r.bars.at(-1).t)
   .filter(m=>!times.has(m.entry)).map(m=>({...m,symbol:name,assetId:String(d.assetId)})):[];
 // Limit native shape count on phones while replaying 180 recent past/saved signals.
 const combined=history.concat(saved).sort((a,b)=>a.end-b.end).slice(-60); // phone-friendly chart cap; full history remains stored
 const rightmost=combined.filter(m=>m.kind==='past'&&m.result).at(-1);
 if(rightmost&&r.stats.n)rightmost.rate=(100*r.stats.wins/r.stats.n).toFixed(1)+'%・連敗'+r.stats.streaks.currentLoss;
 // Include full OHLC samples so the native chart can verify the same feed with a tolerant multi-bar match.
 const byTime=new Map(r.bars.map(b=>[b.t/1000,b]));
 return combined.map(m=>{
   const entryBar=byTime.get(m.entry),endBar=byTime.get(m.end),proofBar=byTime.get(m.entry-60);
   // Verify historical marks with the OHLC sequence around THAT event, not the
   // latest candles. This supports timestamp calibration on older chart bars.
   const at=r.bars.findIndex(b=>Math.abs(b.t/1000-Number(m.entry))<=2);
   const local=at>=0?r.bars.slice(Math.max(0,at-5),Math.min(r.bars.length,at+7)):[];
   const verify=Array.isArray(m.verify)&&m.verify.length>=5?m.verify:local.map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c}));
   return {...m,proofOhlc:m.proofOhlc||(proofBar?{t:proofBar.t,o:proofBar.o,h:proofBar.h,l:proofBar.l,c:proofBar.c}:null),
     entryOhlc:entryBar?{t:entryBar.t/1000,o:entryBar.o,h:entryBar.h,l:entryBar.l,c:entryBar.c}:m.entryOhlc||null,
     endOhlc:endBar?{t:endBar.t/1000,o:endBar.o,h:endBar.h,l:endBar.l,c:endBar.c}:m.endOhlc||null,verify};
 });
}
// Mirror the auxiliary chart's price lines on Bubinga's native TradingView pane.
// Points are kept in the source-candle index space and are converted to native
// chart times only after a strict OHLC sequence match in native_bridge_v31.js.
function nativeLines(){
 const name=$('#symbol').value,d=getData();
 // v4.11.7: MA/BB are one-minute-only; curved rendering and timeframe sync.
 // Empty legacy requests clear extension-owned native shapes only.
 return {target:name,assetId:String(d.assetId||''),bars:[],lines:[]};
}
// Send the currently qualified live signal through the native TradingView
// shape API. The old release only sent the historical journal (TV_CANDLES)
// and line series; it never sent the dedicated SIGNAL command, so the live
// ▲/▼ marker handler in native_bridge_v31.js was never reached.
function nativeSignalPayload(displayDirection){
 const name=$('#symbol').value,d=getData(),r=lastResult&&analysisSymbol===name?lastResult:null;
 const empty={target:name,signal:null,sourceBars:[]};
 if(standalone||!nativeOptIn||!d.assetId||d.offline||!r||!Array.isArray(r.bars)||
    r.bars.length<12||currencyLiveGuard430(name,d).blocked)return empty;
 const now=Date.now(),stepMs=(Number(d.intervalSeconds)||60)*1000;
 const windowMs=Math.min(10000,stepMs*.2),currentStart=Math.floor(now/stepMs)*stepMs;
 const hasModelData=r.checks?.data===true&&!!r.pred;
 const requested=String(displayDirection||r.signal||'WAIT').toUpperCase();
 const direction=hasModelData&&['HIGH','LOW'].includes(requested)?requested:'WAIT';
 const entryAt=Number(r.entryAt),expiryAt=Number(r.expiryAt);
 const bars=r.bars.filter(b=>b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.h>=b.l)
   .slice(-239).map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c}));
 const inEntryWindow=direction!=='WAIT'&&Number.isFinite(entryAt)&&entryAt===currentStart&&
   now>=currentStart&&now-currentStart<=windowMs&&r.checks?.data===true;
 if(inEntryWindow){
  // The bright live arrow is allowed only on a quote-confirmed forming candle.
  const live=stepMs===60000?BubingaLivePreview.current(d,now):null;
  const markerBar=live?.bar;
  if(!markerBar||![markerBar.t,markerBar.o,markerBar.h,markerBar.l,markerBar.c].every(Number.isFinite)||
     markerBar.t!==currentStart||markerBar.h<markerBar.l)return empty;
  const tail=bars.at(-1);
  if(tail&&tail.t===markerBar.t){
   bars[bars.length-1]={...tail,h:Math.max(tail.h,markerBar.h),l:Math.min(tail.l,markerBar.l),c:markerBar.c};
  }else if(!tail||(markerBar.t>tail.t&&markerBar.t-tail.t<=stepMs*1.5)){
   bars.push({t:markerBar.t,o:markerBar.o,h:markerBar.h,l:markerBar.l,c:markerBar.c});
  }else return empty;
  const pad=Math.max((markerBar.h-markerBar.l)*.28,Math.abs(markerBar.c)*.000008,1e-8);
  const buy=direction==='HIGH';
  return {target:name,sourceBars:bars,signal:{
   dir:buy?'BUY':'SELL',time:markerBar.t,price:buy?markerBar.l-pad:markerBar.h+pad,
   signalOpen:markerBar.o,signalHigh:markerBar.h,signalLow:markerBar.l,signalClose:markerBar.c,
   prob:Number(r.pred.confidencePct)||0,quality:String(r.pred.strengthLabel||'待機'),
   weightedScore:Number(r.pred.weightedScore)||0,agreement:Number(r.pred.agreeCount)||0,
   current:true,result:'PENDING',entryAtMs:currentStart,entryWindowSec:windowMs/1000,
   reason:'次足受付可能時間・データ確認済み'
  }};
 }
 // Keep the last confirmed direction as a muted historical reference after
 // the entry window. It is never marked current/PENDING, so the chart cannot
 // mistake it for a fresh entry. Match the Signal Desk retention horizon.
 const referenceDirection=hasModelData&&['HIGH','LOW'].includes(String(r.signal||'').toUpperCase())
   ?String(r.signal).toUpperCase():'WAIT';
 // Keep the latest confirmed direction as a historical reference while its exact entry candle remains in the supplied chart history. A newer signal naturally replaces it; never present this reference as an active entry.
 const entryBar=bars.find(x=>Math.abs(Number(x.t)-entryAt)<=2000);
 if(referenceDirection==='WAIT'||!Number.isFinite(entryAt)||!Number.isFinite(expiryAt)||
    expiryAt<=entryAt||now<=entryAt+windowMs||!entryBar)return empty;
 const buy=referenceDirection==='HIGH';
 const pad=Math.max((entryBar.h-entryBar.l)*.28,Math.abs(entryBar.c)*.000008,1e-8);
 return {target:name,sourceBars:bars,signal:{
  dir:buy?'BUY':'SELL',time:entryBar.t,price:buy?entryBar.l-pad:entryBar.h+pad,
  signalOpen:entryBar.o,signalHigh:entryBar.h,signalLow:entryBar.l,signalClose:entryBar.c,
  prob:Number(r.pred?.confidencePct)||0,quality:'直前シグナル（受付終了）',
  weightedScore:Number(r.pred?.weightedScore)||0,agreement:Number(r.pred?.agreeCount)||0,
  current:false,result:'REFERENCE',entryAtMs:entryAt,entryWindowSec:windowMs/1000,
  reason:'直前シグナルの参考表示／新規エントリー受付終了'
 }};
}
function nativeMonitorMarks527(target,assetId,horizon){
 // The visible Signal Desk keeps its authoritative journal in a separate engine
 // from legacy AI panel mark store. Read that snapshot directly; otherwise
 // the panel can show 17 records while the chart receives an empty marks array.
 const snap=callSignalMonitor440('snapshot',{symbol:target,now:Date.now()})||{};
 // Chart history is independent of the currently selected forecast horizon.
 // Keep every settled record for this exact instrument and draw its outcome
 // on the candle used for settlement.
 return (Array.isArray(snap.records)?snap.records:[]).filter(r=>
   r&&r.symbol===target&&String(r.assetId||'')===String(assetId||'')
 ).map(r=>({
   id:String(r.id||[target,assetId,horizon,r.entryAt].join('|')),kind:'monitor',symbol:target,assetId:String(r.assetId),
   entry:Number(r.entryAt)/1000,end:Number(r.expiryAt)/1000-(Number(r.intervalSeconds)||60),intervalSeconds:Number(r.intervalSeconds)||60,horizon:Number(r.horizon)||1,dir:String(r.direction||'').toUpperCase(),
   result:r.result==='WIN'?'○':r.result==='LOSS'?'×':r.result==='TIE'?'△':'',
   entryPrice:r.entry!==null&&r.entry!==undefined&&Number.isFinite(Number(r.entry))?Number(r.entry):null,
   exitPrice:r.exit!==null&&r.exit!==undefined&&Number.isFinite(Number(r.exit))?Number(r.exit):null,
   outcome:String(r.result||'PENDING'),source:'signal-monitor'
 })).filter(m=>Number.isFinite(m.entry)&&Number.isFinite(m.end)&&['HIGH','LOW'].includes(m.dir));
}
function nativeLivePendingMark542(target,assetId,horizon){
 // Show a live, unsettled signal on its entry candle immediately. It is an
 // arrow while pending; the authoritative journal replaces it with ○/× only
 // after the matching expiry candle has actually been confirmed.
 const r=lastResult&&analysisSymbol===target&&lastResult.count?lastResult:null;
 if(!r||!r.checks?.data||!assetId||currencyLiveGuard430(target,getData()).blocked)return null;
 const dir=String(r.signal||'').toUpperCase(),entryAt=Number(r.entryAt),expiryAt=Number(r.expiryAt),intervalSeconds=Number(r.intervalSeconds)||60,stepMs=intervalSeconds*1000,now=Date.now();
 if(!['HIGH','LOW'].includes(dir)||!Number.isFinite(entryAt)||!Number.isFinite(expiryAt)||expiryAt<=entryAt)return null;
 if(now<entryAt-Math.min(10000,stepMs*.2)||now>expiryAt+Math.max(90000,stepMs))return null;
 const entryBar=Array.isArray(r.bars)?r.bars.find(b=>Math.abs(Number(b?.t)-entryAt)<=2000):null;
 return {id:'live|'+target+'|'+assetId+'|'+entryAt,kind:'live',symbol:target,assetId:String(assetId),
   entry:entryAt/1000,end:(expiryAt-stepMs)/1000,intervalSeconds,horizon:Number(horizon)||1,dir,result:'',
   entryPrice:Number.isFinite(entryBar?.o)?entryBar.o:null,entryOhlc:entryBar?{t:entryBar.t/1000,o:entryBar.o,h:entryBar.h,l:entryBar.l,c:entryBar.c}:null,
   outcome:'PENDING',source:'live-analysis'};
}
function nativeTabSymbol535(value){
 const raw=String(value||'').normalize('NFKC').replace(/\s+/g,' ').trim().toUpperCase();
 if(!raw)return '';
 // Bubinga tab labels append payout/price text, e.g. "BIN IDX 5秒以上 1.87".
 // Match the instrument token at the beginning; do not compare the whole tab.
 const index=raw.match(/^(BIN\s*IDX|ASIA|LATAM|CRYPTO\s*IDX)(?=\s|$)/i);
 if(index)return currencyName430(index[1]);
 const pair=raw.match(/^([A-Z]{3}\s*\/\s*[A-Z]{3})(?:\s*\(OTC\))?(?=\s|$)/i);
 if(pair)return currencyName430(pair[1]);
 return allowed421.has(currencyName430(raw))?currencyName430(raw):'';
}
const nativeChartHostEvidenceCache535=new Map();
function nativeChartHostEvidence535(target,assetId){
 const cacheKey=String(target||'')+'|'+String(assetId||'');
 const cached=nativeChartHostEvidenceCache535.get(cacheKey);
 if(cached&&Date.now()-cached.at<3500)return cached.value;
 // Mobile Bubinga places the active asset tab and chart root inside a same-
 // origin terminal iframe. Search each accessible document and normalize only
 // the leading symbol token, because the tab text also contains payout text.
 const wanted=currencyName430(String(target||'').trim());
 let active=[],rootCount=0,activeDocs=0;
 const seenDocs=new WeakSet();
 const visibleRoots=(doc,depth=0)=>{try{
  if(!doc||seenDocs.has(doc)||depth>6)return;seenDocs.add(doc);
  let localActive=[];
  try{
   localActive=[...doc.querySelectorAll('.chart-tab-item.--active,[role="tab"][aria-selected="true"],[role="tab"][data-state="active"]')]
    .map(e=>String(e.innerText||e.textContent||e.getAttribute?.('aria-label')||'').trim())
    .filter(Boolean);
  }catch(_){}
  if(localActive.length){activeDocs++;active.push(...localActive);}
  for(const e of doc.querySelectorAll('.tv-lightweight-charts')){
   const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);
   if(r.width>120&&r.height>100&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity||1)>.05)rootCount++;
  }
  for(const fr of doc.querySelectorAll('iframe')){try{if(fr.contentDocument)visibleRoots(fr.contentDocument,depth+1)}catch(_){}}
 }catch(_){ }};
 try{visibleRoots(document)}catch(_){}
 const normalizedActive=[...new Set(active.map(nativeTabSymbol535).filter(Boolean))];
 const matches=normalizedActive.filter(n=>n===wanted);
 const uniqueActive=normalizedActive.length===1&&matches.length===1&&activeDocs>=1;
 const feed=globalThis.BST322_BUBINGA_FEED?.status?.()||{};
 const feedSymbol=currencyName430(globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||'');
 const feedMatch=feedSymbol===wanted&&['選択中タブ','単独表示'].includes(feed.activeDetection);
 let observed=null;try{observed=nativeObservation420(target)?.match||null}catch(_){}
 const observedMatch=!!(observed?.row?.ok===true&&currencyName430(observed.symbol)===wanted&&Date.now()-Number(observed.at||0)<60000);
 const hostTabAndChart=uniqueActive&&rootCount>=1;
 const verified=!!wanted&&(hostTabAndChart||(feedMatch&&rootCount>=1)||observedMatch);
 const source=hostTabAndChart?'NESTED_ACTIVE_TAB_AND_VISIBLE_CHART':
   feedMatch&&rootCount>=1?'FEED_ACTIVE_SYMBOL_AND_VISIBLE_CHART':
   observedMatch?'FRESH_NATIVE_CHART_REPORT':'UNVERIFIED';
 const value={
  verified,source,rootCount,activeTab:verified?wanted:'',
  activeTabText:active[0]||'',activeTabCount:normalizedActive.length,
  activeTabUnique:uniqueActive,activeDocumentCount:activeDocs,
  normalizedActive,feedSymbol,feedDetection:String(feed.activeDetection||''),
  observedMatch,observedReason:observed?.row?.reason||'',
  assetId:String(assetId||'')
 };
 nativeChartHostEvidenceCache535.set(cacheKey,{at:Date.now(),value});
 return value;
}
const nativeFiveMinuteCache527=new Map();
function nativeAggregateConfirmedFiveMinuteBars527(sourceBars,sourceInterval=60,now=Date.now()){
 if(Math.round(Number(sourceInterval))!==60||!Array.isArray(sourceBars))return [];
 const nowSec=Math.floor(Number(now)/1000),groups=new Map();
 for(const row of sourceBars){
  let t=Number(row?.t);if(t>1e12)t=Math.floor(t/1000);else t=Math.floor(t);
  const o=Number(row?.o),h=Number(row?.h),l=Number(row?.l),c=Number(row?.c);
  if(![t,o,h,l,c].every(Number.isFinite)||t%60!==0||o<=0||h<Math.max(o,c)||l>Math.min(o,c)||h<l||nowSec<t+60)continue;
  const bucket=Math.floor(t/300)*300;if(nowSec<bucket+300)continue;
  let group=groups.get(bucket);if(!group)groups.set(bucket,group=new Map());
  group.set(t,{t,o,h,l,c});
 }
 const out=[];
 for(const [bucket,minutes] of [...groups.entries()].sort((a,b)=>a[0]-b[0])){
  const rows=Array.from({length:5},(_,i)=>minutes.get(bucket+i*60));
  if(rows.some(x=>!x)||minutes.size!==5)continue;
  out.push({t:bucket*1000,o:rows[0].o,h:Math.max(...rows.map(x=>x.h)),l:Math.min(...rows.map(x=>x.l)),c:rows[4].c});
 }
 return out.slice(-180);
}

function nativeFiveMinuteBars527(target,assetId,now=Date.now()){
 if(target!==$('#symbol')?.value||!assetId)return [];
 const id=String(assetId),key=String(target)+'|'+id,cached=nativeFiveMinuteCache527.get(key);
 if(cached&&now-cached.at<2200)return cached.bars;
 let bars=[];
 try{
  const feed=globalThis.BST322_BUBINGA_FEED;
  const result=feed?.getTimeframeBars?.(id,300,now);
  const resultId=String(result?.assetId||'');
  const feedSymbol=currencyName430(feed?.chartSymbol?.(result?.symbol)||result?.symbol||'');
  if(result?.ok===true&&Number(result.intervalSeconds)===300&&resultId===id&&(!feedSymbol||feedSymbol===target)&&Array.isArray(result.bars)){
   bars=result.bars.filter(b=>b&&b.complete===true&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.h>=b.l)
    .slice(-180).map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c}));
  }
 }catch(_){}
 nativeFiveMinuteCache527.set(key,{at:now,bars});
 while(nativeFiveMinuteCache527.size>8)nativeFiveMinuteCache527.delete(nativeFiveMinuteCache527.keys().next().value);
 return bars;
}
function nativeLightweightPayload527(target){
 const d=getData(),asset=keyFor(target,d.assetId),raw=target===$('#symbol').value?(d.bars||[]):(cache[asset]||[]);
 // v4.12.45: request the feed's verified full 1m OHLC history separately
 // from the panel's shorter live-analysis cache. Use it only when asset ID,
 // symbol, interval, timestamps and latest price agree with the selected feed.
 let maHistorySource='PANEL_CACHE',maHistoryReason='FEED_HISTORY_NOT_CHECKED',maFeedBars=0;
 let maHistory=raw;
 try{
  const feed=globalThis.BST322_BUBINGA_FEED;
  const history=feed?.getTimeframeBars?.(d.assetId,60,Date.now());
  const feedSymbol=currencyName430(feed?.chartSymbol?.(history?.symbol)||history?.symbol||'');
  const validRows=Array.isArray(history?.bars)?history.bars.filter(b=>b?.complete===true&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.h>=b.l):[];
  maFeedBars=validRows.length;
  const cacheRows=raw.filter(b=>b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.h>=b.l);
  const feedLast=validRows.at(-1),cacheLast=cacheRows.at(-1);
  const sameAsset=history?.ok===true&&Number(history.intervalSeconds)===60&&String(history.assetId||'')===String(d.assetId||'')&&feedSymbol===target;
  const timeAligned=!!(feedLast&&cacheLast&&Math.abs(Number(feedLast.t)-Number(cacheLast.t))<=120000);
  const priceAligned=!!(timeAligned&&Math.abs(Number(feedLast.c)-Number(cacheLast.c))<=Math.max(Math.abs(Number(cacheLast.c))*.03,1e-8));
  if(sameAsset&&validRows.length>=200&&timeAligned&&priceAligned&&validRows.length>cacheRows.length){
   maHistory=validRows;maHistorySource='VERIFIED_FEED_1M_FULL_HISTORY';maHistoryReason='ASSET_TIME_PRICE_MATCH';
  }else{
   maHistoryReason=!sameAsset?'FEED_ASSET_OR_INTERVAL_MISMATCH':validRows.length<200?'FEED_HISTORY_UNDER_200':!timeAligned?'LATEST_CANDLE_TIME_MISMATCH':!priceAligned?'LATEST_CANDLE_PRICE_MISMATCH':'FEED_NOT_LONGER_THAN_CACHE';
  }
 }catch(error){maHistoryReason='FEED_HISTORY_ERROR:'+String(error?.message||error).slice(0,100);}
 const bars=maHistory.filter(b=>b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.h>=b.l).slice(-900).map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c,...(Number.isFinite(Number(b.v))?{v:Number(b.v)}:{})}));
 const live=target===$('#symbol').value&&Number(d.intervalSeconds||60)===60?BubingaLivePreview.current(d,Date.now()):null;
 if(live?.bar&&[live.bar.t,live.bar.o,live.bar.h,live.bar.l,live.bar.c].every(Number.isFinite)&&live.bar.h>=live.bar.l){
  const b=live.bar,last=bars.at(-1);
  if(last&&Number(last.t)===Number(b.t))bars[bars.length-1]={...last,h:Math.max(last.h,b.h),l:Math.min(last.l,b.l),c:b.c};
  else if(!last||(b.t>last.t&&b.t-last.t<=120000))bars.push({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c});
 }
 const gaps=[];for(let i=1;i<bars.length;i++){const dt=(bars[i].t-bars[i-1].t)/1000;if(dt>=5&&dt<=3600)gaps.push(dt)}gaps.sort((a,b)=>a-b);
 const sourceInterval=gaps.length?gaps[Math.floor(gaps.length/2)]:60;
 const fiveMinuteNow=Date.now(),feedFiveMinuteBars=nativeFiveMinuteBars527(target,d.assetId,fiveMinuteNow);
 const rebuiltFiveMinuteBars=nativeAggregateConfirmedFiveMinuteBars527(bars,sourceInterval,fiveMinuteNow);
 const higherTimeframeBars=feedFiveMinuteBars.length>=17||rebuiltFiveMinuteBars.length<=feedFiveMinuteBars.length?feedFiveMinuteBars:rebuiltFiveMinuteBars;
 const higherTimeframeSource=feedFiveMinuteBars.length>=17?'VERIFIED_FEED_5M':higherTimeframeBars===rebuiltFiveMinuteBars?'VERIFIED_1M_LOCAL_AGGREGATION':'VERIFIED_FEED_5M_PARTIAL';
 let marks=[];
 {
  const horizon=Number($('#horizon').value)||1,all=[...nativeMarks(),...nativeMonitorMarks527(target,d.assetId,horizon)],live=nativeLivePendingMark542(target,d.assetId,horizon),byKey=new Map();
  if(live)all.push(live);
  for(const m of all){if(!m||m.symbol!==target||String(m.assetId||'')!==String(d.assetId||'')||['○','×','△'].includes(String(m.result||'')))continue;const key=[target,d.assetId,Number(m.intervalSeconds)||sourceInterval,Number(m.horizon)||horizon,Math.round(Number(m.entry)),String(m.dir||'')].join('|');
   // A verified current live mark must win over a monitor/journal copy of the
   // same entry. Settled outcomes are filtered above because this chart layer
   // intentionally draws direction arrows only.
   const old=byKey.get(key),priority=x=>x?.kind==='live'?4:x?.kind==='monitor'?3:2;
   if(!old||priority(m)>priority(old))byKey.set(key,m);
  }
  marks=[...byKey.values()].sort((a,b)=>a.entry-b.entry).slice(-24);
 }
 const analysis=lastResult&&analysisSymbol===target&&Array.isArray(lastResult.series)&&Array.isArray(lastResult.bars)?lastResult:null;
 const videoSeries={stBull:[],stBear:[],zoneTop:[],zoneBottom:[],zoneMid:[],signals:[],latest:{}};
 if(analysis){
  const start=Math.max(0,analysis.bars.length-420);
  for(let i=start;i<analysis.bars.length;i++){
   const b=analysis.bars[i],f=analysis.series[i];if(!b||!f)continue;const time=Math.floor(b.t/1000);
   if(Number.isFinite(Number(f.supertrend))&&Number(f.supertrendDir)!==0)(Number(f.supertrendDir)>0?videoSeries.stBull:videoSeries.stBear).push({time,value:Number(f.supertrend)});
   else{videoSeries.stBull.push({time});videoSeries.stBear.push({time});}
  }
 }
 const hostVerification=nativeChartHostEvidence535(target,d.assetId);
 const studyState=nativeStudyResults.get(target)||{};
 const nativeStudiesPresent={ma:studyState.ma===true,bb:studyState.bb===true};
 const hideBb=false; // Keep the BB pixel/OHLC fallback enabled until TradingView BB is positively verified.
 return {target,assetId:String(d.assetId||''),horizon:Number($('#horizon').value)||1,sourceInterval,sourceBars:bars,maHistory:{source:maHistorySource,reason:maHistoryReason,feedBars:maFeedBars,cacheBars:raw.length,usedBars:bars.length},higherTimeframeBars,higherTimeframeSource,marks,videoSeries,liveQuote:live?.bar?.c??null,indicatorsEnabled:nativeStudiesEnabled!==false,nativeStudiesPresent,hideBb,indicatorEngine:'TRADINGVIEW_NATIVE_FIRST_BUBINGA_OHLC_FLUX_STYLE',hostVerification};
}
let nativeStudiesEnabled=true,nativeStudyGeneration=0,nativeOverlaySignature545="";
const nativeLightweightResults527=new Map(),nativeLightweightPayloadMeta527=new Map();
const nativeStudyAttempts=new Map(),nativeStudyResults=new Map(),nativeStudyRuns=new Map();
// MA/BB are intentionally restricted to the visible one-minute chart.
// Keep timeframe state separate from the currency-keyed study result cache.
const nativeChartIntervals527=new Map();
function requestNativeStudies(target,force=false){
 if(standalone||!nativeStudiesEnabled||!allowed421.has(target)||!globalThis.location?.origin)return;
 if(nativeChartIntervals527.get(target)!==60)return;
 const now=Date.now(),last=nativeStudyAttempts.get(target)||0;
 if(!force&&now-last<18000)return;
 nativeStudyAttempts.set(target,now);
 const prev=nativeStudyResults.get(target)||{};
 const hostVerification=nativeChartHostEvidence535(target,getData().assetId);
 nativeStudyResults.set(target,{...prev,requestedAt:now,hostVerification,
   ma:force?'PENDING':(prev.ma===true?true:'PENDING'),
   bb:force?'PENDING':(prev.bb===true?true:'PENDING'),
   rsi:'DISABLED',stoch:'DISABLED',all:'DISABLED'});
 const status=$('#nativeStudyStatus');
 if(status)status.textContent=target+'：Bubinga標準EMA9/20/100/200・BBのみ自動追加中（RSI・ストキャスOFF）';
 const send=action=>{try{window.postMessage({__BST31_CMD:true,cmd:'STUDY',action,target,hostVerification},location.origin)}catch(_){}};
 const generation=++nativeStudyGeneration;
 const dispatch=()=>{
   if(generation!==nativeStudyGeneration||$('#symbol')?.value!==target||!nativeStudiesEnabled||document.hidden||nativeChartIntervals527.get(target)!==60)return;
   send('remove-rsi');send('remove-stoch');
   setTimeout(()=>{if(generation!==nativeStudyGeneration||$('#symbol')?.value!==target||nativeChartIntervals527.get(target)!==60)return;send('ma');send('bb')},650);
 };
 dispatch();
 [4200,9000].forEach(delay=>setTimeout(dispatch,delay));
}
function syncNativeStudyTimeframe527(target,intervalSeconds){
 const interval=Math.round(Number(intervalSeconds)||0);
 if(!target||!Number.isFinite(interval)||interval<=0)return;
 const previous=nativeChartIntervals527.get(target);
 if(previous===interval)return;
 nativeChartIntervals527.set(target,interval);
 const previousState=nativeStudyResults.get(target)||{};
 if(interval===60){
  if(previousState.ma!==true||previousState.bb!==true)requestNativeStudies(target,true);
  return;
 }
 // Cancel any queued one-minute add before requesting removal on the new frame.
 const generation=++nativeStudyGeneration;
 nativeStudyAttempts.delete(target);
 nativeStudyResults.set(target,{...previousState,ma:false,bb:false,activeInterval:interval,intervalGuard:'ONE_MINUTE_ONLY'});
 const hostVerification=nativeChartHostEvidence535(target,getData().assetId);
 const sendRemove=()=>{
  if(generation!==nativeStudyGeneration||$('#symbol')?.value!==target||nativeChartIntervals527.get(target)!==interval)return;
  try{window.postMessage({__BST31_CMD:true,cmd:'STUDY',action:'remove-ma',target,hostVerification},location.origin)}catch(_){}
  try{window.postMessage({__BST31_CMD:true,cmd:'STUDY',action:'remove-bb',target,hostVerification},location.origin)}catch(_){}
 };
 sendRemove();[900,2600].forEach(delay=>setTimeout(sendRemove,delay));
 const status=$('#nativeStudyStatus');
 if(status)status.textContent=target+'：MA・BBは1分足のみ表示（現在 '+interval+'秒足のため非表示）';
}
// v4.5.20: retry native overlays after both initial chart discovery and asset switches.
// Re-apply studies and resend native chart marks/lines after the new pane exists.
// The bridge still requires an exact target-symbol match before drawing.
const nativeRestoreSchedules=new Map();
function scheduleNativeChartRestore(target,force=false){
 if(standalone||!allowed421.has(target))return;
 const now=Date.now(),last=nativeRestoreSchedules.get(target)||0;
 // A confirmed symbol switch always gets a fresh retry window. Ordinary chart
 // reports schedule at most once per minute, avoiding repeated mobile work.
 if(!force&&now-last<60000)return;
 nativeRestoreSchedules.set(target,now);
 [900,2200,4200,7000,10500].forEach((delay,index)=>setTimeout(()=>{
  if($('#symbol')?.value!==target||document.hidden)return;
  requestNativeStudies(target,force&&index===0);
  requestChartNow(true);
  const status=$('#nativeStudyStatus');
  if(status&&index===3&&!/表示済/.test(status.textContent||''))
   status.textContent=target+'：指標の再同期を要求済み（本体チャートの応答待ち）';
 },delay));
}

let cache={},meta={},news=null,lastResult=null,importMode='',lastSig='',cachedResult=null,cachedKey='',lastPlotKey='',tick=0;
let nativeDisplaySignal430='WAIT';
let requestChartNow=()=>{},nativeReport=null,lastNativeRequest=0;
// v4.2.0: Chart panes respond independently. A report from an ASIA/LATAM
// iframe must never overwrite a matching USD/JPY/BIN IDX report from another.
const nativeFrames420=new Map();
function nativeObservation420(selected,now=Date.now()){
 const feed=globalThis.BST322_BUBINGA_FEED;
 const canonical=s=>currencyName430(feed?.chartSymbol?.(s)||String(s||'').trim().toUpperCase());
 const reports=[],seen=new Set();
 for(const [frame,r] of nativeFrames420){
   if(now-r.at>60000){nativeFrames420.delete(frame);continue;}
   for(const row of r.rows||[]){
     const symbol=canonical(row?.symbol);
     if(!symbol)continue;
     seen.add(symbol);reports.push({frame,symbol,row,at:r.at,source:r.source});
   }
 }
 const matching=reports.filter(x=>x.symbol===selected)
   .sort((a,b)=>Number(!!b.row.ok)-Number(!!a.row.ok)||Number(b.row.barCount||b.row.bars?.length||0)-Number(a.row.barCount||a.row.bars?.length||0)||b.at-a.at);
 return {match:matching[0]||null,seen:[...seen].sort(),hasReports:reports.length>0};
}
function selectedChartState420(selected,screen,now=Date.now()){
 const obs=nativeObservation420(selected,now);
 if(obs.match)return {...obs,checked:true,mismatch:false,reason:'SELECTED_CHART_PRESENT'};
 if(obs.hasReports)return {...obs,checked:true,mismatch:true,reason:'SELECTED_CHART_NOT_VISIBLE'};
 // A single positively selected site tab is evidence; an ambiguous DOM or
 // multiple unselected panes is not evidence of a matching trade instrument.
 const feed=globalThis.BST322_BUBINGA_FEED?.status?.()||{};
 if(screen&&['選択中タブ','単独表示'].includes(feed.activeDetection))
   return {...obs,checked:true,mismatch:screen!==selected,reason:'PAGE_ACTIVE_TAB'};
 return {...obs,checked:false,mismatch:false,reason:'NO_TRUSTED_CHART_ID'};
}
function showNativeChartState420(){
 const el=$('#nativeStatus');if(!el)return;
 const name=$('#symbol').value,data=getData();
 if(!standalone&&!data.offline&&currencyService430){
   const guard=currencyLiveGuard430(name,data),reason=guard.blocked?guard.reason:brokerHoldReason434(name,brokerState428(name));
   if(reason){nativeReport=null;el.textContent='本体チャート：'+name+'。'+reason;return;}
 }
 const obs=nativeObservation420(name),match=obs.match?.row;
 if(match){nativeReport={...match,symbol:name,horizon:Number($('#horizon').value)};
   const ms=match.markStatus||{},count=Number(ms.received||0),found=Number(ms.matched||0),painted=Number(ms.shapes||0);
   el.textContent='本体に '+name+' のチャートを確認｜'+(match.ok?
     '取得足 '+(match.barCount||match.bars?.length||0)+'本 / '+(match.resolution||'?')+'分｜'+
     (count?'印：送信 '+count+'・一致 '+found+'・描画 '+painted:'現在の判定時間に描画対象の印なし'):
     '足の取得待ち '+String(match.reason||''));
 }else if(obs.hasReports){nativeReport=null;
   el.textContent='本体チャート：'+name+' を表示中。本体に同じ銘柄のチャートなし（本体で確認：'+obs.seen.join('・')+'）。本体への印は描画しません。';
 }else{nativeReport=null;
   const direct=brokerState428(name);
   if(direct?.state==='HEADER_AND_CHART_MATCH')
     el.textContent='本体チャート：'+name+'。本体の銘柄表示とチャート名は一致。ライブ価格・履歴の照合は別途確認。';
   else if(direct?.state==='CHART_MISMATCH')
     el.textContent='⚠ 本体上部：'+name+' ／ チャート名：'+direct.chart+'。チャート更新待ち。';
   else if(direct?.state==='OTC_MISMATCH'||direct?.state==='DIFFERENT_HEADER')
     el.textContent='本体チャート：'+name+' ／ 本体：'+direct.header+'（銘柄が別。独立分析のみ）。';
   else el.textContent='本体チャート：'+name+'。本体の銘柄照合は未完了。価格・履歴の取得状態は上部で別に確認してください。';
 }
}
 
const jstClock=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const clock=t=>t?jstClock.format(t):'--';
const num=n=>Number.isFinite(n)?Number(n).toFixed(4):'--';
function keyFor(name,id){return name+':'+String(id||'');}
// A browser may retain OHLC for the same symbol/ID across sessions.  If the
// newly verified broker series disagrees on overlapping times, never splice
// two incompatible price coordinates into the chart or into AI statistics.
function mergeCompatible419(existing,incoming){
 if(!Array.isArray(incoming)||!incoming.length)return Array.isArray(existing)?existing:[];
 const prior=Array.isArray(existing)?existing:[],reference=new Map(prior.map(b=>[b.t,b]));
 let overlap=0,conflicts=0;
 for(const b of incoming){const before=reference.get(b.t);if(!before)continue;overlap++;
  const scale=Math.max(Math.abs(b.c),Math.abs(before.c),1e-9);
  if(Math.abs(b.c-before.c)>Math.max(scale*.015,Math.abs(b.h-b.l)*8,Math.abs(before.h-before.l)*8))conflicts++;
 }
 if(conflicts>0)return incoming.slice(-2000);
 // Require recent continuity or a common timestamp: a massive gap must not
 // create a misleading candle-to-candle sequence across sessions.
 if(prior.length&&overlap===0&&(incoming[0].t>prior.at(-1).t+60000||incoming.at(-1).t<prior[0].t-60000))return incoming.slice(-2000);
 const merged=new Map(prior.map(b=>[b.t,b]));for(const b of incoming)merged.set(b.t,b);
 return [...merged.values()].sort((a,b)=>a.t-b.t).slice(-2000);
}
function chartIntervalSeconds420(value){
 const raw=String(value??'').trim().toLowerCase();
 const sec=raw.match(/^(\d+)\s*(?:s|sec|secs|second|seconds)$/);
 if(sec)return Math.max(1,Math.min(86400,Number(sec[1])));
 const min=raw.match(/^(\d+)\s*(?:m|min|mins|minute|minutes)?$/);
 if(min)return Math.max(1,Math.min(1440,Number(min[1])))*60;
 const hour=raw.match(/^(\d+)\s*(?:h|hr|hour|hours)$/);
 if(hour)return Math.max(1,Math.min(24,Number(hour[1])))*3600;
 return 60;
}
function getData(){
 const s=$('#symbol').value;
 if(s==='CSV / JSON')return {bars:cache.imported||[],label:importMode||'ファイル未読込',offline:true,intervalSeconds:60};
 const m=meta[s]||{},base=cache[keyFor(s,m.assetId)]||[];
 const obs=nativeObservation420(s),intervalSeconds=chartIntervalSeconds420(obs.match?.row?.resolution);
 let bars=base,timeframeSource='VERIFIED_1M_CACHE',timeframeReason='';
 if(intervalSeconds!==60&&m.assetId){
  const tf=globalThis.BST322_BUBINGA_FEED?.getTimeframeBars?.(m.assetId,intervalSeconds,Date.now());
  if(tf?.ok&&Array.isArray(tf.bars)){
   bars=tf.bars.filter(b=>b.complete===true).map(({complete,...b})=>b);
   timeframeSource=tf.source||'TIMEFRAME_FEED';
   timeframeReason=tf.reason||'';
  }else{
   bars=[];timeframeSource='WAITING_FOR_REAL_TIMEFRAME_DATA';
   timeframeReason=tf?.reason||'対象時間足の実データ待ち';
  }
 }
 return {assetId:({'BIN IDX':'109',LATAM:'50'})[s],...m,bars,offline:false,
  intervalSeconds,timeframeSource,timeframeReason,
  historyReady:intervalSeconds===60?m.historyReady===true:bars.length>=120,
  stale:intervalSeconds===60?m.stale===true:(!bars.length||Date.now()-bars.at(-1).t>intervalSeconds*2500)};
}
// v4.4.1: the monitor consumes the already guarded analysis result. It never
// changes the broker selection, subscribes to another price stream, or orders.
let signalMonitorBridgeError440='';
function callSignalMonitor440(method,payload){
 if(standalone)return null;
 try{
  const monitor=globalThis.BAI_SIGNAL_MONITOR;
  if(typeof monitor?.[method]!=='function')return null;
  return monitor[method](payload);
 }catch(error){signalMonitorBridgeError440=method+': '+String(error?.message||error);return null;}
}
function monitorDataValid440(symbol,data,bars,now=Date.now()){
 const id=String(data?.assetId??''),name=data?.name||data?.symbol||symbol;
 const intervalSeconds=Number(data?.intervalSeconds)||60,stepMs=intervalSeconds*1000;
 const lastAt=Number(Array.isArray(bars)?bars.at(-1)?.t:NaN),age=now-lastAt;
 return !!(allowed421.has(symbol)&&name===symbol&&/^\d{1,12}$/.test(id)&&
  data?.ok===true&&data?.historyReady===true&&data?.stale===false&&data?.quoteOnly===false&&
  !currencyIdConflicts430.has(symbol)&&Array.isArray(bars)&&bars.length>=120&&
  Number.isFinite(lastAt)&&age>=-stepMs&&age<=stepMs*2.5);
}
function bindSignalMonitor440(){
 const button=$('#signalMonitorOpen');
 if(button){button.hidden=standalone;button.disabled=standalone||!globalThis.BAI_SIGNAL_MONITOR;button.onclick=()=>callSignalMonitor440('open');}
 if(standalone)return;
 callSignalMonitor440('connect',{
  selectSymbol(name){
   if(!allowed421.has(name)||currencyBusy430())return false;
   void selectAnalysisSymbol430(name,{syncBroker:false});return true;
  },
  selectHorizon(value){
   const h=Number(value);if(![1,3,5].includes(h))return false;
   $('#horizon').value=String(h);pageEnd=null;saveSettings();requestChartNow();return true;
  },
  openCurrency(){document.dispatchEvent?.(new CustomEvent('bai-currency-panel-open'));},
  openAnalysis(){host.classList?.remove?.('bai-unified-default');panel.classList.remove('hidden');place();chartPlace();},
  refresh(){if(typeof $('#refresh')?.onclick==='function')$('#refresh').onclick();scanScores.clear();scanOne();}
 });
}
// v4.3.5: the AI selector is analysis-only. Only a checked success event
// from the separate currency panel synchronizes the analysis selection.
function currencyName430(value){const name=String(value??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' ');return /^BIN\s*IDX$/.test(name)?'BIN IDX':U.canonicalPair?.(name)||name;}
function currencyBusy430(){return !!currencyState430?.busy;}
function currencyQueueRender430(){if(currencyRenderQueued430)return;currencyRenderQueued430=true;Promise.resolve().then(()=>{currencyRenderQueued430=false;render();renderMarket();if(!standalone&&!getData().offline)showNativeChartState420();});}
function currencyAcceptState430(state){
 if(!state||typeof state!=='object')return;
 if(state.busy&&!currencyState430?.busy){nativeFrames420.clear();brokerSnapshot428=null;brokerSnapshotTarget428='';}
 const prevCurrent=currencyState430?.current?currencyName430(currencyState430.current.p):'';
 currencyState430=state;currencySyncVerified430();
 const nextCurrent=state.current?currencyName430(state.current.p):'';
 if(!standalone&&!state.busy&&nextCurrent&&nextCurrent!==prevCurrent&&allowed421.has(nextCurrent)&&$('#autoFollow')?.checked&&$('#symbol')?.value!=='CSV / JSON'&&$('#symbol')?.value!==nextCurrent){
  void selectAnalysisSymbol430(nextCurrent,{confirmed:true,syncBroker:false});
 }
 const revision=JSON.stringify([state.ready,state.busy,state.phase,state.status,state.current,state.ids,state.verified,state.verifiedOtc,state.lastResult,state.lastTransparentResult]);
 if(revision!==currencyStateRevision430){currencyStateRevision430=revision;cachedKey='';currencyQueueRender430();}
}
function currencyConnect430(){
 if(standalone)return null;
 const service=globalThis.BAI_CURRENCY_SWITCHER;
 if(!service||typeof service.getState!=='function'||typeof service.switchTo!=='function')return null;
 if(currencyService430===service)return service;
 currencyService430=service;
 try{currencyAcceptState430(service.getState());service.subscribe?.(currencyAcceptState430);}
 catch(e){currencyMessage430='通貨切替機能の接続を確認できません：'+String(e?.message||e);}
 return service;
}
function currencyRefreshState430(){try{const service=currencyConnect430();if(service)currencyAcceptState430(service.getState());}catch(e){currencyMessage430='通貨切替状態を取得できません：'+String(e?.message||e);}}
function currencySyncVerified430(){
 if(standalone||currencySyncing430)return;
 const feed=globalThis.BST322_BUBINGA_FEED;if(!feed)return;
 const verified=(Array.isArray(currencyState430?.verified)?currencyState430.verified:[]).map(x=>({name:currencyName430(x?.name),assetId:String(x?.assetId??'')})).filter(x=>allowed421.has(x.name)&&/^\d{1,12}$/.test(x.assetId));
 const catalog=feed.status?.().catalog||[];
 const existing=[...catalog,...Object.entries(meta).map(([name,row])=>({name,assetId:row?.assetId}))].map(x=>({name:currencyName430(x.name||x.symbol),assetId:String(x.assetId??'')})).filter(x=>x.name&&/^\d{1,12}$/.test(x.assetId));
 const signature=JSON.stringify([verified,existing]);if(signature===currencyVerifiedSignature430)return;
 currencyVerifiedSignature430=signature;currencySyncing430=true;currencyIdConflicts430.clear();
 try{
  const accepted=[];
  for(const row of verified){
   const other=verified.find(x=>x!==row&&(x.name===row.name&&x.assetId!==row.assetId||x.name!==row.name&&x.assetId===row.assetId));
   const conflict=existing.find(x=>x.name===row.name&&x.assetId!==row.assetId||x.name!==row.name&&x.assetId===row.assetId);
   if(other||conflict){const x=conflict||other;currencyIdConflicts430.set(row.name,'ID不一致：本体確認 '+row.name+' #'+row.assetId+' ／ 分析登録 '+x.name+' #'+x.assetId);continue;}
   if(!catalog.some(x=>currencyName430(x.name||x.symbol)===row.name&&String(x.assetId)===row.assetId))accepted.push(row);
  }
  if(accepted.length&&typeof feed.registerCatalog==='function'){
   feed.registerCatalog(accepted,'DISPLAY_VERIFIED_CURRENCY');
   const after=feed.status?.().catalog||[];
   for(const row of accepted)if(!after.some(x=>currencyName430(x.name||x.symbol)===row.name&&String(x.assetId)===row.assetId))currencyIdConflicts430.set(row.name,'本体確認ID '+row.name+' #'+row.assetId+' を分析側へ登録できません（既存IDは保持）');
  }
 }catch(e){for(const row of verified)currencyIdConflicts430.set(row.name,'分析IDとの同期を確認できません：'+String(e?.message||e));}
 finally{currencySyncing430=false;}
}
function currencyLiveGuard430(name,data){
 if(standalone||data?.offline||name==='CSV / JSON')return {blocked:false,busy:false,reason:''};
 const symbol=currencyName430(name),busy=currencyBusy430();
 if(busy)return {blocked:true,busy:true,reason:'本体の通貨切替・ID確認中のためライブ判定と通知を保留しています。'};
 const conflict=currencyIdConflicts430.get(symbol);if(conflict)return {blocked:true,busy:false,reason:conflict+'。本体と分析のIDが異なるためライブ判定・通知を保留しています。'};
 const current=currencyState430?.current,id=String(data?.assetId??'');
 if(currencyService430&&!current)return {blocked:true,busy:false,reason:'本体の通貨とチャートIDを確認できないためライブ判定・通知を保留しています。'};
 if(current&&/OTC\)?$/i.test(String(current.p)))return {blocked:true,busy:false,reason:'本体は '+currencyName430(current.p)+' です。通常銘柄のAIとは別商品のためライブ判定・通知を保留しています。'};
 if(current&&currencyName430(current.p)!==symbol)return {blocked:true,busy:false,reason:'本体 '+currencyName430(current.p)+' ／ 分析 '+symbol+' は別銘柄です。ライブ判定・通知を保留しています。'};
 if(current&&currencyName430(current.p)===symbol&&/^\d+$/.test(id)&&String(current.id)!==id)return {blocked:true,busy:false,reason:'ID不一致：本体 '+symbol+' #'+current.id+' ／ 分析 #'+id+'。ライブ判定・通知を保留しています。'};
 return {blocked:false,busy:false,reason:''};
}
function brokerHoldReason434(name,observation){
 if(observation?.state==='OTC_MISMATCH')return '本体は '+observation.header+' ／ 分析は '+name+' です。OTCは通常銘柄と別商品のためライブ判定・通知を保留しています。';
 if(observation?.state==='DIFFERENT_HEADER')return '本体 '+observation.header+' ／ 分析 '+name+' は別銘柄です。ライブ判定・通知を保留しています。';
 if(observation?.state==='CHART_MISMATCH')return '本体上部 '+observation.header+' ／ 表示チャート '+observation.chart+' が一致しないためライブ判定・通知を保留しています。';
 return '';
}
function fxHoldReason434(quality){
 let reason;
 if(!quality)reason='この通貨のID・履歴・ライブ価格を確認できません';
 else if(!quality.idOk)reason='この通貨の資産IDを確認できません';
 else if(!quality.history)reason='この通貨の連続した確定足履歴を確認できません';
 else if(!quality.freshHistory)reason='この通貨の確定足履歴の更新を確認できません';
 else if(!quality.quoteFresh)reason=quality.quoteAgeSec==null?'この通貨のライブ価格をまだ受信していません':'この通貨のライブ価格の更新を確認できません（最終配信 '+quality.quoteAgeSec+'秒前）';
 else if(!quality.quoteAgree)reason='この通貨の最新価格と履歴の価格を照合できません';
 else reason='この通貨のライブ配信を確認中です';
 return reason+'。ライブ判定・通知を保留しています。';
}
function renderCurrencyControls430(){
 currencyConnect430();currencySyncVerified430();
 const busy=currencyBusy430(),current=currencyState430?.current,data=getData(),guard=currencyLiveGuard430($('#symbol').value,data),status=$('#currencySwitchStatus');if(!status)return;
 const holdReason=guard.blocked?guard.reason:!standalone&&!data.offline?brokerHoldReason434($('#symbol').value,brokerState428($('#symbol').value)):'';
 const baseStatus=standalone?'ファイル分析：本体とは独立':busy?(currencyState430?.status||'通貨パネルで処理中：ライブ判定を保留'):
  holdReason?holdReason:!currencyService430?'本体の通貨確認機能に未接続':currencyState430?.ready===false?(currencyState430.status||'保存IDの読込待ち'):
  (current?'本体 '+currencyName430(current.p)+' #'+current.id:'本体の通貨は未確認')+' ｜ 分析 '+$('#symbol').value;
 status.textContent=baseStatus+(currencyMessage430?' ｜ '+currencyMessage430:'');
 status.className=holdReason&&!busy?'currencyWarning':'';
 $('#openCurrencyPanel').disabled=standalone;
 $('#symbol').disabled=busy;$('#demo').disabled=busy;$('#file').disabled=busy;
 for(const button of root.querySelectorAll?.('[data-scan-pick]')||[])button.disabled=busy;
}
async function syncBrokerCurrencyFromLeft448(name){
 if(standalone||!allowed421.has(name)||name==='CSV / JSON')return;
 const service=currencyConnect430();
 if(!service||typeof service.switchTo!=='function'){currencyMessage430='本体通貨切替サービスが未接続です';renderCurrencyControls430();return;}
 const st=service.getState?.();
 if(st?.busy){currencyMessage430='本体通貨切替中です。完了後に再選択してください';renderCurrencyControls430();return;}
 const currentName=st?.current?currencyName430(st.current.p):'';
 const key=name==='BIN IDX'?'BINIDX':name;
 let expected='';
 try{
  const diag=service.diagnostics?.();
  expected=String(diag?.displayIds?.[key]?.ids?.[0]||diag?.candidateIds?.[key]?.ids?.[0]||'');
 }catch(_){}
 if(currentName===name){
  if(expected&&String(st?.current?.id||'')!==expected){
   currencyMessage430='本体銘柄名は一致していますがIDが不一致です（本体 #'+String(st?.current?.id||'?')+'／確認ID #'+expected+'）。誤切替防止のため保留しました。';
   renderCurrencyControls430();
  }
  return;
 }
 try{
  const allowOtc=!!st?.allowOtc;
  const reply=await service.switchTo(name,{allowOtc});
  currencyRefreshState430();
  if(reply?.ok){
   document.dispatchEvent(new CustomEvent('bai-currency-selection-confirmed',{detail:{version:'4.5.7',symbol:name,current:reply.current}}));
  }else if(reply?.reason){
   currencyMessage430='右パネル通貨切替：'+String(reply.reason);
   renderCurrencyControls430();
  }
 }catch(e){
  currencyMessage430='右パネル通貨切替エラー：'+String(e?.message||e);
  renderCurrencyControls430();
 }
}
async function selectAnalysisSymbol430(value,{confirmed=false,syncBroker=true}={}){
 const name=String(value||'');if(name!=='CSV / JSON'&&!allowed421.has(name))return;
 if(currencyBusy430()){$('#symbol').value=currencySelected430;currencyMessage430='通貨パネルで処理中です';renderCurrencyControls430();return;}
 if(confirmed&&(standalone||getData().offline||$('#symbol').value==='CSV / JSON'))return;
 currencySelected430=name;currencyMessage430='';$('#symbol').value=name;brokerSnapshot428=null;brokerSnapshotTarget428='';
 if(!confirmed)$('#autoFollow').checked=false;
 globalThis.BST322_BUBINGA_FEED?.setPreferredSymbol?.(name);globalThis.BST322_BUBINGA_FEED?.requestSelected?.(name);
 pageEnd=null;nativeReport=null;cachedResult=null;cachedKey='';lastResult=null;
 showNativeChartState420();chartPlace();saveSettings();render();requestChartNow(true);scheduleNativeChartRestore(name,true);void extendHistory(name);
 if(!confirmed&&syncBroker&&name!=='CSV / JSON'){void syncBrokerCurrencyFromLeft448(name);}
}
function acceptCurrencySelection431(event){
 if(standalone||getData().offline||$('#symbol').value==='CSV / JSON')return;
 const message=event?.detail;if(!message||!message.version)return;
 const name=currencyName430(message.symbol),announced=message.current;
 if(!allowed421.has(name)||!announced||!/^\d{1,12}$/.test(String(announced.id)))return;
 currencyRefreshState430();const state=currencyState430,current=state?.current;
 if(state?.ready!==true||state.busy!==false||!current||current.mode!=='TURBO'||!/^\d+$/.test(String(current.slot))||currencyName430(current.p)!==name||currencyName430(announced.p)!==name||String(current.id)!==String(announced.id)||String(current.slot)!==String(announced.slot)||current.mode!==announced.mode)return;
 const key=name==='BIN IDX'?'BINIDX':name;
 let candidateConfirmed=false;
 try{const ids=currencyService430?.diagnostics?.()?.candidateIds?.[key]?.ids||[];candidateConfirmed=ids.map(String).includes(String(current.id));}catch(_){}
 const registered=(state.verified||[]).some(row=>currencyName430(row.name)===name&&String(row.assetId)===String(current.id));
 if(!registered&&!candidateConfirmed)return;
 syncSymbolOptions('');
 if(!Array.from($('#symbol').options||[]).some(option=>option.value===name))return;
 void selectAnalysisSymbol430(name,{confirmed:true,syncBroker:false});
 scheduleNativeChartRestore(name,true);
 setTimeout(()=>requestChartNow(true),400);
}
function bindCurrencyControls430(){
 if($('#openCurrencyPanel'))$('#openCurrencyPanel').onclick=()=>{if(standalone)return;document.dispatchEvent?.(new CustomEvent('bai-currency-panel-open'));};
 if(!standalone)document.addEventListener('bai-currency-selection-confirmed',acceptCurrencySelection431);
 globalThis.BAI_CURRENCY_ANALYSIS=Object.freeze({diagnostics:()=>({version:'4.5.7',selectedSymbol:$('#symbol').value,offline:!!getData().offline,analysisAssetId:getData().assetId||null,brokerObservation:brokerState428($('#symbol').value),supportedSymbols:[...allowed421],conflicts:Array.from(currencyIdConflicts430),guard:currencyLiveGuard430($('#symbol').value,getData())})});
 currencyConnect430();renderCurrencyControls430();
}
function plot(r,live){
 const cv=$('#chart'),ctx=cv?.getContext?.('2d');if(!ctx)return;
 const w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);
 let end=r.bars.length;
 if(pageEnd!==null){const next=r.bars.findIndex(b=>b.t>pageEnd);if(next>=0)end=Math.max(1,next);}
 const start=Math.max(0,end-windowBars()),bars=r.bars.slice(start,end),features=r.series.slice(start,end);
 $('#olderpage').textContent='前の'+windowBars()+'本';$('#newerpage').textContent='次の'+windowBars()+'本';
 $('#olderpage').disabled=start===0;$('#newerpage').disabled=$('#latestpage').disabled=pageEnd===null;
 $('#period').textContent=bars.length?new Date(bars[0].t).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})+' '+clock(bars[0].t)+'〜'+clock(bars.at(-1).t)+' JST':'';
 const past=bars.length&&$('#past').checked?pastMarkers(r,bars[0].t,bars.at(-1).t):[];
 const d=getData(),savedHere=bars.length&&!d.offline?chartMarks(keyFor(analysisSymbol,d.assetId),r.horizon,markMode()).filter(([,m])=>(Number(m.intervalSeconds)||60)===(Number(r.intervalSeconds)||60)&&m.entryAt<=bars.at(-1).t&&m.expiry-(Number(m.intervalSeconds)||60)*1000>=bars[0].t):[];
 $('#visibleMarks').textContent='表示 '+bars.length+'本 / 過去検証 '+past.length+'件（全期間 '+r.stats.n+'件） / 端末記録 '+savedHere.length+'件'+
  (windowBars()===80?' ｜ 印が小さい場合は20本を選んでください':'')+
  (past.length===0&&r.stats.n>0?' ｜ この範囲に記録がなければ「前の'+windowBars()+'本」を選択':'');
 const normalized=[];
 for(const p of past)normalized.push({entryAt:p.entry*1000,expiry:(p.end+60)*1000,dir:p.dir,result:p.result,source:'past'});
 for(const [id,m] of savedHere){const result=outcomes.get(id);normalized.push({entryAt:m.entryAt,expiry:m.expiry,dir:m.dir,result:result?.label||'',source:'saved'});}
 // A saved true signal supersedes the re-calculated marker at the same timestamp.
 const savedEntries=new Set(normalized.filter(x=>x.source==='saved').map(x=>x.entryAt));
 const combined=normalized.filter(x=>x.source==='saved'||!savedEntries.has(x.entryAt));
 const recent=combined.slice().sort((a,b)=>b.entryAt-a.entryAt).slice(0,5);
 $('#visibleMarkList').innerHTML=recent.length?recent.map(m=>'<div class="record"><span><strong>'+esc(clock(m.entryAt))+' '+(m.dir==='HIGH'?'▲HIGH':'▼LOW')+'</strong> → '+esc(clock(m.expiry))+'</span><span class="'+(m.result==='○'?'HIGH':m.result==='×'?'LOW':'WAIT')+'">'+esc(m.result||'未判定')+'</span></div>').join(''):
  '<span class="muted">表示中の範囲には印がありません。20本表示にするか「前の20本」でさかのぼれます。</span>';
 if((Number(r.intervalSeconds)||60)===60&&pageEnd===null&&live&&(!bars.length||live.bar.t===bars.at(-1).t+60000)){
  bars.push(live.bar);
  const closes=r.bars.slice(-49).map(b=>b.c).concat(live.bar.c);let provisional=null;
  if(closes.length===50){const mean=a=>a.reduce((z,v)=>z+v,0)/a.length,c20=closes.slice(-20),ma20=mean(c20),sd=Math.sqrt(mean(c20.map(v=>(v-ma20)**2)));provisional={ma20,ma50:mean(closes),upper:ma20+2*sd,lower:ma20-2*sd};}
  features.push(provisional);
 }
 if(!bars.length){$('#candleHealth').textContent='ローソク足がありません（選択銘柄の履歴を確認してください）';ctx.fillStyle='#c5d3e8';ctx.font='18px sans-serif';ctx.fillText('ローソク足取得待ち',24,145);return;}
 const priceBars=bars.filter(b=>[b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.h>=b.l);
 const vals=priceBars.flatMap(b=>[b.h,b.l]);
 let lo=Math.min(...vals),hi=Math.max(...vals);
 if(!Number.isFinite(lo)||!Number.isFinite(hi)||!priceBars.length){
  $('#candleHealth').textContent='⚠ OHLCの価格が不正です。取得元の銘柄を照合してください';return;
 }
 const rawSpread=hi-lo,mid=Math.abs((hi+lo)/2)||1;
 // The visible candle range determines the zoom. Long-period BB/MA values
 // can be far outside the current range and should not flatten candle bodies.
 const padding=Math.max(rawSpread*.10,mid*.00000002,1e-9);
 lo-=padding;hi+=padding;
 const moved=priceBars.slice(1).filter((b,i)=>Math.abs(b.c-priceBars[i].c)>mid*1e-10).length;
 $('#candleHealth').textContent='ローソク足 '+priceBars.length+'本 / 価格範囲 '+num(lo+padding)+'〜'+num(hi-padding)+
  ' / 価格変動 '+moved+'回'+(moved<3?' ｜ ⚠ 同値が多く、値動きが見えにくい状態':'')+
  (getData().lastQuoteAt?' ｜ 価格配信 '+Math.max(0,Math.floor((Date.now()-getData().lastQuoteAt)/1000))+'秒前':' ｜ ライブ価格未受信');
 // v4.5.20: give candles most of the panel height. The previous 92..h-88
 // plot window used less than half the canvas and made OHLC bodies look tiny on mobile.
 const highY=92,lowY=h-72,span=lowY-highY;
 const y=p=>Math.max(highY-3,Math.min(lowY+3,lowY-(p-lo)/(hi-lo)*span)),dx=(w-40)/bars.length,x=i=>20+(i+.5)*dx,bw=Math.max(4,dx*.65);
 ctx.strokeStyle='#243a57';ctx.lineWidth=1;for(let j=0;j<4;j++){const yy=highY+j*span/3;ctx.beginPath();ctx.moveTo(10,yy);ctx.lineTo(w-10,yy);ctx.stroke();}
 // Compact trend-zone ribbon above the candles; it does not obscure OHLC bars.
 features.forEach((f,i)=>{
  if(f?.trendZone){const color={STRONG_UP:'#37d6a0',UP:'#238e70',STRONG_DOWN:'#f07891',DOWN:'#a94461',RANGE:'#c69a4b',TRANSITION:'#60758f'}[f.trendZone]||'#60758f';ctx.fillStyle=color;ctx.fillRect(x(i)-dx/2,66,Math.max(1,dx),5);}
  const ribbon=(dir,y0)=>{ctx.fillStyle=dir>0?'#31bb8c':dir<0?'#d65d78':'#52657a';ctx.fillRect(x(i)-dx/2,y0,Math.max(1,dx),4);};
  if(f){ribbon(f.mtf3Dir||0,73);ribbon(f.mtf5Dir||0,79);}
 });
 ctx.save();ctx.fillStyle='#a9c8dc';ctx.font='bold 8px sans-serif';ctx.textAlign='left';ctx.fillText('ZONE',2,70);ctx.fillText('3m',2,77);ctx.fillText('5m',2,83);ctx.restore();
 const context=features.at(-1);
 if(context){
  for(const [key,color,label] of [['supportLevel','#3fc59b','S'],['resistanceLevel','#e58a9d','R']]){
   const level=context[key];if(!Number.isFinite(level)||level<lo||level>hi)continue;
   ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=1;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(10,y(level));ctx.lineTo(w-10,y(level));ctx.stroke();ctx.setLineDash([]);ctx.font='bold 10px sans-serif';ctx.textAlign='right';ctx.fillText(label+' '+num(level),w-13,y(level)-3);ctx.restore();
  }
 }
 features.forEach((f,i)=>{if(!f)return;const ev=f.structureEvent;if(ev&&ev!=='NONE'){ctx.fillStyle=ev.includes('UP')?'#79f0c0':'#ff9dae';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText(ev.replace('_',' '),x(i),88);}if(f.bullishDivergence||f.bearishDivergence){ctx.fillStyle=f.bullishDivergence?'#8eeacb':'#ff9dae';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText(f.bullishDivergence?'RSI↗':'RSI↘',x(i),59);}});
 ctx.fillStyle='#c8e0f8';ctx.font='bold 13px sans-serif';ctx.textAlign='left';ctx.fillText('▲▼ 発生足',10,44);ctx.fillText('○× 判定期限足',10,h-21);
 ctx.textAlign='left';ctx.font='bold 17px sans-serif';const stat=r.stats;
 ctx.fillStyle='#dcc5ff';ctx.fillText('過去検証 '+(stat.n?(100*stat.wins/stat.n).toFixed(1)+'%　'+stat.n+'件　最大'+stat.streaks.maxLoss+'連敗':'0件'),10,20);
 bars.forEach((b,i)=>{
  const doji=b.c===b.o,up=b.c>b.o,color=doji?'#dce5fb':up?'#6af5be':'#ff7e92';
  ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=doji?1.8:1.5;
  const yh=y(b.h),yl=y(b.l),yo=y(b.o),yc=y(b.c);
  ctx.beginPath();ctx.moveTo(x(i),yh);ctx.lineTo(x(i),yl);ctx.stroke();
  const bh=Math.max(doji?4:3.5,Math.abs(yo-yc));
  ctx.fillRect(x(i)-bw/2,(yo+yc)/2-bh/2,bw,bh);
 });
 for(const [k,color]of [['ema9','#63b8ff'],['ema20','#8d9fff'],['ma20','#7de3cf'],['ma50','#efc470'],['upper','#a49bff'],['lower','#a49bff']]){ctx.strokeStyle=color;ctx.lineWidth=1.25;ctx.beginPath();let begun=false;features.forEach((f,i)=>{if(!Number.isFinite(f?.[k])){begun=false;return;}if(begun)ctx.lineTo(x(i),y(f[k]));else ctx.moveTo(x(i),y(f[k]));begun=true;});ctx.stroke();}
 for(let i=1;i<features.length;i++){const a=features[i-1],b=features[i];if(!Number.isFinite(a?.supertrend)||!Number.isFinite(b?.supertrend)||!a.supertrendDir||a.supertrendDir!==b.supertrendDir)continue;ctx.strokeStyle=b.supertrendDir>0?'#39e3a8':'#ff7898';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x(i-1),y(a.supertrend));ctx.lineTo(x(i),y(b.supertrend));ctx.stroke();}
 const badges=U.markerAnchors?.(combined,bars,w,h)||[];
 for(const marker of badges){
  const c=marker.kind==='signal'?(marker.source==='saved'?'#206c84':'#57448c'):marker.label==='○'?'#07633e':'#922d42';
  ctx.save();ctx.strokeStyle=marker.source==='saved'?'#f3f8ff':'#d2b8ff';ctx.fillStyle=c;ctx.lineWidth=marker.radius>=9?2.5:1.6;
  ctx.beginPath();ctx.arc(marker.x,marker.y,marker.radius,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.font='bold '+Math.max(8,Math.round(marker.radius*1.42))+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(marker.label,marker.x,marker.y+0.6);ctx.restore();
 }
 ctx.fillStyle='#b8c9df';ctx.font='12px sans-serif';ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillText(clock(bars[0].t)+' JST',10,h-5);ctx.textAlign='right';ctx.fillText(clock(bars.at(-1).t),w-12,h-5);
}
let pendingPreview=false, analysisSymbol='', lastDraw='';
function drawPreview(force=false){
 if(!lastResult || analysisSymbol!==$('#symbol').value)return;
 const d=getData(),now=Date.now();
 const live=d.offline?null:BubingaLivePreview.current(d,now);
 const stamp=live?.time;
 const quoteAt=Number(d.lastQuoteAt)||0,barAt=Number(d.lastCandleAt)||0;
 const quoteAge=quoteAt?Math.max(0,Math.floor((now-quoteAt)/1000)):Infinity;
 const barAge=barAt?Math.max(0,Math.floor((now-barAt)/1000)):Infinity;
 const health=d.offline?'オフライン分析':quoteAge<=20?'価格配信 '+quoteAge+'秒前':
   barAge<=120?'最終足開始 '+barAge+'秒前（リアルタイム価格'+(Number.isFinite(quoteAge)?' '+quoteAge+'秒前':'未受信')+'）':
   '⚠ チャート更新が停止／最新足 '+(Number.isFinite(barAge)?barAge+'秒前':'未到着')+'（再取得・接続を確認）';
 $('#priceHealth').textContent=health;
 $('#chartHealth').textContent=health+' ｜ 最終確定足 '+(lastResult?.asOf?clock(lastResult.asOf):'未到着');
 $('#liveprice').textContent=live?'現在値 '+num(live.bar.c)+' ｜ '+live.source+' '+clock(stamp)+' ｜ '+(stamp?Math.max(0,Math.floor((now-stamp)/1000))+'秒前':'時刻不明')+(lastResult.bars.length && live.bar.t!==lastResult.bars.at(-1).t+60000?' ｜ チャートは確定足の到着待ち':' ｜ 右端は形成中'):d.offline?'過去の確定足':'形成中の価格を待機中';
 const key=JSON.stringify([analysisSymbol,markMode(),markRevision,$('#horizon').value,lastResult?.asOf,live?.bar]);
 if(detailOpen()&&chartOpen&&(force||key!==lastDraw)){lastDraw=key;plot(lastResult,live);}
}
function shiftPage(direction){
 const b=lastResult?.bars;if(!b?.length)return;
 const current=pageEnd===null?b.length-1:b.findIndex(v=>v.t>=pageEnd);
 const index=Math.min(b.length-1,Math.max(0,current+windowBars()*direction));
 pageEnd=index===b.length-1?null:b[index].t;
 drawPreview(true);
}
$('#olderpage').onclick=()=>shiftPage(-1);$('#newerpage').onclick=()=>shiftPage(1);
$('#latestpage').onclick=()=>{pageEnd=null;drawPreview(true);};
$('#windowBars').onchange=()=>{pageEnd=null;saveSettings();drawPreview(true);};
$('#past').onchange=()=>{drawPreview(true);if(nativeOptIn)requestChartNow(true);};
$('#nativeDraw').onchange=()=>{
 nativeOptIn=$('#nativeDraw').checked;
 $('#nativeStatus').textContent=nativeOptIn?'本体チャート：SuperTrend LR・売買矢印を自動表示（直近40件）':'本体チャートへの▲▼・○×表示OFF';
 if(!standalone)try{chrome.storage.local.set({bai_native_draw_v520:nativeOptIn})}catch(_){}
 requestChartNow(true);
};
function onQuote(e){
 if(e.data?.type!=='BAI_LIVE_QUOTE'||(e.origin!=='null'&&!/^https:\/\/(?:[a-z0-9.-]+\.)?(?:bubinga\.com|bubinga-[a-z0-9-]+\.com|livtex\.me)$/i.test(e.origin)))return;
 if(!BubingaLivePreview.accept(e.data,Date.now())||pendingPreview||document.hidden)return;
 pendingPreview=true;
 requestAnimationFrame(()=>{pendingPreview=false;drawPreview();});
}
if(!standalone)window.addEventListener('message',onQuote);
function updateDualSummary(){
 const r=lastResult,s=r?.stats;
 $('#dualSymbol').textContent=($('#symbol').value||'銘柄未選択')+'・'+$('#horizon').value+'分';
 const sig=$('#signal');$('#dualSignal').textContent=sig?.textContent||'見送り';
 $('#dualSignal').className='primary '+(sig?.className?.includes('HIGH')?'HIGH':sig?.className?.includes('LOW')?'LOW':'WAIT');
 $('#dualResults').textContent=s?.n?'検証 '+(100*s.winRate).toFixed(1)+'% / 最大'+s.streaks.maxLoss+'連敗':'勝率 -- / 連敗 --';
}
const scanScores=new Map();let scanCursor=0,scanAt=0,catalogAskedAt=0;
const scanKey=(name,h,payout,row,bars)=>{const cut=Math.floor(Date.now()/60000)*60000;const closed=bars.at(-1)?.t>=cut?bars.at(-2):bars.at(-1);return JSON.stringify([name,h,payout,closed?.t,closed?.c,row?.stale,row?.historyReady]);};
function publishMonitorReferences440(names,h,pay,now=Date.now()){
 if(standalone||typeof globalThis.BAI_SIGNAL_MONITOR?.setReferenceRows!=='function')return;
 const minute=Math.floor(now/60000)*60000;
 const rows=names.map(symbol=>{
  const row=meta[symbol]||{},bars=cache[keyFor(symbol,row.assetId)]||[];
  const hit=scanScores.get(symbol),key=scanKey(symbol,h,pay,row,bars),result=hit?.key===key?hit.result:null;
  const quality=U.feedQuality?.(symbol,{...row,bars},now);
  const validData=monitorDataValid440(symbol,row,bars,now);
  const lastBarAt=Number(bars.at(-1)?.t)||0;
  const lastQuoteAt=Number(row.lastQuoteAt)||0;
  const scanEligible=!!(row.ok&&row.historyReady&&!row.quoteOnly&&!row.stale);
  const scanCacheMatches=!!(hit&&hit.key===key);
  const diagnostic={assetId:String(row.assetId||''),source:String(row.lane||''),
   feedOk:row.ok===true,historyReady:row.historyReady===true,quoteOnly:row.quoteOnly===true,
   stale:row.stale===true,barCount:bars.length,lastBarAt,lastBarAgeSec:lastBarAt?Math.floor((now-lastBarAt)/1000):null,
   lastQuoteAt,lastQuoteAgeSec:lastQuoteAt?Math.floor((now-lastQuoteAt)/1000):null,
   lastReceivedAt:Number(row.receivedAt)||0,feedError:String(row.error||''),apiError:String(row.apiError||''),
   scanEligible,scanMinBarsMet:bars.length>=120,scanCacheMatches,
   scanAt:Number(hit?.at)||0,scanError:String(hit?.error||''),validData,
   liveReady:quality?.liveReady===true,qualityStage:String(quality?.stage||'未確認'),
   quoteFresh:quality?.quoteFresh===true,quoteAgree:quality?.quoteAgree===true};
  const freshResult=!!(result&&Number(result.entryAt)===minute&&Number(result.asOf)===minute-60000&&
   Number.isFinite(Number(hit.at))&&Number(hit.at)<=now&&now-Number(hit.at)<=60000);
  // The multi-symbol board is a historical reference scanner. Bubinga may
  // stream live quotes only for the active chart, so requiring liveReady here
  // incorrectly hid every non-active symbol. Keep the strict live-price gate
  // for the selected ENTRY path in observe()/monitorDataValid440().
  const referenceReady=!!(validData&&quality?.freshHistory&&freshResult&&result?.checks?.data===true);
  const liveReady=quality?.liveReady===true;
  const candidate=referenceReady&&['HIGH','LOW'].includes(result?.pred?.candidate)?result.pred.candidate:'WAIT';
  const strength=referenceReady&&typeof globalThis.BubingaSignalMonitor?.strongDetails==='function'?
   globalThis.BubingaSignalMonitor.strongDetails(result.pred,candidate):{strong:false,agreement:0};
  diagnostic.referenceReady=referenceReady;diagnostic.liveReady=liveReady;
  let reason='直近確定足の履歴ベース参考候補・ライブENTRYとは別です';
  if(!validData)reason=!row.assetId?'資産ID未確認':'履歴・銘柄IDの確認待ち'+(row.error?'：'+String(row.error):'');
  else if(!quality?.freshHistory)reason=quality?.stage||'確定足履歴の確認待ち';
  else if(!result)reason=hit?.error?'比較計算エラー：'+hit.error:
   !scanEligible?'比較対象外：履歴の状態を確認':bars.length<120?'比較計算待ち（120本必要・現在'+bars.length+'本）':
   !hit?'比較計算の順番待ち':!scanCacheMatches?'履歴更新後の再計算待ち':'比較計算待ち';
  else if(!freshResult)reason='新しい確定足の再計算待ち';
  else if(result.checks?.data!==true)reason=result.reasons?.[0]||'確定足の確認待ち';
  else if(candidate==='WAIT')reason='スコア差 '+(Number(result?.pred?.weightedScore||0)>=0?'+':'')+Number(result?.pred?.weightedScore||0).toFixed(2)+(result?.pred?.skipped==='regime'?' / 弱い相場':result?.pred?.skipped==='gate'?' / 直近実績が基準未満':'');
  else if(!liveReady)reason='履歴ベース参考候補（ライブ価格未確認・本体選択時のみ確認）';
  else reason='履歴・ライブ価格確認済みの参考候補';
  return {symbol,assetId:String(row.assetId||''),candidate,strong:strength.strong===true,medium:strength.medium===true,strengthLevel:strength.level||'NONE',strengthLabel:strength.levelLabel||'待機',confidencePct:strength.confidencePct||result?.pred?.confidencePct||50,agreement:strength.agreement||0,
   weightedScore:referenceReady&&Number.isFinite(result?.pred?.weightedScore)?result.pred.weightedScore:null,
   asOf:result?.asOf??null,updatedAt:Number(hit?.at)||0,ok:referenceReady,reason,diagnostic};
 });
 callSignalMonitor440('setReferenceRows',rows);
}
function renderMarket(){
 const h=Number($('#horizon')?.value||1),pay=Number($('#payout')?.value||.8),names=W421.map(x=>x.id);
 publishMonitorReferences440(names,h,pay);
}
let bestTimingSymbol449='';
function bestTimingSummary449(now=Date.now()){
 const secInMin=Math.floor((now%60000)/1000);
 const secToClose=Math.max(0,60-secInMin);
 const windowOpen=secInMin<=10;
 const windowText=windowOpen
  ?('【サイン確認帯：残り '+Math.max(1,10-secInMin)+'秒】毎分00〜10秒の端末時計基準サイン確認帯です（注文受付を保証しません）')
  :('【次回確認帯まで '+secToClose+'秒】次の1分足確定（'+clock(Math.floor(now/60000)*60000+60000)+'）を待機中');
 const candidates=[];
 for(const item of W421){
  const sym=item.id,row=meta[sym]||{},bars=cache[keyFor(sym,row.assetId)]||[];
  const hit=scanScores.get(sym)?.result;
  const cand=hit?.pred?.candidate;
  const score=Number(hit?.pred?.weightedScore||0);
  const absScore=Math.abs(score);
  const ready=!!(row.ok&&row.historyReady&&!row.quoteOnly&&!row.stale&&bars.length>=120);
  if(ready&&hit?.pred){
   candidates.push({sym,cand:cand||'WAIT',score,absScore});
  }
 }
 candidates.sort((a,b)=>(['HIGH','LOW'].includes(b.cand)?1:0)-(['HIGH','LOW'].includes(a.cand)?1:0)||b.absScore-a.absScore);
 const top=candidates[0];
 if(!top){
  bestTimingSymbol449='';
  return windowText+' ｜ 8銘柄の履歴・判定を計算中（120本連続足が必要）';
 }
 const hasDir=['HIGH','LOW'].includes(top.cand);
 bestTimingSymbol449=hasDir?top.sym:'';
 const topLabel=hasDir
  ?('注目：'+top.sym+' '+(top.cand==='HIGH'?'▲HIGH':'▼LOW')+'（スコア差 '+top.score+' / 中±1.35・3票 / 強±4.0・4票）')
  :('現在全8銘柄で方向一致待ち（最大スコア差 '+top.sym+' '+top.score.toFixed(2)+' / 中±1.35・3票 / 強±4.0・4票）');
 return windowText+' ｜ '+topLabel;
}
let scanBusy=false;
function scanOne(){
 if(!A?.evaluate||document.hidden||scanBusy)return;
 const h=Number($('#horizon').value),pay=Number($('#payout').value),gate=$('#gate').checked;
 const next=W421.map(x=>x.id).find(name=>{
  const row=meta[name];if(!(row?.ok&&row.historyReady&&!row.quoteOnly&&!row.stale))return false;
  const bars=cache[keyFor(name,row.assetId)]||[];
  return bars.length>=120&&scanScores.get(name)?.key!==scanKey(name,h,pay,row,bars);
 });
 if(!next){renderMarket();return;}
 const row=meta[next],bars=cache[keyFor(next,row.assetId)]||[],key=scanKey(next,h,pay,row,bars),now=Date.now();
 try{const result=A.evaluate(bars,{strategy:'ensemble',strict:false,gate,now,horizon:h,payout:pay,historyReady:true,dataInvalid:false,includeConfluence:false});scanScores.set(next,{key,result,at:now});}
 catch(e){scanScores.set(next,{key,error:String(e.message||e),at:now});}
 scanBusy=true;setTimeout(()=>{scanBusy=false;scanOne();},30);
}
function askCatalog(force=false){
 if(standalone||!globalThis.location?.origin||Date.now()-catalogAskedAt<(force?15000:100000))return;
 catalogAskedAt=Date.now();if($('#catalogStatus'))$('#catalogStatus').textContent='ブビンガの銘柄一覧を照合中';
 try{window.postMessage({__BST31_CMD:true,cmd:'ASSET_CATALOG'},location.origin);window.postMessage({__BAI_CATALOG_RESCAN:true},location.origin)}catch(_){ }
 // Optional broker asset-list endpoint: unsupported sessions fail visibly
 // and do not prevent page/WS discovery from succeeding.
 try{chrome.runtime.sendMessage({__BST417_ASSET_LIST:true},reply=>{
  if(chrome.runtime.lastError)return;
  if(reply?.ok&&Array.isArray(reply.rows)){
   globalThis.BST322_BUBINGA_FEED?.registerCatalog?.(reply.rows,'API_ASSET_LIST');
   syncSymbolOptions(globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||'');renderMarket();
  }else if(reply?.error&&$('#assetDiscoveryHint')){
   $('#assetDiscoveryHint').textContent='本体APIの銘柄一覧は未提供（'+reply.error+'）。画面・通信からのID検出を続けます。';
  }
 })}catch(_){}
}
if($('#catalogRefresh'))$('#catalogRefresh').onclick=()=>{askCatalog(true);globalThis.BST322_BUBINGA_FEED?.refresh?.();};
if($('#scannerRefresh'))$('#scannerRefresh').onclick=()=>{scanScores.clear();scanOne();globalThis.BST322_BUBINGA_FEED?.refresh?.();};
if($('#jumpBestTiming'))$('#jumpBestTiming').onclick=()=>{if(bestTimingSymbol449&&allowed421.has(bestTimingSymbol449)&&!currencyBusy430())void selectAnalysisSymbol430(bestTimingSymbol449);};
if($('#scannerSearch'))$('#scannerSearch').oninput=renderMarket;
root.addEventListener?.('click',e=>{
 const item=e.target?.closest?.('[data-scan-pick]');if(!item)return;
 const name=item.getAttribute('data-scan-pick');if(!name||!allowed421.has(name))return;
 if(currencyBusy430())return;void selectAnalysisSymbol430(name);
});
setInterval(()=>{if(!document.hidden)scanOne();},2800);
if(!standalone)setTimeout(()=>askCatalog(),6500);
function render(){
 renderCurrencyControls430();
 const d=getData(),bars=d.bars,now=Date.now(),offline=d.offline,h=Number($('#horizon').value),payout=Number($('#payout').value),intervalSeconds=Number(d.intervalSeconds)||60,stepMs=intervalSeconds*1000;
 const feedStatus=standalone?null:globalThis.BST322_BUBINGA_FEED?.status?.();
 const screenSym=feedStatus?.activeSymbol||'';
 const chartState=offline?null:selectedChartState420($('#symbol').value,screenSym,now);
 const directBroker=offline?null:brokerState428($('#symbol').value);
 const brokerMismatch=!!(directBroker&&['OTC_MISMATCH','DIFFERENT_HEADER','CHART_MISMATCH'].includes(directBroker.state));
 const nativeCurrencyGuard=currencyLiveGuard430($('#symbol').value,d);
 const symbolMismatch=!!(!offline&&(chartState?.mismatch||brokerMismatch||nativeCurrencyGuard.blocked));
 const qual=offline?null:U.feedQuality?.($('#symbol').value,d,now);
 const isFx=/^[A-Z]{3}\/[A-Z]{3}(?: \(OTC\))?$/.test($('#symbol').value);
 const fxLiveBlocked=!!(!offline&&isFx&&!qual?.liveReady),liveBlocked=fxLiveBlocked||symbolMismatch;
 const nativeHoldReason=nativeCurrencyGuard.blocked?nativeCurrencyGuard.reason:brokerHoldReason434($('#symbol').value,directBroker);
 const liveHoldReasons=[nativeHoldReason,fxLiveBlocked?fxHoldReason434(qual):''].filter(Boolean);
 if($('#feedQuality')){
   $('#feedQuality').className='feedQuality '+(qual?.liveReady&&!liveBlocked?'ok':'warn');
   $('#feedQuality').textContent=offline?'読込データ：過去検証専用':
     '銘柄ID '+(qual?.idOk?'確認':'未確認')+' ｜ 連続履歴 '+(qual?.history?'確認':'未検証')+
     ' ｜ 価格配信 '+(qual?.quoteFresh?'受信':'未受信')+' ｜ '+(qual?.stage||'確認待ち')+
     (qual?.quoteAgeSec!=null?'（最終配信 '+qual.quoteAgeSec+'秒前）':'')+
     (liveHoldReasons.length?' ／ '+liveHoldReasons.join(' ／ '):'');
 }
 $('#symbolMatch').textContent=offline?'ファイル分析：本体とは独立':nativeHoldReason?nativeHoldReason:
   directBroker?.state==='HEADER_AND_CHART_MATCH'?'本体上部と表示チャートは '+$('#symbol').value+' で一致（価格配信は別途確認）':
   chartState?.match?'本体チャートと一致：'+$('#symbol').value+' ｜ '+(feedStatus?.activeDetection||'選択画面を確認中'):
   chartState?.hasReports?'独立分析：'+$('#symbol').value+' ｜ 本体に表示中 '+chartState.seen.join('・')+'（別銘柄のためライブ判定保留）':
   screenSym?'本体の選択銘柄 '+screenSym+' ｜ 分析 '+$('#symbol').value+(symbolMismatch?'（別銘柄・ライブ判定保留）':'（選択を確認）'):
   '独立分析：'+$('#symbol').value+' ｜ 本体の選択銘柄は未確認（'+(feedStatus?.activeDetection||'照合待ち')+'）';
 const evalNow=offline&&bars.length?bars.at(-1).t+stepMs:now;
 const economicBoundary=$('#newsrequired').checked && (now-(news?.at||0)>900000 || (news?.events||[]).some(e=>Number(e.Importance)>=3&&Math.abs(A.eventTime(e.Date)-now)<=900000));
 const signature=JSON.stringify([$('#strict').checked,$('#gate').checked,economicBoundary,$('#symbol').value,tick,h,payout,intervalSeconds,Math.floor(evalNow/stepMs),evalNow%stepMs>Math.min(10000,stepMs*.2),$('#newsrequired').checked,news?.at,d.quoteOnly,d.historyReady,d.stale,d.ok,symbolMismatch,liveBlocked]);
 try{
 if(!cachedResult||cachedKey!==signature){cachedResult=A.evaluate(bars,{strategy:"ensemble",strict:$('#strict').checked,gate:$('#gate').checked,now:evalNow,horizon:h,payout,intervalSeconds,quoteOnly:d.quoteOnly,historyReady:d.historyReady,dataInvalid:!offline&&(d.stale===true||d.ok!==true||liveBlocked||bars.length<120),symbolMismatch,newsRequired:!offline&&$('#newsrequired').checked,newsAt:news?.at,events:news?.events||[]});cachedKey=signature;}
 const r=cachedResult;lastResult=r;analysisSymbol=$('#symbol').value;
 const signal=offline||Date.now()-r.entryAt>10000||liveBlocked||symbolMismatch?'WAIT':r.signal;
  nativeDisplaySignal430=signal;
 callSignalMonitor440('observe',{
  symbol:analysisSymbol,assetId:String(d.assetId||''),horizon:h,intervalSeconds,result:{...r,signal,intervalSeconds},bars,now,
  // A short quote/history delay is data invalidity, not a user/broker pause.
  // Keep these separate so recovery can use the remaining 10-second window.
  allowed:!offline&&!symbolMismatch&&!document.hidden,
  dataValid:!offline&&!fxLiveBlocked&&monitorDataValid440(analysisSymbol,d,bars,now),
  reason:offline?'ファイル分析はライブ監視の対象外です':liveHoldReasons[0]||
   (symbolMismatch?'本体と分析銘柄が別銘柄・ID不一致のためライブ判定を保留しています':document.hidden?'画面が非表示のため監視を保留しています':r.reasons?.[0]||''),
  source:String(d.lane||'BUBINGA'),offline,
  settings:{strict:$('#strict').checked,newsRequired:$('#newsrequired').checked,
   alertSound:$('#alertSound').checked,alertVibration:$('#alertVibration').checked,alertBanner:$('#alertBanner').checked}
 });
 $('#mode').textContent=offline?d.label+' / 過去分析専用':$('#newsrequired').checked?'実データ / 経済指標フィルターON':'実データ / 価格分析のみ';
 const lv451=r.pred?.strengthLabel||'';const pct451=r.pred?.confidencePct?r.pred.confidencePct+'%':'';$('#signal').textContent=signal==='WAIT'?('見送り'+(pct451?' ('+pct451+')':'')):(signal==='HIGH'?'▲ HIGH':'▼ LOW')+(lv451?' ['+lv451+'] ':' ')+pct451;$('#signal').className='signal '+signal;
 const labels={DATA:'データ確認待ち',NEWS:'経済情報による保留',MODEL:'総合票差が不足',SAMPLE:'検証件数が不足',PERFORMANCE:'検証成績が未達',TIMING:'次の受付待ち',READY:'全条件成立'};
 $('#stage').textContent=offline?'過去分析専用':labels[r.stage];
 const zoneInfo=r.indicators||{},zoneLabels={STRONG_UP:'強い上昇トレンド',UP:'上昇トレンド',STRONG_DOWN:'強い下降トレンド',DOWN:'下降トレンド',RANGE:'レンジ・持ち合い',TRANSITION:'転換・方向不明'};
 const zone=zoneInfo.trendZone||'TRANSITION';
 $('#trendZone').className='trendZone '+zone;
 $('#trendZone').textContent='相場ゾーン：'+(zoneLabels[zone]||'方向確認中')+
  ' ｜ ADX14 '+(Number.isFinite(zoneInfo.adx14)?zoneInfo.adx14.toFixed(1):'--')+
  ' ｜ CHOP14 '+(Number.isFinite(zoneInfo.chop14)?zoneInfo.chop14.toFixed(1):'--')+
  ' ｜ 方向一致 '+(Number.isFinite(zoneInfo.trendScore)?zoneInfo.trendScore+'/5':'--');

 const tInfo=U.timing?.(now,h,r.entryAt,r.expiryAt,signal,offline,!!r.checks.data)||null;
 if(tInfo){
  $('#tradeGuide').className='tradeGuide '+tInfo.phase;
  $('#tradePhase').textContent=tInfo.label+(tInfo.canTradeCandidate?'｜受付残り '+tInfo.secondsToClose+'秒':tInfo.phase==='CLOSED'?'｜次回まで '+tInfo.secondsToNext+'秒':'');
  $('#entryLabel').textContent=tInfo.phase==='CLOSED'?'次の受付開始（予定）':'今回の参考開始';
  $('#expiryLabel').textContent=tInfo.phase==='CLOSED'?'次回の参考期限（予定）':'今回の参考期限';
  $('#entryClock').textContent=clock(tInfo.phase==='CLOSED'?tInfo.nextAt:tInfo.entryAt);
  $('#expiryClock').textContent=clock(tInfo.phase==='CLOSED'?tInfo.nextExpiryAt:tInfo.expiryAt);
  $('#tradeFoot').textContent=tInfo.canTradeCandidate?'この10秒以内に条件が成立。これは分析上の目安であり、実際の約定価格・判定期限と異なる場合があります。':
   tInfo.phase==='CLOSED'?'受付終了後の参考方向は発注サインではありません。次の確定足を待って再判定します。':
   '▲▼の成立までは見送り。本体の受付・判定時刻と異なる場合は取引しないでください。';
 }

 const prediction=r.pred;
 // Send compact, read-only 17-method AI result to the unified dashboard.
 try{window.postMessage({__BAI_UNIFIED_BRIDGE__:'4.5.45',kind:'AI_SUMMARY',data:{symbol:analysisSymbol,horizon:h,direction:signal,referenceDirection:prediction?.direction||'WAIT',confidencePct:Number.isFinite(Number(prediction?.confidencePct))?Number(prediction.confidencePct):null,strengthLabel:String(prediction?.strengthLabel||''),stage:String(labels[r.stage]||r.stage||''),reason:String(liveHoldReasons[0]||(r.reasons?.[0]||'')),trend:String(zoneLabels[r.indicators?.trendZone]||'方向確認中'),liveReady:!offline&&!liveBlocked&&!symbolMismatch,updatedAt:now,entryAt:r.entryAt,expiryAt:r.expiryAt}},'*')}catch(_){}
 const votes=r.checks.data&&prediction?.votes;
 $('#votes').textContent=votes?Object.entries(votes).map(([method,v])=>{const weight=prediction.methodWeights?.[method];return method+' '+(weight?.muted?'[MUTE]':`(${(weight?.weight??1).toFixed(2)})`)+' '+({HIGH:'↑',LOW:'↓',WAIT:'―'}[v]);}).join(' ／ '):'';
 setHud($('#symbol').value,signal,now,r);
 if(!offline&&signal!=='WAIT')notifySignal($('#symbol').value,h,r.entryAt,signal,prediction?.weightedScore??0);

 const showForecast=r.checks.data && prediction;
 $('#forecast').textContent=showForecast?'参考予想　'+(prediction.direction==='WAIT'?'同票':prediction.direction)+(prediction.confidencePct!=null?'（実績 '+prediction.confidencePct+'% / '+(prediction.strengthLabel||'待機')+'）':'')+' ｜ '+clock(r.entryAt)+'〜'+clock(r.expiryAt):'参考予想　データ確認待ち';
 $('#candidate').textContent=showForecast?'スコア HIGH '+(prediction.highScore??0)+' / LOW '+(prediction.lowScore??0)+'（差 '+(prediction.weightedScore??0)+'）｜類似'+prediction.k+'例：上 '+prediction.up+'・下 '+prediction.down+'・同値 '+prediction.ties+' ／ MA '+prediction.trend+'・MACD '+prediction.momentum+' ／ Supertrend '+(zoneInfo.supertrendDir>0?'上':zoneInfo.supertrendDir<0?'下':'--')+'・EMAリボン '+(zoneInfo.emaRibbonDir>0?'上':zoneInfo.emaRibbonDir<0?'下':'中立')+'・3分 '+(zoneInfo.mtf3Dir>0?'上':zoneInfo.mtf3Dir<0?'下':'中立')+'／5分 '+(zoneInfo.mtf5Dir>0?'上':zoneInfo.mtf5Dir<0?'下':'中立'):'';
 $('#checklist').textContent=Object.entries({data:'データ',model:'方向・票数',...($('#strict').checked?{sample:'50件',performance:'成績'}:{}),news:'経済情報',timing:'サイン時間条件'}).map(([k,label])=>k==='performance'&&!r.checks.sample?'保留 成績':k==='news'&&!$('#newsrequired').checked?'経済情報OFF':(r.checks[k]?'✓ ':'× ')+label).join(' / ')+( $('#strict').checked?'':' ／ 過去成績：'+(!r.checks.sample?'50件未満':r.checks.performance?'基準達成':'基準未達')+'（参考）');
 const asset=keyFor(analysisSymbol,d.assetId);
 const id=[asset,intervalSeconds,h,r.entryAt].join('|');
 if(!offline&&d.assetId&&signal!=='WAIT'&&Date.now()-r.entryAt<=10000&&!marks.has(id)){
   const prev=r.bars.at(-1);
   storeMark(prefix+id,{strategy:'ensemble',asset,h,intervalSeconds,entryAt:r.entryAt,expiry:r.expiryAt,at:now,dir:signal,proof:prev?.c,proofOhlc:prev?{t:prev.t,o:prev.o,h:prev.h,l:prev.l,c:prev.c}:null,verify:r.bars.slice(-10).map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c}))});
 }
 const mode=markMode();
 const reference=mode==='reference'&&referenceDirection(r,d,Date.now());
 if(reference&&!marks.has('ref|'+id)){
   storeMark(prefix+'ref|'+id,{kind:'reference',asset,h,intervalSeconds,entryAt:r.entryAt,expiry:r.expiryAt,at:now,dir:reference,proof:r.bars.at(-1).c,proofOhlc:{t:r.bars.at(-1).t,o:r.bars.at(-1).o,h:r.bars.at(-1).h,l:r.bars.at(-1).l,c:r.bars.at(-1).c},verify:r.bars.slice(-10).map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c}))});
 }
 $('#markhelp').textContent=mode==='reference'?'△ HIGH・▽ LOW は毎分開始10秒以内にこの画面で確認した最初の参考予想。○×も参考予想の結果です。':'▲ HIGH・▼ LOW は全条件を満たしたシグナル。見送り中に新しい印は付きません。';
 if(!offline&&d.historyReady&&!d.quoteOnly&&d.ok&&d.receivedAt>=r.entryAt)finishMarks(asset,intervalSeconds===60?(cache[asset]||d.bars):d.bars,d.receivedAt);
 const records=offline?[]:chartMarks(asset,h,mode),previous=offline?null:chartMarks(asset,h).at(-1)?.[1];
   const historical=r.stats.streaks,saved=offline?null:savedStreak(asset,h,mode);
   const historicalText=historical.n?`現在 ${historical.currentLoss}連敗 / 最大 ${historical.maxLoss}連敗`:'確定結果なし';
   const savedText=saved?.n?`現在 ${saved.currentLoss}連敗 / 最大 ${saved.maxLoss}連敗（${saved.n}件）`:'確定結果なし';
   $('#streakLine').textContent='過去検証：'+historicalText+' ｜ 端末記録：'+savedText;
   $('#savedStreak').textContent='端末の'+(mode==='reference'?'参考予想':'成立シグナル')+'：'+savedText+'（選択銘柄・'+h+'分）';
 $('#lastsignal').textContent=saveWarning||(previous?'直近のシグナル：'+clock(previous.at)+' '+previous.dir+' ／ 期限 '+clock(previous.expiry):'');
 const journalKey=[asset,h,mode,markRevision].join('|');
 if(detailOpen()&&journalKey!==historyKey){
   historyKey=journalKey;
   $('#markhistory').innerHTML=records.slice().reverse().map(([id,m])=>{
     const result=outcomes.get(id),date=new Date(m.entryAt).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'});
     return '<div>'+esc(date+' '+clock(m.entryAt)+'〜'+clock(m.expiry)+' '+(m.kind==='reference'?'参考':m.strategy==='ensemble'?'総合':'従来')+' '+m.dir+' '+(result?result.label+(result.tie?' 同値':''):'判定待ち'))+'</div>';
   }).join('')||'この銘柄・判定時間の記録はありません';
 }
 $('#countdown').textContent=offline?'過去データの分析中':now%60000<=10000?'受付残り '+Math.max(0,Math.ceil((10000-now%60000)/1000))+'秒（ほかの条件も確認）':'次の受付まで '+Math.ceil((60000-now%60000)/1000)+'秒';
 $('#timing').textContent='確定足の開始 '+clock(r.asOf)+' / '+r.count+'本 / JST'+(!offline&&signal!=='WAIT'?' / 予想期限 '+clock(r.expiryAt):'');if($('#timingOpportunity'))$('#timingOpportunity').textContent=bestTimingSummary449(now);if($('#jumpBestTiming')){const showJump=!!bestTimingSymbol449&&bestTimingSymbol449!==$('#symbol').value;$('#jumpBestTiming').style.display=showJump?'block':'none';if(showJump)$('#jumpBestTiming').textContent='候補あり：'+bestTimingSymbol449+' へ切替＆ライブ確認';}
 const poorEvidence=r.stats.n>=30 && r.stats.winRate<r.stats.breakEven;
 // The evaluator also uses dataInvalid/symbolMismatch for intentional holds.
 // Replace only their generic wording when the concrete reason is known;
 // genuine stale/error data and all evaluation/notification gates stay intact.
 const evaluationReasons=r.reasons.filter(reason=>
  !(reason==='取得エラー／接続を確認してください'&&liveBlocked&&d.ok===true&&d.stale!==true)&&
  !(reason==='本体に選択銘柄のチャートを確認できないためライブ判定を保留（独立チャートの過去分析は継続）'&&nativeHoldReason));
 const reasons=[...(offline?['読込データは実時間シグナルを停止しています']:[]),...liveHoldReasons,
  ...(poorEvidence?['注意：過去検証 '+(r.stats.winRate*100).toFixed(1)+'% は仮定した損益分岐 '+(r.stats.breakEven*100).toFixed(1)+'% 未満です。シグナルが成立しても収益性は未確認です。']:[]),...evaluationReasons];
 $('#reasons').innerHTML=reasons.length?'<ul>'+reasons.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'17手法の重み付き票差と受付条件が成立';
 if(!offline)$('#connection').textContent=d.error?'取得状態：'+d.error:'履歴取得 / '+(d.lane||'取得待ち')+' / 受信 '+clock(d.receivedAt);
 const f=r.indicators,p=r.pred;if(detailOpen())$('#indicators').innerHTML=[
  ['EMA9 / EMA20 / EMA50',f?num(f.ema9)+' / '+num(f.ema20)+' / '+num(f.ema50):'--'],
  ['Supertrend 10×3',f?(f.supertrendDir>0?'上昇':f.supertrendDir<0?'下降':'--')+' / '+num(f.supertrend):'--'],
  ['ADX14 / +DI14 / −DI14',f?[f.adx14,f.plusDI14,f.minusDI14].map(x=>Number.isFinite(x)?x.toFixed(1):'--').join(' / '):'--'],
  ['CHOP14（レンジ度）',Number.isFinite(f?.chop14)?f.chop14.toFixed(1):'--'],
  ['BB幅順位 / スクイーズ',f?(Number.isFinite(f.bbwRank)?f.bbwRank.toFixed(0)+'%':'--')+' / '+(f.squeezeRecent?'直近収縮あり':'なし'):'--'],
  ['BBスクイーズ突破',f?.squeezeBreakout||'WAIT'],
  ['EMAリボン方向',f?(f.emaRibbonDir>0?'上向き整列':f.emaRibbonDir<0?'下向き整列':'未整列'):'--'],
  ['トレンドゾーン',f?.trendZone||'--'],
  ['上位足トレンド 3分 / 5分',f?((f.mtf3Dir>0?'上昇':f.mtf3Dir<0?'下降':'中立')+' / '+(f.mtf5Dir>0?'上昇':f.mtf5Dir<0?'下降':'中立')):'--'],
  ['市場構造 / 変化',f?((f.marketStructure==='BULLISH'?'高値・安値切上げ':f.marketStructure==='BEARISH'?'高値・安値切下げ':'混在')+' / '+(f.structureEvent||'なし')):'--'],
  ['支持線 / 抵抗線',f?num(f.supportLevel)+' / '+num(f.resistanceLevel):'--'],
  ['RSIダイバージェンス',f?.bullishDivergence?'強気・反転候補':f?.bearishDivergence?'弱気・反転候補':'検出なし'],
  ['BB中央（SMA20） / SMA50',f?num(f.ma20)+' / '+num(f.ma50):'50本必要'],
  ['RCI8',Number.isFinite(f?.rci8)?f.rci8.toFixed(1):'--'],
  ['+DI / −DI（3）',Number.isFinite(f?.plusDI)&&Number.isFinite(f?.minusDI)?f.plusDI.toFixed(1)+' / '+f.minusDI.toFixed(1):'--'],
  ['RSI14',f?f.rsi.toFixed(1):'--'],['MACD / Signal',f?num(f.macd)+' / '+num(f.macdSignal):'--'],
  ['ATR14（単純平均）',f?num(f.atr):'--'],['ADX3',Number.isFinite(f?.adx)?f.adx.toFixed(1):'--'],
  ['Stoch %K / %D',f?f.stochK.toFixed(1)+' / '+f.stochD.toFixed(1):'--'],['一目（現在雲）',f?.ichimoku?.cloudState||'--'],
  ['ATR / 価格',f?(f.volRatio*100).toFixed(4)+'%':'--'],['近傍31例の方向一致率',p?(p.support*100).toFixed(1)+'% ('+p.direction+')':'学習例不足'],
  ['学習対象',p?p.training+'例':'100例以上必要'],['相対ATR / 普段の値幅',f?.volQuality?(f.volQuality.relativeAtr*100).toFixed(0)+'% / '+f.volQuality.movingCloses+'変動足':'--'],
  ['ML/Fluxの扱い',r.confluence?.reason||'補助確認'],
  ['Lorentzian ML（次足）',r.confluence?.applicable?(r.confluence.lorentzian?.ok?(r.confluence.lorentzian.tradeDir||'WAIT')+' / '+(Number.isFinite(r.confluence.lorentzian.prob)?r.confluence.lorentzian.prob.toFixed(1)+'%':'確率なし'):'計算待ち・履歴不足'):'1分足のみ'],
  ['Lorentzian Kernel / Filter',r.confluence?.lorentzian?(r.confluence.lorentzian.kernelDir||'--')+' / '+(r.confluence.lorentzian.filterPass?'通過':'未通過')+(r.confluence.lorentzian.earlyFlip?' / 反転警戒':''):'--'],
  ['Flux SuperTrend / LR',r.confluence?.flux?.ok?(r.confluence.flux.supertrend?.dir||'WAIT')+' / '+(Number.isFinite(r.confluence.flux.supertrend?.prob)?r.confluence.flux.supertrend.prob.toFixed(0)+'%':'--'):'計算待ち・履歴不足'],
  ['Flux 持ち合い / 圧力',r.confluence?.flux?.zone?.ok?(r.confluence.flux.zone.active?'持ち合い中':r.confluence.flux.zone.breakoutDir!=='WAIT'?'突破 '+r.confluence.flux.zone.breakoutDir:'ゾーン終了')+' / 買 '+r.confluence.flux.zone.buyPct.toFixed(0)+'%・売 '+r.confluence.flux.zone.sellPct.toFixed(0)+'% / '+(r.confluence.flux.zone.volumeSource==='VOLUME'?'実出来高':'価格Proxy'):'ゾーン未検出'],
  ['RCI/DMI確認方向',f?.rciDmi==='BUY'?'BUY':f?.rciDmi==='SELL'?'SELL':'WAIT']
 ].map(([k,v])=>'<div><span class="muted">'+k+'</span><b>'+esc(v)+'</b></div>').join('');

 $('#olderstate').textContent=offline?'':olderJobs.get(keyFor($('#symbol').value,d.assetId))||'';
 const s=r.stats;$('#testwindow').textContent='連続履歴 '+s.windowBars+'本を検証 / 候補 '+s.n+'件'+
 (s.filterCounts?' / 票差成立 '+s.filterCounts.scorePass+' / 低変動で除外 '+s.filterCounts.volBlocked+' / 判定重複を除外 '+s.filterCounts.overlapBlocked:'')+(s.from?' / '+new Date(s.from).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+'〜'+new Date(s.to).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}):'');$('#stats').innerHTML=[['候補の過去勝率',s.n?(s.winRate*100).toFixed(1)+'% / '+s.n+'件':'未検証'],['95%下限 / 損益分岐',(s.lower*100).toFixed(1)+'% / '+(s.breakEven*100).toFixed(1)+'%'],['勝 / 負 / 同値',s.wins+' / '+s.losses+' / '+s.ties],['現在の連敗 / 最大連敗',s.streaks.n?s.streaks.currentLoss+'連敗 / '+s.streaks.maxLoss+'連敗':'未集計'],['現在の連勝 / 最大連勝',s.streaks.n?s.streaks.currentWin+'連勝 / '+s.streaks.maxWin+'連勝':'未集計'],['仮想純損益（1単位ずつ）',s.net.toFixed(2)]].map(([k,v])=>'<div><span class="muted">'+k+'</span><b>'+esc(v)+'</b></div>').join('');
 drawPreview(lastPlotKey!==signature);lastPlotKey=signature;
 }catch(e){callSignalMonitor440('observe',{symbol:$('#symbol').value,assetId:String(d.assetId||''),horizon:h,result:null,bars:[],now:Date.now(),allowed:false,dataValid:false,offline,source:String(d.lane||''),reason:'入力・データエラー：'+String(e?.message||e)});lastResult=null;nativeDisplaySignal430='WAIT';$('#votes').textContent='';$('#liveprice').textContent='価格確認待ち';$('#signal').textContent='見送り';$('#signal').className='signal WAIT';$('#reasons').textContent=e.message;setHud($('#symbol').value,'WAIT',Date.now(),null);$('#stage').textContent='入力・データエラー';$('#tradeGuide').className='tradeGuide DATA';$('#tradePhase').textContent='データ確認待ち・取引しない';$('#entryClock').textContent='--:--:--';$('#expiryClock').textContent='--:--:--';$('#tradeFoot').textContent='最新の連続した確定足と選択銘柄を確認してください';$('#forecast').textContent='参考予想　データ確認待ち';$('#candidate').textContent='';$('#lastsignal').textContent='';$('#checklist').textContent='';$('#testwindow').textContent='';$('#stats').textContent='検証できません';$('#streakLine').textContent='連敗数は集計できません';$('#savedStreak').textContent='';$('#indicators').textContent='--';$('#timing').textContent='';$('#countdown').textContent='設定またはデータを確認してください';}
 updateDualSummary();
}
const olderJobs = new Map();
function requestOlder(id, before) {
 return new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('応答待ち時間超過')),12000);
   chrome.runtime.sendMessage({__BST322_CANDLE_FETCH:true,assetId:id,before},reply=>{
     clearTimeout(timeout);
     if(chrome.runtime.lastError || !reply?.ok) reject(Error(reply?.error||'取得失敗'));
     else resolve(globalThis.BST322_BUBINGA_FEED.parseCandles(reply.text));
   });
 });
}
async function extendHistory(name) {
 const data=meta[name];
 if(standalone || document.hidden || !data?.ok || data.stale || !data.historyReady || !data.lane?.startsWith('BUBINGA-API'))return;
 const key=keyFor(name,data.assetId);
 if(olderJobs.has(key))return;
 const history=cache[key]||[];
 if(history.length<50)return;
 let first=history.length-1;
 while(first>0 && history[first].t-history[first-1].t===60000)first--;
 const base=history.slice(first);
 if(base.length>=2000)return;
 olderJobs.set(key,'過去足を追加取得中');
 let cursor=base[0], added=[];
 try{
   for(let page=0;page<4 && base.length+added.length<2000;page++){
     const older=A.normalize(await requestOlder(String(data.assetId),cursor.t));
     const anchor=older.findIndex(b=>b.t===cursor.t);
     if(anchor<1 || !['o','h','l','c'].every(k=>older[anchor][k]===cursor[k])) break;
     let start=anchor;
     while(start>0 && older[start].t-older[start-1].t===60000)start--;
     if(start===anchor)break;
     added=older.slice(start,anchor).concat(added);
     cursor=older[start];
     if(start>0)break;
   }
   olderJobs.set(key,added.length?'過去足の追加取得完了':'連続する過去足を確認できませんでした');
 }catch(error){olderJobs.set(key,'過去足の追加取得を停止：'+error.message);}
 if(added.length){
   const merged=new Map(added.map(b=>[b.t,b]));
   for(const b of cache[key]||[])merged.set(b.t,b);
   cache[key]=[...merged.values()].sort((a,b)=>a.t-b.t).slice(-2000);
   tick++;
 }
 render();
}
let pendingSelectedSymbol="";
function syncSymbolOptions(active){
 const sel=$('#symbol'),current=sel.value;
 // v4.2.1: remove pre-v4.2.1 saved currency options outside the eight.
 for(const opt of [...sel.options])if(opt.value!=='CSV / JSON'&&!allowed421.has(opt.value))opt.remove();
 for(const item of W421){
  const exists=[...sel.options].find(o=>o.value===item.id);
  if(exists){exists.value=item.id;exists.textContent=item.label;continue;}
  const opt=document.createElement('option');opt.value=item.id;opt.textContent=item.label;
  sel.insertBefore(opt,[...sel.options].find(o=>o.value==='CSV / JSON')||null);
 }
 if($('#autoFollow').checked&&current!=='CSV / JSON'&&active&&allowed421.has(active)&&current!==active){
  sel.value=active;globalThis.BST322_BUBINGA_FEED?.setPreferredSymbol?.(active);pageEnd=null;nativeReport=null;lastResult=null;nativeDisplaySignal430='WAIT';cachedResult=null;cachedKey='';
 }else if(!$('#autoFollow').checked&&pendingSelectedSymbol&&allowed421.has(pendingSelectedSymbol)){sel.value=pendingSelectedSymbol;pendingSelectedSymbol='';}
 else if(current==='CSV / JSON'||allowed421.has(current)){sel.value=current;}
 currencySelected430=sel.value;
}
let confirmedFeedStamp='';
function ingest(rows){
 for(const row of rows||[]){const name=row.name||row.symbol;if(!name||typeof name!=='string'||!allowed421.has(name)||!row.ok&&row.error==='UNKNOWN_SYMBOL')continue;
 meta[name]={...row,receivedAt:row.lastSuccessAt||row.at||null};
 const key=keyFor(name,row.assetId);
 if(row.ok&&!row.quoteOnly&&row.bars?.length){
  try{const b=A.normalize(row.bars),old=cache[key]||[];
   cache[key]=mergeCompatible419(old,b);
   if(row.historyReady&&!row.stale)finishMarks(key,cache[key],meta[name].receivedAt);
  }catch(e){meta[name].error=e.message;meta[name].ok=false;}
 }
 // A metadata-only update carries bars:[]; retain the merged cache for passive
 // settlement. It must never create a new entry for an unselected symbol.
 const monitorBars=cache[key]||[],observedAt=Date.now();
 callSignalMonitor440('ingestData',{symbol:name,assetId:String(row.assetId||''),bars:monitorBars,now:observedAt,
  dataValid:monitorDataValid440(name,meta[name],monitorBars,observedAt),source:String(row.lane||'BUBINGA')});
 }
 syncSymbolOptions(globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||'');
 const d=getData(),cut=Math.floor(Date.now()/60000)*60000,finished=(d.bars||[]).filter(q=>q.t<cut).slice(-2);
 const stamp=JSON.stringify([$('#symbol').value,d.assetId,finished.length,finished.map(q=>[q.t,q.o,q.h,q.l,q.c]),d.historyReady,d.quoteOnly]);
 if(stamp!==confirmedFeedStamp){confirmedFeedStamp=stamp;tick++;}
 render();renderMarket();requestChartNow();void extendHistory($('#symbol').value);
}
if(!standalone){
 document.addEventListener('bst322-bubinga-bars',e=>{const feed=globalThis.BST322_BUBINGA_FEED;ingest(e.detail?.rows||feed?.status?.().lastRows||[]);syncSymbolOptions(feed?.getActiveSymbol?.()||'');});
 window.addEventListener('message',e=>{if(!e.data?.__BST31)return;if(e.source!==window&&!/^https:\/\/(?:[^/]+\.)?(bubinga\.com|livtex\.me)$/.test(e.origin))return;if(e.data.kind==='NATIVE_DRAW_SET'){
   nativeOptIn=e.data.enabled===true;const toggle=$('#nativeDraw');if(toggle)toggle.checked=nativeOptIn;
   if(!standalone)try{chrome.storage.local.set({bai_native_draw_v520:nativeOptIn})}catch(_){}
   const message=nativeOptIn?'本体チャートへのBUY/SELL矢印表示をON。':'本体チャートへの方向矢印表示はOFFです。';
   if($('#nativeStatus'))$('#nativeStatus').textContent=message;
   notifyUnifiedNativeState(nativeOptIn,message);requestChartNow(true);return;
  }if(e.data.kind==='ASSET_CATALOG'){
   const incoming=e.data.data?.catalog||[],feed=globalThis.BST322_BUBINGA_FEED;
   const added=feed?.registerCatalog?.(incoming,'SITE_REACT')||0;
   const catalogStatus=$('#catalogStatus');if(catalogStatus)catalogStatus.textContent='画面カタログ '+incoming.length+'件 / 新規登録 '+added+'件'+(e.data.data?.reason?' / '+e.data.data.reason:'');
   syncSymbolOptions(feed?.getActiveSymbol?.()||'');renderMarket();return;
  }if(e.data.kind==='STUDY_STATUS'){
    const q=e.data.data||{},target=currencyName430(q.target||'');
    if(target!==$('#symbol').value)return;
    const state=nativeStudyResults.get(target)||{};
    const action=['ma','bb','rsi','stoch','all'].includes(String(q.action||''))?String(q.action):'';
    const reason=String(q.result?.reason||''),uiMenu=q.result?.method==='BUBINGA_STANDARD_MENU';
    if(q.result?.oneMinuteOnly===true){
      if(action==='ma'||action==='all')state.ma=false;
      if(action==='bb'||action==='all')state.bb=false;
      state.activeInterval=Number(q.result.intervalSeconds)||null;
      state.intervalGuard='ONE_MINUTE_ONLY';
    }else if(uiMenu&&q.result?.ok===true){
      const counts=q.result?.counts||{};
      state.ma=Number(counts.ma)>=2;state.bb=Number(counts.bb)>=1;
      state.rsi=Number(counts.rsi)>=1;state.stoch=Number(counts.stoch)>=1;
      state.all=state.ma&&state.bb;
      state.indicatorPath='BUBINGA_STANDARD_MENU';
    }else if(action&&q.result?.ok===true){state[action]=true;if(action==='all'){state.ma=true;state.bb=true;state.rsi=true;state.stoch=true;}}
    else if(action&&state[action]!==true&&!['NO_CHART_API','TARGET_NOT_FOUND','NO_BRIDGE','NO_CHART_SURFACE','INDICATOR_MENU_NOT_IN_FRAME','MENU_FALLBACK_HOST_FRAME_ONLY','MENU_HOST_TARGET_UNVERIFIED','INDICATOR_BUTTON_NOT_FOUND','AMBIGUOUS_INDICATOR_BUTTON'].includes(reason))state[action]=reason||'未確認';
    state.frameResults=Array.isArray(state.frameResults)?state.frameResults:[];
    state.frameResults.push({frame:String(e.data.frame||''),action,ok:q.result?.ok===true,reason,method:String(q.result?.method||''),matchHow:String(q.result?.matchHow||''),label:String(q.result?.label||''),at:Date.now()});
    state.frameResults=state.frameResults.slice(-12);
    // Generic non-chart frames report NO_CHART_API while the actual nested
    // chart frame is still processing. Do not let those replies overwrite the
    // useful result/status from the real chart document.
    if(q.result?.ok===true||!['NO_CHART_API','TARGET_NOT_FOUND','NO_BRIDGE','NO_CHART_SURFACE','INDICATOR_MENU_NOT_IN_FRAME','MENU_FALLBACK_HOST_FRAME_ONLY','MENU_HOST_TARGET_UNVERIFIED','INDICATOR_BUTTON_NOT_FOUND','AMBIGUOUS_INDICATOR_BUTTON'].includes(reason))
      state.lastResult={action:String(q.action||''),ok:q.result?.ok===true,reason,method:String(q.result?.method||''),matchHow:String(q.result?.matchHow||''),at:Date.now(),path:uiMenu?'BUBINGA_STANDARD_MENU':'TRADINGVIEW_NATIVE',frame:String(e.data.frame||'')};
    nativeStudyResults.set(target,state);
    // Re-run the local Lightweight Charts fallback with native group ownership
    // updated. A group already added by TradingView must not be double-drawn.
    try{if(typeof requestChartNow==='function')requestChartNow(true)}catch(_){}
    const status=$('#nativeStudyStatus');
    if(status){
     const all=state.all===true,ma=state.ma===true,bb=state.bb===true,rsi=state.rsi===true,stoch=state.stoch===true;
     const indicatorSummary=[[uiMenu?'EMA（2本）':'EMA9/20/100/200',ma],['BB(20,2)',bb],['RSI14',rsi],['Stoch',stoch]].map(([n,ok])=>n+(ok?' ✓':' …')).join(' / ');
     const menuResult=q.result||{},buttonDiag=menuResult.buttonDiag||{},menuReason=String(menuResult.reason||reason||'MENU_SELECTION_INCOMPLETE');
     status.textContent=uiMenu?(menuResult.ok===true?'Bubinga標準メニュー選択済み：'+indicatorSummary+'（描画確認待ち）':'Bubinga標準メニュー追加失敗：'+menuReason+(buttonDiag.reason?' / ボタン検出 '+buttonDiag.reason:'')+(Number.isFinite(Number(buttonDiag.scanned))?' / 候補 '+(buttonDiag.candidates?.length||0):'')):'本体チャート指標：'+indicatorSummary+(all?'（追加確認済）':'');
     const actionLabel=q.action==='all'?'EMA・BB・RSI・Stoch':q.action==='ma'?'EMA9/20/100/200':q.action==='bb'?'BB(20,2)':q.action==='rsi'?'RSI14':'Stoch',result=q.result||{};
     const successText=uiMenu?target+'：Bubinga標準インジケーターのメニュー項目を選択しました。実際の描画を確認してください。':target+'：'+actionLabel+'をチャートAPIから追加しました。';
     notifyUnifiedChartStatus({target,channel:'indicator',ok:result.ok===true,reason:result.reason||'',status:result.ok===true?successText:target+'：'+actionLabel+'追加失敗（'+String(result.reason||'原因不明')+'）'+(result.detail?' / '+result.detail:''),details:{nativeStudiesPresent:{ma:state.ma===true,bb:state.bb===true,rsi:state.rsi===true,stoch:state.stoch===true},indicatorEngine:uiMenu?'BUBINGA_STANDARD_MENU':'TRADINGVIEW_NATIVE_FIRST_BUBINGA_OHLC_FALLBACK',menuResults:uiMenu?q.result?.results||[]:undefined,menuTrace:uiMenu?q.result?.results?.map(x=>({group:x.group,query:x.query||x.resultTrace?.at(-1)?.query,reason:x.reason||x.resultTrace?.at(-1)?.step||'',ok:x.ok===true})):undefined,menuHostProof:uiMenu?q.result?.hostProof||null:undefined,indicatorButton:uiMenu?q.result?.buttonDiag||null:undefined}});
    }
    return;
   }if(e.data.kind==='LINES_STATUS'){
    const q=e.data.data||{},target=currencyName430(q.target||'');
    if(target!==$('#symbol').value)return;
    const result=q.result||{},status=$('#nativeLineStatus'),lw=nativeLightweightResults527.get(target)||{};
    const lwLines=Number(lw.structureLines||0),lwLevels=Number(lw.structureLevels||0),lwTrends=Number(lw.trendLines||0);
    const lineText=result.ok===true?
      '本体チャート線：'+result.rendered+'本を描画（OHLC一致確認済）':
      lwLines>0?'本体チャート線：支持・抵抗 '+lwLevels+'本／トレンド '+lwTrends+'本を表示':
      '本体チャート線：'+String(result.reason||'描画待ち')+' ／ 要求 '+Number(result.requested||0)+'本';
    if(status)status.textContent=lineText;
    notifyUnifiedChartStatus({target,channel:'lines',ok:result.ok===true,reason:result.reason||'',status:target+'：'+lineText});
    return;
   }if(e.data.kind==='SIGNAL_STATUS'){
    const q=e.data.data||{},target=currencyName430(q.target||'');
    if(target!==$('#symbol').value)return;
    const result=q.result||{},status=$('#nativeStatus'),direction=String(result.signalDirection||'WAIT').toUpperCase(),grade=String(result.signalQuality||'');
    const directionText=direction==='BUY'?'▲ HIGH':direction==='SELL'?'▼ LOW':'◆ 見送り';
    const gradeText=grade==='強'?' ★強':grade==='中'?' ◆中':'';
    const markText=result.ok===true&&Number(result.rendered)>0?
      '本体チャート：最新足上部に '+directionText+gradeText+' を表示要求済み':
      result.hasSignal?'本体チャート：方向ラベル描画待ち ／ '+String(result.reason||result.error||'未確認'):
      '本体チャート：方向ラベルは未表示（銘柄・データ確認中）';
    if(status)status.textContent=markText;
    notifyUnifiedChartStatus({target,channel:'marks',ok:result.ok===true&&Number(result.rendered)>0,reason:result.reason||'',status:target+'：'+markText});
    return;
   }if(e.data.kind==='LIGHTWEIGHT_OVERLAY_STATUS'){
    const q=e.data.data||{},target=currencyName430(q.target||''),result=q.result||{};
    if(target!==$('#symbol').value)return;
    // Ignore responses from non-chart / other-symbol frames. v4.5.34 also
    // filters these in tv_frame_agent, but this final guard protects against
    // a delayed response from an older frame request.
    if(result.reason==='LIGHTWEIGHT_ROOT_NOT_FOUND')return;
    nativeLightweightResults527.set(target,{...result,maHistory:nativeLightweightPayloadMeta527.get(target)||null,frame:String(e.data.frame||''),href:String(e.data.href||''),at:Date.now()});
    if(Number.isFinite(Number(result.interval))&&Number(result.interval)>0)syncNativeStudyTimeframe527(target,Number(result.interval));
    const el=$('#nativeStudyStatus'),tvState=nativeStudyResults.get(target)||{};
    const tvMa=tvState.ma===true,tvBb=tvState.bb===true;
    const markerSummary=' / BUY・SELL矢印 '+Number(result.markerCount||0)+'件'+(Number(result.offscreenMarkerCount||0)>0?'・表示範囲外 '+Number(result.offscreenMarkerCount)+'件':'')+(result.marksOk===false?'・現在表示範囲に対象なし':'');
    const nativeLabel=tvMa&&tvBb?'TradingView本体 EMA9/20/100/200・BB 表示済':tvMa?'TradingView EMA9/20/100/200 表示済':tvBb?'TradingView BB 表示済':'';
    const videoScore=result.videoScore||{},videoSummary=Number.isFinite(Number(videoScore.logisticProbUp))?' / ST-LR '+Math.round(Number(videoScore.logisticProbUp))+'%・Volume Δ '+(Number(videoScore.volumeDeltaPct)>0?'+':'')+Math.round(Number(videoScore.volumeDeltaPct)||0)+'%'+(videoScore.volumeDeltaSource==='VOLUME'?' 実量':' 推定'):'';
    const videoLines=result.videoIndicators?Object.values(result.videoIndicators).filter(Boolean).length:0;
    const structureLines=Number(result.structureLines||0),structureLevels=Number(result.structureLevels||0),trendLines=Number(result.trendLines||0);
    const htfBars=Number(result.higherTimeframeBars||0),htfLevels=Number(result.higherTimeframeLevels||0),htfTrends=Number(result.higherTimeframeTrends||0);
    const higherText=htfBars>=17?' / 5分足：支持・抵抗 '+htfLevels+'本／トレンド '+htfTrends+'本':' / 5分足データ蓄積中 '+htfBars+'/17本';
    const trendName=d=>d==='UP'?'上昇':d==='DOWN'?'下降':d==='FLAT'?'横ばい':'判定中';
    const activeContext=result.structureContext||{},fiveContext=result.higherTimeframeContext||{};
    const levelText=(level)=>level?String(level.touchCount||0)+'回（'+(level.strength==='STRONG'?'強':level.strength==='MEDIUM'?'中':'弱')+'）':'未検出';
    const directionText=fiveContext.ready?' / 方向：現在足 '+trendName(activeContext.direction)+'・5分 '+trendName(fiveContext.direction):'';
    const aligned=activeContext.ready&&fiveContext.ready&&activeContext.direction!=='FLAT'&&fiveContext.direction!=='FLAT'
      ?(activeContext.direction===fiveContext.direction?'方向一致':'方向逆行'):'方向比較中';
    const spreadText=fiveContext.ready?'（EMA9/20/100/200差 '+(Number(fiveContext.spreadAtr)>=0?'+':'')+Number(fiveContext.spreadAtr).toFixed(2)+' ATR）':'';
    const fiveContextText=fiveContext.ready?' / 5分足 '+trendName(fiveContext.direction)+spreadText+'・'+aligned:'';
    const currentLevels=result.structureLevelsDetail||{},fiveLevels=result.higherTimeframeLevelsDetail||{};
    const levelContext=' / 節目接触：現在足 R '+levelText(currentLevels.resistance)+'・S '+levelText(currentLevels.support)+' ／ 5分 R '+levelText(fiveLevels.resistance)+'・S '+levelText(fiveLevels.support);
    const structureText=structureLines>0?' / 支持・抵抗 '+structureLevels+'本・トレンド '+trendLines+'本':'';
    const candleSummary=Number(result.nativeCandleBars||0)>0?' / 本体ローソク足 '+Number(result.nativeCandleBars)+'本を照合':'';
    const maBbOffByTimeframe=Number(result.interval)>0&&Math.abs(Number(result.interval)-60)>=1;
    const detail=maBbOffByTimeframe?('MA・BBは1分足のみ表示／現在 '+Number(result.interval)+'秒足では非表示'+videoSummary+markerSummary):
      nativeLabel?(nativeLabel+(result.ok?' / Lightweight系列・動画参考指標 '+videoLines+'本':' / '+String(result.reason||'補助描画待ち'))+videoSummary+markerSummary):
      result.ok?(result.mode==='DOM_RASTER_OVERLAY'?'価格軸校正済みEMA9/20/100/200・BB表示'+videoSummary+markerSummary:result.mode==='VISIBLE_CANDLE_BODY_PIXEL_ALIGNED'?'ローソク足実ピクセル同期EMA9/20/100/200・BB表示'+videoSummary+markerSummary:result.mode==='PIXEL_SPACE_INDICATORS'?'表示中ローソク足ピクセルからEMA/BB表示'+videoSummary+markerSummary:'Lightweight Charts：EMA9/20/100/200・BB表示'+videoSummary+markerSummary):
      result.indicatorsOk?'EMA9/20/100/200・BB表示済み / 動画参考指標・矢印状態を確認中：'+String(result.reason||'未確認')+videoSummary+markerSummary:
      'TradingView study / Lightweight API / Bubinga OHLC fallback：'+String(result.reason||'表示待ち')+' / API候補 '+Number(result.apiCandidates||0)+' / 足 '+Number(result.bars||0);
    if(el)el.textContent=target+'：'+detail+structureText+higherText+fiveContextText+levelContext+candleSummary;
    const lineStatus=$('#nativeLineStatus');
    if(lineStatus)lineStatus.textContent=target+'：現在足 支持・抵抗 '+structureLevels+'本／トレンド '+trendLines+'本、5分足 支持・抵抗 '+htfLevels+'本／トレンド '+htfTrends+'本'+directionText+fiveContextText+levelContext;
    notifyUnifiedChartStatus({target,channel:'lightweight',ok:result.ok===true|| (tvMa&&tvBb),reason:result.reason||'',status:detail,details:{...result,nativeStudiesPresent:{ma:tvMa,bb:tvBb},indicatorEngine:'TRADINGVIEW_NATIVE_FIRST_BUBINGA_OHLC_FALLBACK'}});
    return;
   }if(e.data.kind==='TV_CANDLES'){
   const r=e.data.data?.result;
   // One response per iframe. Do not replace a matching chart with a report
   // from a different pane that happened to respond later.
   if(Array.isArray(r?.rows))nativeFrames420.set(String(e.data.frame||'top'),{at:Date.now(),source:e.source,rows:r.rows.map(x=>({symbol:String(x?.symbol||''),ok:!!x?.ok,reason:String(x?.reason||''),lane:String(x?.lane||''),resolution:String(x?.resolution||''),barCount:x?.bars?.length||x?.count||0,markStatus:x?.markStatus||null}))});
   globalThis.BST322_BUBINGA_FEED?.ingestChartBars?.(r?.rows||[]);
   const selectedForStudy=$('#symbol').value;
   currencyRefreshState430();
   const currentBrokerName=currencyState430?.current?currencyName430(currencyState430.current.p):'';
   const selectedChart=nativeObservation420(selectedForStudy).match;
   if(currentBrokerName===selectedForStudy&&selectedChart?.row?.ok===true){
    scheduleNativeChartRestore(selectedForStudy);
   }
   showNativeChartState420();chartPlace();
   cachedKey=''; // matching may change live eligibility when another frame resolves
   render();
 }});
 const boundaryRefresh=()=>{const delay=60000-Date.now()%60000+700;setTimeout(()=>{if(!document.hidden){globalThis.BST322_BUBINGA_FEED?.refresh?.();setTimeout(()=>globalThis.BST322_BUBINGA_FEED?.refresh?.(),4500);}boundaryRefresh();},delay);};boundaryRefresh();
 requestChartNow=(force=false)=>{
  if(document.hidden||!globalThis.location?.origin||typeof window.postMessage!=='function')return;
  if(!force&&Date.now()-lastNativeRequest<3500)return;
  lastNativeRequest=Date.now();
  const target=$('#symbol').value,marks=nativeOptIn?nativeMarks().slice(-48):[];
  // Chart data/indicators are refreshed only when the source OHLC, study state,
  // marker revision or video-score tail changes. Resize/pan is handled inside
  // the chart-owning frame, avoiding a large postMessage every few seconds.
  const payload=nativeLightweightPayload527(target),tail=payload.sourceBars.at(-1);
  nativeLightweightPayloadMeta527.set(target,{...payload.maHistory,sourceInterval:payload.sourceInterval,assetId:payload.assetId});
  const markSig=marks.slice(-12).map(m=>[m.entry,m.dir,m.kind,m.prob].join(':')).join('|');
  const videoSig=payload.videoSeries?.latest?JSON.stringify(payload.videoSeries.latest):'';
  const tailSig=payload.sourceBars.slice(-20).map(b=>[b.t,b.o,b.h,b.l,b.c,b.v??''].join(':')).join('|');
  const htfTailSig=payload.higherTimeframeBars.slice(-3).map(b=>[b.t,b.o,b.h,b.l,b.c].join(':')).join('|');
  const timeframeProbe=Math.floor(Date.now()/7000);
  const sig=[target,payload.assetId,payload.horizon,payload.sourceBars.length,tailSig,htfTailSig,markRevision,nativeStudiesEnabled,markSig,videoSig,timeframeProbe].join('~');
  window.postMessage({__BST31_CMD:true,cmd:'TV_CANDLES',target,marks},location.origin);
  if(force||sig!==nativeOverlaySignature545){nativeOverlaySignature545=sig;window.postMessage({__BST31_CMD:true,cmd:'LIGHTWEIGHT_OVERLAY',payload},location.origin);}
  window.postMessage({__BST31_CMD:true,cmd:'LINES',payload:nativeLines()},location.origin);
  window.postMessage({__BST31_CMD:true,cmd:'SIGNAL',payload:nativeSignalPayload(nativeDisplaySignal430)},location.origin);
 };
 let fastOverlaySignature527='';
 function requestLightweightOverlayFast527(force=false){
  if(standalone||document.hidden||!globalThis.location?.origin||!nativeStudiesEnabled)return;
  const target=$('#symbol')?.value;if(!target||!allowed421.has(target))return;
  try{
   const payload=nativeLightweightPayload527(target);
   nativeLightweightPayloadMeta527.set(target,{...payload.maHistory,sourceInterval:payload.sourceInterval,assetId:payload.assetId});
   const tail=payload.sourceBars.slice(-4).map(b=>[b.t,b.o,b.h,b.l,b.c].join(':')).join('|');
   const htfTail=payload.higherTimeframeBars.slice(-3).map(b=>[b.t,b.o,b.h,b.l,b.c].join(':')).join('|');
   const marks=payload.marks.slice(-6).map(m=>[m.entry,m.end,m.dir,m.result,m.prob].join(':')).join('|');
   const signature=[target,payload.assetId,payload.sourceInterval,payload.liveQuote,tail,htfTail,marks,
    JSON.stringify(payload.videoSeries?.latest||{}),payload.nativeStudiesPresent?.ma,payload.nativeStudiesPresent?.bb,Math.floor(Date.now()/7000)].join('~');
   if(!force&&signature===fastOverlaySignature527)return;
   fastOverlaySignature527=signature;
   window.postMessage({__BST31_CMD:true,cmd:'LIGHTWEIGHT_OVERLAY',payload},location.origin);
  }catch(_){}
 }
 let fastSignalSignature527='';
 function requestLiveSignalFast527(force=false){
  if(standalone||document.hidden||!globalThis.location?.origin)return;
  const target=$('#symbol')?.value;if(!target||!allowed421.has(target))return;
  try{
   const payload=nativeSignalPayload(nativeDisplaySignal430),sig=payload.signal;
   const signature=JSON.stringify([target,sig?.dir||'WAIT',sig?.time||0,sig?.price||0,sig?.prob||0,sig?.quality||'',sig?.current===true,sig?.result||'',sig?.reason||'']);
   if(!force&&signature===fastSignalSignature527)return;
   fastSignalSignature527=signature;
   window.postMessage({__BST31_CMD:true,cmd:'SIGNAL',payload},location.origin);
  }catch(_){}
 }
 setInterval(requestChartNow,8000);
 setInterval(()=>requestLightweightOverlayFast527(false),1000);
 setInterval(()=>requestLiveSignalFast527(false),1000);
 setTimeout(()=>{requestChartNow();requestLightweightOverlayFast527(true);requestLiveSignalFast527(true)},1400);
  if(!standalone)try{chrome.storage.local.get(['bai_native_draw_v520'],r=>{if(typeof r.bai_native_draw_v520==='boolean'){nativeOptIn=r.bai_native_draw_v520;$('#nativeDraw').checked=nativeOptIn;}notifyUnifiedNativeState(nativeOptIn,nativeOptIn?'本体チャートへの方向矢印表示はONです。○×の結果マーカーは使用しません。':'本体チャートへの方向矢印表示はOFFです。');requestChartNow(true);});}catch(_){}
 try{chrome.storage.local.get(['bai_candles'],r=>{for(const [k,v]of Object.entries(r.bai_candles||{})){try{const older=A.normalize(v);cache[k]=mergeCompatible419(older,cache[k]||[]);}catch(_){}}tick++;render();});setInterval(()=>chrome.storage.local.set({bai_candles:Object.fromEntries(Object.entries(cache).filter(([k])=>k!=='imported'))}),60000);}catch(_){}
}
function saveSettings(){if(!standalone)try{const settings={...restoredSettings430,selectedSymbol:$('#symbol').value,strict:$('#strict').checked,gate:$('#gate').checked,horizon:$('#horizon').value,payout:$('#payout').value,windowBars:windowBars(),newsRequired:$('#newsrequired').checked,autoFollow:$('#autoFollow').checked,alertSound:$('#alertSound').checked,alertVibration:$('#alertVibration').checked,alertBanner:$('#alertBanner').checked,hudVisible,nativeDraw:nativeOptIn,syncNativeCurrency:false};restoredSettings430=settings;chrome.storage.local.set({bai_settings:settings});}catch(_){}render();}
$('#markmode').onchange=()=>{
 if(!standalone)chrome.storage.local.set({bai_mark_mode:markMode()});
 render();requestChartNow();
};
$('#symbol').onchange=()=>{void selectAnalysisSymbol430($('#symbol').value);chartPlace();};$('#horizon').onchange=()=>{pageEnd=null;saveSettings();requestChartNow();};$('#payout').onchange=saveSettings;$('#strict').onchange=saveSettings;$('#gate').onchange=()=>{scanScores.clear();cachedKey='';saveSettings();render();};for(const id of ['autoFollow','alertSound','alertVibration','alertBanner'])$('#'+id).onchange=saveSettings;
$('#refresh').onclick=()=>{const name=$('#symbol').value,key=keyFor(name,meta[name]?.assetId);
 if(olderJobs.get(key)!=='過去足を追加取得中')olderJobs.delete(key);
 void extendHistory(name);globalThis.BST322_BUBINGA_FEED?.refresh?.();tick++;render();};
$('#file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>6000000)throw Error('ファイルは6MB以下にしてください');cache.imported=A.parse(await f.text());importMode='読込データ';$('#symbol').value='CSV / JSON';tick++;render();$('#filemessage').textContent=f.name+'：'+cache.imported.length+'本を読込';nativeReport=null;$('#nativeStatus').textContent='ファイル分析は本体チャートへ転送しません';requestChartNow();}catch(err){$('#filemessage').textContent='読込失敗：'+err.message;}e.target.value='';};
$('#demo').onclick=()=>{let seed=47,p=100;const b=[],start=Math.floor(Date.now()/60000)*60000-700*60000;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let i=0;i<700;i++){const o=p;p+=Math.sin(i/23)*.06+(rand()-.5)*.3;b.push({t:start+i*60000,o,h:Math.max(o,p)+rand()*.1,l:Math.min(o,p)-rand()*.1,c:p});}cache.imported=b;importMode='架空データ（動作確認用）';$('#symbol').value='CSV / JSON';nativeReport=null;$('#nativeStatus').textContent='架空データは本体チャートへ転送しません';tick++;render();requestChartNow();};
function download(name,text,type='text/csv'){const u=URL.createObjectURL(new Blob(['\ufeff'+text],{type:type+';charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
$('#export').onclick=()=>{const b=getData().bars;download('bubinga_candles.csv','time,open,high,low,close\n'+b.map(x=>[x.t,x.o,x.h,x.l,x.c].join(',')).join('\n'));};
$('#report').onclick=()=>{const s=lastResult?.stats;if(!s)return;download('bubinga_walk_forward.csv','entry_time,expiry,direction,entry,exit,result,loss_streak\n'+s.records.map((x,i)=>[x.at,x.expiry,x.direction,x.entry,x.exit,x.result,(()=>{let j=i;while(j>=0&&s.records[j].result!=='WIN')j--;return i-j;})()].join(',')).join('\n'));};
$('#diagnostic').onclick=()=>{const d=getData(),r=lastResult;download('bubinga_diagnostic.json',JSON.stringify({version:'4.12.45',maOverlayDiagnostics:{capturedAt:new Date().toISOString(),lastPublishedResult:(()=>{try{return JSON.parse(document.documentElement.getAttribute('data-bst31-lightweight-overlay-result')||'null')}catch(_){return null}})(),eventLog:Array.isArray(globalThis.__BST_MA_DIAG_LOG__)?globalThis.__BST_MA_DIAG_LOG__.slice(-120):[],lastEvent:globalThis.__BST_MA_DIAG_LAST__||null,lastRequest:globalThis.__BST_MA_DIAG_LAST_REQUEST__||null,chartRoots:[...document.querySelectorAll('.tv-lightweight-charts')].map((root,i)=>({index:i,width:Math.round(root.getBoundingClientRect().width),height:Math.round(root.getBoundingClientRect().height),canvas:[...root.querySelectorAll('canvas')].map(x=>({width:x.width,height:x.height,cssWidth:Math.round(x.getBoundingClientRect().width),cssHeight:Math.round(x.getBoundingClientRect().height)}))})),activeSymbol:globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||null,feedStatus:globalThis.BST322_BUBINGA_FEED?.status?.()||null},signalMonitor:callSignalMonitor440('getDiagnostics')||null,signalMonitorBridgeError:signalMonitorBridgeError440,currencySwitch:currencyService430?.diagnostics?.()||null,currencyIdConflicts:[...currencyIdConflicts430],brokerObservation:brokerSnapshot428,independentChart:{open:chartOpen,size:chartScales[chartLayout.size],layoutMode:dualMode,nativeDraw:nativeOptIn,nativeStudies:true,nativeStudyStatus:$('#nativeStudyStatus')?.textContent||'',nativeStudyResults:nativeStudyResults.get($('#symbol').value)||null,nativeLightweight:nativeLightweightResults527.get($('#symbol').value)||null,nativeLineStatus:$('#nativeLineStatus')?.textContent||''},strategy:'ensemble',votes:r?.pred?.votes||null,weightedScore:r?.pred?.weightedScore??null,methodWeights:r?.pred?.methodWeights||null,profiles:r?.profiles?.map(({records,...z})=>z)||[],volOk:r?.pred?.volOk??null,strict:$('#strict').checked,savedAt:new Date().toISOString(),symbol:$('#symbol').value,horizon:Number($('#horizon').value),offline:!!d.offline,symbolMismatch:selectedChartState420($('#symbol').value,globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||'').mismatch,observedCharts:nativeObservation420($('#symbol').value).seen,source:d.lane||null,screenSymbol:globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||null,feedStatus:globalThis.BST322_BUBINGA_FEED?.status?.()||null,priceDisplay:$('#liveprice').textContent,feedError:d.error||null,apiError:d.apiError||null,nativeChart:nativeReport?{symbol:nativeReport.symbol,resolution:nativeReport.resolution,ok:nativeReport.ok,reason:nativeReport.reason||null,source:nativeReport.lane,barCount:nativeReport.barCount||nativeReport.bars?.length||0,marks:nativeReport.markStatus}:null,receivedAt:d.receivedAt||null,stale:d.stale??null,historyReady:d.historyReady??null,forecast:r?.checks.data&&r.pred?{direction:r.pred.direction,up:r.pred.up,down:r.pred.down,ties:r.pred.ties,trend:r.pred.trend,momentum:r.pred.momentum,from:r.entryAt,to:r.expiryAt}:null,stage:r?.stage||null,checks:r?.checks||null,reasons:r?.reasons||[],count:r?.count??0,asOf:r?.asOf??null,stats:r?{n:r.stats.n,winRate:r.stats.winRate,lower:r.stats.lower,breakEven:r.stats.breakEven,windowBars:r.stats.windowBars,filterCounts:r.stats.filterCounts,streaks:r.stats.streaks,savedStreaks:savedStreak(keyFor($('#symbol').value,d.assetId),Number($('#horizon').value),markMode())}:null},null,2),'application/json');};
function message(m){return new Promise((resolve,reject)=>{if(standalone||!globalThis.chrome?.runtime?.sendMessage){reject(Error('経済情報の取得はKiwi拡張版で使用してください'));return;}chrome.runtime.sendMessage(m,r=>{if(chrome.runtime.lastError)reject(Error(chrome.runtime.lastError.message));else if(!r?.ok)reject(Error(r?.error||'保存・取得失敗'));else resolve(r);});});}
$('#savekey').onclick=async()=>{try{await message({type:'BAI_KEY',key:$('#key').value});$('#key').value='';news=null;$('#newsstatus').textContent='設定を保存しました。「経済情報を取得」で確認できます。';render();}catch(e){$('#newsstatus').textContent=e.message;}};
function showNews(){const events=(news?.events||[]).filter(x=>A.eventTime(x.Date)>=Date.now()-3600000).sort((a,b)=>A.eventTime(a.Date)-A.eventTime(b.Date)).slice(0,12);$('#eventslist').innerHTML=events.map(x=>'<p><b>'+esc(x.Event)+'</b> / '+esc(x.Country)+'<br>'+clock(A.eventTime(x.Date))+' JST / 重要度 '+esc(x.Importance)+'<br>実績 '+esc(x.Actual||'未発表')+' / 予想 '+esc(x.Forecast||'--')+' / 前回 '+esc(x.Previous||'--')+'</p>').join('')||'未取得／該当なし';const q=$('#search').value.toLowerCase();$('#newslist').innerHTML=(news?.news||[]).filter(x=>JSON.stringify([x.title,x.country,x.description]).toLowerCase().includes(q)).slice(0,12).map(x=>'<p><b>'+esc(x.title)+'</b><br><span class="muted">'+esc(x.country)+' / '+esc(x.date)+'</span><br>'+esc(x.description)+'</p>').join('')||'該当記事なし／未取得';}
async function fetchNews(){try{$('#newsstatus').textContent='経済情報を取得中…';news=await message({type:'BAI_NEWS'});$('#newsstatus').textContent='取得 '+clock(news.at)+' JST / 指標 '+news.events.length+'件 / ニュース '+news.news.length+'件';showNews();render();}catch(e){news=null;$('#newsstatus').textContent=e.message;showNews();render();}}
$('#newsfetch').onclick=fetchNews;$('#search').oninput=showNews;$('#newsrequired').onchange=()=>{saveSettings();if($('#newsrequired').checked)fetchNews();};
setInterval(()=>{if(!document.hidden&&$('#newsrequired').checked)fetchNews();},300000);
if(!standalone)try{chrome.storage.local.get(['bai_settings'],r=>{const s=r.bai_settings;if(!s)return;restoredSettings430={...s,syncNativeCurrency:false};$('#strict').checked=s.strict===true;$('#gate').checked=false; // v4.6.4: allow qualified model signals by default; strict gate remains user-selectable.
if(['1','3','5'].includes(s.horizon))$('#horizon').value=s.horizon;if([20,40,80].includes(Number(s.windowBars)))$('#windowBars').value=String(s.windowBars);if(Number(s.payout)>0&&Number(s.payout)<=2)$('#payout').value=s.payout;$('#newsrequired').checked=!!s.newsRequired;for(const id of ['autoFollow','alertSound','alertVibration','alertBanner'])if(typeof s[id]==='boolean')$('#'+id).checked=s[id];if(typeof s.hudVisible==='boolean')hudVisible=s.hudVisible;if(s.selectedSymbol&&allowed421.has(s.selectedSymbol))pendingSelectedSymbol=s.selectedSymbol;syncSymbolOptions(globalThis.BST322_BUBINGA_FEED?.getActiveSymbol?.()||'');render();if(s.newsRequired)fetchNews();});}catch(_){}
if(!standalone){
 chrome.storage.onChanged?.addListener((changes,area)=>{
   if(area!=='local')return;
   for(const [key,change] of Object.entries(changes))restoreMark(key,change.newValue);
 });
 chrome.storage.local.get(null,rows=>{
   if(rows?.bai_mark_mode==='reference')$('#markmode').value='reference';
   for(const [key,value] of Object.entries(rows||{}))restoreMark(key,value);
   render();requestChartNow();
 });
}
bindCurrencyControls430();
bindSignalMonitor440();
setInterval(()=>{if(!document.hidden)refreshBrokerStatus428();},8000);
if(!standalone)setTimeout(refreshBrokerStatus428,1300);
setInterval(()=>{if(!document.hidden)render();},1000);if($('#symbol')?.options)syncSymbolOptions('');render();renderMarket();
})();

/* v4.5.22-fix: Native study toggle & force resync bridge */
(()=>{
  window.addEventListener('message',ev=>{
    const m=ev.data;
    if(!m||!m.__BST31)return;
    const symEl=(typeof $==='function'?$('#symbol'):null)||document.querySelector?.('#symbol');
    const target=symEl?.value||'';
    if(m.kind==='NATIVE_STUDY_SET'){
      nativeStudiesEnabled=m.enabled===true;
      if(!nativeStudiesEnabled)nativeStudyGeneration++;
      if(nativeStudiesEnabled && target && typeof requestNativeStudies==='function'){
        try{requestNativeStudies(target,true);}catch(_){}
      }else if(!nativeStudiesEnabled&&target){
        nativeStudyResults.delete(target);
        try{window.postMessage({__BST31_CMD:true,cmd:'STUDY',action:'remove-all',target},location.origin)}catch(_){}
        try{if(typeof requestChartNow==='function')requestChartNow(true)}catch(_){}
      }
    }else if(m.kind==='NATIVE_FORCE_RESYNC'){
      if(!target)return;
      try{
        if(typeof nativeRestoreSchedules!=='undefined')nativeRestoreSchedules.delete(target);
        if(nativeStudiesEnabled&&typeof requestNativeStudies==='function')requestNativeStudies(target,true);
        if(typeof requestChartNow==='function')requestChartNow(true);
      }catch(_){}
    }
  });
})();
