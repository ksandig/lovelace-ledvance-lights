import {describe,it,expect} from "vitest";
import {newDraft,newBlock,addBlock,MAX_BASIC_BLOCKS,hasSceneName,patchBlock,moveBlock,setGlobal,hasMixed,samePayload,sceneConflict,managementActions,managementSelection,draftChanged} from "../src/scene-draft";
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

describe("scene management workflow",()=>{
 it("allows copying OEM and user scenes but protects OEM edits and deletion",()=>{expect(managementActions(scene)).toEqual({create:true,copy:true,edit:true,delete:true});expect(managementActions({...scene,source:"tuya"})).toEqual({create:true,copy:true,edit:false,delete:false});});
 it("allows scratch creation without selection and deletion of invalid user scenes",()=>{expect(managementActions()).toEqual({create:true,copy:false,edit:false,delete:false});expect(managementActions({...scene,valid:false})).toEqual({create:true,copy:false,edit:false,delete:true});});
 it("preselects only the active effect if available",()=>{expect(managementSelection([scene],"Original")).toBe(scene.id);expect(managementSelection([scene],"missing")).toBe("");expect(managementSelection([scene])).toBe("");});
 it("detects dirty new, copied and existing drafts without false positives",()=>{for(const d of [newDraft(),newDraft(scene,true),newDraft(scene)]){expect(draftChanged(d)).toBe(false);expect(draftChanged({...d,name:"Changed"})).toBe(true);expect(draftChanged(patchBlock(d,0,{hue:42}))).toBe(true);}});
});

describe("basic editor authoring limits",()=>{
 it("allows eight blocks and rejects a ninth without mutating draft",()=>{let d=newDraft();while(d.blocks.length<MAX_BASIC_BLOCKS)d=addBlock(d);expect(d.blocks.length).toBe(8);expect(addBlock(d)).toBe(d);expect(d.blocks[7]).toEqual(d.blocks[6]);expect(d.blocks[7]).not.toBe(d.blocks[6]);});
 it("preserves existing longer scenes",()=>{const longer={...scene,blocks:Array.from({length:9},()=>newBlock())};const d=newDraft(longer);expect(d.blocks.length).toBe(9);expect(samePayload(d)).toBe(true);expect(addBlock(d)).toBe(d);});
 it("requires a nonblank scene name",()=>{expect(hasSceneName(newDraft())).toBe(false);expect(hasSceneName({...newDraft(),name:"  "})).toBe(false);expect(hasSceneName({...newDraft(),name:"Test"})).toBe(true);});
});

describe("immutable OEM templates",()=>{
 it("copies both built-in categories without changing source payload or identity",()=>{
   for(const category of ["flag","mood"]){
     const original:Scene={...scene,id:"ledvance:"+category+":01",source:"builtin",category};
     expect(managementActions(original)).toEqual({create:true,copy:true,edit:false,delete:false});
     const draft=newDraft(original);
     expect(draft.copy).toBe(true);expect(draft.name).toBe("");expect(samePayload(draft)).toBe(true);
     expect(patchBlock(draft,0,{hue:42}).blocks[0].hue).toBe(42);
     expect(original.blocks[0].hue).toBe(120);
     expect(sceneConflict(draft,[])).toBe(false);
   }
 });
 it("does not allow invalid OEM templates to be copied or modified",()=>{
   expect(managementActions({...scene,source:"builtin",valid:false})).toEqual({create:true,copy:false,edit:false,delete:false});
 });
});
