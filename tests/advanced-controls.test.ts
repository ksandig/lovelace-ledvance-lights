import {describe,it,expect} from "vitest";
import {svFromPoint,gestureDraft,blockTrack,remapOpenBlocks,editNumber} from "../src/advanced-model";
import {newDraft,newBlock} from "../src/scene-draft";
describe("advanced graphical controls",()=>{
 it("maps SV corners and centre exactly",()=>{expect(svFromPoint(0,0,200,100)).toEqual({saturation:0,value:1000});expect(svFromPoint(200,100,200,100)).toEqual({saturation:1000,value:0});expect(svFromPoint(100,50,200,100)).toEqual({saturation:500,value:500});});
 it("clamps pointer outside and rejects invalid geometry",()=>{expect(svFromPoint(-10,110,200,100)).toEqual({saturation:0,value:0});expect(svFromPoint(210,-10,200,100)).toEqual({saturation:1000,value:1000});expect(svFromPoint(0,0,0,100)).toBeUndefined();expect(svFromPoint(NaN,0,200,100)).toBeUndefined();});
 it("rounds pointer values to exact DP25 integers",()=>expect(svFromPoint(1,1,3,3)).toEqual({saturation:333,value:667}));
 it("previews only selected block and preserves other fields",()=>{const d=newDraft();const n=gestureDraft(d,{base:d,index:1,patch:{saturation:333,value:667}});expect(n.blocks[1]).toEqual({...d.blocks[1],saturation:333,value:667});expect(n.blocks[0]).toBe(d.blocks[0]);expect(d.blocks[1].value).toBe(1000);});
 it("discards cancelled and stale previews",()=>{const d=newDraft(),g={base:d,index:0,patch:{hue:30}};expect(gestureDraft(d)).toBe(d);const n={...d,name:"new"};expect(gestureDraft(n,g)).toBe(n);expect(gestureDraft(d,{...g,index:9})).toBe(d);});
 it("matches exact numeric edits for all seven sliders",()=>{const d=newDraft();for(const field of ["timing_a","timing_b","hue","saturation","value","white_brightness","white_temperature"] as const){expect(gestureDraft(d,{base:d,index:0,patch:{[field]:42}})).toEqual(editNumber(d,field,"42",0));}});
 it("uses selected hue for saturation and independent brightness/white tracks",()=>{const b={...newBlock(),hue:0};expect(blockTrack("saturation",b)).toContain("rgb(255,0,0)");expect(blockTrack("value",b)).toBe("linear-gradient(90deg,#000,#fff)");expect(blockTrack("white_brightness",b)).toBe(blockTrack("value",b));expect(blockTrack("white_temperature",b)).toContain("#ff9e38");expect(blockTrack("hue",b)).toContain("red,yellow,lime");});
 it("remaps open sections on reorder and removal",()=>{expect([...remapOpenBlocks(new Set([0,2]),0,1)]).toEqual([1,2]);expect([...remapOpenBlocks(new Set([0,2]),0)]).toEqual([1]);expect([...remapOpenBlocks(new Set([1]),0,1)]).toEqual([0]);});
});
