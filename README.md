# Lovelace LEDVANCE Lights

Independent Home Assistant custom card for [hass-ledvance](https://github.com/ksandig/hass-ledvance) 0.4.0 or later (scene API v1). Early development; not yet a HACS release.

## Development prototype
Requires Node.js 22. Run npm install, npm test and npm run build. CI uploads the built JS as an artifact. Dependency lockfile and reproducible npm ci are required before release.

For an isolated test dashboard, copy the built dist/lovelace-ledvance-lights.js into /config/www/ and register /local/lovelace-ledvance-lights.js as a JavaScript module resource. Example:

```yaml
type: custom:ledvance-lights-card
entity: light.your_light
name: LEDVANCE
```

The foundation is read-only: it discovers compatible accessible devices and shows scene names and the HA entity state. No commands, cloud refresh or scene mutations are performed. Use the visual card editor to choose a compatible light and optional display name, or configure YAML directly. Manual refresh reloads the scene list; a local WebSocket refresh runs every 30 seconds while the document is visible. HA entity changes update the displayed state. No control buttons yet. No direct Tuya connection, credentials or independent backend. Remove the resource and test card to uninstall the prototype.

## Design
Theme-aware responsive controls, circular HS wheel and circular preset buttons, gradient slider tracks, white temperature orange to blue-white, animated scene tiles, Basic and Advanced scene editor (HSV field and exact numeric controls). No application-specific sauna timer. Preview is illustrative, not a firmware simulation. Accessibility, reduced motion, command throttling, duplicate-submit prevention and explicit permission checks are required.

See ROADMAP.md. MIT license.
