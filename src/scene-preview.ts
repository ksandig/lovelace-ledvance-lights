import type {Scene,SceneBlock} from "./api";
import {hsColor,whitePreview,clamp} from "./light-model";

export type SceneFilter="all"|"static"|"dynamic"|"user"|"tuya"|"mood"|"flag";
export type PreviewPlan={colors:string[];duration:number;animated:boolean};
export const FILTERS:SceneFilter[]=["all","static","dynamic","user","tuya","mood","flag"];
export function isDynamic(scene:Scene){return Array.isArray(scene.blocks)&&scene.blocks.some(b=>b.transition===1||b.transition===2);}
export function isFlag(scene:Scene){return scene.source==="builtin"&&scene.category==="flag";}
export function isMood(scene:Scene){return scene.source==="builtin"&&scene.category==="mood";}
export function filterScenes(scenes:Scene[],filter:SceneFilter):Scene[]{
  return scenes.filter(s=>filter==="all"||(filter==="user"?s.source==="user":filter==="tuya"?s.source==="tuya":filter==="flag"?isFlag(s):filter==="mood"?isMood(s):filter==="dynamic"?isDynamic(s):!isDynamic(s)));
}
function validBlock(b:SceneBlock):boolean{
  return !!b&&[b.hue,b.saturation,b.value,b.white_brightness,b.white_temperature,b.timing_a,b.timing_b,b.transition].every(Number.isFinite)
    &&b.hue>=0&&b.hue<=360&&[b.saturation,b.value,b.white_brightness,b.white_temperature].every(n=>n>=0&&n<=1000)
    &&[0,1,2].includes(b.transition);
}
/** Illustrative RGB preview. White and RGB channels are not a calibrated optical model. */
export function blockColour(b:SceneBlock):string{
  if(b.value===0&&b.white_brightness>0)return whitePreview(2000+4536*b.white_temperature/1000,b.white_brightness/10);
  return hsColor(b.hue%360,b.saturation/10,b.value/10);
}
/** Spatial preview, deliberately not a temporal simulation of the device.
 * Timing A determines a gentle relative speed. Timing B remains uninterpreted.
 */
export function previewPlan(scene:Scene):PreviewPlan|undefined{
  if(!scene.valid||!Array.isArray(scene.blocks)||!scene.blocks.length||!scene.blocks.every(validBlock))return undefined;
  const blocks=scene.blocks, colors=blocks.map(blockColour);
  const animated=!isFlag(scene)&&isDynamic(scene)&&colors.length>1&&new Set(colors).size>1;
  const dynamic=blocks.filter(b=>b.transition===1||b.transition===2);
  const speed=dynamic.length?dynamic.reduce((sum,b)=>sum+clamp(b.timing_a,1,100),0)/dynamic.length:1;
  return {colors,animated,duration:animated?Math.round(10000+14000*(100-speed)/99):0};
}
/** A seamless period, duplicated so a 50% translation loops exactly. */
export function flowingBackground(colors:string[]):string{
  if(colors.length<2)return paletteBackground(colors);
  const repeated=[...colors,...colors,colors[0]];
  return "linear-gradient(90deg,"+repeated.map((c,i)=>c+" "+(100*i/(repeated.length-1))+"%").join(",")+")";
}
export function paletteBackground(colors:string[]):string{
  if(!colors.length)return "var(--secondary-background-color)";
  if(colors.length===1)return colors[0];
  return "linear-gradient(90deg,"+colors.map((c,i)=>c+" "+(100*i/colors.length)+"% "+(100*(i+1)/colors.length)+"%").join(",")+")";
}
