# F13 colour-block warning

E2c.7 passed 97/97 practical checks. Q5 verified playback of all eight blocks on the tested Neonflex in LAN-only mode. See the [E2c.7 acceptance report](acceptance-e2c7.md).

| Colour blocks | DP25 import count warning | Current draft validation and save count warning | Manual addition |
| --- | --- | --- | --- |
| 6 | None | None | Available |
| 7 | None | None | Available |
| 8 | None | None | Disabled |
| 9 or more | Shown during import | None | Disabled |

The import applies the header and every block to the draft in order. Editing, copying and saving longer scenes preserve all blocks and continue to use normal DP25 validation. The card also suppresses the obsolete Neonflex count warning from older API-v1 backends. Timing and other validation issues keep their previous behavior.

Backend regression tests cover default validation with six through nine blocks, the explicit validator limit, and byte-exact persistence of a nine-block scene through create, update and reload. Frontend regression tests cover import, ordinary validation, save-warning filtering, manual addition at the limit, and preservation of the full payload. The earlier E2c.7 practical acceptance remains the hardware evidence.

[Backend implementation commit](https://github.com/ksandig/hass-ledvance/commit/6ec143d9bdf68c3e67613ed4bc51e69b07825a0b)
