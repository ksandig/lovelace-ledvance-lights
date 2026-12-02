import {LitElement,html,css,nothing} from "lit";
import {live} from "lit/directives/live.js";
import {repeat} from "lit/directives/repeat.js";
import {addBlock,MAX_BASIC_BLOCKS,hasSceneName,moveBlock,draftChanged,type SceneDraft} from "./scene-draft";
import {editNumber,editTransition,NUMERIC_LIMITS,svFromPoint,gestureDraft,blockTrack,remapOpenBlocks,type NumericField,type BlockNumericField,type BlockGesture} from "./advanced-model";
import {editorBlockColour} from "./scene-editor-model";
import {flowingBackground} from "./scene-preview";
import {strings} from "./localize";
import {sliderStyles} from "./slider-styles";
import {hsColor} from "./light-model";
import type {SceneBlock,Hass} from "./api";
import "./payload-panel";

class LedvanceAdvancedSceneEditor extends LitElement{
 static properties={draft:{attribute:false},hass:{attribute:false},language:{attribute:false},disabled:{type:Boolean},pending:{type:Boolean},message:{attribute:false},expanded:{state:true},invalid:{state:true},whiteOpen:{state:true},gesture:{state:true}};
 declare draft:SceneDraft;declare hass?:Hass;declare language?:string;declare disabled:boolean;declare pending:boolean;declare message?:string;
 declare expanded:Set<number>;declare invalid:Set<string>;declare whiteOpen:Set<number>;declare gesture?:BlockGesture;
 private pointer?:number;
 private sliderKey?:string;
 constructor(){super();this.expanded=new Set([0]);this.invalid=new Set();this.whiteOpen=new Set();}
 private clearGesture(){this.gesture=undefined;this.pointer=undefined;this.sliderKey=undefined;}
 protected updated(){if(this.gesture&&(this.gesture.base!==this.draft||this.disabled||this.pending))this.clearGesture();}
 private change(draft:SceneDraft){this.clearGesture();if(!this.disabled&&!this.pending)this.dispatchEvent(new CustomEvent("draft-change",{detail:draft,bubbles:true,composed:true}));}
 private mark(key:string,invalid:boolean){const next=new Set(this.invalid);invalid?next.add(key):next.delete(key);this.invalid=next;}
 private toggle(i:number){const next=new Set(this.expanded);next.has(i)?next.delete(i):next.add(i);this.expanded=next;}
 private cancel(){if(this.pending)return;if((this.invalid.size||draftChanged(this.draft))&&!window.confirm(strings(this.language).discardConfirm))return;this.dispatchEvent(new CustomEvent("draft-cancel",{bubbles:true,composed:true}));}
 private actions(){const t=strings(this.language);return html`<button class="primary" aria-label=${t.saveScene} title=${this.pending?t.saving:t.saveScene} ?disabled=${this.disabled||this.pending||!hasSceneName(this.draft)||!!this.invalid.size||!!this.gesture} @click=${()=>{if(!this.gesture&&!this.invalid.size&&!this.disabled&&!this.pending&&hasSceneName(this.draft))this.dispatchEvent(new CustomEvent("draft-save",{bubbles:true,composed:true}));}}><ha-icon icon="mdi:content-save-outline"></ha-icon></button><button aria-label=${t.cancel} title=${t.cancel} ?disabled=${this.pending} @click=${()=>this.cancel()}><ha-icon icon="mdi:close-box-outline"></ha-icon></button>`;}
 private numberField(label:string,field:NumericField,value:number,index?:number){
  const [min,max]=NUMERIC_LIMITS[field],key=index===undefined?field:index+":"+field,t=strings(this.language);
  return html`<label>${label}<input type="number" inputmode="numeric" min=${min} max=${max} step="1" required .value=${this.invalid.has(key)?live(this.renderRoot.querySelector<HTMLInputElement>('input[data-field="'+key+'"]')?.value??String(value)):live(String(value))} data-field=${key} aria-invalid=${this.invalid.has(key)} @input=${(e:Event)=>{if(this.disabled||this.pending)return;const el=e.target as HTMLInputElement;const next=editNumber(this.draft,field,el.value,index);this.mark(key,!next);if(next)this.change(next);}}><small>${this.invalid.has(key)?t.invalidNumber+" ("+min+"–"+max+")":min+"–"+max}</small></label>`;
 }
 private restructure(next:SceneDraft,expanded:Set<number>,whiteOpen=this.whiteOpen){if(this.invalid.size||this.gesture)return;this.expanded=expanded;this.whiteOpen=whiteOpen;this.change(next);}
 private move(i:number,delta:number){const to=i+delta;this.restructure(moveBlock(this.draft,i,delta),remapOpenBlocks(this.expanded,i,to),remapOpenBlocks(this.whiteOpen,i,to));}
 private toggleWhite(i:number){const next=new Set(this.whiteOpen);next.has(i)?next.delete(i):next.add(i);this.whiteOpen=next;}
 private blockField(label:string,field:BlockNumericField,b:SceneBlock,i:number){
  const [min,max]=NUMERIC_LIMITS[field],key=i+":"+field;
  const reset=(el:HTMLInputElement)=>{this.clearGesture();el.value=String(this.draft.blocks[i][field]);};
  return html`<div class="parameter">${this.numberField(label,field,b[field],i)}
  <input type="range" min=${min} max=${max} step="1" aria-label=${label} style=${"--track:"+blockTrack(field,b)} .value=${live(String(b[field]))}
   @input=${(ev:Event)=>{if(this.disabled||this.pending||this.pointer!==undefined)return;const value=Number((ev.target as HTMLInputElement).value);this.sliderKey=key;this.gesture={base:this.draft,index:i,patch:{[field]:value}};}}
   @change=${(ev:Event)=>{const el=ev.target as HTMLInputElement;if(this.disabled||this.pending||this.sliderKey!==key||this.gesture?.base!==this.draft){reset(el);return;}const next=gestureDraft(this.draft,this.gesture);this.mark(key,false);this.change(next);}}
   @pointercancel=${(ev:Event)=>reset(ev.target as HTMLInputElement)} @blur=${(ev:Event)=>{if(this.sliderKey===key)reset(ev.target as HTMLInputElement);}}
   @keydown=${(ev:KeyboardEvent)=>{if(ev.key==="Escape"&&this.sliderKey===key){ev.preventDefault();reset(ev.target as HTMLInputElement);}}}>
  </div>`;
 }
 private svPoint(e:PointerEvent,i:number){
  const rect=(e.currentTarget as HTMLElement).getBoundingClientRect(),patch=svFromPoint(e.clientX-rect.left,e.clientY-rect.top,rect.width,rect.height);
  if(patch){this.gesture={base:this.draft,index:i,patch};}
 }
 private svStart(e:PointerEvent,i:number){
  if(this.disabled||this.pending||e.button!==0||this.pointer!==undefined)return;
  this.clearGesture();this.pointer=e.pointerId;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);this.svPoint(e,i);
 }
 private svEnd(e:PointerEvent,i:number){
  if(this.pointer!==e.pointerId)return;
  if(this.disabled||this.pending||this.gesture?.base!==this.draft){this.clearGesture();return;}
  this.svPoint(e,i);const next=gestureDraft(this.draft,this.gesture);this.mark(i+":saturation",false);this.mark(i+":value",false);this.change(next);
 }
 private svField(b:SceneBlock,i:number){
  const t=strings(this.language),colour=hsColor(b.hue%360,100);
  return html`<div class="sv" role="img" aria-label=${t.svField} aria-disabled=${!!this.disabled||!!this.pending} style=${"background:linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,"+colour+")"}
   @pointerdown=${(e:PointerEvent)=>this.svStart(e,i)} @pointermove=${(e:PointerEvent)=>{if(this.pointer===e.pointerId&&!this.disabled&&!this.pending)this.svPoint(e,i);}}
   @pointerup=${(e:PointerEvent)=>this.svEnd(e,i)} @pointercancel=${(e:PointerEvent)=>{if(this.pointer===e.pointerId)this.clearGesture();}} @lostpointercapture=${(e:PointerEvent)=>{if(this.pointer===e.pointerId)this.clearGesture();}}>
   <span class="sv-marker" style=${"left:"+b.saturation/10+"%;top:"+(100-b.value/10)+"%;background:"+hsColor(b.hue%360,b.saturation/10,b.value/10)}></span>
  </div>`;
 }
 static styles=[css`
 :host{display:block;min-width:0}fieldset{display:grid;gap:12px;border:0;padding:0;margin:0;min-width:0}fieldset:disabled{opacity:.55}
 h3,p{margin:0}h3{flex:1;min-width:0;overflow-wrap:anywhere}p,small{font-size:.85rem;color:var(--secondary-text-color)}
 .head,.foot,.row{display:flex;align-items:center;gap:6px}.head{padding:6px 0 12px}.foot{justify-content:flex-end;border-top:1px solid var(--divider-color);padding-top:12px;margin-top:12px}
 .head button,.foot button{display:grid;place-items:center;width:44px;flex:none}.grow{flex:1;min-width:0}
 label{display:grid;gap:5px;min-width:0}button,input,select{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px;min-height:44px;min-width:0}input,select{width:100%}button{cursor:pointer}button:disabled{opacity:.5;cursor:default}
 button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color)}input[aria-invalid=true]{border-color:var(--error-color)}.error,.required{color:var(--error-color)}.primary{color:var(--primary-color);border-color:var(--primary-color)}
 .preview{height:48px;border-radius:8px;border:1px solid var(--divider-color)}.block{border:1px solid var(--divider-color);border-radius:9px;padding:8px;display:grid;gap:8px}.swatch{width:28px;height:28px;flex:none;border-radius:50%;border:1px solid var(--divider-color)}
 .block-head{flex-wrap:wrap}.block-toggle{display:flex;align-items:center;gap:6px;flex:1;min-width:100px;text-align:left;border:0}.block-toggle strong{flex:1;overflow-wrap:anywhere}.block-actions{display:flex;gap:4px}.block-actions button{min-width:36px;padding:5px}
 .fields{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr))}.detail{display:grid;gap:12px;border-top:1px solid var(--divider-color);padding-top:10px}.detail[hidden]{display:none}
 .parameter{display:grid;gap:4px;min-width:0}.parameter label{display:grid;grid-template-columns:minmax(0,1fr) 82px;align-items:center;gap:4px 8px}.parameter label small{grid-column:1/-1;text-align:right}.parameter input[type=number]{min-height:36px;padding:5px}.parameter input[type=range]{padding:0;min-height:0;border:0}
 .sv{height:150px;position:relative;border-radius:8px;touch-action:none;cursor:crosshair;margin:8px 9px;border:1px solid var(--divider-color)}.sv-marker{position:absolute;width:15px;height:15px;border:2px solid white;box-shadow:0 0 0 1px #333;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}.sv[aria-disabled=true]{cursor:default}
 .white-toggle{display:flex;align-items:center;justify-content:space-between;text-align:left;width:100%}.white-detail{display:grid;gap:12px}.white-detail[hidden]{display:none}
 `,sliderStyles];
 render(){const d=this.draft,t=strings(this.language);if(!d)return nothing;const display=gestureDraft(d,this.gesture);
 return html`<div class="head"><h3>${d.original&&!d.copy?t.editScene:t.newScene} – Advanced</h3>${this.actions()}</div>
 ${this.message?html`<p class="error" role="alert">${this.message}</p>`:nothing}
 <fieldset ?disabled=${this.disabled||this.pending}>
 <label>${t.sceneName} *<input required maxlength="120" .value=${live(d.name)} @input=${(e:Event)=>this.change({...this.draft,name:(e.target as HTMLInputElement).value})}></label>
 <div class="preview" style=${"background:"+flowingBackground(display.blocks.map(editorBlockColour))}></div>
 ${this.numberField(t.sceneHeader,"header",d.header)}
 <p>${t.advancedNotice}</p>
 ${repeat(display.blocks,(_,i)=>i,(b,i)=>html`<div class="block">
 <div class="row block-head"><button class="block-toggle" aria-expanded=${this.expanded.has(i)} @click=${()=>this.toggle(i)}><span class="swatch" style=${"background:"+editorBlockColour(b)}></span><strong>${t.colour} ${i+1}${[...this.invalid].some(k=>k.startsWith(i+":"))?" ⚠":""}</strong><ha-icon icon=${this.expanded.has(i)?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button><div class="block-actions">
 <button aria-label=${t.moveUp} ?disabled=${i===0||!!this.invalid.size} @click=${()=>this.move(i,-1)}>↑</button><button aria-label=${t.moveDown} ?disabled=${i===d.blocks.length-1||!!this.invalid.size} @click=${()=>this.move(i,1)}>↓</button><button aria-label=${t.removeBlock} ?disabled=${d.blocks.length<=1||!!this.invalid.size} @click=${()=>this.restructure({...d,blocks:d.blocks.filter((_,j)=>j!==i)},remapOpenBlocks(this.expanded,i),remapOpenBlocks(this.whiteOpen,i))}>×</button></div></div>
 <div class="detail" ?hidden=${!this.expanded.has(i)}>
 <label>${t.transition}<select .value=${live(String(b.transition))} @change=${(e:Event)=>{const next=editTransition(this.draft,i,Number((e.target as HTMLSelectElement).value));if(next)this.change(next);}}><option value="0">${t.staticFilter}</option><option value="1">${t.jump}</option><option value="2">${t.fade}</option></select></label>
  ${this.blockField("Timing A","timing_a",b,i)}${this.blockField("Timing B","timing_b",b,i)}
 <strong>${t.colour}</strong>${this.svField(b,i)}
 ${this.blockField(t.hue+" (H)","hue",b,i)}${this.blockField(t.saturation+" (S)","saturation",b,i)}${this.blockField(t.brightness+" (V)","value",b,i)}
 <button class="white-toggle" aria-expanded=${this.whiteOpen.has(i)} @click=${()=>this.toggleWhite(i)}>${t.whiteChannels}${this.invalid.has(i+":white_brightness")||this.invalid.has(i+":white_temperature")?" ⚠":""}<ha-icon icon=${this.whiteOpen.has(i)?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button>
 <div class="white-detail" ?hidden=${!this.whiteOpen.has(i)}>${this.blockField(t.whiteBrightness,"white_brightness",b,i)}${this.blockField(t.whiteTemperature,"white_temperature",b,i)}</div>
 </div></div>`)}
 <button ?disabled=${d.blocks.length>=MAX_BASIC_BLOCKS||!!this.invalid.size} @click=${()=>this.restructure(addBlock(d),new Set([...this.expanded,d.blocks.length]))}>+ ${t.addBlock}</button>
 ${d.blocks.length>=MAX_BASIC_BLOCKS?html`<small>${t.blockLimit}</small>`:nothing}
 <ledvance-payload-panel .draft=${d} .display=${display} .hass=${this.hass} .language=${this.language} .disabled=${this.disabled||this.pending} .uncommitted=${!!this.invalid.size||!!this.gesture} @payload-import=${(e:CustomEvent<SceneDraft>)=>{if(this.disabled||this.pending||this.invalid.size||this.gesture)return;this.expanded=new Set([0]);this.whiteOpen=new Set();this.change(e.detail);}}></ledvance-payload-panel>
 </fieldset><div class="foot">${this.actions()}</div>
 ${this.invalid.size?html`<p class="error" role="status">${t.invalidNumber}</p>`:nothing}
 ${this.message?html`<p class="error" role="status">${this.message}</p>`:nothing}`;
 }
}
if(!customElements.get("ledvance-advanced-scene-editor"))customElements.define("ledvance-advanced-scene-editor",LedvanceAdvancedSceneEditor);
