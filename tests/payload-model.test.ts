import {describe,it,expect} from "vitest";
import {encodeWire,decodeWire,normalizePayload,verifyDescription,importedDraft,checkedPayload,withoutLegacyBlockCountWarning} from "../src/payload-model";
import {decodeScene,type Hass,type SceneDescription} from "../src/api";
import {addBlock,newDraft,newBlock} from "../src/scene-draft";
const reference="04324602007803e8015e000000004b3c01012c0320022600000000235a0200f003b6032000000000";
const flags="ff4b4b01000000000000000000004b4b01016803e803e8000000004b4b01003003e803e800000000";
const forest="074b4b02007802f80226000000004b4b02003303e803e8000000004b4b02007803e8018600000000";
const desc=(payload:string):SceneDescription=>({payload,...decodeWire(payload),valid:true,issues:[]});
describe("DP25 wire roundtrip",()=>{
 it("decodes known mixed advanced fixture exactly",()=>{const d=decodeWire(reference);expect(d.header).toBe(4);expect(d.blocks[0]).toEqual({timing_a:50,timing_b:70,transition:2,hue:120,saturation:1000,value:350,white_brightness:0,white_temperature:0});expect(d.blocks[1].transition).toBe(1);expect(d.blocks[2].timing_b).toBe(90);expect(encodeWire(d)).toBe(reference);});
 it("preserves flag black, hue 360, OEM forest and white channels",()=>{for(const p of [flags,forest,"010d0d0000000000000003e801f4"])expect(encodeWire(decodeWire(p))).toBe(p);expect(decodeWire(flags).blocks[1].hue).toBe(360);});
 it("canonicalizes case and whitespace without changing bytes",()=>expect(normalizePayload(reference.toUpperCase().match(/.{1,2}/g)!.join(" \n"))).toBe(reference));
 it("rejects malformed, truncated and incomplete blocks",()=>{for(const p of ["","04","0x"+reference,reference+"0",reference+"00",reference.replace("e","g")])expect(()=>normalizePayload(p)).toThrow();});
 it("preserves full wire ranges including unknown types without authoring them",()=>{const p="ff"+"ffffff"+"ffff".repeat(5);expect(encodeWire(decodeWire(p))).toBe(p);});
 it("rejects out-of-range and noninteger wire values rather than clamping",()=>{for(const v of [-1,256,1.5,NaN])expect(()=>encodeWire({header:v,blocks:[newBlock()]})).toThrow();expect(()=>encodeWire({header:1,blocks:[]})).toThrow();});
 it("preserves 1, 8 and 9 block payloads in order",()=>{for(const n of [1,8,9]){const d={header:253,blocks:Array.from({length:n},(_,i)=>({...newBlock(),hue:i*30,timing_b:200-i,white_brightness:i*10}))};const p=encodeWire(d);expect(p.length/2).toBe(1+n*13);expect(decodeWire(p)).toEqual(d);}});
 it("matches the exact expected first block and byte order",()=>expect(encodeWire({header:4,blocks:[{timing_a:50,timing_b:70,transition:2,hue:120,saturation:1000,value:350,white_brightness:0,white_temperature:0}]})).toBe("04324602007803e8015e00000000"));
});
describe("backend validation contract",()=>{
 it("requires matching payload and decoded fields",()=>{const d=desc(reference);expect(verifyDescription(reference,d)).toBe(d);expect(()=>verifyDescription(forest,d)).toThrow();expect(()=>verifyDescription(reference,{...d,header:5})).toThrow();});
 it("rejects inconsistent validation flags and malformed issues",()=>{const d=desc(reference);expect(()=>verifyDescription(reference,{...d,valid:false})).toThrow();expect(()=>verifyDescription(reference,{...d,issues:[{field:"hue",message:"bad",block_index:9,warning:true}]})).toThrow();});
 it("preserves draft identity, name and deep block independence",()=>{const d={...newDraft(),name:"keep"},result=desc(reference),n=importedDraft(d,result);expect(n.name).toBe(d.name);expect(n.copy).toBe(d.copy);expect(n.original).toBe(d.original);expect(n.blocks[0]).not.toBe(result.blocks[0]);expect(encodeWire(n)).toBe(reference);expect(d.blocks.length).toBe(2);});
 it("retains warnings but refuses authoring errors",()=>{const d=desc(reference),issue={field:"timing_b",message:"warning",block_index:0,warning:true};expect(encodeWire(importedDraft(newDraft(),{...d,issues:[issue]}))).toBe(reference);expect(()=>importedDraft(newDraft(),{...d,valid:false,issues:[{...issue,warning:false}]})).toThrow();});
 it("calls existing read-only decode API with exact payload and checks version",async()=>{const calls:unknown[]=[];const h={states:{},callWS:async<T>(msg:Record<string,unknown>)=>{calls.push(msg);return {...desc(reference),version:1} as T;}} satisfies Hass;expect((await decodeScene(h,reference)).payload).toBe(reference);expect(calls).toEqual([{type:"hass_ledvance/scenes/decode",payload:reference}]);await expect(decodeScene({...h,callWS:async<T>()=>({version:2} as T)},reference)).rejects.toThrow();});
});

describe("F13 DP25 block count",()=>{
 const importWarning="More than eight colour blocks";
 const legacyWarning={field:"blocks",message:"more than six blocks not yet verified on Neonflex",block_index:null,warning:true};
 const timingWarning={field:"timing_b",message:"outside observed editor range 1..100",block_index:0,warning:true};

 it.each([6,7,8,9])("warns about %i blocks only during import if over eight",count=>{
  const blocks=Array.from({length:count},(_,i)=>({...newBlock(),hue:i*30,timing_b:90-i,white_brightness:i*10}));
  const payload=encodeWire({header:253,blocks});
  const result=desc(payload);
  const expected=count>8?[{field:"blocks",message:importWarning,block_index:null,warning:true}]:[];

  for(const issues of [[],count>6?[legacyWarning]:[]]){
   const decoded={...result,issues};
   const imported=checkedPayload(payload,decoded,importWarning);
   expect(imported.issues).toEqual(expected);
   expect(checkedPayload(payload,decoded).issues).toEqual([]);
   expect(withoutLegacyBlockCountWarning(decoded.issues)).toEqual([]);

   const draft=importedDraft(newDraft(),imported);
   expect(draft.blocks).toEqual(blocks);
   expect(encodeWire(draft)).toBe(payload);
   expect(addBlock(draft).blocks).toHaveLength(count<8?count+1:count);
  }
 });

 it("preserves other validation issues while replacing the old count warning",()=>{
  const payload=encodeWire({header:4,blocks:Array.from({length:9},()=>({...newBlock(),timing_b:255}))});
  const blockError={field:"blocks",message:"maximum 8 blocks",block_index:null,warning:false};
  const result={...desc(payload),valid:false,issues:[legacyWarning,timingWarning,blockError]};
  expect(checkedPayload(payload,result).issues).toEqual([timingWarning,blockError]);
  expect(withoutLegacyBlockCountWarning(result.issues)).toEqual([timingWarning,blockError]);
  const imported=checkedPayload(payload,result,importWarning);
  expect(imported.issues.map(issue=>issue.message)).toEqual([timingWarning.message,blockError.message,importWarning]);
  expect(()=>importedDraft(newDraft(),imported)).toThrow();
 });
});
