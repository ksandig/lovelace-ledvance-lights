import {describe,it,expect} from "vitest";
import {newDraft,newBlock,patchBlock,moveBlock,setGlobal,hasMixed,samePayload,sceneConflict} from "../src/scene-draft";
import type {Scene} from "../src/api";
const scene:Scene={id:"user:test",name:"Original",source:"user",category:"",effect:"Original",header:5,payload:"test",valid:true,issues:[],blocks:[{...newBlock(),timing_b:70,white_brightness:42},{...newBlock(),hue:300,transition:1}]};
describe("lossless scene drafts",()=>{
 it("copies without mutating source or dropping header and white fields",()=>{const d=newDraft(scene);expect(samePayload(d)).toBe(true);const p=patchBlock(d,0,{hue:42});expect(p.blocks[0].white_brightness).toBe(42);expect(p.blocks[0].timing_b).toBe(70);expect(scene.blocks[0].hue).toBe(120);expect(p.header).toBe(5);});
 it("preserves payload on rename",()=>expect(samePayload({...newDraft(scene),name:"Renamed"})).toBe(true));
 it("detects mixed transitions and unequal timing",()=>{expect(hasMixed(newDraft(scene),"transition")).toBe(true);expect(hasMixed(newDraft(scene),"timing_a")).toBe(true);});
 it("only explicit global speed edit normalizes both timing fields",()=>{const d=setGlobal(newDraft(scene),"timing_a",80);expect(d.blocks.every(b=>b.timing_a===80&&b.timing_b===80)).toBe(true);expect(d.blocks[0].white_brightness).toBe(42);});
 it("reorders entire blocks",()=>expect(moveBlock(newDraft(scene),0,1).blocks[1]).toEqual(scene.blocks[0]));
 it("detects external edit or removal",()=>{expect(sceneConflict(newDraft(scene),[scene])).toBe(false);expect(sceneConflict(newDraft(scene),[{...scene,name:"Other"}])).toBe(true);expect(sceneConflict(newDraft(scene),[])).toBe(true);expect(sceneConflict(newDraft(scene,true),[])).toBe(false);});
});
