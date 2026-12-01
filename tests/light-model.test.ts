import {describe,it,expect} from "vitest";
import {brightnessValue,modeOf,capabilities,hsFromPoint,hsColor,kelvinRange} from "../src/light-model";
describe("light controls",()=>{
 it("maps brightness without sending zero",()=>{expect(brightnessValue(0)).toBe(3);expect(brightnessValue(100)).toBe(255);expect(brightnessValue(50)).toBe(128);});
 it("prioritizes actual effect over fallback color mode",()=>expect(modeOf({effect:"Wiese",color_mode:"hs"})).toBe("scene"));
 it("detects available modes",()=>expect(capabilities({supported_color_modes:["hs","color_temp"]})).toEqual({white:true,colour:true}));
 it("maps wheel angles and clamps saturation",()=>{expect(hsFromPoint(0,-1)).toEqual([0,100]);expect(hsFromPoint(1,0)).toEqual([90,100]);expect(hsFromPoint(0,2)).toEqual([180,100]);});
 it("converts HSV primaries",()=>{expect(hsColor(120,100)).toBe("rgb(0,255,0)");expect(hsColor(300,100)).toBe("rgb(255,0,255)");});
 it("uses reported temperature limits",()=>expect(kelvinRange({min_color_temp_kelvin:2200,max_color_temp_kelvin:7000})).toEqual([2200,7000]));
});
