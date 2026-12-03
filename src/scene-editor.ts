import {LitElement,html,css,nothing} from "lit";
import {live} from "lit/directives/live.js";
import {repeat} from "lit/directives/repeat.js";
import {addBlock,MAX_BASIC_BLOCKS,hasSceneName,moveBlock,uniform,setGlobal,hasMixed,draftChanged,type SceneDraft} from "./scene-draft";
import {flowingBackground} from "./scene-preview";
import {strings} from "./localize";
import {sliderStyles} from "./slider-styles";
import {commitSlider,previewDraft,editorBlockColour,sliderTrack,sliderValue,sameTarget,remapBasicExpanded,type SliderTarget,type SliderPreview} from "./scene-editor-model";
class LedvanceSceneEditor extends LitElement{
 static properties={draft:{attribute:false},language:{attribute:false},disabled:{type:Boolean},pending:{type:Boolean},message:{attribute:false},preview:{state:true},expanded:{state:true}};
 declare draft:SceneDraft;declare language?:string;declare disabled:boolean;declare pending:boolean;declare message?:string;
 declare preview?:SliderPreview;
 declare private expanded:number;
 constructor(){super();this.expanded=0;}
 protected updated(changed:Map<PropertyKey,unknown>){
  if(this.preview&&(this.preview.base!==this.draft||this.disabled||this.pending))this.preview=undefined;
 }
 private change(draft:SceneDraft){this.preview=undefined;if(!this.disabled&&!this.pending)this.dispatchEvent(new CustomEvent("draft-change",{detail:draft,bubbles:true,composed:true}));}
 private global(field:"transition",v:number){
  if(hasMixed(this.draft,field)&&!window.confirm(strings(this.language).normalizeWarning))return false;
  this.change(setGlobal(this.draft,field,v));return true;
 }
 private slider(label:string,target:SliderTarget,max:number,min=0){
  const t=strings(this.language),d=this.draft;
  const active=this.preview?.base===d&&sameTarget(this.preview.target,target)?this.preview:undefined;
  const v=active?.value??sliderValue(d,target);
  const mixed=!("index" in target)&&hasMixed(d,target.field);
  const initial=sliderValue(d,target)??Math.round(max/2);
  const format=(n:number)=>target.field==="hue"?n+"°":(max===1000?n/10:n)+" %";
  const reset=(el:HTMLInputElement)=>{this.preview=undefined;el.value=String(initial);};
  return html`<label><span>${label} <b>${active?format(active.value)+(mixed?" ("+t.mixed+")":""):mixed?t.mixed:v===undefined?"—":format(v)}</b></span><input type="range" min=${min} max=${max} step=${max===1000&&initial%10===0?10:1} style=${"--track:"+sliderTrack(previewDraft(d,this.preview),target)} .value=${live(String(v??initial))}
   @input=${(e:Event)=>{if(!this.disabled&&!this.pending)this.preview={target,value:Number((e.target as HTMLInputElement).value),base:this.draft};}}
   @change=${(e:Event)=>{const el=e.target as HTMLInputElement;if(this.disabled||this.pending){reset(el);return;}const pending=this.preview;if(!pending||pending.base!==this.draft||!sameTarget(pending.target,target)){reset(el);return;}const next=commitSlider(this.draft,target,Number(el.value),()=>window.confirm(t.normalizeWarning));this.preview=undefined;if(next===this.draft)reset(el);else this.change(next);}}
   @pointercancel=${(e:Event)=>reset(e.target as HTMLInputElement)}
   @blur=${(e:Event)=>{if(this.preview&&sameTarget(this.preview.target,target))reset(e.target as HTMLInputElement);}}
   @keydown=${(e:KeyboardEvent)=>{if(e.key==="Escape"&&this.preview){e.preventDefault();reset(e.target as HTMLInputElement);}}}></label>`;
 }
 private cancel(){
  if(this.pending)return;
  if(draftChanged(this.draft)&&!window.confirm(strings(this.language).discardConfirm))return;
  this.dispatchEvent(new CustomEvent("draft-cancel",{bubbles:true,composed:true}));
 }
 private actions(){const d=this.draft,t=strings(this.language);return html`<button class="primary" aria-label=${t.saveScene} title=${this.pending?t.saving:t.saveScene} ?disabled=${this.disabled||this.pending||!hasSceneName(d)} @click=${()=>this.dispatchEvent(new CustomEvent("draft-save",{bubbles:true,composed:true}))}><ha-icon icon="mdi:content-save-outline"></ha-icon></button><button aria-label=${t.cancel} title=${t.cancel} ?disabled=${this.pending} @click=${()=>this.cancel()}><ha-icon icon="mdi:close-box-outline"></ha-icon></button>`;}
 static styles=[css`
 :host{display:block;min-width:0}.editor-head{display:flex;align-items:center;gap:8px;background:var(--card-background-color);padding:6px 0 12px}.editor-head h3{flex:1;min-width:0;overflow-wrap:anywhere}.editor-head button,.editor-foot button{display:grid;place-items:center;width:44px;flex:none}.editor-head ha-icon,.editor-foot ha-icon{--mdc-icon-size:24px}fieldset{border:0;padding:0;margin:0;display:grid;gap:12px;min-width:0}h3,p{margin:0}p,small{color:var(--secondary-text-color);font-size:.85rem}label{display:grid;gap:6px;min-width:0}label span{display:flex;justify-content:space-between;gap:8px}input,select,button{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px;min-height:44px;min-width:0}input[type=range]{padding:0;min-height:0;border:0}.required{color:var(--error-color)}.editor-foot{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;border-top:1px solid var(--divider-color);margin-top:12px}button{cursor:pointer}button:disabled,fieldset:disabled{opacity:.55}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color)}.preview{height:48px;border-radius:8px;border:1px solid var(--divider-color)}.block{display:grid;gap:6px;border:1px solid var(--divider-color);border-radius:8px;padding:8px}.row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.grow{flex:1;min-width:0}.block-toggle{display:flex;align-items:center;gap:8px;flex:1;min-width:0;text-align:left;border:0;padding:4px;background:transparent}.block-toggle strong{flex:1;overflow-wrap:anywhere}.block-toggle .swatch{flex:none}.block-controls{display:grid;gap:12px;padding-top:8px;border-top:1px solid var(--divider-color)}.swatch{width:32px;height:32px;border-radius:50%;border:1px solid var(--divider-color)}.primary{color:var(--primary-color);border-color:var(--primary-color)}.error{color:var(--error-color)}.hue{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px}
 `,sliderStyles];
 render(){const d=this.draft,t=strings(this.language);if(!d)return nothing;
 const tr=uniform(d,"transition"),display=previewDraft(d,this.preview);
 return html`<div class="editor-head"><h3>${d.original&&!d.copy?t.editScene:t.newScene} – Basic</h3>${this.actions()}</div>${this.message?html`<p class="error" role="alert">${this.message}</p>`:nothing}<fieldset ?disabled=${this.disabled||this.pending}>
 <label><span style="justify-content:flex-start">${t.sceneName} <b class="required" aria-hidden="true">*</b></span><input required aria-required="true" .value=${d.name} maxlength="120" @input=${(e:Event)=>this.change({...d,name:(e.target as HTMLInputElement).value})}></label>
 <div class="preview" style=${"background:"+flowingBackground(display.blocks.map(editorBlockColour))}></div>
 <label>${t.transition}<select .value=${tr===undefined?"mixed":String(tr)} @change=${(e:Event)=>{const el=e.target as HTMLSelectElement;if(!this.global("transition",Number(el.value)))el.value=tr===undefined?"mixed":String(tr);}}><option value="mixed" disabled>${t.mixed}</option><option value="0">${t.staticFilter}</option><option value="1">${t.jump}</option><option value="2">${t.fade}</option></select></label>
 ${this.slider(t.speed,{field:"timing_a"},100,1)}
 <p>${t.basicNotice}</p>
 ${repeat(d.blocks,(_,i)=>i,(_,i)=>html`<div class="block"><div class="row"><button class="block-toggle" aria-expanded=${this.expanded===i} @click=${()=>{this.preview=undefined;this.expanded=this.expanded===i?-1:i;}}><span class="swatch" style=${"background:"+editorBlockColour(display.blocks[i])}></span><strong>${t.colour} ${i+1}</strong><ha-icon icon=${this.expanded===i?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button><button aria-label=${t.moveUp} ?disabled=${i===0} @click=${()=>{this.expanded=remapBasicExpanded(this.expanded,i,i-1);this.change(moveBlock(d,i,-1));}}>↑</button><button aria-label=${t.moveDown} ?disabled=${i===d.blocks.length-1} @click=${()=>{this.expanded=remapBasicExpanded(this.expanded,i,i+1);this.change(moveBlock(d,i,1));}}>↓</button><button aria-label=${t.removeBlock} ?disabled=${d.blocks.length<=1} @click=${()=>{this.expanded=remapBasicExpanded(this.expanded,i);this.change({...d,blocks:d.blocks.filter((_,j)=>j!==i)});}}>×</button></div>${this.expanded===i?html`<div class="block-controls">${this.slider(t.hue,{field:"hue",index:i},360)}${this.slider(t.saturation,{field:"saturation",index:i},1000)}${this.slider(t.brightness,{field:"value",index:i},1000)}</div>`:nothing}</div>`)}
 <button ?disabled=${d.blocks.length>=MAX_BASIC_BLOCKS} @click=${()=>{const next=addBlock(d);if(next!==d){this.expanded=d.blocks.length;this.change(next);}}}>+ ${t.addBlock}</button>
 ${d.blocks.length>=MAX_BASIC_BLOCKS?html`<small>${t.blockLimit}</small>`:nothing}
 </fieldset><div class="editor-foot">${this.actions()}</div>${this.message?html`<p class="error" role="status">${this.message}</p>`:nothing}`;
 }
}
if(!customElements.get("ledvance-scene-editor"))customElements.define("ledvance-scene-editor",LedvanceSceneEditor);
