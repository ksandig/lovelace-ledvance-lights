import {hsColor,clamp} from "./light-model";
import type {Scene,SceneBlock} from "./api";
import {managementActions,patchBlock,type SceneDraft} from "./scene-draft";
export type EditorMode="basic"|"advanced";
export type ManagementAction="create"|"copy"|"edit"|"delete";
export type EditorRequest={id?:string;copy?:boolean;advanced:boolean};
export function editorRequest(action:ManagementAction,scene:Scene|undefined,advanced:boolean):EditorRequest|undefined{
 if(action==="delete"||!managementActions(scene)[action])return undefined;
 return action==="create"?{advanced}:{id:scene!.id,copy:action==="copy",advanced};
}
export type NumericField="header"|Exclude<keyof SceneBlock,"transition">;
export const NUMERIC_LIMITS:Record<NumericField,readonly [number,number]>={
 header:[0,255],timing_a:[0,255],timing_b:[0,255],hue:[0,360],saturation:[0,1000],value:[0,1000],white_brightness:[0,1000],white_temperature:[0,1000]
};
export function parseNumeric(field:NumericField,raw:string):number|undefined{
 if(!/^\d+$/.test(raw.trim()))return undefined;
 const n=Number(raw),[lo,hi]=NUMERIC_LIMITS[field];
 return Number.isInteger(n)&&n>=lo&&n<=hi?n:undefined;
}
export function editNumber(d:SceneDraft,field:NumericField,raw:string,index?:number):SceneDraft|undefined{
 const n=parseNumeric(field,raw);
 if(n===undefined)return undefined;
 if(field==="header")return {...d,header:n};
 if(index===undefined||!Number.isInteger(index)||!d.blocks[index])return undefined;
 return patchBlock(d,index,{[field]:n});
}
export function editTransition(d:SceneDraft,index:number,transition:number):SceneDraft|undefined{
 return Number.isInteger(index)&&d.blocks[index]&&[0,1,2].includes(transition)?patchBlock(d,index,{transition}):undefined;
}

export type BlockNumericField=Exclude<NumericField,"header">;
export function svFromPoint(x:number,y:number,width:number,height:number):{saturation:number;value:number}|undefined{
 if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return undefined;
 return {saturation:Math.round(clamp(x/width,0,1)*1000),value:Math.round((1-clamp(y/height,0,1))*1000)};
}
export type BlockGesture={index:number;patch:Partial<SceneBlock>;base:SceneDraft};
export function gestureDraft(d:SceneDraft,g?:BlockGesture):SceneDraft{
 return g?.base===d&&d.blocks[g.index]?patchBlock(d,g.index,g.patch):d;
}
export function blockTrack(field:BlockNumericField,b:SceneBlock):string{
 switch(field){
 case "hue":return "linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)";
 case "saturation":return `linear-gradient(90deg,white,${hsColor(b.hue%360,100)})`;
 case "value":case "white_brightness":return "linear-gradient(90deg,#000,#fff)";
 case "white_temperature":return "linear-gradient(90deg,#ff9e38,#fff1dc,#c5ddff)";
 default:return "linear-gradient(90deg,var(--divider-color),var(--primary-color))";
 }
}
export function remapOpenBlocks(open:ReadonlySet<number>,index:number,to?:number):Set<number>{
 return new Set([...open].filter(n=>to!==undefined||n!==index).map(n=>to===undefined?(n>index?n-1:n):n===index?to:n===to?index:n));
}
