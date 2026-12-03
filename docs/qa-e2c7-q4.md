# E2c.7 Q4 — API compatibility (2026-12-03)

Baseline: frontend Prototype 017, a280f467; backend B03a, f6b0627. Practical results reported by project lead.

## Method

Temporary browser-side simulator on the ledvance-lights-card instance's hass.callWS interface. Discovery responses were rejected as unknown command, replaced with version 99 or empty device list, or modified to remove storage availability or builtin_catalog_profile. Legacy list requests were checked for absence of include_builtin and language; actual current backend supplied the non-OEM list. All call_service writes blocked during simulation, including normal recovery mode. Simulator removed and dashboard reloaded after recovery. No backend downgrade, uninstallation or production code modification.

## Results

| ID | Check | Result |
|---|---|---|
| Q4a.01 | API error visible | OK |
| Q4a.02 | Light control disabled | OK |
| Q4a.03 | Scene management unavailable | OK |
| Q4a.04 | No permanently blocked loading state | OK |
| Q4b.01 | API version 99 rejected | OK |
| Q4b.02 | Understandable API error | OK |
| Q4b.03 | No stale operable scenes or controls | OK |
| Q4b.04 | No permanently blocked loading state | OK |
| Q4c.01 | Appropriate message visible | OK |
| Q4c.02 | Light control disabled | OK |
| Q4c.03 | Scene management unavailable | OK |
| Q4d.01 | Appropriate error visible | OK |
| Q4d.02 | No stale scene catalog | OK |
| Q4d.03 | Scene management unavailable | OK |
| Q4d.04 | No LIST request in storage mode | OK |
| Q4e.01 | Device recognized | OK |
| Q4e.02 | Tuya and user scenes loaded | OK |
| Q4e.03 | No OEM scene entries or flags loaded | OK |
| Q4e.04 | LIST without include_builtin and language | OK |
| Q4e.05 | No LEGACY_INVALID_REQUEST | OK |
| Q4e.06 | Scene management opens and cancels | OK |
| Q4f.01 | Full OEM catalog restored without reload | OK |
| Q4f.02 | No WRITE_BLOCKED entries during planned checks | OK |
| Q4f.03 | No unhandled JavaScript exceptions | OK |
| Q4f.04 | Simulator completely removed | OK |
| Q4f.05 | Normal light control restored | OK |

## Conclusion

26/26 passed (4+4+3+4+6+5), zero failures, deferred or open checks. No additional observations reported. Evidence is practical browser-side API compatibility simulation, not live verification against an installed legacy backend. No repeat required within agreed scope. Q1–Q4 accepted; Q5 and Q6 optical checks remain. No production changes, merge or release.
