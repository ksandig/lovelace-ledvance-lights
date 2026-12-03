# E2c.7 Q3 — failed commands (2026-12-03)

Baseline: frontend Prototype 017, a280f467; backend B03a, f6b0627. Practical results reported by project lead.

## Method

Temporary browser-side fault injection at the single card instance's hass.callWS interface, preserving subsequent hass updates. One matching call_service request was intercepted per armed rule, delayed by 800 ms and rejected locally before forwarding. Rules: light.turn_on/turn_off; hass_ledvance.create_scene/update_scene; hass_ledvance.delete_scene. All unrelated calls forwarded. Initial simulator lookup used an incorrect element name (ledvance-card); corrected to ledvance-lights-card, confirmed in src/ledvance-card.ts. Initial setup aborted without modification. Disposable scene QA-Q3 used for save/delete tests. Simulator removed and normal operation restored. No production modification.

## Results

| ID | Check | Result |
|---|---|---|
| Q3a.01 | Light command demonstrably intercepted | OK |
| Q3a.02 | Physical light state unchanged | OK |
| Q3a.03 | Visible error feedback | OK |
| Q3a.04 | Controls released after failure | OK |
| Q3a.05 | Retry succeeds | OK |
| Q3b.01 | Save request demonstrably intercepted | OK |
| Q3b.02 | Error visible in editor | OK |
| Q3b.03 | Editor stays open | OK |
| Q3b.04 | Name and all draft values retained | OK |
| Q3b.05 | No false success | OK |
| Q3b.06 | No new scene saved by failed attempt | OK |
| Q3b.07 | Save controls released | OK |
| Q3b.08 | Retry succeeds | OK |
| Q3c.01 | Delete request demonstrably intercepted | OK |
| Q3c.02 | Visible error feedback | OK |
| Q3c.03 | Disposable scene retained | OK |
| Q3c.04 | No false success | OK |
| Q3c.05 | No permanently blocked controls | OK |
| Q3c.06 | Retry succeeds | OK |
| Q3d.01 | No unhandled JavaScript exceptions | OK |
| Q3d.02 | Simulator completely removed | OK |
| Q3d.03 | Normal card operation restored | OK |

## Conclusion

22/22 passed (5+8+6+3), zero failures, deferred or open checks. No additional observations reported. Evidence is practical browser-side simulated rejection, not actual backend failure or independent hardware measurement. Save test covers creation workflow, not a separate failed-update live test. Existing automated rejection tests retained. No repeat required within agreed scope. Q1–Q3 accepted; Q4 next. No production changes, merge or release.
