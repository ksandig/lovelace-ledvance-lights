# E2c.7 Q1 — access control (2026-12-03)

Frontend baseline: Prototype 017, a280f467. Backend accepted baseline B03a, f6b0627. No production changes.

## Q1a/b — live acceptance

Temporary ordinary non-admin HA user LEDVANCE-QA, separate browser session. Project lead reported all ten checks OK:

| ID | Check | Result |
|---|---|---|
| Q1.01 | Dashboard/card loads | OK |
| Q1.02 | Correct device state | OK |
| Q1.03 | Power control | OK |
| Q1.04 | Scene catalog loads | OK |
| Q1.05 | Activate existing scene | OK |
| Q1.06 | Open scene management | OK |
| Q1.07 | Create/save QA-Q1 | OK |
| Q1.08 | Edit/save QA-Q1 | OK |
| Q1.09 | Delete QA-Q1 | OK |
| Q1.10 | No unexpected permission errors in console | OK |

Total 10/10; no repeat needed. Temporary account deleted by project lead.

## Q1c — negative authorization

Live readonly/no-read checks not performed: HA user-management UI exposes admin toggle but no group assignment. Existing readonly system account is not a normal login account. No storage manipulation approved or performed.

Source review of scene_permissions.py, scene_websocket.py and scene_services.py confirms intended read/control/shared-library permission checks. Existing mocked tests retained.

New test-only backend commit [6b26606](https://github.com/ksandig/hass-ledvance/commit/6b2660614369364f5ac9ccd6bfd8b6d93fa481e8) on feature/e2c-oem-catalog adds tests/test_ha_scene_readonly.py using actual HA user permissions and authenticated WebSocket calls with isolated storage and mocked device transport. Covers readonly listing, denied activation/create/update/delete, denied listing without read rights, direct calls and no mutation; also import and refresh denial. Implementation is not a pass result.

[CI run](https://github.com/ksandig/hass-ledvance/actions/runs/47127686191): queued at initial observation; verification pending. HACS validation in progress at initial observation. Initial run subsequently failed because the WebSocket fixture did not accept the user keyword. No live hardware negative-test claim, no production changes, no merge or release.

## Final result

Test-only correction [86a0cba](https://github.com/ksandig/hass-ledvance/commit/86a0cbac0783bdb4171169b1e0e4468c61c2f6fb) uses genuine HA access tokens. [CI](https://github.com/ksandig/hass-ledvance/actions/runs/47129384036) passed 217 tests and 169 subtests, including test_readonly_scene_api; Scene unit tests, Hassfest and HACS Validation passed. External Codecov upload failed due to missing token, non-blocking. Q1c.01–08 plus import and refresh denial assertions passed in the isolated HA test environment; live restricted-account checks remain not performed. Q1 accepted: 10/10 live ordinary-user checks plus automated negative authorization evidence. Proceed to Q2. No production changes, merge or release.
