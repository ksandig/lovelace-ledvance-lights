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
});
