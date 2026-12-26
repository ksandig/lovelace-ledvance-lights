# E3d.2a — Android lock screen investigation

The owner reports playback ending after approximately 20–30 seconds of screen lock on E3d.1. Client, mode and cause remain to be isolated. The existing 20 s player timeout runs only on connection or waiting. The [Companion Android WebView](https://github.com/home-assistant/android/blob/e6229d168963f891de32c2d56bba223483a32cb3/app/src/main/kotlin/io/homeassistant/companion/android/util/compose/webview/HAWebView.kt#L155-L207) pauses processing and global timers when the last screen stops. Check the installed version before attributing a failure to this behavior.

Media Session provides optional title and play/pause/stop actions. Pause releases light. Resume rejoins live radio without restarting light. Media Session cannot guarantee execution in a suspended WebView. Direct depends on Web Audio and browser feature delivery. Hybrid uses browser media playback plus optional independent backend analysis. Both light sessions still release on WebSocket loss.

On Android with local playback running and light stopped, expand the VLC option and tap the link. This stops local audio and passes the resolved URL, including any query string, to installed VLC via a user-initiated Android VIEW intent. The user must trust VLC with that URL. No notify service, remote device, auto-launch or HA token is involved. If the link is blocked or VLC is missing, press Play to restart in the card. VLC owns transport and volume. Stop in VLC before returning to browser playback. No external playback or light state is inferred.

## Reproduction

Use the same station, volume, network and Bluetooth route. Test Direct and Hybrid for 90 s each, first without light. Compare Companion and Chrome. Note the exact time sound stops, transport controls and playback position. Inspect Playback log immediately after unlocking before restarting. The latest 24 events live only in page memory, reset on new playback and show elapsed seconds, event, mode, light session, AudioContext state and media time. Events can be delayed during suspension. A destroyed page loses the log. Test VLC separately with light off. Repeat the best in-card mode with light, verify session summaries and restoration as in E3d.1. Never restart light automatically after a disconnect.

Automated checks cover optional controls, stale handlers, cleanup and intent construction. Desktop Chromium with Android UA, local reference recording and simulated HA exercised both modes and the proposed handoff with external navigation intercepted. Real Android acceptance remains open.
