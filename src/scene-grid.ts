import {LitElement,html,css,nothing} from "lit";
import {repeat} from "lit/directives/repeat.js";
import type {Scene} from "./api";
import {FILTERS,filterScenes,type SceneFilter} from "./scene-preview";
import {strings} from "./localize";
import "./scene-tile";

class LedvanceSceneGrid extends LitElement{
 static properties={scenes:{attribute:false},activeEffect:{attribute:false},disabled:{type:Boolean},language:{attribute:false},filter:{state:true},motion:{state:true},manage:{type:Boolean}};
 declare manage:boolean;declare scenes:Scene[];declare activeEffect?:string;declare disabled:boolean;declare language?:string;declare filter:SceneFilter;declare motion:boolean;
 constructor(){super();this.manage=false;this.scenes=[];this.disabled=true;this.filter="all";this.motion=true;}
 static styles=css`
 :host{display:block;min-width:0}
 .toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--secondary-text-color);font-size:.85rem;margin:4px 0 8px}
 .filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
 button{font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:9px;padding:7px 10px;cursor:pointer;min-height:36px}
 button[aria-pressed=true]{color:var(--primary-color);border-color:var(--primary-color)}
 button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
 .motion{display:flex;align-items:center;gap:4px;--mdc-icon-size:18px}
 .entry{display:grid;gap:4px;min-width:0}.actions{display:flex;gap:4px;flex-wrap:wrap}.actions button{flex:1;padding:4px;min-height:36px;font-size:.8rem} .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:8px}
 p{color:var(--secondary-text-color);font-size:.8rem;margin:8px 0}
 `;
 render(){
   const t=strings(this.language),filtered=filterScenes(this.scenes,this.filter);
   const names={all:t.allFilter,static:t.staticFilter,dynamic:t.dynamicFilter,user:t.userFilter};
   return html`<div class="toolbar"><span>${t.scenes}: ${filtered.length}/${this.scenes.length}</span>${this.manage?html`<button @click=${()=>this.dispatchEvent(new CustomEvent("scene-edit",{detail:{},bubbles:true,composed:true}))}>+ ${t.newScene}</button>`:nothing}<button class="motion" aria-pressed=${!this.motion} aria-label=${this.motion?t.pausePreview:t.resumePreview} title=${this.motion?t.pausePreview:t.resumePreview} @click=${()=>this.motion=!this.motion}><ha-icon icon=${this.motion?"mdi:pause":"mdi:play"}></ha-icon></button></div>
   <div class="filters" role="group" aria-label=${t.filterScenes}>${FILTERS.map(f=>html`<button aria-pressed=${this.filter===f} @click=${()=>this.filter=f}>${names[f]} (${filterScenes(this.scenes,f).length})</button>`)}</div>
   ${filtered.length?html`<div class="grid">${repeat(filtered,s=>s.id,s=>html`<div class="entry"><ledvance-scene-tile .scene=${s} .active=${!!s.effect&&s.effect===this.activeEffect} .disabled=${this.disabled} .language=${this.language} .motion=${this.motion}></ledvance-scene-tile>${this.manage?html`<div class="actions"><button ?disabled=${!s.valid} @click=${()=>this.dispatchEvent(new CustomEvent("scene-edit",{detail:{id:s.id,copy:s.source!=="user"},bubbles:true,composed:true}))}>${s.source==="user"?t.editScene:t.copyScene}</button>${s.source==="user"?html`<button aria-label=${t.deleteScene} @click=${()=>this.dispatchEvent(new CustomEvent("scene-delete",{detail:{id:s.id},bubbles:true,composed:true}))}><ha-icon icon="mdi:delete-outline"></ha-icon></button>`:nothing}</div>`:nothing}</div>`)}</div>`:html`<p>${t.empty}</p>`}
   <p>${t.previewNote}</p>`;
 }
}
if(!customElements.get("ledvance-scene-grid"))customElements.define("ledvance-scene-grid",LedvanceSceneGrid);
