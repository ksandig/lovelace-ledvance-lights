# E2c.7 — final acceptance (2026-12-03)

Status: accepted within agreed focused QA scope by project lead. Frontend Prototype 017 a280f467 (CI #30: 119/119, 11 files, build passed); backend B03a f6b0627, test-only correction 86a0cba. No production code change during E2c.7.

| Group | Practical checks | Evidence |
|---|---:|---|
| Q1 | 10/10 | [Ordinary user live; additional real HA authorization tests](qa-e2c7-q1.md) |
| Q2 | 21/21 | [Live WebSocket and device disconnect/recovery](qa-e2c7-q2.md) |
| Q3 | 22/22 | [Browser-side command rejection simulation](qa-e2c7-q3.md) |
| Q4 | 26/26 | [Browser-side compatibility simulation](qa-e2c7-q4.md) |
| Q5 | 12/12 | [Physical eight-block playback](qa-e2c7-q5-q6.md) |
| Q6 | 6/6 | [Optical save isolation](qa-e2c7-q5-q6.md) |
| Total | 97/97 | Zero failed or outstanding checklist items |

Q1c additionally passed all eight agreed assertions plus import and refresh denial using real HA permission groups and authenticated WebSocket connections; storage and transport isolated. Backend [CI](https://github.com/ksandig/hass-ledvance/actions/runs/47129384036) 217 tests and 169 subtests passed; Scene unit tests, Hassfest and HACS Validation passed. Non-blocking external Codecov upload failure (missing token). Restricted-account live tests not performed because normal HA user management lacks group assignment; not counted in 97. Q3/Q4 simulations do not establish actual server failure or installed legacy backend behavior. Q5/Q6 visual observations limited to tested Neonflex in LAN-only mode; approximate 90-second cycle, all eight blocks including fully dark black, save does not alter physical output. Q2 observed offline/online detection approximately 5/10 seconds.

Prior accepted checks, including Prototype 017/F12 and earlier mobile/theme/mode acceptance, retained without unnecessary repetition. Both deferred optical checks from Prototype 011 closed. No remaining checks within agreed E2c.7 scope. E2c.8 packaging, build reproducibility/identification, installation acceptance and explicit release approval remain separate and not started. No merge, release or version change.
