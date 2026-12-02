import {describe,it,expect} from "vitest";
import type {Scene,SceneBlock} from "../src/api";
import {blockColour,filterScenes,isDynamic,previewPlan,paletteBackground,flowingBackground} from "../src/scene-preview";
const b=(over:Partial<SceneBlock>={}):SceneBlock=>({timing_a:50,timing_b:50,transition:2,hue:120,saturation:1000,value:1000,white_brightness:0,white_temperature:0,...over});
const s=(blocks:SceneBlock[],source:Scene["source"]="tuya",valid=true):Scene=>({id:source+blocks.length,name:"Test",source,category:"",effect:"Test",payload:"example",header:1,blocks,valid,issues:[]});
describe("scene previews",()=>{
 it("decodes RGB and white channels",()=>{expect(blockColour(b())).toBe("rgb(0,255,0)");expect(blockColour(b({value:0,white_brightness:1000,white_temperature:0}))).not.toBe("rgb(0,0,0)");expect(blockColour(b({value:0}))).toBe("rgb(0,0,0)");});
 it("preserves static palettes without animation",()=>{const p=previewPlan(s([b({transition:0}),b({transition:0,hue:300})]))!;expect(p.animated).toBe(false);expect(p.colors).toHaveLength(2);});
 it("does not invent a second colour for single-block scenes",()=>{const a=s([b()]);expect(isDynamic(a)).toBe(true);expect(previewPlan(a)?.animated).toBe(false);});
 it("represents mixed jump/fade as a continuous spatial palette",()=>{const p=previewPlan(s([b({transition:2}),b({transition:1,hue:300})]))!;expect(p.animated).toBe(true);expect(p.colors).toEqual(["rgb(0,255,0)","rgb(255,0,255)"]);expect(flowingBackground(["red","blue"])).toBe("linear-gradient(90deg,red 0%,blue 25%,red 50%,blue 75%,red 100%)");});
 it("uses bounded relative speed without assuming exact timing",()=>{const slow=previewPlan(s([b({timing_a:1}),b({hue:300,timing_a:1})]))!;const fast=previewPlan(s([b({timing_a:100}),b({hue:300,timing_a:100})]))!;expect(slow.duration).toBeGreaterThan(fast.duration);expect(fast.duration).toBe(10000);expect(slow.duration).toBe(24000);});
 it("rejects malformed or invalid scene data",()=>{expect(previewPlan(s([b()], "tuya",false))).toBeUndefined();expect(previewPlan(s([b({hue:999})]))).toBeUndefined();expect(previewPlan(s([]))).toBeUndefined();});
 it("filters by decoded transitions and user source independently",()=>{const a=s([b({transition:0})]),d=s([b(),b({hue:300})],"user");expect(filterScenes([a,d],"all")).toEqual([a,d]);expect(filterScenes([a,d],"static")).toEqual([a]);expect(filterScenes([a,d],"dynamic")).toEqual([d]);expect(filterScenes([a,d],"user")).toEqual([d]);});
 it("retains palette order and uses a neutral empty fallback",()=>{expect(paletteBackground(["red","blue"])).toBe("linear-gradient(90deg,red 0% 50%,blue 50% 100%)");expect(paletteBackground([])).toContain("secondary-background-color");expect(flowingBackground(["red"])).toBe("red");expect(flowingBackground([])).toContain("secondary-background-color");});
});
