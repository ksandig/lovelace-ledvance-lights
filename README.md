# Lovelace LEDVANCE Lights

Independent Home Assistant custom card for [hass-ledvance](https://github.com/ksandig/hass-ledvance) 0.4.1 or later (scene API v1). Early development; not yet a HACS release.

## Development prototype
Requires Node.js 22. Run npm install, npm test and npm run build. CI uploads the built JS as an artifact. Dependency lockfile and reproducible npm ci are required before release.

For an isolated test dashboard, copy the built dist/lovelace-ledvance-lights.js into /config/www/ and register /local/lovelace-ledvance-lights.js as a JavaScript module resource. Example:

```yaml
type: custom:ledvance-lights-card
entity: light.your_light
name: LEDVANCE
```

The development card discovers compatible accessible devices and shows scene names and HA entity state. E2c.3 adds native HA power, white/colour controls and effect selection; no cloud refresh or scene mutations are performed. Use the visual card editor to choose a compatible light and optional display name, or configure YAML directly. Manual refresh reloads the scene list; a local WebSocket refresh runs every 30 seconds while the document is visible. HA entity changes update the displayed state. Controls commit slider and wheel changes on release, using native HA light services. Scene brightness is not exposed. Mode selection preserves stored brightness by omitting brightness from mode-change commands. The card reads independent stored settings from backend 0.4.1 (`brightness_white`, `brightness_colour`, `stored_color_temp_kelvin`, `stored_hs_color`, `work_mode`). Missing or invalid settings disable affected controls; no fallback colour or temperature is sent. Mode selection restores stored colour or temperature without overwriting brightness. Sections layout supports automatic height and a minimum width of six grid columns. No direct Tuya connection, credentials or independent backend. Remove the resource and test card to uninstall the prototype.

## Scene previews (E2c.4)

Scene tiles use decoded DP25 blocks from the versioned HA API, not a hardcoded catalog. All/static/dynamic/user filters are derived from transition codes and source; user scenes can also be static or dynamic. Static tiles show their palette. Dynamic tiles with multiple distinct colours show a gently scrolling, seamless spatial gradient (10–24 seconds per cycle), rather than flashing the entire tile or simulating temporal transitions. Single-colour dynamic effects retain a static palette. Timing A controls relative preview speed; timing B is not interpreted. Jump and fade share the same calm visual representation; actual scene payloads and activation remain unchanged. White channel previews use the reference integration's temperature range, and mixed RGB/white channels are not optically simulated. Invalid scenes cannot be activated. The pause button, offscreen and hidden-document handling, and OS reduced-motion preference stop preview animations; the gradient remains visible without motion. Animations never send device commands. Clicking a valid tile uses the existing native HA effect service. Scene editing follows in E2c.5/6.

## Basic scene editor (E2c.5)

Open the central plus/minus scene management dialog to create a scene from scratch, copy a valid manufacturer or user scene, or edit/delete a user scene. Choosing a template does not activate the light. The currently active effect is preselected when available. Save and cancel are icon buttons in the editor header and footer; a nonblank name is marked as required; discarding a changed draft requires confirmation. The draft retains the header and all eight block fields. Global controls explicitly normalize the selected field; mixed values require confirmation. Speed edits set both timing fields. Per-block hue and ordering edits preserve other fields. New additions are limited to eight blocks in the basic UI, matching the observed OEM editor limit; existing longer drafts are retained. The backend still warns above six blocks until physical-device verification; this is not a universal firmware limit. Editor sliders share the light-control styles. All editor sliders show live values and chromaticity while dragging, with draft changes committed on change; mixed global values require confirmation at commit. Cancelled gestures or rejected normalization restore the draft. Brightness uses a neutral black-to-white track. Editor colour swatches and palette show full display brightness, retaining saturation and white temperature; zero-output RGB blocks show stored chromaticity in the editor, while scene tiles still show output-dependent colours. The backend validates modified payloads via its encode API; rename-only updates omit payload. Save does not activate a scene. Scene management is entry-wide, not device-private, and requires backend management permission. The editor checks for stale edits before saving; the current backend does not provide atomic compare-and-swap. Advanced controls and import/export follow separately.

## Design
Theme-aware responsive controls, circular HS wheel and circular preset buttons, gradient slider tracks, white temperature orange to blue-white, animated scene tiles, Basic and Advanced scene editor (HSV field and exact numeric controls). No application-specific sauna timer. Colour and white selection previews show the selected chromaticity at full display brightness, independently of the output brightness slider. The header uses the reported light state and network mode; scene output colour is not inferred. Transient commands and refreshes do not insert status rows. Preview is illustrative, not a firmware simulation. Accessibility, reduced motion, command throttling, duplicate-submit prevention and explicit permission checks are required.

See ROADMAP.md. MIT license.
