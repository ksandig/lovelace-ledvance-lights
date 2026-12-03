# Prototype 014 acceptance — E2c.6c

2026-12-02. Tested commit `c3ce00edaa2c02f2c14967200e9698c47c651bf1`; [CI run #21](https://github.com/ksandig/lovelace-ledvance-lights/actions/runs/46955551037), 88/88 tests in 9 files, 13 new payload tests. Build 105.98 kB (gzip 28.58 kB), artifact 15645946910. GitHub reported successful build and upload; archive digest not independently recomputed.

Project lead reported all 139 live checks passed, no failures, deferred/open checks or remarks.

| Group | Scope | Passed |
|---|---|---:|
| T01 | Installation | 6/6 |
| T02 | DP25 panel | 9/9 |
| T03 | Numeric inputs | 10/10 |
| T04 | Gestures | 12/12 |
| T05 | Structure | 6/6 |
| T06 | Export | 8/8 |
| T07 | Backend validation | 8/8 |
| T08 | Valid import | 10/10 |
| T09 | Invalid import | 10/10 |
| T10 | Warnings and long payloads | 10/10 |
| T11 | Roundtrip and identity | 11/11 |
| T12 | Async and errors | 9/9 |
| T13 | Save/cancel and device behaviour | 11/11 |
| T14 | Regression | 10/10 |
| T15 | Themes/mobile/network modes | 9/9 |
| | Total | 139/139 |

## E2c.6d consolidation

Prototype 013 combined E2c.6a/b acceptance 90/90; prototype 014 adds 139/139. These are reported practical outcomes, not unique automated coverage. Editor acceptance consolidated; targeted residual checks remain: physical playback of all eight colours and unchanged physical light output on save. Do not infer completion of older deferred checks from the current report. Non-admin and broader failure testing remain E2c.7. Reproducible dependency lockfile, Actions runtime modernization and packaging remain E2c.8.

## Catalog research handoff

The new OEM catalogs are not part of 014. Separate immutable built-in templates from user scenes; allow activation and copying, not editing/deletion. Use stable source-specific IDs, never header alone; unique native HA effect names even with duplicate display names. Preview flag colour sequence in wire order, preserving black and repeated blocks. Reuse shared editors, do not restrict copied scenes to jump. Backend capability filtering, localization, identity and API contract require approval. Research evidence and redistribution review precede implementation. See backend research branch documentation.

No release or merge authorized.
