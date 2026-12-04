# Lovelace LEDVANCE Lights

<!-- ha-marketplace:exclude-start -->

[![Frontend CI](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/ci.yml)
[![Reproducible build](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/reproducibility.yml/badge.svg?branch=main)](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/reproducibility.yml)
[![Release candidate](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/release-candidate.yml/badge.svg?branch=main)](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/release-candidate.yml)
[![HACS Validation](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/hacs.yaml/badge.svg?branch=main)](https://github.com/ksandig/lovelace-ledvance-lights/actions/workflows/hacs.yaml)

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=ksandig&repository=lovelace-ledvance-lights&category=plugin)

<!-- ha-marketplace:exclude-end -->

A Home Assistant custom dashboard card for compatible lights provided by [hass-ledvance](https://github.com/ksandig/hass-ledvance). Control lights, browse native scenes and create your own effects without a separate device connection.

> This documentation describes Marketplace preparation version 0.1.1, based on published 0.1.0. See [GitHub Releases](https://github.com/ksandig/lovelace-ledvance-lights/releases) for available versions. Manual candidate migration, rollback and HA 2026.12.0 upgrade acceptance passed; official HACS validation and managed installation passed for 0.1.0 on the reference installation. Catalog admission is a separate step.

## Screenshots

| White mode | Scene library |
| :---: | :---: |
| <img src="docs/images/01-white-mode.png" width="300" alt="White light controls"> | <img src="docs/images/03-scene-library.png" width="300" alt="Scene library"> |

| Basic editor | Advanced editor |
| :---: | :---: |
| <img src="docs/images/05-scene-editor.png" width="300" alt="Basic scene editor"> | <img src="docs/images/06-advanced-editor-1.png" width="300" alt="Advanced scene editor"> |

[View the complete screenshot gallery](docs/images/README.md).

## Features

- Power, white temperature, colour and independent brightness controls.
- Native scene activation, seven library filters and illustrative animated previews.
- OEM library of 42 moods and 103 flags on the confirmed backend device profile.
- Basic editor with individual hue, saturation and brightness for each colour block.
- Advanced editor with exact DP25 parameters, validation, import and export.
- Persistent user scenes managed by the backend; saving does not activate a scene.
- German and English interface, theme-aware controls and reduced-motion support.
- Home Assistant permission-aware controls and scene management.

## Requirements

Use the companion integration with scene API v1 and a compatible accessible light. Backend 0.5.0 or 0.5.1 is recommended for the full feature set and requires Home Assistant 2025.8.0 or later. Legacy API-v1 compatibility is intended for 0.4.1/0.4.2, but older installed releases have not been independently live-tested. OEM scenes require the new backend and supported device profile.

See [compatibility and limitations](docs/compatibility.md).

## Installation

Install the companion integration first. Use the Home Assistant Marketplace or HACS (custom repository until catalog admission). Back up your HA configuration before migration or updates. See the [installation and migration guide](docs/installation.md).

<!-- ha-marketplace:exclude-start -->

The HACS procedure requires a published release containing `lovelace-ledvance-lights.js`.

1. Install and configure [hass-ledvance](https://github.com/ksandig/hass-ledvance) first.
2. In HACS, open Custom repositories and add `https://github.com/ksandig/lovelace-ledvance-lights` as a **Dashboard** (plugin) repository.
3. Install a published version and verify that the JavaScript module resource is registered exactly once. Preserve the manager-selected URL: `/hacsfiles/…` or `/local/community/…`.
4. Reload the browser and add the card to a dashboard.

For manual installation, use the JavaScript from the selected compatible GitHub Release, not source TypeScript. Copy it to `/config/www/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js` and register `/local/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js` as a JavaScript module. <!-- ha-marketplace:exclude-end -->

Keep the existing manager-selected resource URL; do not register both resource URLs. Verify the loaded build and follow the [cache troubleshooting guide](docs/troubleshooting.md) if it is stale. Existing prototype installations should retain their card configuration while replacing the old resource; see the [installation and migration guide](docs/installation.md). Manual migration from Prototype 017 and rollback/reinstallation passed on the reference installation. See [practical acceptance](docs/e2c8e-practical-acceptance.md).

## Add a card

Use the visual card editor to select a compatible light and optionally set its display name, or configure YAML:

```yaml
type: custom:ledvance-lights-card
entity: light.your_light
name: LEDVANCE
```

See [card configuration and operation](docs/card-configuration.md).

## Scene library and editors

Choose Scenes to browse All, Static, Dynamic, My scenes, Tuya, OEM scenes and Flags. Selecting a valid scene tile activates its native HA effect. Use the management cog to create, copy, edit or delete user scenes, subject to permissions. Manufacturer templates are copy-only.

The Basic editor provides per-block HSV controls and global speed and transition. Choose Advanced before opening a draft to edit exact timing, header and white-channel values or use DP25 tools. Manual additions stop at eight total blocks; longer valid imported or existing scenes are preserved.

See [scene editor](docs/scene-editor.md).

## Documentation

- [Installation, updates, migration and recovery](docs/installation.md)
- [Troubleshooting](docs/troubleshooting.md)
- [Card configuration and operation](docs/card-configuration.md)
- [Scene editor](docs/scene-editor.md)
- [Compatibility and limitations](docs/compatibility.md)
- [Practical acceptance](docs/acceptance-e2c7.md)
- [Changelog](CHANGELOG.md)
- [Roadmap](ROADMAP.md)
- [Publication and HACS acceptance](docs/e2c8f-publication-acceptance.md)
- [Marketplace readiness](docs/e2c9-marketplace-readiness.md)
- [Marketplace release candidate](docs/e2c9b5-release-candidate.md)
- [Packaging acceptance](docs/e2c8c-packaging-acceptance.md)

See the [screenshot gallery](docs/images/README.md) for the eight inspected original captures (all eight PNGs uploaded and Git blob IDs verified), the [practical acceptance report](docs/e2c8e-practical-acceptance.md) and [HA upgrade acceptance](docs/e2c8e-ha-upgrade.md) and [final candidate acceptance](docs/e2c8e-final-candidate-acceptance.md).

<!-- ha-marketplace:exclude-start -->

## Development

See the [developer guide](docs/development.md) for architecture, pinned toolchain, local build and tests, CI, reproducible packaging and candidate verification. Candidate artifacts are not published releases.

<!-- ha-marketplace:exclude-end -->

## License and support

MIT — [LICENSE](LICENSE). Independent project; not affiliated with LEDVANCE or Tuya. Report issues via [GitHub](https://github.com/ksandig/lovelace-ledvance-lights/issues) with card build, backend and HA versions, and redacted relevant errors.
