# Scene editor

Open **Manage scenes** (the cog in the scene library). Select a scene/template or start from scratch. The active effect is preselected when available. Choose New scene, Copy, Edit or Delete scene as appropriate. Only valid scenes can be copied or edited; only user scenes can be edited or deleted. OEM and Tuya templates remain unchanged when copied.

The Basic editor is the default. Select **Use Advanced Editor** in the management dialog before opening a draft to use the Advanced editor. This choice resets when the dialog is reopened; there is no in-draft mode switch.

## Basic editor

Expand a colour block to edit its individual hue, saturation and brightness, including fully dark blocks. The first block opens by default. Add, remove or reorder blocks as needed (at least one block must remain).

Speed and transition are global controls. Speed sets both timing bytes for all blocks; transition sets static, jump or fade across the draft. Changing mixed values requires confirmation. Untouched precise values, the header and hidden white channels are preserved. Editing previews are local; no light commands are sent. Editor swatches show nonzero RGB chromaticity at full display brightness. A block with zero RGB value and no active white channel is rendered black; white-only blocks retain their temperature preview. Scene tiles reflect output-dependent colours.

## Advanced editor

Use collapsible blocks and exact integer inputs for the scene header, timing A, timing B, transition, hue, saturation, value, white brightness and raw white temperature. Timing A and B are independent. Transition is selected per block. Seven numeric block fields have synchronized sliders; the header is numeric only. The saturation/value field changes only the selected block's S/V; hue is independent. White channels are initially collapsed and can be opened without changing their values.

Invalid numeric input prevents saving and structural edits until corrected. Slider and pointer previews are local and commit on release/change; cancelled gestures discard previews. Backend semantic validation remains authoritative, including timing restrictions and warnings.

## DP25 tools (Advanced)

Open the initially collapsed DP25-Payload panel. The read-only hexadecimal preview consists of one header byte followed by ordered 13-byte blocks. It shows the draft payload, not a guarantee of validity.

- Copy payload exports canonical lowercase hex; if clipboard access fails, select and copy manually.
- Validate checks the committed draft through the backend decode API.
- Paste hexadecimal into Import DP25 (uppercase and whitespace accepted), then Validate. Malformed or authoring-invalid data cannot be applied. The card verifies that the backend response matches the payload.
- Apply to draft requires confirmation, including any warnings. It replaces only the header and blocks, retaining name and edit identity. Save separately to persist.

Uncommitted inputs block validation/import. Stale asynchronous results are ignored. Import does not activate the light or save anything.

## Colour-block count

| Blocks | Import count warning | Draft validation/save count warning | Manual addition |
| --- | --- | --- | --- |
| 1–7 | No | No | Available |
| 8 | No | No | Disabled |
| 9 or more | Yes | No | Disabled |

Both editors limit manual additions to eight blocks. Longer existing or valid imported scenes retain all blocks in order. Other backend errors and warnings remain effective. Eight blocks were verified on the reference Neonflex in LAN-only mode; this is not a universal firmware limit. See [F13 report](f13-colour-block-warning.md).

## Saving and permissions

Enter a nonblank name and use Save scene. Modified payloads are validated by the backend; rename-only updates omit the payload. Save does not activate the light. Cancel discards the draft, with confirmation for unsaved changes. Delete requires confirmation.

User scenes are shared across lights in a configuration entry, not private to a card or device. Management requires backend permission. The card checks for stale edits before saving; the API does not provide atomic compare-and-swap. If a conflict occurs, cancel and reopen the scene. The backend remains responsible for authorization and persistence.

See [card configuration](card-configuration.md) and [compatibility](compatibility.md).

See the [screenshot gallery](images/README.md) for the Basic editor and two Advanced editor captures, including DP25 tools (all eight original PNG assets uploaded and verified).
