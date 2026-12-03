import {describe,it,expect} from "vitest";
import type {Scene} from "../src/api";
import {sceneLabel,sourceLabel,templateLabel} from "../src/scene-label";
const wave=(id:string):Scene=>({id,name:"Meereswelle",source:"builtin",category:"mood",effect:"technical "+id,payload:"",header:0,blocks:[],valid:true,issues:[]});
describe("localized scene labels",()=>{
 it("numbers duplicate names by stable ID independent of order",()=>{
   const a=wave("ledvance:mood:24"),b=wave("ledvance:mood:28");
   expect(sceneLabel(a,[b,a])).toBe("Meereswelle (1)");
   expect(sceneLabel(b,[a,b])).toBe("Meereswelle (2)");
   expect(sceneLabel(a,[a])).toBe("Meereswelle");
 });
 it("uses localized source labels without exposing technical names",()=>{
   const a=wave("ledvance:mood:24");
   expect(sourceLabel(a,"de")).toBe("OEM-Szene");
   expect(sourceLabel({...a,category:"flag"},"en")).toBe("OEM flag");
   expect(sourceLabel({...a,source:"tuya"},"de")).toBe("Tuya");
   expect(sourceLabel({...a,source:"user"},"de")).toBe("Eigene");
 });
 it("does not merge equal names across sources",()=>{
   const a=wave("ledvance:mood:24"),b={...a,id:"user:1",source:"user" as const};
   expect(sceneLabel(a,[a,b])).toBe("Meereswelle");
 });
});

describe("source-first management selector",()=>{
 it("matches the localized native prefix convention without technical IDs",()=>{
   const a=wave("ledvance:mood:24"),b=wave("ledvance:mood:28");
   expect(templateLabel(a,[a,b],"de-DE")).toBe("OEM - Szene - Meereswelle (1)");
   expect(templateLabel(b,[a,b],"de")).toBe("OEM - Szene - Meereswelle (2)");
   const flag:Scene={...a,name:"Deutschland",category:"flag"};
   expect(templateLabel(flag,[flag],"de")).toBe("OEM - Flagge - Deutschland");
   const en={...flag,name:"Germany"};
   expect(templateLabel(en,[en],"en")).toBe("OEM - flag - Germany");
   const tuya:Scene={...a,source:"tuya",name:"Sanftes Atmen"};
   expect(templateLabel(tuya,[tuya],"de")).toBe("Tuya - Sanftes Atmen");
   const own:Scene={...a,source:"user",name:"DELETE ME"};
   expect(templateLabel(own,[own],"de")).toBe("Eigene - DELETE ME");
   expect(templateLabel(own,[own],"en")).toBe("custom - DELETE ME");
   expect(sceneLabel(own,[own])).toBe("DELETE ME");
 });
});
