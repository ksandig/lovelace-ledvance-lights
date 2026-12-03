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

/** Illustrative black-body approximation, not calibrated device output. */
export function whitePreview(kelvin:number,brightness:number):string {
  const t=clamp(kelvin,1000,40000)/100;
  const r=t<=66?255:329.698727446*Math.pow(t-60,-0.1332047592);
  const g=t<=66?99.4708025861*Math.log(t)-161.1195681661:288.1221695283*Math.pow(t-60,-0.0755148492);
  const b=t>=66?255:t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307;
  const scale=clamp(brightness,0,100)/100;
  return `rgb(${[r,g,b].map(n=>Math.round(clamp(n,0,255)*scale)).join(",")})`;
}

/** Selected colour, deliberately independent of the output brightness. */
export function selectedColour(h:number,s:number):string {return hsColor(h,s,100);}
export function selectedWhite(kelvin:number):string {return whitePreview(kelvin,100);}
export function lampColour(a:Attributes,mode:LightMode,on:boolean):string|undefined {
  if(!on)return undefined;
  if(mode==="colour"){const hs=storedHS(a);return hs?selectedColour(...hs):undefined;}
  if(mode==="white"){const k=storedKelvin(a);return k===undefined?undefined:selectedWhite(k);}
  // Scene output changes autonomously; do not imply a measured live colour.
  return undefined;
}
export function networkLabel(mode?:string):string {
  return mode==="lan_only"?"LAN-only":mode==="cloud_only"?"Cloud-only":mode==="hybrid"?"Hybrid":"—";
}


/** Explicit scene activation preserves stored DP25; music is not scene mode.
 * A reported scene mode is a no-op, even when the light is off.
 */
export function sceneModeCommand(a:Attributes,workMode?:string|null):Record<string,unknown>|undefined {
  const reported=typeof a.work_mode==="string"?a.work_mode:workMode;
  return reported==="scene"?undefined:{effect:"scene"};
}
export function powerAction(state?:string):"turn_on"|"turn_off"|undefined {
  return state==="on"?"turn_off":state==="off"?"turn_on":undefined;
}
