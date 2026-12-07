# E3 Music Studio — research checkpoint

Date: 2026-12-07. Retrospective of project research and acceptance reports; no production UI changes.

## Playback architecture
008b.1: HA native browser player research showed UI lifecycle coupling; private hooks and retained native player objects rejected. 008b.2: independent browser player and expandable Radio Browser station library. Favorites use station UUIDs and resolve updated URLs; custom HTTP(S) streams require validation and no embedded credentials. Preserve filters/results and selection; library closes only after successful new station playback, not after errors, buffering, resume or manual opening. No autoplay on reload. Research localStorage is temporary; production persistence belongs to versioned HA backend Store with validation, concurrency protection and JSON import/export.

008b.3: Direct mode uses AudioWorklet analysis (22050 Hz, 2048 FFT, 50 ms hop); Hybrid mode uses native browser playback and separate backend FFmpeg analysis for streams without usable CORS. Groove Salad and other streams worked in Direct; Chillhouse Live used Hybrid fallback. Independent stream timebases do not establish synchronization. 010a research acceptance included bounded retry, generation fencing, busy rejection and cleanup. Remaining edge cases include pause during connection/retry and source change while paused.

## 011–011c: common effect engine
011 and 011a join browser and backend analysis to virtual DP27 output. 011b preserves hue and brightness during in-session feature gaps. 011c separates light session from audio session, permits Direct/Hybrid handover and audio reconnect without resetting to red, and adds 2 s and 10 s feature-gap simulation. The reported practical acceptance was 13/13, automated suite 19/19 on testbench; PLAF granted 2026-12-07. Backend research checkpoint: https://github.com/ksandig/hass-ledvance/blob/feature/e3-music-engine/research/E3-checkpoint.md

The light preference and actual activity are distinct. A lost light WebSocket ends the session; automatic reconstruction is not implemented. No physical device output in 011 series. Raw research sources and logs are not included in this documentation commit.

## Product UI requirements
Music Studio within the existing Lovelace card, compact station logo/name/status/output destination, play/pause/stop, volume; expandable searchable library, favorites and custom stations. Independent light enable, effect selection (Ambient Flow, Bass Pulse, Spectrum Color, Beat Change), occasion profiles, max brightness and expandable expert parameters. User palette determines atmosphere, music drives motion. Support RGB and white output, HA light/dark themes and mobile layouts. One managed playback instance per browser session, independent of dashboard/card mount; no private HA method overrides. No unsolicited playback or external device takeover. Music leads light; light may be stopped independently. Display actual session status, not merely preference.

## Mobile-first acceptance
Primary use: HA Companion App on smartphone with OS-selected Bluetooth speaker. No dedicated Bluetooth interface planned. Validate smartphone browser, Bluetooth connect/disconnect and output change, foreground/background, screen lock/unlock, audio focus/incoming call, WLAN interruption, dashboard navigation, cleanup and measured audio/light offset. Background execution and Bluetooth latency are not assumed. External HA media players are secondary; read-only Denon/HEOS discovery complete, active playback tests deferred. No automatic power-on or input changes.

## Roadmap
008b.5b / 012 physical integrated output, 008b.5c–e controls/recovery/mobile tests, 008c measured synchronization. E3c backend production services and persistence, E3d Music Studio implementation and full parameter/profile editing, E3e regression and release. Keep main, stable releases and existing HACS submissions unchanged. Record subsequent PLAF milestones in research documentation; archive reviewed source/test artifacts separately without secrets.
