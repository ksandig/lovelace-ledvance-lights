import type {SceneBlock} from "./api";
import {hsColor,whitePreview} from "./light-model";
import {hasMixed,patchBlock,setGlobal,uniform,type SceneDraft} from "./scene-draft";

export type SliderTarget={field:"timing_a"}|{field:"hue"|"saturation"|"value";index:number};
export type SliderPreview={target:SliderTarget;value:number;base:SceneDraft};
export function sameTarget(a:SliderTarget,b:SliderTarget):boolean{
 return a.field===b.field&&("index" in a?("index" in b&&a.index===b.index):!("index" in b));
}
export function sliderValue(d:SceneDraft,target:SliderTarget):number|undefined{
 return "index" in target?d.blocks[target.index]?.[target.field]:uniform(d,target.field);
}
export function sliderDraft(d:SceneDraft,target:SliderTarget,value:number):SceneDraft{
 if("index" in target)return d.blocks[target.index]?patchBlock(d,target.index,{[target.field]:value}):d;
 return setGlobal(d,target.field,value);
}
export function previewDraft(d:SceneDraft,preview?:SliderPreview):SceneDraft{
 return preview?.base===d?sliderDraft(d,preview.target,preview.value):d;
}
export function commitSlider(d:SceneDraft,target:SliderTarget,value:number,confirm:()=>boolean):SceneDraft{
 if("index" in target&&!d.blocks[target.index])return d;
 if(!Number.isInteger(value)||value<(target.field==="timing_a"?1:0)||value>(target.field==="hue"?360:target.field==="timing_a"?100:1000))return d;
 if(!("index" in target)&&hasMixed(d,target.field)){if(!confirm())return d;}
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
 case "saturation":return "linear-gradient(90deg,white,"+hsColor((d.blocks[target.index]?.hue??0)%360,100)+")";
 }
}

/** Follow the selected colour through structural edits; -1 means collapsed. */
export function remapBasicExpanded(open:number,index:number,to?:number):number{
 if(to===undefined)return open===index?-1:open>index?open-1:open;
 return open===index?to:open===to?index:open;
}
