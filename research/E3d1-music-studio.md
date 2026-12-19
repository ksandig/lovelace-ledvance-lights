# E3d.1 — first integrated Music Studio prototype

Open Music on the existing lights card. The authenticated Music v1 API on the backend music branch supplies the user's favorites, custom streams and profiles. Search Radio Browser by name and select a result to play, or use the star to save it. A saved directory station resolves by UUID at play time. After a concurrent edit, reload before retrying. No custom URL is kept in browser storage.

Playback uses the OS output of this browser, including an already paired speaker. One player survives card remounts in this page. Reloading starts silent. A pause disconnects live radio and Play rejoins the live stream. The default volume is 35%.

- Direct requires a secure context, AudioWorklet and a CORS-enabled stream. The browser computes six bands, RMS, peak and spectral flux before volume adjustment. It submits features only during a light session, with at most one request outstanding.
- Stop or pause before selecting Hybrid. The browser plays the station while HA opens a second stream for analysis when light starts. This requires the backend decoder and can introduce an audible timing offset. There is no automatic mode change.
- Select an existing profile and explicitly start light on the configured LAN target. The backend checks availability and permissions. Change profiles live or stop light while continuing playback. Changing station, pausing or stopping releases light. Resume does not automatically reacquire it.

This prototype covers playback and profile selection. Full parameter editing, import/export UI, automatic reconnect and timing calibration are deferred. Mobile background audio, lock screen and Bluetooth behavior still need device tests. See [backend acceptance procedure](https://github.com/ksandig/hass-ledvance/blob/feature/e3-music-engine/research/E3d1-music-studio.md).
