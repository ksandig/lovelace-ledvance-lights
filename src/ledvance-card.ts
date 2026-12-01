import { LitElement, html, css, nothing } from "lit";
import { discover, listScenes, selectableDevices, canWrite, type Hass, type Device, type SceneList, type CardConfig } from "./api";
import "./card-editor";
import { strings } from "./localize";

class LedvanceLightsCard extends LitElement {
  static properties = { hass: {attribute:false}, config: {state:true}, device:{state:true}, library:{state:true}, error:{state:true}, busy:{state:true} };
  declare hass?: Hass;
  declare config?: CardConfig;
  declare device?: Device;
  declare library?: SceneList;
  declare error: string;
  declare busy: boolean;
  private generation = 0;
  private timer?: ReturnType<typeof setInterval>;
  private queued = false;
  static getConfigElement(){return document.createElement("ledvance-lights-card-editor");}
  static async getStubConfig(hass:Hass):Promise<CardConfig>{
    try { const devices=selectableDevices(await discover(hass)); return {entity:devices[0]?.entity_id??""}; }
    catch {return {entity:""};}
  }
  constructor() { super(); this.error=""; this.busy=false; }
  setConfig(config: CardConfig) {
    if (!config || (config.entity && !config.entity.startsWith("light."))) throw new Error("A light entity is required");
    this.generation++;this.queued=false;
    this.device=undefined; this.library=undefined; this.error=""; this.busy=false;
    this.config={...config};
  }
  getCardSize(){return 3;}
  connectedCallback(){super.connectedCallback(); if(this.hass && this.config) void this.refresh(); this.timer=setInterval(()=>{if(!document.hidden)void this.refresh(false);},30000);}
  disconnectedCallback(){this.generation++;this.queued=false;this.busy=false;clearInterval(this.timer);super.disconnectedCallback();}
  protected updated(changed: Map<PropertyKey,unknown>){
    if (changed.has("config") || (changed.has("hass") && !changed.get("hass"))) void this.refresh();
    else if(changed.has("hass")&&this.config?.entity){
      const previous=(changed.get("hass") as Hass|undefined)?.states[this.config.entity];
      const next=this.hass?.states[this.config.entity];
      if(previous?.state!==next?.state||previous?.attributes.effect!==next?.attributes.effect)void this.refresh(false);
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
    header{display:flex;align-items:center;gap:12px}
    h2{font-size:1.15rem;font-weight:600;margin:0}
    p{margin:6px 0;color:var(--secondary-text-color)}
    button{font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:12px;padding:10px;cursor:pointer;min-height:44px}
    button:disabled{opacity:.55;cursor:default}
    button:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px}
    .icon{border-radius:14px;padding:12px;background:var(--secondary-background-color);color:var(--primary-color)}
    .grow{flex:1;min-width:0}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:12px}
    .tile{border:1px solid var(--divider-color);border-radius:12px;padding:12px;overflow-wrap:anywhere}
    .active{outline:2px solid var(--primary-color);outline-offset:-2px}
    .status{font-size:.85rem}
  `;
  render(){
    const t=strings(this.hass?.language);
    const state=this.config?.entity ? this.hass?.states[this.config.entity] : undefined;
    const active=state?.attributes.effect;
    const available=state && state.state!=="unavailable" && state.state!=="unknown";
    return html`<ha-card>
      <header><ha-icon class="icon" icon="mdi:lightbulb"></ha-icon><div class="grow">
        <h2>${this.config?.name ?? this.device?.name ?? t.title}</h2>
        <p>${available ? (state.state==="on"?t.on:t.off) : t.unavailable}</p>
      </div><button @click=${()=>this.refresh()} ?disabled=${this.busy} aria-label=${t.refresh}><ha-icon icon="mdi:refresh"></ha-icon></button></header>
      <p class="status">${t.readOnly}</p>
      ${this.busy?html`<p role="status">${t.loading}</p>`:nothing}
      ${this.error?html`<p role="alert">${t.error}</p>`:nothing}
      ${!this.config?.entity?html`<p>${t.select}</p>`:!this.busy&&!this.error&&!this.device?html`<p>${t.missing}</p>`:nothing}
      ${this.device&&!this.device.storage_available?html`<p role="alert">${t.noStorage}</p>`:nothing}
      ${this.device&&this.library&&!canWrite(this.device,this.library,state)&&available?html`<p>${t.permission}</p>`:nothing}
      ${this.device?html`<p>${this.device.mode} · ${t.scenes}: ${this.library?.scenes.length ?? "—"}</p>`:nothing}
      ${this.library?html`<div class="grid">${this.library.scenes.map(s=>html`<div class="tile ${state?.state==="on"&&s.effect!=null&&s.effect===active?"active":""}">${s.name}</div>`)}</div>`:nothing}
    </ha-card>`;
  }
}
if(!customElements.get("ledvance-lights-card")) customElements.define("ledvance-lights-card",LedvanceLightsCard);
const w=window as Window & {customCards?: {type:string;name:string;description:string}[]};
w.customCards ??= [];
if(!w.customCards.some(c=>c.type==="ledvance-lights-card")) w.customCards.push({type:"ledvance-lights-card",name:"LEDVANCE Lights",description:"Local-first light and scene control"});
