import {describe,it,expect,vi} from "vitest";
import {selectableDevices,canWrite,CommandGate,lightCommand,type Device,type SceneList,type Hass} from "../src/api";
const device={entity_id:"light.test",available:true,can_control:true} as Device;
const library={can_control:true} as SceneList;
describe("setup and command guards",()=>{
  it("only lists compatible light entities",()=>expect(selectableDevices([device,{entity_id:null} as Device,{entity_id:"switch.test"} as Device])).toEqual([device]));
  it("requires available device and positive permissions",()=>{
    expect(canWrite(device,library,{state:"on"})).toBe(true);
    expect(canWrite(device,library,{state:"unavailable"})).toBe(false);
    expect(canWrite({...device,can_control:false},library,{state:"on"})).toBe(false);
    expect(canWrite(device,{...library,can_control:false},{state:"on"})).toBe(false);
  });
  it("prevents overlapping commands and releases gate after completion",async()=>{
    const gate=new CommandGate();let finish!:()=>void;
    const first=gate.run(true,()=>new Promise<void>(r=>{finish=r;}));
    await expect(gate.run(true,async()=>{})).rejects.toThrow("pending");
    finish();await first;expect(gate.busy).toBe(false);
  });
  it("does not execute denied actions and releases after failure",async()=>{
    const gate=new CommandGate();const action=vi.fn();
    await expect(gate.run(false,action)).rejects.toThrow();expect(action).not.toHaveBeenCalled();
    await expect(gate.run(true,async()=>{throw Error("failure")})).rejects.toThrow();
    expect(gate.busy).toBe(false);
  });
  it("targets only the selected entity through HA",async()=>{
    const callWS=vi.fn().mockResolvedValue({});
    await lightCommand({states:{},callWS} as Hass,device,"turn_on",{brightness:100});
    expect(callWS).toHaveBeenCalledWith({type:"call_service",domain:"light",service:"turn_on",service_data:{brightness:100},target:{entity_id:"light.test"}});
    await expect(lightCommand({states:{},callWS} as Hass,{...device,can_control:false},"turn_off")).rejects.toThrow();
    expect(callWS).toHaveBeenCalledTimes(1);
  });
});
