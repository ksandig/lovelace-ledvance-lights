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
