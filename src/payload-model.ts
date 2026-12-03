import type {SceneBlock,SceneDescription} from "./api";
import {MAX_BASIC_BLOCKS,type SceneDraft} from "./scene-draft";
const byteFields=["timing_a","timing_b","transition"] as const;
const wordFields=["hue","saturation","value","white_brightness","white_temperature"] as const;
export function normalizePayload(raw:string):string{
 const s=raw.replace(/\s/g,"").toLowerCase();
 if(!/^[0-9a-f]+$/.test(s)||s.length<28||(s.length-2)%26!==0)throw Error("DP25 requires one header byte and complete 13-byte blocks");
 return s;
}
function hex(value:number,digits:number):string{
 if(!Number.isInteger(value)||value<0||value>=16**digits)throw Error("Invalid DP25 wire value");
 return value.toString(16).padStart(digits,"0");
}
export function encodeWire(d:Pick<SceneDraft,"header"|"blocks">):string{
 if(!d.blocks.length)throw Error("DP25 requires at least one block");
 return hex(d.header,2)+d.blocks.map(b=>byteFields.map(k=>hex(b[k],2)).join("")+wordFields.map(k=>hex(b[k],4)).join("")).join("");
}
export function decodeWire(raw:string):{header:number;blocks:SceneBlock[]}{
 const s=normalizePayload(raw),blocks:SceneBlock[]=[];
 for(let i=2;i<s.length;i+=26){
  let j=i;const read=(n:number)=>{const v=parseInt(s.slice(j,j+n),16);j+=n;return v;};
  blocks.push({timing_a:read(2),timing_b:read(2),transition:read(2),hue:read(4),saturation:read(4),value:read(4),white_brightness:read(4),white_temperature:read(4)});
 }
 return {header:parseInt(s.slice(0,2),16),blocks};
}
/** Backend remains authoritative; never accept a mismatched decoded response. */
export function verifyDescription(raw:string,result:SceneDescription):SceneDescription{
 const payload=normalizePayload(raw);
 if(result.payload!==payload||encodeWire(result)!==payload||typeof result.valid!=="boolean"||!Array.isArray(result.issues)||result.issues.some(i=>typeof i.warning!=="boolean"||typeof i.message!=="string"||typeof i.field!=="string"||(i.block_index!==null&&(!Number.isInteger(i.block_index)||i.block_index<0||i.block_index>=result.blocks.length)))||result.valid===result.issues.some(i=>!i.warning))throw Error("Inconsistent DP25 validation response");
 return result;
}
export function importedDraft(d:SceneDraft,result:SceneDescription):SceneDraft{
 verifyDescription(result.payload,result);
 if(!result.valid)throw Error("Invalid scene cannot be imported into editor");
 return {...d,header:result.header,blocks:result.blocks.map(b=>({...b}))};
}

export function withoutLegacyBlockCountWarning(issues:SceneDescription["issues"]):SceneDescription["issues"]{
 return issues.filter(issue=>!(issue.warning&&issue.field==="blocks"&&issue.block_index===null
  &&issue.message==="more than six blocks not yet verified on Neonflex"));
}

export function checkedPayload(raw:string,result:SceneDescription,importBlockWarning?:string):SceneDescription{
 verifyDescription(raw,result);
 const issues=withoutLegacyBlockCountWarning(result.issues);
 if(importBlockWarning!==undefined&&result.blocks.length>MAX_BASIC_BLOCKS){
  issues.push({field:"blocks",message:importBlockWarning,block_index:null,warning:true});
 }
 return {...result,issues};
}
