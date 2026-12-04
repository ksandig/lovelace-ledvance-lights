# Troubleshooting

Record the card build revision from the browser console, backend and HA versions, and the affected light model. Start with [compatibility](compatibility.md) and [installation](installation.md).

| Symptom | Checks and actions |
| --- | --- |
| Custom element does not exist | Check the JS file and registered module URL, resource type and browser network errors. Use the built JS, not source files or a ZIP. Reload the frontend. |
| Old UI or incorrect build | Verify the console revision; inspect duplicate resources and browser cache. Hard reload or clear the relevant site cache. |
| Duplicate custom element / unexpected old behavior | Keep exactly one LEDVANCE resource across UI and YAML; remove old prototype registration and fully reload. |
| Card absent from picker | Check that the module loaded without browser errors; use the documented YAML card type. |
| No compatible accessible light | Verify backend setup, supported scene schema, light entity and read permissions. Refresh device discovery in the card editor. |
| Unable to read scene API | Confirm integration loaded and exposes API v1. Check HA logs; incompatible API versions disable operation. |
| Scene storage unavailable | Check backend configuration entry and storage status; do not delete stored scenes or recreate the entry. |
| Controls disabled | Verify reported availability, HA control permissions and current pending operation. White/colour controls require valid stored settings and supported modes. |
| Missing OEM scenes or flags | Requires the new backend and confirmed device profile. Legacy API-v1 compatibility does not include OEM scenes. |
| Missing Tuya presets | Refresh the catalog using the backend in Hybrid/Cloud-only; the card does not fetch cloud catalogs. |
| Cannot manage scenes | Shared-library management requires backend authorization for all known lights in the entry (or admin). Read/control of one light may not suffice. |
| Cannot save or import | Check required name, numeric ranges, committed inputs and backend validation messages. More than eight blocks is an import warning, not a save limit. Other validation rules remain active. |
| Scene changed elsewhere | Cancel and reopen to load the latest version. Do not overwrite another user's changes blindly. |
| Command failed | Check actual device state and backend logs before retrying; no automatic retry is required. |
| Scene preview differs from light | Previews are illustrative, not calibrated timing or optical simulation. |
| Preview animation stopped | Check pause control, visibility and OS reduced-motion preference. |
| Clipboard unavailable | Select the read-only DP25 payload and copy manually. |

Test the same light with native HA controls to distinguish card problems from backend/device issues. See [backend troubleshooting](https://github.com/ksandig/hass-ledvance/blob/faca748a8fb47f5baa20d67a087533b979993627/docs/troubleshooting.md).

Report reproducible issues via [GitHub](https://github.com/ksandig/lovelace-ledvance-lights/issues) with versions/build revision, expected and actual behavior, mode, relevant redacted browser errors and screenshots if useful. Never post credentials, tokens, local keys, private device identifiers or complete HA configuration/storage. Review screenshots and console output before sharing. If an update caused the problem, follow [rollback](installation.md#rollback).

## Stale build after manual replacement

1. Check SHA256 of /config/www/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js against the approved candidate. Check for an adjacent .js.gz; if present, compare its decompressed hash and back up/remove or regenerate only the stale companion. Do not assume gzip is the cause.
2. Inspect Settings > Dashboards > Resources (or YAML). Preserve the single actual URL selected by HACS/Marketplace, whether /hacsfiles/ or /local/community/. Do not add a second registration.
3. In the browser console fetch that exact path with a fresh query parameter and cache: 'no-store'; inspect HTTP status and search the response for '[LEDVANCE Lights] Version'. Do not execute the fetched code. Compare the response to the installed file and normal console build.
4. If the fresh response is correct but the loaded module is old, open DevTools Network, enable Disable cache, and hard reload while DevTools is open. If necessary edit the existing resource URL to a unique version/revision query (preserve other parameters). Verify the normal console build and re-enable normal caching afterward.
5. If the fresh response is still old, investigate the actual route, server/proxy cache and compressed companion before changing code. Do not delete backend data.

The 0.1.1 candidate R10 retest passed after cache invalidation on HA 2026.12.0; Marketplace had registered /local/community/. No .gz was present at inspection. See [incident report](e2c9b5-release-candidate.md).
