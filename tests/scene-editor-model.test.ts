import {describe,it,expect,vi} from "vitest";
import {newDraft,newBlock,patchBlock,hasMixed} from "../src/scene-draft";
import {previewDraft,commitSlider,editorBlockColour,sliderTrack,sameTarget,remapBasicExpanded,type SliderTarget} from "../src/scene-editor-model";
import {blockColour} from "../src/scene-preview";

describe("editor slider transactions",()=>{
 const value={field:"value",index:0} as const;
 it("previews without mutating the committed draft",()=>{const d=newDraft();const p=previewDraft(d,{base:d,target:value,value:350});expect(p.blocks.map(b=>b.value)).toEqual([350,1000]);expect(d.blocks.every(b=>b.value===1000)).toBe(true);expect(previewDraft(d)).toBe(d);});
 it("rejects stale previews after draft replacement",()=>{const d=newDraft(),next={...d,name:"new"};expect(previewDraft(next,{base:d,target:value,value:350})).toBe(next);});
 it("edits one mixed brightness without normalization or confirmation",()=>{const d=patchBlock(newDraft(),1,{value:200,white_brightness:42});const confirm=vi.fn(()=>false);expect(hasMixed(d,"value")).toBe(true);const next=commitSlider(d,value,350,confirm);expect(confirm).not.toHaveBeenCalled();expect(next.blocks.map(b=>b.value)).toEqual([350,200]);expect(next.blocks[1]).toBe(d.blocks[1]);});
 it("preserves unequal timing until explicit confirmation",()=>{const d=patchBlock(newDraft(),0,{timing_b:70});const target={field:"timing_a"} as const;expect(commitSlider(d,target,50,()=>false)).toBe(d);const n=commitSlider(d,target,50,()=>true);expect(n.blocks.every(b=>b.timing_a===50&&b.timing_b===50)).toBe(true);});
 it("commits uniform values without asking and keeps no-op identity",()=>{const d=newDraft(),confirm=vi.fn(()=>false);expect(commitSlider(d,value,1000,confirm)).toBe(d);expect(commitSlider(d,value,350,confirm).blocks[0].value).toBe(350);expect(confirm).not.toHaveBeenCalled();});
 it("previews and commits hue only for the selected block",()=>{const d=newDraft(),target={field:"hue",index:1} as const;const p=previewDraft(d,{base:d,target,value:30});expect(p.blocks[0]).toBe(d.blocks[0]);expect(p.blocks[1]).toEqual({...d.blocks[1],hue:30});expect(commitSlider(d,target,30,()=>false)).toEqual(p);expect(commitSlider(d,{field:"hue",index:8},30,()=>true)).toBe(d);expect(sameTarget(target,{field:"hue",index:0})).toBe(false);});
});
describe("editor colour representation",()=>{
 it("ignores nonzero RGB brightness but retains saturation",()=>{const b={...newBlock(),hue:0};expect(editorBlockColour({...b,value:350})).toBe("rgb(255,0,0)");expect(editorBlockColour({...b,value:1})).toBe("rgb(255,0,0)");expect(editorBlockColour({...b,saturation:0,value:350})).toBe("rgb(255,255,255)");expect(blockColour({...b,value:0})).toBe("rgb(0,0,0)");});
 it("shows white-channel chromaticity independently of white brightness",()=>{const b={...newBlock(),value:0,white_brightness:350,white_temperature:500};expect(editorBlockColour(b)).toBe(editorBlockColour({...b,white_brightness:1000}));expect(editorBlockColour(b)).not.toBe(blockColour(b));});
 it("uses a neutral brightness track and separate saturation and hue tracks",()=>{const d=newDraft();expect(sliderTrack(d,{field:"value",index:0})).toBe("linear-gradient(90deg,#000,#fff)");expect(sliderTrack(d,{field:"saturation",index:0})).toContain("white,rgb");expect(sliderTrack(d,{field:"hue",index:0})).toContain("red,yellow,lime");});
});

describe("F12 dark editor blocks",()=>{
 it("shows achromatic black and zero-brightness chromatic blocks as black without a white channel",()=>{
  for(const [hue,saturation] of [[0,0],[0,1000],[120,500],[360,1000]]){
   const b={...newBlock(),hue,saturation,value:0,white_brightness:0,white_temperature:500};
   const before={...b};
   expect(editorBlockColour(b)).toBe("rgb(0,0,0)");
   expect(editorBlockColour(b)).toBe(blockColour(b));
   expect(b).toEqual(before);
  }
 });
 it("preserves active white-channel temperature and nonzero RGB chromaticity",()=>{
  const b={...newBlock(),hue:0,saturation:1000,value:0,white_brightness:1,white_temperature:500};
  expect(editorBlockColour(b)).not.toBe("rgb(0,0,0)");
  expect(editorBlockColour(b)).toBe(editorBlockColour({...b,white_brightness:1000}));
  expect(editorBlockColour({...b,value:1})).toBe("rgb(255,0,0)");
  expect(editorBlockColour({...b,value:1000,saturation:0})).toBe("rgb(255,255,255)");
 });
 it("preserves black-red-yellow source blocks and draft values in the editor palette",()=>{
  const blocks=[{...newBlock(),hue:0,saturation:0,value:0,white_brightness:0},
   {...newBlock(),hue:0,saturation:1000,value:1000,white_brightness:0},
   {...newBlock(),hue:48,saturation:1000,value:1000,white_brightness:0}];
  const before=blocks.map(b=>({...b}));
  expect(blocks.map(editorBlockColour)).toEqual(["rgb(0,0,0)","rgb(255,0,0)","rgb(255,204,0)"]);
  expect(blocks).toEqual(before);
 });
});

describe("017 individual Basic HSV",()=>{
 it("authors black-red-gold from a blank draft without changing other blocks",()=>{
  let d=newDraft();d={...d,blocks:[...d.blocks,newBlock()]};const confirm=vi.fn(()=>false);
  for(const [index,hue,saturation,value] of [[0,0,0,0],[1,360,1000,1000],[2,48,1000,1000]]){
   d=commitSlider(d,{field:"hue",index},hue,confirm);
   d=commitSlider(d,{field:"saturation",index},saturation,confirm);
   d=commitSlider(d,{field:"value",index},value,confirm);
  }
  expect(d.blocks.map(editorBlockColour)).toEqual(["rgb(0,0,0)","rgb(255,0,0)","rgb(255,204,0)"]);
  expect(confirm).not.toHaveBeenCalled();
 });
 it("preserves exact hidden fields and untouched HSV values in copied advanced blocks",()=>{
  const d=patchBlock(newDraft(),0,{timing_a:14,timing_b:13,transition:1,value:347,white_brightness:42,white_temperature:123});
  const target={field:"saturation",index:0} as const;
  const p=previewDraft(d,{base:d,target,value:222});
  expect(p.blocks[0]).toEqual({...d.blocks[0],saturation:222});
  expect(p.blocks[1]).toBe(d.blocks[1]);expect(d.blocks[0].saturation).toBe(1000);
  expect(commitSlider(d,target,222,()=>false)).toEqual(p);
  expect(commitSlider(d,{field:"value",index:1},0,()=>false).blocks[0]).toBe(d.blocks[0]);
 });
 it("uses only the selected hue for saturation tracks",()=>{
  const d=newDraft();expect(sliderTrack(d,{field:"saturation",index:0})).toBe("linear-gradient(90deg,white,rgb(0,255,0))");
  expect(sliderTrack(d,{field:"saturation",index:1})).toBe("linear-gradient(90deg,white,rgb(0,0,255))");
 });
 it("distinguishes indexed targets and rejects invalid values or indexes",()=>{
  const d=newDraft();expect(sameTarget({field:"value",index:0},{field:"value",index:1})).toBe(false);
  for(const value of [-1,1001,NaN,1.5])expect(commitSlider(d,{field:"value",index:0},value,()=>true)).toBe(d);
  expect(commitSlider(d,{field:"saturation",index:99},0,()=>true)).toBe(d);
 });
 it("remaps expanded colour on move or removal",()=>{
  expect(remapBasicExpanded(0,0,1)).toBe(1);expect(remapBasicExpanded(1,0,1)).toBe(0);
  expect(remapBasicExpanded(2,0)).toBe(1);expect(remapBasicExpanded(1,1)).toBe(-1);expect(remapBasicExpanded(-1,0)).toBe(-1);
 });
});
