import {describe,it,expect} from "vitest";
import {editorRequest,editNumber,editTransition,parseNumeric,NUMERIC_LIMITS} from "../src/advanced-model";
import {newDraft,newBlock,samePayload,hasMixed,addBlock,moveBlock} from "../src/scene-draft";
import type {Scene} from "../src/api";
const scene:Scene={id:"user:test",name:"Mixed",source:"user",category:"",effect:"Mixed",header:255,payload:"test",valid:true,issues:[],blocks:[{...newBlock(),timing_a:12,timing_b:255,white_brightness:42},{...newBlock(),hue:360,transition:1,value:0}]};
describe("advanced editor routing",()=>{
 it("selects basic by default and advanced only for requested editor",()=>{expect(editorRequest("create",undefined,false)).toEqual({advanced:false});expect(editorRequest("create",undefined,true)).toEqual({advanced:true});expect(editorRequest("edit",scene,true)).toEqual({id:scene.id,copy:false,advanced:true});});
 it("preserves manufacturer protection and ignores delete",()=>{const oem={...scene,source:"tuya" as const};expect(editorRequest("copy",oem,true)).toEqual({id:scene.id,copy:true,advanced:true});expect(editorRequest("edit",oem,true)).toBeUndefined();expect(editorRequest("delete",scene,true)).toBeUndefined();expect(editorRequest("copy",{...scene,valid:false},true)).toBeUndefined();});
});
describe("advanced exact fields",()=>{
 it("validates integer boundaries without clamping",()=>{for(const [field,[lo,hi]] of Object.entries(NUMERIC_LIMITS)){const f=field as keyof typeof NUMERIC_LIMITS;expect(parseNumeric(f,String(lo))).toBe(lo);expect(parseNumeric(f,String(hi))).toBe(hi);for(const v of ["","-1","1.5","1e2","NaN",String(hi+1)])expect(parseNumeric(f,v)).toBeUndefined();}});
 it("retains all original values until explicitly edited",()=>{const d=newDraft(scene);expect(samePayload(d)).toBe(true);expect(d.blocks[0].timing_b).toBe(255);expect(hasMixed(d,"timing_a")).toBe(true);});
 it("changes header without touching blocks",()=>{const d=newDraft(scene),n=editNumber(d,"header","4")!;expect(n.header).toBe(4);expect(n.blocks).toBe(d.blocks);expect(d.header).toBe(255);});
 it("edits all seven numeric block fields independently",()=>{const d=newDraft(scene);for(const field of Object.keys(NUMERIC_LIMITS).filter(f=>f!=="header") as Exclude<keyof typeof NUMERIC_LIMITS,"header">[]){const n=editNumber(d,field,"10",0)!;expect(n.blocks[0]).toEqual({...d.blocks[0],[field]:10});expect(n.blocks[1]).toBe(d.blocks[1]);}expect(samePayload(d)).toBe(true);});
 it("rejects invalid fields and block indices without mutating draft",()=>{const d=newDraft(scene);expect(editNumber(d,"hue","361",0)).toBeUndefined();expect(editNumber(d,"value","",0)).toBeUndefined();expect(editNumber(d,"value","10",9)).toBeUndefined();expect(editNumber(d,"value","10")).toBeUndefined();expect(samePayload(d)).toBe(true);});
 it("edits one transition and preserves other fields",()=>{const d=newDraft(scene);expect(editTransition(d,0,0)?.blocks[0]).toEqual({...d.blocks[0],transition:0});expect(editTransition(d,0,3)).toBeUndefined();expect(editTransition(d,-1,1)).toBeUndefined();});
 it("keeps advanced values when later opened as basic",()=>{const d=editNumber(newDraft(scene),"timing_b","99",0)!;const reopened=newDraft({...scene,header:d.header,blocks:d.blocks});expect(reopened.blocks).toEqual(d.blocks);expect(hasMixed(reopened,"timing_a")).toBe(true);expect(moveBlock(reopened,0,1).blocks[1]).toEqual(d.blocks[0]);});
 it("keeps the existing eight-block cap",()=>{let d=newDraft(scene);while(d.blocks.length<8)d=addBlock(d);expect(addBlock(d)).toBe(d);});
});
