import { LitElement, html, css, nothing } from "lit";
import { discover, listScenes, selectableDevices, canWrite, CommandGate, lightCommand, canManage, encodeScene, mutateScene, type Hass, type Device, type SceneList, type CardConfig } from "./api";
import "./card-editor";
import "./light-controls";
import "./music-studio";
import "./scene-grid";
import "./scene-editor";
import "./advanced-scene-editor";
import type {EditorRequest} from "./advanced-model";
import {newDraft,samePayload,sceneConflict,type SceneDraft} from "./scene-draft";
import {modeOf,capabilities,restoreMode,sceneModeCommand,powerAction,lampColour,networkLabel,type LightMode} from "./light-model";
import { strings } from "./localize";
import { withoutLegacyBlockCountWarning } from "./payload-model";

class LedvanceLightsCard extends LitElement {
  static properties = { hass: {attribute:false}, config: {state:true}, device:{state:true}, library:{state:true}, error:{state:true}, busy:{state:true}, sending:{state:true}, commandError:{state:true}, tab:{state:true},draft:{state:true},saving:{state:true},editorError:{state:true},advanced:{state:true} };
  declare hass?: Hass;
  declare config?: CardConfig;
  declare device?: Device;
  declare library?: SceneList;
  declare error: string;
  declare busy: boolean;
  declare sending:boolean;declare commandError:boolean;declare tab?:LightMode|"music";
  declare advanced:boolean;declare draft?:SceneDraft;declare saving:boolean;declare editorError:string;
  private gate=new CommandGate();
  private configGeneration=0;
  private generation = 0;
  private timer?: ReturnType<typeof setInterval>;
  private queued = false;
  static getConfigElement(){return document.createElement("ledvance-lights-card-editor");}
  static async getStubConfig(hass:Hass):Promise<CardConfig>{
    try { const devices=selectableDevices(await discover(hass)); return {entity:devices[0]?.entity_id??""}; }
    catch {return {entity:""};}
  }
  constructor() { super(); this.advanced=false;this.error=""; this.busy=false;this.sending=false;this.commandError=false;this.saving=false;this.editorError=""; }
  setConfig(config: CardConfig) {
    if (!config || (config.entity && !config.entity.startsWith("light."))) throw new Error("A light entity is required");
    this.draft=undefined;this.editorError="";this.generation++;this.configGeneration++;this.queued=false;this.tab=undefined;this.commandError=false;
    this.device=undefined; this.library=undefined; this.error=""; this.busy=false;
    this.config={...config};
  }
  getCardSize(){return 6;}
  getGridOptions(){return {columns:12,min_columns:6,rows:"auto",min_rows:3};}
  private async command(action:"turn_on"|"turn_off",data:Record<string,unknown>={}){
    const hass=this.hass,device=this.device,state=this.config?.entity?hass?.states[this.config.entity]:undefined;
    if(!this.isConnected||!hass||!device||device.entity_id!==this.config?.entity||(this.gate.busy||this.saving||!!this.draft)||!canWrite(device,this.library,state)||this.error)return;
    const g=this.configGeneration;this.sending=true;this.commandError=false;
    try{await this.gate.run(true,()=>lightCommand(hass,device,action,data));}
    catch{if(g===this.configGeneration){this.commandError=true;this.tab=undefined;}}
    finally{this.sending=false;if(g===this.configGeneration)void this.refresh();}
  }
  private openEditor(id?:string,copy=false,advanced=false){
    if(this.draft||this.saving||this.sending||!canManage(this.device,this.library))return;
    const scene=id?this.library?.scenes.find(s=>s.id===id):undefined;
    if(id&&(!scene||!scene.valid||(!copy&&scene.source!=="user")))return;
    this.advanced=advanced;this.editorError="";this.draft=newDraft(scene,copy||!!scene&&scene.source!=="user");this.tab="scene";
  }
  private async saveDraft(){
    const d=this.draft,h=this.hass,device=this.device,library=this.library,g=this.configGeneration;
    if(!d||!h||!device||!library||this.saving||this.sending||!d.name.trim()||!canManage(device,library))return;
    this.saving=true;this.editorError="";
    try{
      const latest=await listScenes(h,device);
      if(g!==this.configGeneration||!this.isConnected)return;
      if(!canManage(device,latest)||sceneConflict(d,latest.scenes))throw Error(strings(h.language).sceneConflict);
      const edit=d.original&&!d.copy;
      let payload:string|undefined;
      if(!edit||!samePayload(d)){
        const encoded=await encodeScene(h,d.header,d.blocks);
        if(!encoded.valid)throw Error(encoded.issues.filter(i=>!i.warning).map(i=>i.message).join("; ")||strings(h.language).invalidScene);
        const warnings=withoutLegacyBlockCountWarning(encoded.issues).filter(i=>i.warning);
        if(warnings.length&&!window.confirm(warnings.map(i=>i.message).join("\n")))return;
        payload=encoded.payload;
      }
      if(g!==this.configGeneration||!this.isConnected||!canManage(this.device,this.library))return;
      await mutateScene(h,device,latest,edit?"update_scene":"create_scene",{name:d.name.trim(),...(payload!==undefined?{payload}:{}),...(edit?{scene_id:d.original!.id}:{})});
      if(g===this.configGeneration){this.draft=undefined;this.tab="scene";void this.refresh();}
    }catch(e){if(g===this.configGeneration)this.editorError=e instanceof Error?e.message:strings(h.language).commandError;}
    finally{this.saving=false;}
  }
  private async deleteScene(id:string){
    const h=this.hass,device=this.device,library=this.library,g=this.configGeneration;
    const scene=library?.scenes.find(s=>s.id===id);
    if(!h||!device||!library||this.draft||this.saving||this.sending||scene?.source!=="user"||!canManage(device,library))return;
    if(!window.confirm(strings(h.language).deleteConfirm+" "+scene.name+"?"))return;
    this.saving=true;this.editorError="";
    try{
      const latest=await listScenes(h,device);
      if(g!==this.configGeneration||!this.isConnected)return;
      if(sceneConflict(newDraft(scene),latest.scenes))throw Error(strings(h.language).sceneConflict);
      await mutateScene(h,device,latest,"delete_scene",{scene_id:id});
      if(g===this.configGeneration)void this.refresh();
    }catch(e){if(g===this.configGeneration)this.editorError=e instanceof Error?e.message:strings(h.language).commandError;}
    finally{this.saving=false;}
  }
  private selectScene(id:string){
    const scene=this.library?.scenes.find(s=>s.id===id);
    if(scene?.valid&&scene.effect)void this.command("turn_on",{effect:scene.effect});
  }
  private selectMode(mode:LightMode){
    if(this.tab==="music")this.tab=undefined;
    const state=this.config?.entity?this.hass?.states[this.config.entity]:undefined;
    if(!state||this.sending||this.saving||this.draft)return;
    if(mode==="scene"){
      this.tab=mode;
      const data=sceneModeCommand(state.attributes,this.library?.work_mode);
      if(data)void this.command("turn_on",data);
      return;
    }
    const data=restoreMode(state.attributes,mode);
    if(!data)return;
    this.tab=undefined;
    void this.command("turn_on",data);
  }
  connectedCallback(){super.connectedCallback(); if(this.hass && this.config) void this.refresh(); this.timer=setInterval(()=>{if(!document.hidden)void this.refresh(false);},30000);}
  disconnectedCallback(){this.generation++;this.queued=false;this.busy=false;clearInterval(this.timer);super.disconnectedCallback();}
  protected updated(changed: Map<PropertyKey,unknown>){
    if (changed.has("config") || (changed.has("hass") && !changed.get("hass"))) void this.refresh();
    else if(changed.has("hass")&&this.config?.entity){
      const oldHass=changed.get("hass") as Hass|undefined;
      if(oldHass?.language!==this.hass?.language){void this.refresh();return;}
      const previous=oldHass?.states[this.config.entity];
      const next=this.hass?.states[this.config.entity];
      if(previous?.state!==next?.state||previous?.attributes.effect!==next?.attributes.effect||previous?.attributes.color_mode!==next?.attributes.color_mode||previous?.attributes.work_mode!==next?.attributes.work_mode){if(this.tab!=="music")this.tab=undefined;void this.refresh();}
    }
  }
  private async refresh(queue=true){
    if(!this.isConnected || !this.hass || !this.config?.entity) return;
    if(this.busy){if(queue)this.queued=true;return;}
    const generation=++this.generation, hass=this.hass, entity=this.config.entity;
    this.busy=true; this.error="";
    try {
      const devices=await discover(hass);
      if(generation!==this.generation) return;
      this.device=devices.find(d=>d.entity_id===entity);
      if(!this.device || !this.device.storage_available)this.library=undefined;
      if(this.device && this.device.storage_available) {
        const library=await listScenes(hass,this.device);
        if(generation===this.generation) this.library=library;
      }
    } catch {
      if(generation===this.generation) {this.device=undefined;this.library=undefined;this.error="api";}
    } finally {if(generation===this.generation){this.busy=false;if(this.queued){this.queued=false;void this.refresh(false);}}}
  }
  static styles=css`
    :host{display:block;color:var(--primary-text-color)}
    ha-card{padding:16px;box-sizing:border-box}
    header{display:flex;align-items:center;gap:8px;flex-wrap:nowrap}
    h2{font-size:1.15rem;font-weight:600;margin:0;overflow-wrap:anywhere}
    p{margin:6px 0;color:var(--secondary-text-color)}
    button{font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:12px;padding:10px;cursor:pointer;min-height:44px}
    button:disabled{opacity:.55;cursor:default}
    button:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px}
    .icon{display:grid;place-items:center;width:48px;height:48px;min-height:48px;border:0;border-radius:14px;padding:12px;background:var(--secondary-background-color);color:var(--secondary-text-color);flex:none}.icon.on{color:var(--lamp-colour,var(--primary-color))}
    .grow{flex:1;min-width:0}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:12px}
    .tile{border:1px solid var(--divider-color);border-radius:12px;padding:12px;overflow-wrap:anywhere}
    .active{outline:2px solid var(--primary-color);outline-offset:-2px}
    .status{font-size:.85rem}
    .modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}
    .modes button{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;min-width:0;padding:6px 4px;overflow-wrap:anywhere;border-width:2px}
    .modes button[aria-pressed=true]{border:2px solid var(--primary-color);color:var(--primary-color)}
    .tile{text-align:left}
    ha-card{min-width:0}
    .grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr))}
    
  `;
  render(){
    const t=strings(this.hass?.language);
    const state=this.config?.entity ? this.hass?.states[this.config.entity] : undefined;
    const active=state?.attributes.effect;
    const available=state && ["on","off"].includes(state.state);
    const actual=modeOf(state?.attributes??{},this.library?.work_mode),mode=this.draft?"scene":this.tab??actual;
    const caps=capabilities(state?.attributes??{});
    const disabled=this.sending||this.saving||!!this.draft||!!this.error||!canWrite(this.device,this.library,state);
    const on=state?.state==="on",power=powerAction(state?.state),colour=lampColour(state?.attributes??{},actual,on);
    return html`<ha-card aria-busy=${this.sending||this.busy}>
      <header><button class=${"icon"+(on?" on":"")} style=${colour?"--lamp-colour:"+colour:""} aria-label=${!available?t.unavailable:on?t.powerOff:t.powerOn} title=${!available?t.unavailable:on?t.powerOff:t.powerOn} aria-pressed=${on} ?disabled=${disabled||!power} @click=${()=>{if(power)void this.command(power);}}><ha-icon aria-hidden="true" icon=${!available?"mdi:lightbulb-alert-outline":on?(actual==="scene"?"mdi:lightbulb-group":"mdi:lightbulb"):"mdi:lightbulb-outline"}></ha-icon></button><div class="grow">
        <h2>${this.config?.name ?? this.device?.name ?? t.title}</h2>
        <p class="status">${networkLabel(this.device?.mode)}${!available?" · "+t.unavailable:""}</p>
      </div></header>
      ${this.commandError?html`<p role="alert">${t.commandError}</p>`:nothing}
      ${this.error?html`<p role="alert">${t.error}</p>`:nothing}
      ${!this.config?.entity?html`<p>${t.select}</p>`:!this.busy&&!this.error&&!this.device?html`<p>${t.missing}</p>`:nothing}
      ${this.device&&!this.device.storage_available?html`<p role="alert">${t.noStorage}</p>`:nothing}
      ${this.device&&this.library&&!canWrite(this.device,this.library,state)&&available?html`<p>${t.permission}</p>`:nothing}
      ${this.device&&state&&((caps.white&&!restoreMode(state.attributes,"white"))||(caps.colour&&!restoreMode(state.attributes,"colour")))?html`<p role="status">${t.missingSettings}</p>`:nothing}
      ${this.device?html`<div class="modes">${(["white","colour","scene"] as const).map(m=>html`<button aria-pressed=${mode===m} ?disabled=${disabled||(m==="white"&&(!caps.white||!restoreMode(state?.attributes??{},"white")))||(m==="colour"&&(!caps.colour||!restoreMode(state?.attributes??{},"colour")))} @click=${()=>this.selectMode(m)}><ha-icon icon=${m==="white"?"mdi:white-balance-sunny":m==="colour"?"mdi:palette":"mdi:creation"}></ha-icon>${t[m]}</button>`)}<button aria-pressed=${mode==="music"} ?disabled=${!!this.draft||this.saving} @click=${()=>{this.tab="music";}}><ha-icon icon="mdi:music"></ha-icon>${this.hass?.language?.startsWith("de")?"Musik":"Music"}</button></div>`:nothing}
      ${mode==="music"&&this.device?html`<ledvance-music-studio .hass=${this.hass} .device=${this.device}></ledvance-music-studio>`:nothing}
      ${mode!=="scene"&&mode!=="music"&&state?html`<ledvance-light-controls .attrs=${state.attributes} .mode=${mode} .language=${this.hass?.language} .disabled=${disabled||state.state!=="on"||actual!==mode} @light-command=${(e:CustomEvent)=>this.command("turn_on",e.detail)}></ledvance-light-controls>`:nothing}
      ${this.draft?(this.advanced?html`<ledvance-advanced-scene-editor .hass=${this.hass} .draft=${this.draft} .language=${this.hass?.language} .disabled=${!canManage(this.device,this.library)} .pending=${this.saving} .message=${this.editorError} @draft-change=${(e:CustomEvent<SceneDraft>)=>{if(!this.saving)this.draft=e.detail;}} @draft-save=${()=>this.saveDraft()} @draft-cancel=${()=>{if(!this.saving){this.draft=undefined;this.editorError="";}}}></ledvance-advanced-scene-editor>`:html`<ledvance-scene-editor .draft=${this.draft} .language=${this.hass?.language} .disabled=${!canManage(this.device,this.library)} .pending=${this.saving} .message=${this.editorError} @draft-change=${(e:CustomEvent<SceneDraft>)=>{if(!this.saving)this.draft=e.detail;}} @draft-save=${()=>this.saveDraft()} @draft-cancel=${()=>{if(!this.saving){this.draft=undefined;this.editorError="";}}}></ledvance-scene-editor>`):mode==="scene"&&this.library?html`<ledvance-scene-grid .manage=${!this.saving&&!this.sending&&canManage(this.device,this.library)} @scene-edit=${(e:CustomEvent<EditorRequest>)=>this.openEditor(e.detail.id,e.detail.copy,e.detail.advanced)} @scene-delete=${(e:CustomEvent<{id:string}>)=>this.deleteScene(e.detail.id)} .scenes=${this.library.scenes} .activeEffect=${on&&actual==="scene"&&typeof active==="string"?active:undefined} .disabled=${disabled} .language=${this.hass?.language} @scene-select=${(e:CustomEvent<{id:string}>)=>this.selectScene(e.detail.id)}></ledvance-scene-grid>`:nothing}
    ${!this.draft&&this.editorError?html`<p role="alert">${this.editorError}</p>`:nothing}
    </ha-card>`;
  }
}
declare const __LDV_VERSION__: string;
declare const __LDV_REVISION__: string;
if(!customElements.get("ledvance-lights-card")) {
  customElements.define("ledvance-lights-card",LedvanceLightsCard);
  console.info(`[LEDVANCE Lights] Version ${__LDV_VERSION__} · Build ${__LDV_REVISION__}`);
}
const w=window as Window & {customCards?: {type:string;name:string;description:string}[]};
w.customCards ??= [];
if(!w.customCards.some(c=>c.type==="ledvance-lights-card")) w.customCards.push({type:"ledvance-lights-card",name:"LEDVANCE Lights",description:"Local-first light and scene control"});
