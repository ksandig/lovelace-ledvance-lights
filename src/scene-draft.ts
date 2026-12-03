import type {Scene,SceneBlock} from "./api";
export interface SceneDraft {name:string;header:number;blocks:SceneBlock[];original?:Scene;copy:boolean}
export function newBlock():SceneBlock{return {timing_a:50,timing_b:50,transition:2,hue:120,saturation:1000,value:1000,white_brightness:0,white_temperature:0};}
export function newDraft(scene?:Scene,copy=false):SceneDraft{
 const asCopy=copy||!!scene&&scene.source!=="user";
 return scene?{name:asCopy?"":scene.name,header:scene.header,blocks:scene.blocks.map(b=>({...b})),original:scene,copy:asCopy}:{name:"",header:1,blocks:[newBlock(),{...newBlock(),hue:240}],copy:false};
}
export function patchBlock(d:SceneDraft,index:number,patch:Partial<SceneBlock>):SceneDraft{
 return {...d,blocks:d.blocks.map((b,i)=>i===index?{...b,...patch}:b)};
}
export function moveBlock(d:SceneDraft,index:number,delta:number):SceneDraft{
 const to=index+delta;if(index<0||index>=d.blocks.length||to<0||to>=d.blocks.length)return d;
 const blocks=[...d.blocks];[blocks[index],blocks[to]]=[blocks[to],blocks[index]];return {...d,blocks};
}
export function uniform(d:SceneDraft,field:"timing_a"|"saturation"|"value"|"transition"):number|undefined{
 const first=d.blocks[0]?.[field];return d.blocks.every(b=>b[field]===first)?first:undefined;
}
export function setGlobal(d:SceneDraft,field:"timing_a"|"saturation"|"value"|"transition",value:number):SceneDraft{
 return {...d,blocks:d.blocks.map(b=>({...b,[field]:value,...(field==="timing_a"?{timing_b:value}:{})}))};
}
export function hasMixed(d:SceneDraft,field:"timing_a"|"saturation"|"value"|"transition"):boolean{
 return uniform(d,field)===undefined||(field==="timing_a"&&d.blocks.some(b=>b.timing_a!==b.timing_b));
}
export function samePayload(d:SceneDraft):boolean{
 return !!d.original&&d.header===d.original.header&&d.blocks.length===d.original.blocks.length&&d.blocks.every((b,i)=>Object.keys(b).every(k=>b[k as keyof SceneBlock]===d.original!.blocks[i][k as keyof SceneBlock]));
}
export function sceneConflict(d:SceneDraft,scenes:Scene[]):boolean{
 if(!d.original||d.copy)return false;
 const current=scenes.find(s=>s.id===d.original!.id);
 return !current||current.source!=="user"||current.payload!==d.original.payload||current.name!==d.original.name;
}

export function managementActions(scene?:Scene){
 return {create:true,copy:!!scene?.valid,edit:scene?.source==="user"&&scene.valid,delete:scene?.source==="user"};
}
export function draftChanged(d:SceneDraft):boolean{
 const initial=newDraft(d.original,d.copy);
 return d.name!==initial.name||d.header!==initial.header||d.blocks.length!==initial.blocks.length||d.blocks.some((b,i)=>Object.keys(b).some(k=>b[k as keyof SceneBlock]!==initial.blocks[i]?.[k as keyof SceneBlock]));
}
export function managementSelection(scenes:Scene[],activeEffect?:string):string{
 return activeEffect?scenes.find(s=>s.effect===activeEffect)?.id??"":"";
}

/** Basic editor authoring limit, matching the observed OEM editor UI. */
export const MAX_BASIC_BLOCKS=8;
export function addBlock(d:SceneDraft):SceneDraft{
 return d.blocks.length>=MAX_BASIC_BLOCKS?d:{...d,blocks:[...d.blocks,{...(d.blocks[d.blocks.length-1]??newBlock())}]};
}
export function hasSceneName(d:SceneDraft):boolean{return !!d.name.trim();}
