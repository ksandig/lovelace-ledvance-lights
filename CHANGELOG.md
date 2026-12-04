# Changelog

## 0.1.1 — Marketplace Preparation

- Embed four original product screenshots in the README.
- My Home Assistant installation button below status badges; Marketplace-specific README exclusion markers.
- Record practical HACS acceptance and Marketplace visual/technical acceptance.
- No functional changes from 0.1.0; existing compatibility, configuration and data formats remain unchanged.
- Practical candidate acceptance R01–R16 passed after cache invalidation; publication remains subject to separate approval. Catalog admission is not implied.

## 0.1.0

First public release; see [GitHub Releases](https://github.com/ksandig/lovelace-ledvance-lights/releases) for publication status and availability.

### Added — light controls and configuration

- Home Assistant dashboard card custom:ledvance-lights-card, visual light selector, optional display name and YAML configuration.
- Native HA power control via the header lamp icon; white temperature, hue/saturation and independent white/colour brightness controls.
- Restore reported stored white/colour settings without sending a brightness override; disable unsupported or invalid controls rather than inventing values.
- Native scene-mode selection and effect activation; already reported scene mode opens the library without sending another activation command, including while off. Music mode is distinct.
- Reported light state, operating-mode indicator, theme-aware responsive layout and Sections support.
- Local WebSocket refresh while visible and on relevant state changes or completed operations; no direct device or cloud connection.

### Added — scene library

- Seven filters: All, Static, Dynamic, My scenes, Tuya, OEM scenes and Flags.
- Static palettes and calm spatial animated previews for applicable dynamic scenes; pause/resume, viewport visibility, document visibility and reduced-motion handling.
- OEM support for the confirmed backend profile: 42 moods and 103 flags, fetched from the backend rather than embedded in the card.
- Ordered static flag segments preserve repeated colours and black; no animation on flag tiles.
- German and English interface and OEM labels (English fallback), deterministic duplicate-label numbering, source-aware management labels and native effect identity.

### Added — scene editors

- Central scene management dialog: create, copy, edit or delete user scenes, with immutable manufacturer templates available for copying.
- Basic editor: collapsible colour blocks, individual hue, saturation and brightness sliders, global speed and transition, mixed-value confirmation, add/remove/reorder operations.
- Advanced editor: exact integer header and block fields, independent timing A/B and per-block transition, synchronized sliders, saturation/value field, collapsible white channels.
- Advanced DP25 panel: local hexadecimal preview, clipboard export, explicit backend validation, verified import with confirmation and stale-response rejection.
- Both editors preserve untouched DP25 fields, support required names, cancel/discard confirmation and backend validation. Saving does not activate a scene.
- Manual additions limited to eight blocks; longer valid existing and imported scenes are retained. The block-count warning appears only on DP25 import above eight blocks; other validation issues remain effective.

### Reliability and permissions

- Respect HA read/control permissions and backend shared-library management authorization.
- Serialize device commands, prevent duplicate submissions, show errors, avoid stale operable controls on missing/incompatible API responses.
- Detect stale user-scene edits before save; no atomic compare-and-swap guarantee.
- Commit slider/gesture edits on release/change; cancel transient gestures without changing the draft.
- Preserve stored chromaticity for nonzero RGB output in editor previews and render fully dark RGB blocks black when no white channel is active.
- Single-layer rounded dynamic preview and dedicated hard-edge flag rendering, including fixes for preview edge artefacts.
- Suppress obsolete Neonflex six-block warning from older API-v1 backends without suppressing unrelated warnings.

### Compatibility

- Requires a compatible hass-ledvance light and scene API v1. Backend 0.5.0 is recommended for the full feature set; its minimum HA version is 2025.8.0.
- Legacy 0.4.1/0.4.2 compatibility is intended; browser-side simulated legacy API checks passed, but actual installed older backends were not independently tested. OEM options are sent only when the supported profile is advertised.
- User scenes are stored by the backend, shared per configuration entry. No independent card credentials or device transport.
- Reference hardware: LEDVANCE SMART+ Neonflex 3 m. Eight-block playback including black and save-without-activation verified on reference hardware in LAN-only mode. Other device/format support depends on backend capabilities.
- Preview colours and timing are illustrative, not calibrated firmware output. No separate scene brightness control or direct cloud catalog refresh.

### Build, packaging and documentation

- Fixed Node.js 22.14.0, npm 10.9.2, npm lockfile and npm ci.
- Reproducible single-file JavaScript build with version and Git revision, full project and production dependency license notices, package validation and SHA-256 verification.
- Independent candidate builds and bytewise comparison; read-only GitHub Actions artifact workflow without publication.
- HACS manifest for lovelace-ledvance-lights.js; standard community installation path and unchanged card type.
- English README, card operation, scene editor, compatibility, installation/update/migration/recovery and troubleshooting guides.

### Validation and remaining release gates

- Prototype 017/F12: 52/52 reported practical checks. E2c.7: 97/97 reported practical checks, including simulated rejection and legacy API cases and real hardware checks. See [acceptance](docs/acceptance-e2c7.md) and [F13](docs/f13-colour-block-warning.md).
- Final packaging baseline: 124/124 tests in 11 files, reproducible independent builds and verified candidate artifact. See [packaging acceptance](docs/e2c8c-packaging-acceptance.md).
- Official frontend HACS validation remains pending the first matching published JS asset. Candidate artifacts are not GitHub Releases.
- Practical manual candidate migration, rollback/reinstallation and HA Core upgrade 2026.11.3 to 2026.12.0 passed; combined backend/card practical acceptance 106/107, one deferred restricted-user live check, no reported failures. See [final candidate acceptance](docs/e2c8e-final-candidate-acceptance.md). Official managed HACS installation remains a separate post-publication check.
