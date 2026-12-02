import {LitElement,html,css,nothing} from "lit";
import {repeat} from "lit/directives/repeat.js";
import {addBlock,MAX_BASIC_BLOCKS,hasSceneName,patchBlock,moveBlock,uniform,setGlobal,hasMixed,draftChanged,type SceneDraft} from "./scene-draft";
import {blockColour,flowingBackground} from "./scene-preview";
import {strings} from "./localize";
import {sliderStyles} from "./slider-styles";
import {hsColor} from "./light-model";
class LedvanceSceneEditor extends LitElement{
 static properties={draft:{attribute:false},language:{attribute:false},disabled:{type:Boolean},pending:{type:Boolean},message:{attribute:false}};
 declare draft:SceneDraft;declare language?:string;declare disabled:boolean;declare pending:boolean;declare message?:string;
 private change(draft:SceneDraft){if(!this.disabled&&!this.pending)this.dispatchEvent(new CustomEvent("draft-change",{detail:draft,bubbles:true,composed:true}));}
 private global(field:"timing_a"|"saturation"|"value"|"transition",v:number){
  if(hasMixed(this.draft,field)&&!window.confirm(strings(this.language).normalizeWarning))return false;
  this.change(setGlobal(this.draft,field,v));return true;
 }
 private range(label:string,field:"timing_a"|"saturation"|"value",max:number,min=0){
  const t=strings(this.language),v=uniform(this.draft,field);
  const track=field==="timing_a"?"linear-gradient(90deg,var(--divider-color),var(--primary-color))":flowingBackground(this.draft.blocks.map(b=>field==="saturation"?hsColor(b.hue%360,100):hsColor(b.hue%360,b.saturation/10)));
  const gradient=field==="timing_a"?track:field==="saturation"?`linear-gradient(90deg,white,${this.draft.blocks.map(b=>hsColor(b.hue%360,100)).join(",")})`:`linear-gradient(90deg,#222,${this.draft.blocks.map(b=>hsColor(b.hue%360,b.saturation/10)).join(",")})`;
  return html`<label><span>${label} <b>${hasMixed(this.draft,field)?t.mixed:v===undefined?"—":Math.round(v/(max===1000?10:1))+" %"}</b></span><input type="range" min=${min} max=${max} step=${max===1000?10:1} style=${"--track:"+gradient} .value=${String(v??Math.round(max/2))} @change=${(e:Event)=>{const el=e.target as HTMLInputElement;if(!this.global(field,Number(el.value)))el.value=String(v??Math.round(max/2));}}></label>`;
 }
 private cancel(){
  if(this.pending)return;
  if(draftChanged(this.draft)&&!window.confirm(strings(this.language).discardConfirm))return;
  this.dispatchEvent(new CustomEvent("draft-cancel",{bubbles:true,composed:true}));
 }
 private actions(){const d=this.draft,t=strings(this.language);return html`<button class="primary" aria-label=${t.saveScene} title=${this.pending?t.saving:t.saveScene} ?disabled=${this.disabled||this.pending||!hasSceneName(d)} @click=${()=>this.dispatchEvent(new CustomEvent("draft-save",{bubbles:true,composed:true}))}><ha-icon icon="mdi:content-save-outline"></ha-icon></button><button aria-label=${t.cancel} title=${t.cancel} ?disabled=${this.pending} @click=${()=>this.cancel()}><ha-icon icon="mdi:close-box-outline"></ha-icon></button>`;}
 static styles=[css`
 :host{display:block;min-width:0}.editor-head{display:flex;align-items:center;gap:8px;background:var(--card-background-color);padding:6px 0 12px}.editor-head h3{flex:1;min-width:0;overflow-wrap:anywhere}.editor-head button,.editor-foot button{display:grid;place-items:center;width:44px;flex:none}.editor-head ha-icon,.editor-foot ha-icon{--mdc-icon-size:24px}fieldset{border:0;padding:0;margin:0;display:grid;gap:12px;min-width:0}h3,p{margin:0}p,small{color:var(--secondary-text-color);font-size:.85rem}label{display:grid;gap:6px;min-width:0}label span{display:flex;justify-content:space-between;gap:8px}input,select,button{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px;min-height:44px;min-width:0}input[type=range]{padding:0;min-height:0;border:0}.required{color:var(--error-color)}.editor-foot{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;border-top:1px solid var(--divider-color);margin-top:12px}button{cursor:pointer}button:disabled,fieldset:disabled{opacity:.55}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color)}.preview{height:48px;border-radius:8px;border:1px solid var(--divider-color)}.block{display:grid;gap:6px;border:1px solid var(--divider-color);border-radius:8px;padding:8px}.row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.grow{flex:1;min-width:0}.swatch{width:32px;height:32px;border-radius:50%;border:1px solid var(--divider-color)}.primary{color:var(--primary-color);border-color:var(--primary-color)}.error{color:var(--error-color)}.hue{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px}
 `,sliderStyles];
 render(){const d=this.draft,t=strings(this.language);if(!d)return nothing;
 const tr=uniform(d,"transition");
 return html`<div class="editor-head"><h3>${d.original&&!d.copy?t.editScene:t.newScene} – Basic</h3>${this.actions()}</div>${this.message?html`<p class="error" role="alert">${this.message}</p>`:nothing}<fieldset ?disabled=${this.disabled||this.pending}>
 <label><span style="justify-content:flex-start">${t.sceneName} <b class="required" aria-hidden="true">*</b></span><input required aria-required="true" .value=${d.name} maxlength="120" @input=${(e:Event)=>this.change({...d,name:(e.target as HTMLInputElement).value})}></label>
 <div class="preview" style=${"background:"+flowingBackground(d.blocks.map(blockColour))}></div>
 <label>${t.transition}<select .value=${tr===undefined?"mixed":String(tr)} @change=${(e:Event)=>{const el=e.target as HTMLSelectElement;if(!this.global("transition",Number(el.value)))el.value=tr===undefined?"mixed":String(tr);}}><option value="mixed" disabled>${t.mixed}</option><option value="0">${t.staticFilter}</option><option value="1">${t.jump}</option><option value="2">${t.fade}</option></select></label>
 ${this.range(t.speed,"timing_a",100,1)}${this.range(t.saturation,"saturation",1000)}${this.range(t.brightness,"value",1000)}
 <p>${t.basicNotice}</p>
 ${repeat(d.blocks,(_,i)=>i,(b,i)=>html`<div class="block"><div class="row"><span class="swatch" style=${"background:"+blockColour(b)}></span><strong class="grow">${t.colour} ${i+1}</strong><button aria-label=${t.moveUp} ?disabled=${i===0} @click=${()=>this.change(moveBlock(d,i,-1))}>↑</button><button aria-label=${t.moveDown} ?disabled=${i===d.blocks.length-1} @click=${()=>this.change(moveBlock(d,i,1))}>↓</button><button aria-label=${t.removeBlock} ?disabled=${d.blocks.length<=1} @click=${()=>this.change({...d,blocks:d.blocks.filter((_,j)=>j!==i)})}>×</button></div><label>${t.hue} <b>${b.hue}°</b><input type="range" min="0" max="360" style="--track:linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)" .value=${String(b.hue)} @input=${(e:Event)=>this.change(patchBlock(this.draft,i,{hue:Number((e.target as HTMLInputElement).value)}))}></label></div>`)}
 <button ?disabled=${d.blocks.length>=MAX_BASIC_BLOCKS} @click=${()=>this.change(addBlock(d))}>+ ${t.addBlock}</button>
 ${d.blocks.length>=6?html`<small>${t.blockLimit}</small>`:nothing}
 </fieldset><div class="editor-foot">${this.actions()}</div>`;
 }
}
if(!customElements.get("ledvance-scene-editor"))customElements.define("ledvance-scene-editor",LedvanceSceneEditor);
