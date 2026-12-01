export type LightMode = "white" | "colour" | "scene";
export type Attributes = Record<string,unknown>;
export function clamp(n:number,min:number,max:number){return Math.max(min,Math.min(max,n));}
export function brightnessValue(percent:number){return Math.max(1,Math.round(clamp(percent,1,100)*255/100));}
export function modeOf(a:Attributes,workMode?:string|null):LightMode {
  if(a.work_mode==="white"||a.work_mode==="colour")return a.work_mode;
  if(a.work_mode==="scene"||a.work_mode==="music")return "scene";
  if(typeof a.effect==="string" && a.effect) return "scene";
  if(a.color_mode==="color_temp"||a.color_mode==="brightness")return "white";
  if(a.color_mode==="hs")return "colour";
  return workMode==="white"||workMode==="colour"?workMode:"scene";
}
export function capabilities(a:Attributes){
  const modes=Array.isArray(a.supported_color_modes)?a.supported_color_modes:[];
  return {white:modes.includes("color_temp"),colour:modes.includes("hs")};
}
export function storedHS(a:Attributes):[number,number]|undefined {
  const v=a.stored_hs_color;
  return Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==="number"&&Number.isFinite(n))&&v[0]>=0&&v[0]<=360&&v[1]>=0&&v[1]<=100?[v[0]%360,v[1]]:undefined;
}
export function storedBrightness(a:Attributes,mode:"white"|"colour"):number|undefined {
  const v=a[mode==="white"?"brightness_white":"brightness_colour"];
  return typeof v==="number"&&Number.isInteger(v)&&v>=1&&v<=255?v:undefined;
}
export function storedKelvin(a:Attributes):number|undefined {
  const v=a.stored_color_temp_kelvin,[lo,hi]=kelvinRange(a);
  return typeof v==="number"&&Number.isInteger(v)&&v>=lo&&v<=hi?v:undefined;
}
export function restoreMode(a:Attributes,mode:"white"|"colour"):Record<string,unknown>|undefined {
  if(mode==="white"){const v=storedKelvin(a);return v===undefined?undefined:{color_temp_kelvin:v};}
  const hs=storedHS(a);return hs===undefined?undefined:{hs_color:hs};
}
export function kelvinRange(a:Attributes):[number,number]{
  const lo=Number(a.min_color_temp_kelvin),hi=Number(a.max_color_temp_kelvin);
  return Number.isFinite(lo)&&Number.isFinite(hi)&&lo>0&&hi>lo?[lo,hi]:[2700,6500];
}
export function hsFromPoint(x:number,y:number):[number,number]{
  return [(Math.atan2(y,x)*180/Math.PI+450)%360,clamp(Math.hypot(x,y)*100,0,100)];
}
export function hsColor(h:number,s:number,v=100):string{
  const a=s/100,b=v/100;
  const f=(n:number)=>{const k=(n+h/60)%6;return Math.round(255*b*(1-a*Math.max(0,Math.min(k,4-k,1))));};
  return `rgb(${f(5)},${f(3)},${f(1)})`;
}
