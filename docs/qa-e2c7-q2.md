# E2c.7 Q2 — disconnection and recovery (2026-12-03)

Baseline: frontend Prototype 017, a280f467; backend B03a, f6b0627. Results reported by project lead from practical HA testing.

## Q2a — browser / HA WebSocket interruption

| ID | Check | Result |
|---|---|---|
| Q2a.01 | WebSocket interruption verified | OK |
| Q2a.02 | Connection loss visibly indicated by HA or card | OK |
| Q2a.03 | No false success on attempted control | OK |
| Q2a.04 | Attempted control does not alter physical output | OK |
| Q2a.05 | No permanently blocked controls or loading indicators after recovery | OK |
| Q2a.06 | Automatic reconnection without manual reload | OK |
| Q2a.07 | Device state resynchronizes | OK |
| Q2a.08 | Light control restored | OK |
| Q2a.09 | Scene catalog and activation restored | OK |
| Q2a.10 | No unhandled JavaScript exceptions | OK |

10/10 passed; no additional observations reported.

## Q2b — HA / light disconnection, LAN-only

| ID | Check | Result |
|---|---|---|
| Q2b.01 | HA remains reachable | OK |
| Q2b.02 | Neonflex automatically marked unavailable | OK |
| Q2b.03 | Device controls disabled or commands rejected understandably | OK |
| Q2b.04 | No false command success | OK |
| Q2b.05 | No permanently blocked loading indicators | OK |
| Q2b.06 | Automatic device recovery after reconnection | OK |
| Q2b.07 | Correct state without manual reload | OK |
| Q2b.08 | Light control restored | OK |
| Q2b.09 | Scene activation restored | OK |
| Q2b.10 | LAN-only mode retained | OK |
| Q2b.11 | No unhandled JavaScript exceptions | OK |

11/11 passed. Observed offline detection approximately 5 seconds; online detection approximately 10 seconds. These are reported approximate live observations, not guaranteed deadlines or independently measured benchmarks.

## Conclusion

Q2 accepted: 21/21, zero failures, deferred or open checks. No repeat required. Q3 remains separate: command rejection while UI is operating, save draft retention, deletion failure and retry. No production changes, merge or release.
