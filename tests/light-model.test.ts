import {describe,it,expect} from "vitest";
import {brightnessValue,modeOf,capabilities,hsFromPoint,hsColor,kelvinRange,storedHS,storedBrightness,storedKelvin,restoreMode,sceneModeCommand,powerAction,whitePreview,selectedColour,selectedWhite,lampColour,networkLabel} from "../src/light-model";
describe("light controls",()=>{
 it("maps brightness without sending zero",()=>{expect(brightnessValue(0)).toBe(3);expect(brightnessValue(100)).toBe(255);expect(brightnessValue(50)).toBe(128);});
 it("prioritizes actual effect over fallback color mode",()=>expect(modeOf({effect:"Wiese",color_mode:"hs"})).toBe("scene"));
 it("detects available modes",()=>expect(capabilities({supported_color_modes:["hs","color_temp"]})).toEqual({white:true,colour:true}));
 it("maps wheel angles and clamps saturation",()=>{expect(hsFromPoint(0,-1)).toEqual([0,100]);expect(hsFromPoint(1,0)).toEqual([90,100]);expect(hsFromPoint(0,2)).toEqual([180,100]);});
 it("converts HSV primaries",()=>{expect(hsColor(120,100)).toBe("rgb(0,255,0)");expect(hsColor(300,100)).toBe("rgb(255,0,255)");});
 it("uses reported temperature limits",()=>expect(kelvinRange({min_color_temp_kelvin:2200,max_color_temp_kelvin:7000})).toEqual([2200,7000]));
});

describe("backend 0.4.1 stored settings",()=>{
 const a={work_mode:"scene",color_mode:"hs",brightness:255,brightness_white:89,brightness_colour:204,stored_color_temp_kelvin:3000,stored_hs_color:[120,100],min_color_temp_kelvin:2700,max_color_temp_kelvin:6500};
 it("uses reported mode before HA fallback",()=>{expect(modeOf(a)).toBe("scene");expect(modeOf({...a,work_mode:"white",effect:"Wiese"})).toBe("white");expect(modeOf({...a,work_mode:"music"})).toBe("scene");});
 it("reads each mode independently",()=>{expect(storedBrightness(a,"white")).toBe(89);expect(storedBrightness(a,"colour")).toBe(204);});
 it("restores settings without brightness",()=>{expect(restoreMode(a,"white")).toEqual({color_temp_kelvin:3000});expect(restoreMode(a,"colour")).toEqual({hs_color:[120,100]});});
 it("never substitutes missing active values",()=>{expect(restoreMode({hs_color:[0,100]},"colour")).toBeUndefined();expect(restoreMode({color_temp_kelvin:4000},"white")).toBeUndefined();expect(storedBrightness({brightness:255},"white")).toBeUndefined();});
 it("rejects invalid reported values",()=>{expect(storedHS({stored_hs_color:[-1,100]})).toBeUndefined();expect(storedHS({stored_hs_color:[120,101]})).toBeUndefined();expect(storedBrightness({brightness_colour:256},"colour")).toBeUndefined();expect(storedKelvin({...a,stored_color_temp_kelvin:9999})).toBeUndefined();});
 it("normalizes 360 degrees to red",()=>expect(storedHS({stored_hs_color:[360,100]})).toEqual([0,100]));
});

describe("white preview",()=>{
 it("tracks temperature and brightness",()=>{
   expect(whitePreview(2700,100)).not.toBe(whitePreview(6500,100));
   expect(whitePreview(3000,0)).toBe("rgb(0,0,0)");
   expect(whitePreview(3000,35)).not.toBe(whitePreview(3000,80));
 });
});

describe("UI polish",()=>{
 it("shows selected colour at full value even at 5 percent output",()=>{expect(selectedColour(341,100)).toBe("rgb(255,0,81)");expect(lampColour({stored_hs_color:[341,100],brightness_colour:13},"colour",true)).toBe(selectedColour(341,100));});
 it("shows selected white independent of brightness",()=>{expect(lampColour({stored_color_temp_kelvin:3000,brightness_white:1},"white",true)).toBe(selectedWhite(3000));});
 it("does not imply a live scene colour or an illuminated off state",()=>{expect(lampColour({stored_hs_color:[120,100]},"colour",false)).toBeUndefined();expect(lampColour({stored_hs_color:[120,100]},"scene",true)).toBeUndefined();});
 it("formats network modes without raw API identifiers",()=>{expect(networkLabel("lan_only")).toBe("LAN-only");expect(networkLabel("cloud_only")).toBe("Cloud-only");expect(networkLabel("hybrid")).toBe("Hybrid");expect(networkLabel()).toBe("—");});
});


describe("F09/F10 mode and power command decisions",()=>{
 it("selects scene without brightness or payload from white, colour and music",()=>{
   for(const work_mode of ["white","colour","music"]){
     expect(sceneModeCommand({work_mode,brightness:123,effect:"old"})).toEqual({effect:"scene"});
   }
 });
 it("does not resend scene when already reported in scene mode",()=>{
   expect(sceneModeCommand({work_mode:"scene"})).toBeUndefined();
   expect(sceneModeCommand({},"scene")).toBeUndefined();
 });
 it("prioritizes reported mode over fallback library mode",()=>{
   expect(sceneModeCommand({work_mode:"white"},"scene")).toEqual({effect:"scene"});
   expect(sceneModeCommand({work_mode:"scene"},"white")).toBeUndefined();
 });
 it("does not confuse an old effect or music with actual scene mode",()=>{
   expect(sceneModeCommand({effect:"old",work_mode:"music"})).toEqual({effect:"scene"});
   expect(sceneModeCommand({effect:"old"},"white")).toEqual({effect:"scene"});
 });
 it("toggles only known available power states",()=>{
   expect(powerAction("on")).toBe("turn_off");
   expect(powerAction("off")).toBe("turn_on");
   for(const s of ["unknown","unavailable",undefined])expect(powerAction(s)).toBeUndefined();
 });
});
