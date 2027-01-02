Bubinga AI Kiwi v4.12.45

MA100 / MA200 diagnostic and OHLC selection update:
- Keep the full verified 1-minute history for long moving averages.
- Merge API history with richer site candle values by timestamp. When the API supplies a flat candle but the site feed has a wider OHLC range, use the richer site candle.
- Preserve API history for timestamps not present in the site feed.
- Export selected MA history source, feed/cache counts, SMA point counts, and pixel-calibration details in the detailed diagnostic log.
- Keep currency switching and the existing 1-minute / 5-minute indicator rules unchanged.

Validation:
- GitHub Actions performs JavaScript syntax checks, manifest version checks, and confirms currency_switcher.js is included.
- Actual display and zoom/pan behavior still require testing in Kiwi on Bubinga.
