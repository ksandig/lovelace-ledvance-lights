# Compatibility

This document describes published 0.1.0 and Marketplace preparation candidate 0.1.1; see GitHub Releases for availability.

## Backend and Home Assistant

The card requires the companion [hass-ledvance integration](https://github.com/ksandig/hass-ledvance), scene API v1, a compatible accessible light and valid reported device data. It does not connect to Tuya or LEDVANCE directly.

| Backend | Status |
| --- | --- |
| 0.5.0 / 0.5.1 | Recommended for the complete feature set, including OEM library on supported profiles |
| 0.4.1 / 0.4.2 | Legacy API-v1 compatibility intended; independent stored settings required for full light controls; no OEM library |
| Older than 0.4.1 | Not supported as a target for full card functionality |
| Missing or incompatible API | Controls disabled; error shown |

The 0.5.0 backend requires HA 2025.8.0 or later, with full backend tests passed on 2025.8.0, 2026.2.3 and 2026.12.0. This does not certify every intermediate HA release or imply that the card UI was live-tested on every listed version. See the [backend compatibility guide](https://github.com/ksandig/hass-ledvance/blob/faca748a8fb47f5baa20d67a087533b979993627/docs/compatibility.md).

Legacy compatibility was exercised through browser-side API simulation (26/26 checks), not by installing older backend releases. The card requests include_builtin and language only when discovery advertises the confirmed ledvance-standard-dp25-rgbw-v1 profile. Older API-v1 backends receive the legacy list request. See [Q4 report](qa-e2c7-q4.md). Missing storage or an unsupported API version prevents normal operation.

## Devices and scenes

Reference hardware: LEDVANCE SMART+ Neonflex 3 m. Other lights depend on backend discovery, schema and capabilities. The bundled 42 OEM moods and 103 flags require a confirmed compatible product profile; the card does not embed this catalog. Alternate scene_data_v2 formats are unverified. German and English interface strings and OEM labels are available (English fallback); cached Tuya names are not translated by the card.

Eight blocks were live-tested on the reference device, including black blocks. Longer valid payloads are preserved but not generally hardware-verified. Preview colours and timing are illustrative; actual firmware output may differ. The card has no independent scene brightness control, no cloud catalog refresh action and no application-specific timer.

## Evidence and limitations

See [practical acceptance](acceptance-e2c7.md), [F13](f13-colour-block-warning.md) and [packaging acceptance](e2c8c-packaging-acceptance.md). The practical acceptance includes simulated failure/legacy responses and real hardware checks; it is not universal device certification. Official HACS frontend download and validation passed for 0.1.0; the 0.1.1 managed update is a separate post-publication check. Candidate artifacts are not published releases.

## Versioned candidate acceptance

The 0.1.0 card with backend 0.5.0 passed manual resource migration, three-mode regression and rollback/reinstallation on the reference installation, as reported by the project lead. The historical upstream-to-independent-repository backend migration at 0.1.0 was performed; direct upstream-to-0.5.0 migration was not separately tested. See [practical acceptance](e2c8e-practical-acceptance.md). Read-only live testing is deferred. HA 2026.12.0 automated backend compatibility and practical upgrade acceptance passed; see [upgrade report](e2c8e-ha-upgrade.md).

The 0.1.1 candidate retains the 0.1.0 compatibility contract. Practical candidate acceptance R01–R16 passed on the recorded candidate revisions; see [candidate report](e2c9b5-release-candidate.md). Managed post-publication update remains untested.
