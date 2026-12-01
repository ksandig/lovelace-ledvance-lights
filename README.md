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

## Design
Theme-aware responsive controls, circular HS wheel and circular preset buttons, gradient slider tracks, white temperature orange to blue-white, animated scene tiles, Basic and Advanced scene editor (HSV field and exact numeric controls). No application-specific sauna timer. Colour and white selection previews show the selected chromaticity at full display brightness, independently of the output brightness slider. The header uses the reported light state and network mode; scene output colour is not inferred. Transient commands and refreshes do not insert status rows. Preview is illustrative, not a firmware simulation. Accessibility, reduced motion, command throttling, duplicate-submit prevention and explicit permission checks are required.

See ROADMAP.md. MIT license.
