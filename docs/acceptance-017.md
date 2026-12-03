# Prototype 017 acceptance — 2026-12-03

Accepted frontend a280f467e11ae633cadf143bf31ddf68c6a8c752; [CI #30](https://github.com/ksandig/lovelace-ledvance-lights/actions/runs/47114696822) passed 119/119 tests, 11/11 files, TypeScript and Vite build. Project lead explicitly accepted all 52 practical checks, no failures, deferred or open items. These are reported live results, not independent hardware measurements.

| Group | Result | Confirmed scope |
|---|---:|---|
| T01 | 7/7 | Installation/resource version, browser console, global timing/transition, indexed HSV and collapsible blocks |
| T02 | 8/8 | Independent H/S/V, hue-specific saturation track, transient preview, no normalization prompt, endpoints and cancellation |
| T03 / F12 | 7/7 | Black in both editors, swatch and gradient; dim RGB chromaticity and active white channel preserved; tiles unchanged |
| T04 | 6/6 | Add, move, expanded block tracking, remove and eight-block cap |
| T05 | 8/8 | Germany authored from scratch: HSV 0/0/0, 360/1000/1000, 48/1000/1000, jump, speed 75, saved/reopened in Advanced, correct physical playback |
| T06 | 10/10 | Lossless OEM copy, unchanged other blocks/timing/white, mixed timing and transition confirmation, Advanced and DP25 import/export, save without activation, test deletion |
| T07 | 6/6 | Dark/light, mobile/touch, LAN-only, hybrid, cloud-only |
| Total | 52/52 | Accepted |

F12 resolved. Earlier 84/84 checks remain accepted; no repeat of the entire suite. T06 save-without-activation is confirmed; earlier specifically optical save-without-output-change check can be closed with a short explicit observation. Eight-colour optical playback remains separate. Proceed with E2c.7 focused QA; no merge or release.
