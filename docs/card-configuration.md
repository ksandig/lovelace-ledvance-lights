# Card configuration and operation

After installing the JavaScript module, edit a dashboard, add LEDVANCE Lights using the card picker, and select a compatible accessible light. The visual configuration editor offers a light selector, optional display name and Refresh button for device discovery.

Alternatively, configure YAML:

```yaml
type: custom:ledvance-lights-card
entity: light.your_light
name: LEDVANCE
```

| Key | Meaning |
| --- | --- |
| type | Required custom card type: custom:ledvance-lights-card |
| entity | The compatible HA light entity ID |
| name | Optional display name; defaults to the discovered device name |

The card supports one light per instance. Use additional card instances for other lights. In Sections dashboards the card supports automatic height and a minimum width of six grid columns.

## Light controls

The header shows the light name, reported state and operating mode (Hybrid, LAN-only or Cloud-only). The lamp icon is the power button. Select White, Colour or Scenes to access the corresponding controls.

White mode offers colour temperature and brightness; Colour mode offers hue, saturation and brightness. The card uses reported independent stored settings (brightness_white, brightness_colour, stored_color_temp_kelvin, stored_hs_color and work_mode). Changing mode restores the stored temperature or HS value without sending a brightness override. Missing or invalid stored settings disable the affected controls rather than sending invented values. Sliders and colour-wheel gestures commit on release/change; colour selection previews are independent of output brightness.

Selecting Scenes sends the native effect scene if the device is not already in scene mode. If it already reports scene mode, selection only opens the library, even when off. Music mode is distinct. Scene brightness is not exposed as a separate control. Actual restoration of the stored effect depends on the device.

## Scene library

Select a valid tile to activate its native HA effect. The library provides seven individually selectable filters: All, Static, Dynamic, My scenes, Tuya, OEM scenes and Flags. Static/dynamic classification depends on transition codes, independently of source. OEM entries require the advertised compatible backend profile. Tuya scenes are cached by the backend, not fetched directly by the card.

Flag previews show ordered equal-width colour segments, including repeated colours and black, without animation. Other dynamic multicolour previews use a gently scrolling spatial gradient, not a temporal simulation of the light. Timing A affects relative preview speed; timing B is not interpreted. White and mixed-channel previews are illustrative, not calibrated optical output. Pause previews with the toolbar button; offscreen, hidden-document and reduced-motion handling also stop animation. Preview animation never sends device commands.

Open the cog (Manage scenes) for the [scene editors](scene-editor.md) when management permission is available.

## Updates and permissions

The card reads the HA scene API and entity states, refreshing locally every 30 seconds while visible and on relevant state changes or completed operations. This is not a direct cloud polling interval. The visual configuration editor has a discovery refresh button; the main card has no manual refresh button.

Controls are disabled when required API data, permissions or device availability are missing. Read permission does not imply control permission; shared library editing additionally requires backend management permission. Commands are serialized and errors are shown without automatically retrying writes. Check the actual light state before retrying a failed command.

See [compatibility](compatibility.md).

See the [screenshot gallery](images/README.md) for the inspected white, colour, library, flag and dark-theme views (all eight original PNG assets uploaded and verified). The example library contains 203 scenes in LAN-only mode; the count depends on device and user library.
