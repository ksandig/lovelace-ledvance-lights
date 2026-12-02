# E2c
- E2c.0: approved design.
- E2c.1: completed; CI and live HA read-only prototype accepted (13/13, 2026-12-01).
- E2c.2: visual setup and state synchronization accepted (13/13, 2026-12-01). Restricted access and disconnect scenarios remain for QA.
- E2c.3: power, white and colour controls; circular presets, integrated gradient tracks, Sections getGridOptions and responsive layout. Native effect selection; animated tiles follow in E2c.4. Prototype 004 live acceptance: 22/23; colour preview at low brightness and transient layout shifts require polish.
- E2c.3a: brightness-independent colour/white previews, state-aware lamp icon, network mode in header, stable pending/refresh layout, compact mode buttons; Prototype 005 live recheck passed (20/20); E2c.3 colour preview criterion resolved. Minor follow-up: dim preview swatches when controls are disabled, matching existing controls; visual recheck pending.
- E2c.4: responsive scene tiles with decoded static palettes and illustrative jump/fade animations; all/static/dynamic/user filters; native activation; visible active indicator; pause/resume, viewport visibility, document visibility and reduced motion. Prototype 006 live feedback: full-tile temporal animation too busy; disabled-preview CSS did not take effect.
- E2c.4a: approved spatial gradient animation, 10–24 s seamless cycles, no separate palette strip; fix Lit disabled attribute reflection. Prototype 007 CI passed and live acceptance 19/19, including network mode changes.
- E2c.5: Basic scene editor, shared lossless draft, explicit global normalization, create/copy/edit/delete with backend validation and permissions. Prototype 008 CI passed; UI acceptance deferred in favour of a less cluttered management workflow.
- E2c.5a: central plus/minus management dialog, independent template selection, copy OEM/user, edit/delete user only, save/cancel header icons and dirty-draft confirmation. Prototype 009 CI passed; live acceptance 50/68, with 16 checks outstanding. Duplicate payload identity fixed in backend 0.4.2 (197 tests, 24 subtests; live acceptance 22/23, remaining OEM catalog mismatch deferred).
- E2c.5c / Prototype 010: required scene name, shared gradient slider styles, eight-block authoring cap (OEM editor UI confirmed, device validation pending), repeated save/cancel actions at editor footer instead of dashboard-dependent sticky positioning. CI and live acceptance pending. OEM scene handling deferred.
- E2c.5b: flag templates as a separate category; design and implementation pending.
- E2c.6: Advanced HSV field, exact block values, import/export and server validation.
- E2c.7: browser, mobile, light/dark theme, non-admin and failure tests.
- E2c.8: reproducible build, HACS packaging, real HA acceptance and explicit release approval.

Backend 0.4.1 released and HACS installation accepted (7/7); E2c.3 consumes independent stored light attributes. Backend 0.4.2 fixes duplicate-payload identity. Keep backend unchanged for subsequent frontend milestones; use native HA light services and hass_ledvance scene services. No credentials in the card. Do not copy private device identifiers or logs into the repository.
