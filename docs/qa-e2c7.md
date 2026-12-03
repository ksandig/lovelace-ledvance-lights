# E2c.7 focused QA plan

Baseline: frontend 017 a280f467, backend B03a f6b0627. Prior visual, editor, catalog, mode and transport acceptance retained. No production changes in this QA preparation. Tests use synthetic data or disposable user scenes, never raw personal logs or credentials. Do not edit HA storage or remove the installed integration for fault injection.

## Q1 — access control
Use a temporary ordinary HA user in a separate browser profile. Confirm permitted read/control/manage operations according to backend policy, not an assumption that all non-admin users are read-only. Where an actual restricted account is available, check read denial, control denial, management denial and direct backend rejection; otherwise record as not live-testable and rely on explicit backend permission tests, not a fabricated live pass. Use only a disposable scene for mutation. Restore admin session.

## Q2 — disconnection and recovery
With the card open and no pending write, use browser DevTools offline (verify WebSocket actually disconnects), then reconnect. Check no false success, stale controls cannot successfully change the device, visible failure/disconnection feedback, recovery without reload if supported. Separately disconnect power/network of the light in LAN-only mode, allow status polling, verify unavailable UI and recover. Do not interrupt HA host or router. No commands during electrical handling.

## Q3 — failed commands
Use an isolated browser-side mock of callWS or a controlled unreachable-device test; reject one light command, one scene save and one deletion of a disposable scene. Verify clear error, pending cleared, draft retained on save failure, no false deletion/success, retry after restoring transport. Do not mutate actual stored scenes during simulated failures. Automated API tests cover permission guards and rejection propagation; these do not prove DOM feedback.

## Q4 — compatibility
Use mocked WebSocket responses or a separate HA test instance for unknown command/missing backend, unsupported API version, no compatible device/storage, legacy API v1 without OEM profile. No downgrade of the accepted production backend. Check graceful message, no unsupported OEM request, no write on failure. Legacy integration live behavior is not established by mocks alone.

## Q5 — eight-colour physical playback
Create a temporary eight-block scene with visibly distinct colours including black, jump and slow speed (e.g. H 0/30/60/120/180/240/300 at S/V 100%, plus black V=0); confirm warning if shown, save, activate, watch at least two cycles and count all eight in order. Device DP25 readback already verified previously; no need to repeat unless output differs. Delete temporary scene and restore original light state.

## Q6 — optical save isolation
While a stable visible light state is active, create or edit a disposable scene with strongly different colors, save without activating, observe no physical change during/after save, then explicitly activate to verify contrast. Delete disposable scene and restore original state. This is the remaining optical check, not a repeat of general storage regression.

## Exit criteria
Record each live or simulated check with evidence type, pass/fail/not applicable and reason. Fix only reproducible defects after explicit scope approval. No merge or release. E2c.8 separately handles packaging, reproducibility, build identification and release approval.
