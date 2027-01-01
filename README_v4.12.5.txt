Bubinga AI Kiwi v4.12.5

Chart overlay safety improvement
- Add a latest-candle direction marker to the visible-candle pixel fallback path.
- The marker is drawn only when the latest feed candle close matches the chart's live C quote and the signal entry timestamp matches the latest candle window.
- Historical arrows are intentionally not projected by this fallback because full historical viewport/feed time alignment is not proven in this mode.
- If live quote or latest candle price validation fails, the marker is suppressed rather than guessed.

Preserved
- Currency switching files are unchanged.
- Signal formulas, confidence thresholds, MA/BB calculations, trend/resistance calculations and timeframe policies are unchanged.
- MA9/MA20 and BB remain restricted to 1-minute charts.
- No automatic orders are placed.

Validation
- JavaScript syntax check across all root JS files.
- Manifest version check.
- ZIP integrity check.
- Currency switching file checksum comparison against v4.12.4.
- Static marker-gating checks.
- Pixel 7a / Kiwi / live Bubinga runtime verification remains outstanding.
