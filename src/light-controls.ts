import { LitElement,html,css } from "lit";
import { hsFromPoint,hsColor,brightnessValue,kelvinRange,storedHS,storedBrightness,storedKelvin,selectedColour,selectedWhite,type Attributes,type LightMode } from "./light-model";
import { strings } from "./localize";
class LedvanceLightControls extends LitElement {
 static properties={attrs:{attribute:false},mode:{attribute:false},disabled:{type:Boolean,reflect:true},language:{attribute:false},h:{state:true},s:{state:true},brightness:{state:true},kelvin:{state:true}};
 declare attrs:Attributes;declare mode:LightMode;declare disabled:boolean;declare language?:string;
 declare h:number;declare s:number;declare brightness:number;declare kelvin:number;
 private dragging=false;
 private pointer?:number;
 private sync(){const hs=storedHS(this.attrs);this.h=hs?.[0]??0;this.s=hs?.[1]??0;const b=storedBrightness(this.attrs,this.mode==="colour"?"colour":"white");this.brightness=b===undefined?1:Math.max(1,Math.round(b/255*100));const [lo]=kelvinRange(this.attrs);this.kelvin=storedKelvin(this.attrs)??lo;}
 constructor(){super();this.attrs={};this.mode="white";this.disabled=true;this.h=0;this.s=100;this.brightness=100;this.kelvin=4000;}
  protected updated(changed:Map<PropertyKey,unknown>){
   if(changed.has("mode")||(changed.has("disabled")&&this.disabled)){this.dragging=false;this.pointer=undefined;}
   if((changed.has("attrs")||changed.has("mode")||changed.has("disabled"))&&!this.dragging)this.sync();
 }
 private send(data:Record<string,unknown>){if(!this.disabled)this.dispatchEvent(new CustomEvent("light-command",{detail:data,bubbles:true,composed:true}));}
 private point(e:PointerEvent){const r=(e.currentTarget as HTMLElement).getBoundingClientRect();[this.h,this.s]=hsFromPoint((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2));}
 private start(e:PointerEvent){if(this.disabled||!storedHS(this.attrs)||e.button!==0||this.pointer!==undefined)return;this.pointer=e.pointerId;this.dragging=true;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);this.point(e);}
 private move(e:PointerEvent){if(this.pointer===e.pointerId&&this.dragging&&!this.disabled)this.point(e);}
 private end(e:PointerEvent){if(this.pointer!==e.pointerId)return;this.pointer=undefined;this.dragging=false;if(!this.disabled&&storedHS(this.attrs)){this.point(e);this.send({hs_color:[this.h,this.s]});}else this.sync();}
 private cancel(e:PointerEvent){if(this.pointer!==e.pointerId)return;this.pointer=undefined;this.dragging=false;this.sync();}
 private slider(label:string,value:number,min:number,max:number,track:string,onInput:(v:number)=>void,onCommit:()=>void,unit:string,known=true){
   return html`<label><span>${label}<b>${known?Math.round(value)+unit:"—"}</b></span><input type="range" min=${min} max=${max} .value=${String(value)} style=${"--track:"+track} ?disabled=${this.disabled||!known} @input=${(e:Event)=>{this.dragging=true;onInput(Number((e.target as HTMLInputElement).value));}} @change=${()=>{if(!this.dragging)return;this.dragging=false;if(!this.disabled&&known)onCommit();else this.sync();}} @pointercancel=${()=>{this.dragging=false;this.sync();}} @blur=${()=>{if(this.dragging&&this.pointer===undefined){this.dragging=false;this.sync();}}}></label>`;
 }
 static styles=css`
 :host{display:grid;gap:14px;min-width:0;container-type:inline-size}
 .picker{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:12px;align-items:center}
 .wheel{width:100%;aspect-ratio:1;border-radius:50%;position:relative;touch-action:none;background:radial-gradient(circle closest-side,white,rgba(255,255,255,0)),conic-gradient(red 0deg,yellow 60deg,lime 120deg,cyan 180deg,blue 240deg,magenta 300deg,red 360deg);cursor:crosshair;max-width:250px;justify-self:center}
 .wheel[aria-disabled=true]{opacity:.5;cursor:default}
 .marker{position:absolute;width:18px;height:18px;transform:translate(-50%,-50%);border:3px solid white;box-shadow:0 0 0 2px #333;border-radius:50%;pointer-events:none}
 .palette{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;justify-items:center}
 .swatch{box-sizing:border-box;width:100%;max-width:44px;min-width:0;padding:0;aspect-ratio:1;border-radius:50%;border:1px solid var(--divider-color);cursor:pointer}
 .swatch:disabled{opacity:.5;cursor:default}
 .swatch[aria-pressed=true]{outline:2px solid var(--primary-text-color);outline-offset:2px}
 .preview{box-sizing:border-box;height:34px;border-radius:8px;border:1px solid var(--divider-color);width:100%;grid-column:1/-1}
 :host([disabled]) .preview{opacity:.55}
 small{grid-column:1/-1;color:var(--secondary-text-color);text-align:center}
 label{display:grid;gap:8px;min-width:0}
 label span{display:flex;justify-content:space-between;font-size:.9rem}
 input[type=range]{appearance:none;width:100%;height:14px;margin:6px 0;border-radius:12px;background:var(--track);box-shadow:inset 0 0 0 1px #8885;cursor:pointer}
 input[type=range]::-webkit-slider-thumb{appearance:none;width:24px;height:24px;border:3px solid white;border-radius:50%;background:#666;box-shadow:0 1px 5px #0008}
 input[type=range]::-moz-range-thumb{width:18px;height:18px;border:3px solid white;border-radius:50%;background:#666;box-shadow:0 1px 5px #0008}
 input:disabled{opacity:.5;cursor:default}
 @container (max-width:260px){.picker{grid-template-columns:1fr}.palette{grid-template-columns:repeat(4,minmax(0,1fr))}.wheel{max-width:190px}}
 button:focus-visible,input:focus-visible{outline:2px solid var(--primary-color);outline-offset:4px}
 `;
 render(){const t=strings(this.language),[lo,hi]=kelvinRange(this.attrs);
 const hsKnown=storedHS(this.attrs)!==undefined,bKnown=storedBrightness(this.attrs,this.mode==="colour"?"colour":"white")!==undefined,kKnown=storedKelvin(this.attrs)!==undefined;
 const color=selectedColour(this.h,this.s),full=hsColor(this.h,100);
 const hueTrack="linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)";
 const whiteTrack="linear-gradient(90deg,#ff9e38,#fff1dc,#c5ddff)";
 const angle=(this.h-90)*Math.PI/180;
 const colors=[0,30,60,120,180,215,270,300];
 return html`
 ${(!bKnown||(this.mode==="colour"?!hsKnown:!kKnown))?html`<small role="status">${t.missingSettings}</small>`:""}
 ${this.mode==="colour"?html`<div class="picker">
 <div class="wheel" role="img" aria-label=${t.colour} aria-disabled=${this.disabled||!hsKnown} @pointerdown=${this.start} @pointermove=${this.move} @pointerup=${this.end} @pointercancel=${this.cancel} @lostpointercapture=${this.cancel}>
 <span class="marker" ?hidden=${!hsKnown} style=${`left:${50+Math.cos(angle)*this.s/2}%;top:${50+Math.sin(angle)*this.s/2}%;background:${hsColor(this.h,this.s)}`}></span></div>
 <div class="palette">${colors.map(h=>html`<button class="swatch" style=${"background:"+hsColor(h,100)} aria-label=${t.hue+" "+h+"°"} aria-pressed=${Math.abs(this.h-h)<1&&this.s===100} ?disabled=${this.disabled||!hsKnown} @click=${()=>{this.h=h;this.s=100;this.send({hs_color:[h,100]});}}></button>`)}
 <div class="preview" style=${hsKnown?"background:"+color:"background:var(--secondary-background-color)"}></div><small>${t.currentColour}</small></div></div>
 ${this.slider(t.hue,this.h,0,359,hueTrack,v=>this.h=v,()=>this.send({hs_color:[this.h,this.s]}) ,"°",hsKnown)}
 ${this.slider(t.saturation,this.s,0,100,`linear-gradient(90deg,white,${full})`,v=>this.s=v,()=>this.send({hs_color:[this.h,this.s]}) ," %",hsKnown)}
 `:html`<div class="preview" style=${"background:"+(kKnown?selectedWhite(this.kelvin):"var(--secondary-background-color)")}></div>
 ${this.slider(t.temperature,this.kelvin,lo,hi,whiteTrack,v=>this.kelvin=v,()=>this.send({color_temp_kelvin:this.kelvin}) ," K",kKnown)}
 `}
 ${this.slider(t.brightness,this.brightness,1,100,`linear-gradient(90deg,#222,${this.mode==="colour"?hsColor(this.h,this.s):selectedWhite(this.kelvin)})`,v=>this.brightness=v,()=>this.send({brightness:brightnessValue(this.brightness)}) ," %",bKnown)}
 `;}
}
if(!customElements.get("ledvance-light-controls"))customElements.define("ledvance-light-controls",LedvanceLightControls);
