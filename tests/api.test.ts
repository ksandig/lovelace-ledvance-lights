import { describe, expect, it, vi } from "vitest";
import { discover, listScenes, requireV1, type Hass, type Device } from "../src/api";
describe("API v1",()=>{
  it("rejects unknown API versions",()=>expect(()=>requireV1({version:2})).toThrow());
  it("accepts version 1",()=>expect(requireV1({version:1})).toEqual({version:1}));
  it("discovers through the authenticated HA connection",async()=>{
    const callWS=vi.fn().mockResolvedValue({version:1,devices:[]});
    expect(await discover({states:{},callWS} as Hass)).toEqual([]);
    expect(callWS).toHaveBeenCalledWith({type:"hass_ledvance/scenes/devices"});
  });
  it("rejects a malformed device list",async()=>{
    const callWS=vi.fn().mockResolvedValue({version:1});
    await expect(discover({states:{},callWS} as Hass)).rejects.toThrow();
  });
  it("scopes scene list to device and entry",async()=>{
    const callWS=vi.fn().mockResolvedValue({version:1,scenes:[]});
    await listScenes({states:{},callWS} as Hass,{entry_id:"entry",device_id:"device"} as Device);
    expect(callWS).toHaveBeenCalledWith({type:"hass_ledvance/scenes/list",entry_id:"entry",device_id:"device"});
  });
  it("requests OEM catalog only for advertised profile and localizes labels",async()=>{
    const callWS=vi.fn().mockResolvedValue({version:1,scenes:[]});
    const device={entry_id:"entry",device_id:"device",builtin_catalog_profile:"ledvance-standard-dp25-rgbw-v1"} as Device;
    await listScenes({states:{},language:"de-DE",callWS},device);
    expect(callWS).toHaveBeenLastCalledWith({type:"hass_ledvance/scenes/list",entry_id:"entry",device_id:"device",include_builtin:true,language:"de"});
    await listScenes({states:{},language:"fr",callWS},device);
    expect(callWS).toHaveBeenLastCalledWith({type:"hass_ledvance/scenes/list",entry_id:"entry",device_id:"device",include_builtin:true,language:"en"});
  });
  it("keeps the legacy request for unsupported profiles",async()=>{
    const callWS=vi.fn().mockResolvedValue({version:1,scenes:[]});
    await listScenes({states:{},language:"de",callWS},{entry_id:"entry",device_id:"device",builtin_catalog_profile:"unknown"} as Device);
    expect(callWS).toHaveBeenCalledWith({type:"hass_ledvance/scenes/list",entry_id:"entry",device_id:"device"});
  });
});
