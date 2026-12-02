import {LitElement,html,css,nothing} from "lit";
import {live} from "lit/directives/live.js";
import {repeat} from "lit/directives/repeat.js";
import {addBlock,MAX_BASIC_BLOCKS,hasSceneName,moveBlock,draftChanged,type SceneDraft} from "./scene-draft";
import {editNumber,editTransition,NUMERIC_LIMITS,type NumericField} from "./advanced-model";
import {editorBlockColour} from "./scene-editor-model";
import {flowingBackground} from "./scene-preview";
import {strings} from "./localize";

class LedvanceAdvancedSceneEditor extends LitElement{
 static properties={draft:{attribute:false},language:{attribute:false},disabled:{type:Boolean},pending:{type:Boolean},message:{attribute:false},expanded:{state:true},invalid:{state:true}};
 declare draft:SceneDraft;declare language?:string;declare disabled:boolean;declare pending:boolean;declare message?:string;
 declare expanded:Set<number>;declare invalid:Set<string>;
 constructor(){super();this.expanded=new Set([0]);this.invalid=new Set();}
 private change(draft:SceneDraft){if(!this.disabled&&!this.pending)this.dispatchEvent(new CustomEvent("draft-change",{detail:draft,bubbles:true,composed:true}));}
 private mark(key:string,invalid:boolean){const next=new Set(this.invalid);invalid?next.add(key):next.delete(key);this.invalid=next;}
 private toggle(i:number){const next=new Set(this.expanded);next.has(i)?next.delete(i):next.add(i);this.expanded=next;}
 private cancel(){if(this.pending)return;if((this.invalid.size||draftChanged(this.draft))&&!window.confirm(strings(this.language).discardConfirm))return;this.dispatchEvent(new CustomEvent("draft-cancel",{bubbles:true,composed:true}));}
 private actions(){const t=strings(this.language);return html`<button class="primary" aria-label=${t.saveScene} title=${this.pending?t.saving:t.saveScene} ?disabled=${this.disabled||this.pending||!hasSceneName(this.draft)||!!this.invalid.size} @click=${()=>{if(!this.invalid.size&&!this.disabled&&!this.pending&&hasSceneName(this.draft))this.dispatchEvent(new CustomEvent("draft-save",{bubbles:true,composed:true}));}}><ha-icon icon="mdi:content-save-outline"></ha-icon></button><button aria-label=${t.cancel} title=${t.cancel} ?disabled=${this.pending} @click=${()=>this.cancel()}><ha-icon icon="mdi:close-box-outline"></ha-icon></button>`;}
 private numberField(label:string,field:NumericField,value:number,index?:number){
  const [min,max]=NUMERIC_LIMITS[field],key=index===undefined?field:index+":"+field,t=strings(this.language);
  return html`<label>${label}<input type="number" inputmode="numeric" min=${min} max=${max} step="1" required .value=${this.invalid.has(key)?live(this.renderRoot.querySelector<HTMLInputElement>('input[data-field="'+key+'"]')?.value??String(value)):live(String(value))} data-field=${key} aria-invalid=${this.invalid.has(key)} @input=${(e:Event)=>{if(this.disabled||this.pending)return;const el=e.target as HTMLInputElement;const next=editNumber(this.draft,field,el.value,index);this.mark(key,!next);if(next)this.change(next);}}><small>${this.invalid.has(key)?t.invalidNumber+" ("+min+"–"+max+")":min+"–"+max}</small></label>`;
 }
 private restructure(next:SceneDraft,expanded:Set<number>){if(this.invalid.size)return;this.expanded=expanded;this.change(next);}
 private move(i:number,delta:number){const to=i+delta;this.restructure(moveBlock(this.draft,i,delta),new Set([...this.expanded].map(n=>n===i?to:n===to?i:n)));}
 static styles=css`
 :host{display:block;min-width:0}fieldset{display:grid;gap:12px;border:0;padding:0;margin:0;min-width:0}fieldset:disabled{opacity:.55}
 h3,p{margin:0}h3{flex:1;min-width:0;overflow-wrap:anywhere}p,small{font-size:.85rem;color:var(--secondary-text-color)}
 .head,.foot,.row{display:flex;align-items:center;gap:6px}.head{padding:6px 0 12px}.foot{justify-content:flex-end;border-top:1px solid var(--divider-color);padding-top:12px;margin-top:12px}
 .head button,.foot button{display:grid;place-items:center;width:44px;flex:none}.grow{flex:1;min-width:0}
 label{display:grid;gap:5px;min-width:0}button,input,select{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px;min-height:44px;min-width:0}input,select{width:100%}button{cursor:pointer}button:disabled{opacity:.5;cursor:default}
 button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color)}input[aria-invalid=true]{border-color:var(--error-color)}.error,.required{color:var(--error-color)}.primary{color:var(--primary-color);border-color:var(--primary-color)}
 .preview{height:48px;border-radius:8px;border:1px solid var(--divider-color)}.block{border:1px solid var(--divider-color);border-radius:9px;padding:8px;display:grid;gap:8px}.swatch{width:28px;height:28px;flex:none;border-radius:50%;border:1px solid var(--divider-color)}
 .block-head{flex-wrap:wrap}.block-toggle{display:flex;align-items:center;gap:6px;flex:1;min-width:100px;text-align:left;border:0}.block-toggle strong{flex:1;overflow-wrap:anywhere}.block-actions{display:flex;gap:4px}.block-actions button{min-width:36px;padding:5px}
 .fields{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr))}.detail{display:grid;gap:12px;border-top:1px solid var(--divider-color);padding-top:10px}.detail[hidden]{display:none}
 `;
 render(){const d=this.draft,t=strings(this.language);if(!d)return nothing;
 return html`<div class="head"><h3>${d.original&&!d.copy?t.editScene:t.newScene} – Advanced</h3>${this.actions()}</div>
 ${this.message?html`<p class="error" role="alert">${this.message}</p>`:nothing}
 <fieldset ?disabled=${this.disabled||this.pending}>
 <label>${t.sceneName} *<input required maxlength="120" .value=${live(d.name)} @input=${(e:Event)=>this.change({...this.draft,name:(e.target as HTMLInputElement).value})}></label>
 <div class="preview" style=${"background:"+flowingBackground(d.blocks.map(editorBlockColour))}></div>
 ${this.numberField(t.sceneHeader,"header",d.header)}
 <p>${t.advancedNotice}</p>
 ${repeat(d.blocks,(_,i)=>i,(b,i)=>html`<div class="block">
 <div class="row block-head"><button class="block-toggle" aria-expanded=${this.expanded.has(i)} @click=${()=>this.toggle(i)}><span class="swatch" style=${"background:"+editorBlockColour(b)}></span><strong>${t.colour} ${i+1}</strong><ha-icon icon=${this.expanded.has(i)?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button><div class="block-actions">
 <button aria-label=${t.moveUp} ?disabled=${i===0||!!this.invalid.size} @click=${()=>this.move(i,-1)}>↑</button><button aria-label=${t.moveDown} ?disabled=${i===d.blocks.length-1||!!this.invalid.size} @click=${()=>this.move(i,1)}>↓</button><button aria-label=${t.removeBlock} ?disabled=${d.blocks.length<=1||!!this.invalid.size} @click=${()=>this.restructure({...d,blocks:d.blocks.filter((_,j)=>j!==i)},new Set([...this.expanded].filter(n=>n!==i).map(n=>n>i?n-1:n)))}>×</button></div></div>
 <div class="detail" ?hidden=${!this.expanded.has(i)}>
 <label>${t.transition}<select .value=${live(String(b.transition))} @change=${(e:Event)=>{const next=editTransition(this.draft,i,Number((e.target as HTMLSelectElement).value));if(next)this.change(next);}}><option value="0">${t.staticFilter}</option><option value="1">${t.jump}</option><option value="2">${t.fade}</option></select></label>
 <div class="fields">${this.numberField("Timing A","timing_a",b.timing_a,i)}${this.numberField("Timing B","timing_b",b.timing_b,i)}</div>
 <div class="fields">${this.numberField(t.hue+" (H)","hue",b.hue,i)}${this.numberField(t.saturation+" (S)","saturation",b.saturation,i)}${this.numberField(t.brightness+" (V)","value",b.value,i)}</div>
 <div class="fields">${this.numberField(t.whiteBrightness,"white_brightness",b.white_brightness,i)}${this.numberField(t.whiteTemperature,"white_temperature",b.white_temperature,i)}</div>
 </div></div>`)}
 <button ?disabled=${d.blocks.length>=MAX_BASIC_BLOCKS||!!this.invalid.size} @click=${()=>this.restructure(addBlock(d),new Set([...this.expanded,d.blocks.length]))}>+ ${t.addBlock}</button>
 ${d.blocks.length>=MAX_BASIC_BLOCKS?html`<small>${t.blockLimit}</small>`:nothing}
 </fieldset><div class="foot">${this.actions()}</div>
 ${this.invalid.size?html`<p class="error" role="status">${t.invalidNumber}</p>`:nothing}
 ${this.message?html`<p class="error" role="status">${this.message}</p>`:nothing}`;
 }
}
if(!customElements.get("ledvance-advanced-scene-editor"))customElements.define("ledvance-advanced-scene-editor",LedvanceAdvancedSceneEditor);
