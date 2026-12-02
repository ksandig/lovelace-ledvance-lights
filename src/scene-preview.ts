import type {Scene,SceneBlock} from "./api";
import {hsColor,whitePreview,clamp} from "./light-model";

export type SceneFilter="all"|"static"|"dynamic"|"user";
export type PreviewFrame={color:string;offset:number;easing:string};
export type PreviewPlan={colors:string[];frames:PreviewFrame[];duration:number;animated:boolean};
export const FILTERS:SceneFilter[]=["all","static","dynamic","user"];
export function isDynamic(scene:Scene){return Array.isArray(scene.blocks)&&scene.blocks.some(b=>b.transition===1||b.transition===2);}
export function filterScenes(scenes:Scene[],filter:SceneFilter):Scene[]{
  return scenes.filter(s=>filter==="all"||(filter==="user"?s.source==="user":filter==="dynamic"?isDynamic(s):!isDynamic(s)));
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
/** Approximate relative speed only. Slow enough to avoid rapid flashing.
 * A controls relative segment length, B is deliberately not treated as verified firmware timing.
 * Transition belongs to the destination block. A single block has no second colour to animate.
 */
export function previewPlan(scene:Scene):PreviewPlan|undefined{
  if(!scene.valid||!Array.isArray(scene.blocks)||!scene.blocks.length||!scene.blocks.every(validBlock))return undefined;
  const blocks=scene.blocks, colors=blocks.map(blockColour);
  const animated=isDynamic(scene)&&colors.length>1&&new Set(colors).size>1;
  if(!animated)return {colors,frames:[],duration:0,animated:false};
  const durations=blocks.map(b=>Math.round(1200+3800*(100-clamp(b.timing_a,1,100))/99));
  const duration=durations.reduce((a,b)=>a+b,0);
  const frames:PreviewFrame[]=[];
  let elapsed=0;
  for(let i=0;i<blocks.length;i++){
    const next=(i+1)%blocks.length;
    frames.push({color:colors[i],offset:elapsed/duration,easing:blocks[next].transition===2?"linear":"steps(1,end)"});
    elapsed+=durations[next];
  }
  frames.push({color:colors[0],offset:1,easing:"linear"});
  return {colors,frames,duration,animated};
}
export function paletteBackground(colors:string[]):string{
  if(!colors.length)return "var(--secondary-background-color)";
  if(colors.length===1)return colors[0];
  return "linear-gradient(90deg,"+colors.map((c,i)=>c+" "+(100*i/colors.length)+"% "+(100*(i+1)/colors.length)+"%").join(",")+")";
}
