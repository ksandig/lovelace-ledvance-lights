import type {SceneBlock} from "./api";
import {hsColor,whitePreview} from "./light-model";
import {hasMixed,patchBlock,setGlobal,uniform,type SceneDraft} from "./scene-draft";

export type SliderTarget={field:"timing_a"|"saturation"|"value"}|{field:"hue";index:number};
export type SliderPreview={target:SliderTarget;value:number;base:SceneDraft};
export function sameTarget(a:SliderTarget,b:SliderTarget):boolean{
 return a.field===b.field&&(a.field!=="hue"||(b.field==="hue"&&a.index===b.index));
}
export function sliderValue(d:SceneDraft,target:SliderTarget):number|undefined{
 return target.field==="hue"?d.blocks[target.index]?.hue:uniform(d,target.field);
}
export function sliderDraft(d:SceneDraft,target:SliderTarget,value:number):SceneDraft{
 return target.field==="hue"?patchBlock(d,target.index,{hue:value}):setGlobal(d,target.field,value);
}
export function previewDraft(d:SceneDraft,preview?:SliderPreview):SceneDraft{
 return preview?.base===d?sliderDraft(d,preview.target,preview.value):d;
}
export function commitSlider(d:SceneDraft,target:SliderTarget,value:number,confirm:()=>boolean):SceneDraft{
 if(target.field==="hue"&&!d.blocks[target.index])return d;
 if(target.field!=="hue"&&hasMixed(d,target.field)){if(!confirm())return d;}
 else if(sliderValue(d,target)===value)return d;
 return sliderDraft(d,target,value);
}
/** Editor chromaticity at nonzero brightness; fully dark blocks are black.
 * White-only blocks retain their temperature independent of white brightness.
 * The scene tile/output preview continues using blockColour unchanged.
 */
export function editorBlockColour(b:SceneBlock):string{
 if(b.value===0){
  return b.white_brightness>0
   ?whitePreview(2000+4536*b.white_temperature/1000,100)
   :"rgb(0,0,0)";
 }
 return hsColor(b.hue%360,b.saturation/10,100);
}
export function sliderTrack(d:SceneDraft,target:SliderTarget):string{
 switch(target.field){
 case "timing_a":return "linear-gradient(90deg,var(--divider-color),var(--primary-color))";
 case "value":return "linear-gradient(90deg,#000,#fff)";
 case "hue":return "linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)";
 case "saturation":return "linear-gradient(90deg,white,"+(d.blocks.map(b=>hsColor(b.hue%360,100)).join(",")||"red")+")";
 }
}
