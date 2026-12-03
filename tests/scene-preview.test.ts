import {describe,it,expect} from "vitest";
import type {Scene,SceneBlock} from "../src/api";
import {blockColour,FILTERS,filterScenes,isDynamic,previewPlan,paletteBackground,flowingBackground} from "../src/scene-preview";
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

describe("OEM flag previews and filters",()=>{
 it("preserves actual ordered blocks, repeated colours and black without animation",()=>{
   const flag={...s([b({transition:1,value:0}),b({transition:1,hue:0}),b({transition:1,hue:0})],"builtin"),category:"flag"};
   const p=previewPlan(flag)!;
   expect(p.colors).toEqual(["rgb(0,0,0)","rgb(255,0,0)","rgb(255,0,0)"]);
   expect(p.animated).toBe(false);expect(p.duration).toBe(0);
   expect(isDynamic(flag)).toBe(true);
   expect(paletteBackground(p.colors)).toBe("linear-gradient(90deg,rgb(0,0,0) 0% 33.333333333333336%,rgb(255,0,0) 33.333333333333336% 66.66666666666667%,rgb(255,0,0) 66.66666666666667% 100%)");
 });
 it("filters OEM categories independently of transition and user source",()=>{
   const flag={...s([b()],"builtin"),id:"flag",category:"flag"};
   const mood={...s([b({transition:0})],"builtin"),id:"mood",category:"mood"};
   const user={...s([b()],"user"),category:"flag"};
   const all=[flag,mood,user];
   expect(filterScenes(all,"flag")).toEqual([flag]);
   expect(filterScenes(all,"mood")).toEqual([mood]);
   expect(filterScenes(all,"dynamic")).toEqual([flag,user]);
   expect(filterScenes(all,"static")).toEqual([mood]);
   expect(filterScenes(all,"user")).toEqual([user]);
 });
 it("keeps mood and copied-user animation behavior",()=>{
   const mood={...s([b(),b({hue:300})],"builtin"),category:"mood"};
   expect(previewPlan(mood)?.animated).toBe(true);
   expect(previewPlan({...mood,source:"user",category:"flag"})?.animated).toBe(true);
 });
});


describe("F08 independent Tuya source filter",()=>{
 it("selects only Tuya scenes and preserves source order",()=>{
   const a=s([b()]),own=s([b()],"user"),flag={...s([b()],"builtin"),category:"flag"},mood={...s([b()],"builtin"),category:"mood"},last=s([b({transition:0})]);
   expect(filterScenes([a,own,flag,mood,last],"tuya")).toEqual([a,last]);
   expect(FILTERS).toEqual(["all","static","dynamic","user","tuya","mood","flag"]);
 });
});
