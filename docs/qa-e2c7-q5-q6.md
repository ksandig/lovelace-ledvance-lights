# E2c.7 Q5/Q6 — optical acceptance (2026-12-03)

Frontend Prototype 017 a280f467; backend B03a f6b0627. Project lead reported practical observations on Neonflex 3 m in LAN-only mode. Combined workflow: Advanced Editor DP25 import, save while stable visible output active, explicitly activate, observe at least two cycles, delete temporary QA-Q5-Q6 scene and restore original state.

## Test definition

Header 04; timing A/B 10/10; transition 01 (jump); white fields zero; seven HSV blocks at H=0,30,60,120,180,240,300, S=V=1000, followed by H=S=V=0. 105 bytes, 210 hex digits.

```
040a0a01000003e803e8000000000a0a01001e03e803e8000000000a0a01003c03e803e8000000000a0a01007803e803e8000000000a0a0100b403e803e8000000000a0a0100f003e803e8000000000a0a01012c03e803e8000000000a0a0100000000000000000000
```

## Results

| ID | Check | Result |
|---|---|---|
| Q6.01 | Stable visible output immediately before saving | OK |
| Q6.02 | Eight-block scene saved | OK |
| Q6.03 | No transient optical change during save | OK |
| Q6.04 | Colour and brightness unchanged after save | OK |
| Q6.05 | No automatic activation | OK |
| Q6.06 | Explicit activation causes expected visible change | OK |
| Q5.01 | Red physically reproduced | OK |
| Q5.02 | Orange physically reproduced | OK |
| Q5.03 | Yellow physically reproduced | OK |
| Q5.04 | Green physically reproduced | OK |
| Q5.05 | Cyan physically reproduced | OK |
| Q5.06 | Blue physically reproduced | OK |
| Q5.07 | Magenta physically reproduced | OK |
| Q5.08 | Black reproduced as dark phase | OK |
| Q5.09 | All eight blocks in correct order | OK |
| Q5.10 | Jump transitions match setting | OK |
| Q5.11 | At least two complete cycles without skipped blocks | OK |
| Q5.12 | Temporary scene deleted and original light state restored | OK |

Q6.06 was initially left unmarked; project lead explicitly confirmed successful activation subsequently. Q5 12/12, Q6 6/6, total 18/18. Cycle duration approximately 90 seconds; black HSV 0/0/0 produced no visible residual glow. No transient or lasting optical change on save. These are reported visual observations, not instrumented timing or photometric measurements. Earlier byte-exact DP25 readback not repeated. Physical confirmation limited to tested device and LAN-only mode. Earlier deferred eight-colour playback and optical save isolation checks closed. No production changes, merge or release.
