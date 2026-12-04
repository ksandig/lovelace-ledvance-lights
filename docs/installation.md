# Installation, updates, migration and recovery

This guide describes candidate 0.1.1 and published 0.1.0. See GitHub Releases for availability. Official HACS installation passed H01–H20 on HA 2026.12.0. Manual migration from Prototype 017 and code/resource rollback/reinstallation passed on the reference installation. See [practical acceptance](e2c8e-practical-acceptance.md). Clean installation and full backup restore remain unverified.

## Prerequisites and backup

Install and configure [hass-ledvance](https://github.com/ksandig/hass-ledvance) first. Use a compatible accessible light and scene API v1; the backend 0.5.0 or 0.5.1 is recommended for the full feature set. See [compatibility](compatibility.md).

Before updates or migration, make a recoverable HA backup including dashboards, resources, custom components and backend storage. Retain the old JavaScript file, exact resource URL/type, dashboard card YAML and previous backend/card versions or build revisions. Keep copies outside the HA host. The card does not store user scenes independently; they reside in the backend. See the [backend installation guide](https://github.com/ksandig/hass-ledvance/blob/faca748a8fb47f5baa20d67a087533b979993627/docs/installation.md).

## HACS installation (after publication)

1. Open HACS → Custom repositories. Add https://github.com/ksandig/lovelace-ledvance-lights as Dashboard (plugin).
2. Download the chosen published version. The installed asset must be lovelace-ledvance-lights.js.
3. Check dashboard resources (Settings → Dashboards → Resources; enable advanced mode if necessary). HACS or Marketplace may register the resource automatically. Preserve exactly one manager-selected JavaScript module URL. Both /hacsfiles/lovelace-ledvance-lights/lovelace-ledvance-lights.js and /local/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js are possible; the latter was observed on Marketplace with HA 2026.12.0. Do not add a duplicate if one exists. For YAML-managed resources, update the corresponding YAML configuration instead of creating a second registration.
4. Reload the frontend, then add the card through the visual editor or YAML:

```yaml
type: custom:ledvance-lights-card
entity: light.your_light
name: LEDVANCE
```

See [card configuration](card-configuration.md). Check the registered build in the browser developer console and perform the verification below. Do not interpret a GitHub Actions artifact as a published HACS release.

## Manual installation / candidate test

Download the approved frontend-release-candidate artifact from its GitHub Actions run. Extract the outer ZIP to a staging directory. Verify source-revision.txt against the approved commit and SHA256SUMS against the JavaScript file (on Linux, run sha256sum -c SHA256SUMS in the extracted directory). The checksum proves integrity against the expected value, not trust in an unknown publisher.

Copy only lovelace-ledvance-lights.js to /config/www/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js (create the directories if needed; adapt /config to your installation). Preserve the existing resource URL for a managed candidate test; for a new manual registration use /local/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js as a JavaScript module, exactly once. Do not register /hacsfiles and /local variants simultaneously. Do not manually overwrite a HACS-managed file except as part of a deliberate, backed-up test migration. A new www directory may require an HA restart before it is served. Reload the browser and verify the build. Do not copy TypeScript sources or the ZIP itself as a resource.

## Regular update

Back up and read the target changelogs. Check backend compatibility and update the backend first if required. For a managed installation, use HACS to download the selected published card update. For a manual installation, replace the JS with the verified target bundle after retaining the previous file. Keep the existing resource registration and card type. Reload the browser/app; if cached, follow the [cache troubleshooting procedure](troubleshooting.md#stale-build-after-manual-replacement). Verify the build revision rather than assuming a changed version number identifies a new build.

## Migration from the development prototype

The previous manual path was /config/www/lovelace-ledvance-lights.js, registered as /local/lovelace-ledvance-lights.js (possibly with a cache-busting query string).

1. Back up the old JS and resource registration, and record the current dashboard YAML. Close any unsaved scene drafts.
2. Stage the new bundle in the community directory, either manually for candidate testing or through HACS after publication. If HACS registers a new resource automatically, inspect the resources before reloading the dashboard.
3. Remove or replace the old resource registration so only one LEDVANCE card module remains. Use /local/community/lovelace-ledvance-lights/lovelace-ledvance-lights.js for a new manual registration, or preserve the manager-selected URL for managed installations. Retain the old file as an unregistered rollback copy until verification succeeds.
4. Fully reload the browser/app to discard old custom-element registrations. Verify the expected build in the console.
5. Keep existing card YAML and entity IDs unchanged. Perform the checks below. Only after successful verification remove the obsolete unregistered file, keeping an external backup.

Do not attempt to load old and new builds in the same page. Both register the same custom-element name. Avoid duplicate resources across UI and YAML configuration. Do not delete the backend config entry or scenes to migrate a frontend resource.

## Verification after installation or update

- Exactly one matching module resource and expected console build revision; no new relevant browser errors.
- Existing dashboard cards and entity assignments unchanged.
- Light state, power, white and colour controls work where supported; verify actual device response using safe test commands.
- Scene list and appropriate OEM/Tuya/user filters available; read-only users cannot write.
- Existing scenes remain available. On a disposable test scene, save without activation, then explicitly activate and remove the test scene if authorized.
- Restore the previous light state after tests. Do not change production automations just to test the card.

## Rollback

Restore the previous compatible bundle and resource registration (use HACS to select a previous published version if available, otherwise restore the saved manual bundle). Remove any replacement registration before reloading. Fully reload the browser/app and verify the previous build and dashboard configuration. If the backend was also changed, follow its separate rollback guide and check compatibility. Restoring only the card does not undo scene changes already saved in the backend. Restore HA backups through supported HA procedures only if necessary; backup restoration can revert unrelated subsequent changes.

## Uninstall

Back up if you may reinstall. Remove card instances from dashboards or retain their YAML externally. Remove the corresponding resource registration (UI or YAML), then remove the HACS download/repository as appropriate, or delete the manually installed JS. Check whether HACS already removed the resource before removing it yourself. Reload the frontend. Removing the card does not delete backend scenes, entities, credentials or integration configuration. Uninstall the backend separately only if intended.

See [troubleshooting](troubleshooting.md).

## Marketplace and My Home Assistant

[Open in Home Assistant](https://my.home-assistant.io/redirect/hacs_repository/?owner=ksandig&repository=lovelace-ledvance-lights&category=plugin). Until central catalog admission, add the repository as a custom repository. Catalog admission is not yet confirmed. Existing installations must retain their configuration and a single resource registration. See [publication acceptance](e2c8f-publication-acceptance.md).

The 0.1.1 candidate has no intended functional changes; use published 0.1.0 until the new release is separately approved and published. Candidate installation and post-publication HACS update are distinct checks.

For manual candidate replacement, inspect any adjacent .js.gz file: back it up and remove or regenerate it from the verified JS if stale. Preserve the original registration and use a unique version/revision query parameter when necessary, editing the existing resource only. Keep checksum/revision files in staging, not the web directory. Verify the console build. Restore any compressed companion file together with the prior JS during rollback.
