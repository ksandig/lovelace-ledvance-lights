import {LitElement,html,css,nothing} from "lit";
import {repeat} from "lit/directives/repeat.js";
import type {Scene} from "./api";
import {FILTERS,filterScenes,type SceneFilter} from "./scene-preview";
import {strings} from "./localize";
import {sceneLabel,sourceLabel} from "./scene-label";
import "./scene-tile";
import {managementActions,managementSelection} from "./scene-draft";
import {editorRequest} from "./advanced-model";

class LedvanceSceneGrid extends LitElement{
 static properties={scenes:{attribute:false},activeEffect:{attribute:false},disabled:{type:Boolean},language:{attribute:false},filter:{state:true},motion:{state:true},manage:{type:Boolean},selected:{state:true},advanced:{state:true}};
 declare advanced:boolean;declare selected:string;declare manage:boolean;declare scenes:Scene[];declare activeEffect?:string;declare disabled:boolean;declare language?:string;declare filter:SceneFilter;declare motion:boolean;
 constructor(){super();this.selected="";this.advanced=false;this.manage=false;this.scenes=[];this.disabled=true;this.filter="all";this.motion=true;}
 private get dialog(){return this.renderRoot.querySelector<HTMLDialogElement>("dialog");}
 private openManager(){
   if(!this.manage)return;
   this.advanced=false;
   this.selected=managementSelection(this.scenes,this.activeEffect);
   this.dialog?.showModal();
 }
 protected updated(){if(!this.manage&&this.dialog?.open)this.dialog.close();}
 private choose(action:"create"|"copy"|"edit"|"delete"){
   if(!this.manage)return;
   const scene=this.scenes.find(s=>s.id===this.selected);
   if(!managementActions(scene)[action])return;
   this.dialog?.close();
   if(action==="delete"){this.dispatchEvent(new CustomEvent("scene-delete",{detail:{id:scene!.id},bubbles:true,composed:true}));return;}
   this.dispatchEvent(new CustomEvent("scene-edit",{detail:editorRequest(action,scene,this.advanced),bubbles:true,composed:true}));
 }
 static styles=css`
 :host{display:block;min-width:0}
 .toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--secondary-text-color);font-size:.85rem;margin:4px 0 8px}
 .filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
 button{font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:9px;padding:7px 10px;cursor:pointer;min-height:36px}
 button[aria-pressed=true]{color:var(--primary-color);border-color:var(--primary-color)}
 button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
 .motion{display:flex;align-items:center;gap:4px;--mdc-icon-size:18px}
 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:8px}
 dialog{box-sizing:border-box;width:min(420px,calc(100vw - 32px));max-height:85dvh;overflow:auto;border:1px solid var(--divider-color);border-radius:16px;background:var(--card-background-color);color:var(--primary-text-color);padding:16px}
 dialog::backdrop{background:#0007} .dialog-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
 .dialog-body{display:grid;gap:10px} .dialog-body label{display:grid;gap:6px}.dialog-body .advanced-choice{display:flex;align-items:center;gap:8px;min-height:36px}.advanced-choice input{width:20px;height:20px;accent-color:var(--primary-color)} select{font:inherit;width:100%;min-height:44px;background:var(--card-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px}
 .dialog-body button{display:flex;align-items:center;gap:10px;text-align:left;min-height:44px}
 .dialog-body button:disabled{opacity:.45;cursor:default} .delete{color:var(--error-color)} .toolbar-actions{display:flex;gap:6px} .icon-button{display:grid;place-items:center;min-width:40px}
 p{color:var(--secondary-text-color);font-size:.8rem;margin:8px 0}
 `;
 render(){
   const t=strings(this.language),filtered=filterScenes(this.scenes,this.filter);
   const actions=managementActions(this.scenes.find(s=>s.id===this.selected));
   const names={all:t.allFilter,static:t.staticFilter,dynamic:t.dynamicFilter,user:t.userFilter,tuya:t.tuyaSource,mood:t.moodFilter,flag:t.flagFilter};
   return html`<div class="toolbar"><span>${t.scenes}: ${filtered.length}/${this.scenes.length}</span><div class="toolbar-actions">${this.manage?html`<button class="icon-button" title=${t.manageScenes} aria-label=${t.manageScenes} @click=${()=>this.openManager()}><ha-icon icon="mdi:cog"></ha-icon></button>`:nothing}<button class="motion" aria-pressed=${!this.motion} aria-label=${this.motion?t.pausePreview:t.resumePreview} title=${this.motion?t.pausePreview:t.resumePreview} @click=${()=>this.motion=!this.motion}><ha-icon icon=${this.motion?"mdi:pause":"mdi:play"}></ha-icon></button></div></div>
   <div class="filters" role="group" aria-label=${t.filterScenes}>${FILTERS.map(f=>html`<button aria-pressed=${this.filter===f} @click=${()=>this.filter=f}>${names[f]} (${filterScenes(this.scenes,f).length})</button>`)}</div>
   ${filtered.length?html`<div class="grid">${repeat(filtered,s=>s.id,s=>html`<ledvance-scene-tile .scene=${s} .label=${sceneLabel(s,this.scenes)} .active=${!!s.effect&&s.effect===this.activeEffect} .disabled=${this.disabled} .language=${this.language} .motion=${this.motion}></ledvance-scene-tile>`)}</div>`:html`<p>${t.empty}</p>`}
   <p>${t.previewNote}</p>
   <dialog aria-labelledby="manager-title"><div class="dialog-head"><strong id="manager-title">${t.manageScenes}</strong><button class="icon-button" title=${t.cancel} aria-label=${t.cancel} @click=${()=>this.dialog?.close()}><ha-icon icon="mdi:close"></ha-icon></button></div>
   <div class="dialog-body"><label>${t.selectTemplate}<select .value=${this.selected} @change=${(e:Event)=>this.selected=(e.target as HTMLSelectElement).value}><option value="" ?selected=${!this.selected}>${t.noTemplate}</option>${this.scenes.map(s=>html`<option value=${s.id} ?selected=${s.id===this.selected}>${sceneLabel(s,this.scenes)} — ${sourceLabel(s,this.language)}</option>`)}</select></label>
   <label class="advanced-choice"><input type="checkbox" .checked=${this.advanced} @change=${(e:Event)=>this.advanced=(e.target as HTMLInputElement).checked}>${t.useAdvanced}</label>
   ${([["create","mdi:plus",t.newScene],["copy","mdi:content-copy",t.copyScene],["edit","mdi:pencil-outline",t.editScene],["delete","mdi:delete-outline",t.deleteScene]] as const).map(([action,icon,label])=>html`<button class=${action==="delete"?"delete":""} ?disabled=${!this.manage||!actions[action]} @click=${()=>this.choose(action)}><ha-icon icon=${icon}></ha-icon>${label}</button>`)}
   </div></dialog>`;
 }
}
if(!customElements.get("ledvance-scene-grid"))customElements.define("ledvance-scene-grid",LedvanceSceneGrid);
