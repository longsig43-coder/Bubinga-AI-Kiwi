Bubinga AI Kiwi v4.12.14

Signal persistence improvement:
- A confirmed HIGH/LOW signal no longer disappears when the short entry window ends.
- The display changes to STANDBY and explicitly says the entry window has ended.
- If the next confirmed evaluation has no new candidate, the previous signal is retained as a reference through the next candle cycle.
- If feed updates stop, HOLD indicates stale data while retaining the last known direction as reference.
- This does not extend the valid entry window and does not claim a profitable or verified win rate.
- Currency switching remains unchanged.

Validation:
- Runtime behavior still requires testing in Kiwi Browser on Bubinga.
