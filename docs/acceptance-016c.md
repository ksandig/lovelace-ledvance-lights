# Combined practical acceptance — prototypes 015–016c

Date: 2026-12-03. Tested frontend b28668fc3738dd85a4d4b646a027c5913c8f6619; CI #28 passed 110/110 tests in 11 files, build successful. Project lead reported 79/84 initially, 1 NOK and 4 open. The reported copy failure was clarified: DP25 values are correctly copied and stored, and saved tiles show black correctly. The editor alone showed zero-value RGB as white (F12). Original copy criterion therefore passes; F12 tracked separately. After correcting the browser resource URL to 016c, naming and dynamic edge artifacts were resolved. Prior log review reported successful mode-only switches retaining stored DP25; project lead explicitly confirmed 10–15 consecutive clicks on the active scene tab without a command log entry. The original 84-point checklist is now accepted; F12 visual acceptance remains pending.

| Group | Final result |
|---|---:|
| T01 Installation/catalog | 7/7 |
| T02 Filters/localization | 10/10 |
| T03 Flag previews | 9/9 |
| T04 Activation/identity | 6/6 |
| T05 Copy/edit | 10/10 |
| T06 Header power | 9/9 |
| T07 Mode switches | 9/9 |
| T08 Modes/themes/mobile | 7/7 |
| T09 Naming | 6/6 |
| T10 Dynamic previews | 11/11 |
| Total | 84/84 |

Evidence is project-lead live report and prior log review, not independent optical testing. F12: shared editorBlockColour previously forced RGB value to 100 even at V=0. Correct fully dark RGB blocks to black while retaining nonzero chromaticity and active white-channel temperature. Both editors use the helper. No payload mutation. Focused visual recheck in both editors pending; earlier eight-colour optical playback and unchanged physical output on save remain separate E2c.7 checks. No merge or release authorized.
