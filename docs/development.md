# Frontend development

This guide targets version 0.1.0. The package version identifies development builds as well; consult GitHub Releases for publication status. Work on a feature branch and obtain separate approval before merging, tagging or publishing.

## Architecture

The card is implemented in TypeScript with Lit custom elements, built by Vite as a single ES module. It runs in the Home Assistant frontend and uses the companion hass-ledvance backend through Home Assistant WebSocket calls. It does not store device credentials, implement a device transport or independently persist user scenes.

| Source module | Responsibility |
| --- | --- |
| ledvance-card.ts | Root card, configuration, state refresh, command orchestration and scene draft lifecycle |
| card-editor.ts | Visual entity selector and optional name |
| api.ts | API-v1 discovery/list/codec calls, service commands, capability and permission gates |
| light-model.ts, light-controls.ts | Native light controls, reported stored attributes, mode restoration and local previews |
| scene-grid.ts, scene-tile.ts | Library filters, management dialog, scene activation events and preview rendering |
| scene-preview.ts, scene-label.ts | Pure preview models, transition/source classification and localized labels |
| scene-draft.ts | Shared draft, block operations, copy semantics and stale-edit checks |
| scene-editor.ts, scene-editor-model.ts | Basic editor, per-block HSV, global speed/transition and gesture handling |
| advanced-scene-editor.ts, advanced-model.ts | Exact fields, independent timing and white channels, numeric validation and gestures |
| payload-panel.ts, payload-model.ts | DP25 wire preview, copy, explicit validation and checked import |
| localize.ts, slider-styles.ts | German/English UI strings and shared slider styles |

### Integration boundaries

The card requires scene API v1. Only request OEM options when discovery advertises the supported profile. Keep older list requests free of unknown keys. Use native HA light services for device control and hass_ledvance scene services for persisted library mutations; backend authorization and validation remain authoritative.

Keep draft operations separate from device activation. Preserve untouched exact fields and longer valid payloads. Both editors cap manual additions at eight blocks; only DP25 import above eight produces the count warning. Do not remove unrelated validation issues. Maintain explicit confirmation for mixed-value normalization, destructive actions and discard. Retain stale-response rejection, duplicate-submit protection, command gating and conflict checks. Preview animations and slider gestures must not send implicit device commands. Respect visibility, reduced motion and component cleanup.

See [card configuration](card-configuration.md), [scene editor](scene-editor.md), [compatibility](compatibility.md), [F13](f13-colour-block-warning.md) and [practical acceptance](acceptance-e2c7.md).

## Local build and tests

Use a clean Git checkout and the CI toolchain: Node.js 22.14.0, npm 10.9.2, Ubuntu 24.04 reference runner. If using nvm, run nvm use with the repository .nvmrc. Verify both versions before installing.

```sh
node --version
npm --version
npm ci --no-audit --no-fund
npm test
npm run build
node scripts/check-package.mjs
git diff --exit-code -- package-lock.json
```

npm test runs Vitest; npm run build runs TypeScript type checking and Vite. The output is dist/lovelace-ledvance-lights.js. The version-3 package-lock.json is npm-generated; use npm ci for normal development and CI. Update dependencies and lockfile intentionally together, review changes and rerun tests, package checks and reproducibility.

The package validator checks the HACS filename, exactly one output file, valid JavaScript syntax, embedded version and full Git revision, card element registration marker, absence of external imports/re-exports/dynamic imports and source map references, and license text for the project and locked production dependency tree. It prints the SHA-256 digest. It does not replace browser or device tests.

## Build identity and licenses

vite.config.ts embeds the package.json version and git rev-parse HEAD; first card registration logs the identity in the browser console. No generated timestamps are embedded. A source archive without Git metadata may build with revision unknown, but cannot pass the official package validator. A dirty checkout can share a commit identifier with different contents; only clean approved checkouts are valid candidates.

The sole installed JS includes the complete project license and production dependency license texts, even for production-tree packages not bundled. The exact upstream license for @lit-labs/ssr-dom-shim 1.6.0 is retained under licenses/ because npm omits it. The fallback is restricted to that exact package/version; other missing licenses fail the build or validator. Review provenance and licenses whenever changing dependencies.

## CI workflows

| Workflow | Purpose | Trigger |
| --- | --- | --- |
| [ci.yml](../.github/workflows/ci.yml) | Toolchain, clean install, tests, build, package validator and unchanged lockfile | PR, main push |
| [reproducibility.yml](../.github/workflows/reproducibility.yml) | Two independent builds, checksum and bytewise comparison | PR targeting main, main push |
| [release-candidate.yml](../.github/workflows/release-candidate.yml) | Two tested and package-validated builds, verified candidate artifact | PR targeting main, manual dispatch |
| [hacs.yaml](../.github/workflows/hacs.yaml) | Official HACS plugin validation | PR, main push |

All four declare contents: read. Regular PR CI can build the synthetic merge commit, whereas reproducibility and candidate workflows explicitly check out the PR head SHA (or event SHA otherwise). Compare hashes only for identical source revisions and toolchains. A documentation-only commit changes the embedded revision and can therefore change the JS checksum.

## Candidate generation and verification

Use the candidate workflow for the approved source revision. Manual dispatch is available where GitHub exposes the workflow; an open PR targeting main also triggers it. Both runners independently install dependencies, run the full tests and package validator, verify the lockfile and embedded revision, and calculate the JS SHA-256. The compare job checks revision, checksums and bytewise equality, then uploads frontend-release-candidate containing:

- lovelace-ledvance-lights.js
- SHA256SUMS
- source-revision.txt

Download the artifact from its Actions run. Check the revision against the approved commit and independently run sha256sum -c SHA256SUMS from the extracted directory. Verify the embedded build identity. The outer GitHub artifact ZIP is not the installed file; reproducibility refers to the JS payload, not ZIP metadata or every future runner image. Artifacts expire. Do not commit generated JS or publish a release as part of this workflow.

Before first publication the official HACS check failed because no matching published JS asset existed and no generated JS was tracked in root/dist. Recheck after publication; do not disable this gate. See [packaging acceptance](e2c8c-packaging-acceptance.md) and [reproducible build evidence](e2c8b-reproducible-build.md).

## Practical testing and contribution

Use the [manual installation guide](installation.md) for controlled testing. Keep exactly one registered module resource and verify the console revision before testing. Test native HA behavior, permissions, missing API/device state, failed commands, scene editing and preservation of physical light state on save. Simulated legacy/failure cases do not constitute live validation of older installed backends. Preserve accessibility, responsive layout and reduced-motion behavior.

Keep changes focused, add relevant regression tests and update documentation. Never commit credentials, private device identifiers, private logs, HA storage or raw APK/research data. Redact examples and screenshots. See [changelog](../CHANGELOG.md) and [roadmap](../ROADMAP.md).

Regenerate final candidates from the approved versioned source after documentation changes. Practical migration/rollback and explicit publication approval remain separate gates. Publish backend first, then frontend only after authorization.
