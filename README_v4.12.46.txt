Bubinga AI Kiwi v4.12.46

MA100/MA200 live-edge calibration update:
- Uses the chart-rendered close when available.
- Falls back to the live quote carried by the same symbol-scoped overlay request when Bubinga renders its quote outside the chart root.
- Accepts that fallback only when it matches one of the newest source OHLC closes within a strict tolerance.
- Keeps symbol-scoped chart-root selection and does not draw on an unverified different instrument.
- Adds quote source and match state to overlay diagnostics.

This change targets the previously observed case where MA history points were generated but the live price anchor was unavailable, leaving MA100/MA200 pixel points at zero.

It still requires verification in Kiwi on the user's Bubinga chart.