import { LitElement, html, css, nothing } from "lit";
import { discover, selectableDevices, type Hass, type Device, type CardConfig } from "./api";
import { strings } from "./localize";

class LedvanceLightsCardEditor extends LitElement {
  static properties = { hass:{attribute:false}, config:{state:true}, devices:{state:true}, busy:{state:true}, failed:{state:true} };
  declare hass?: Hass;
  declare config: CardConfig;
  declare devices: Device[];
  declare busy: boolean;
  declare failed: boolean;
  private generation=0;
  constructor(){super();this.config={};this.devices=[];this.busy=false;this.failed=false;}
  setConfig(config:CardConfig){this.config={...config};}
  connectedCallback(){super.connectedCallback();void this.load();}
  disconnectedCallback(){this.generation++;this.busy=false;super.disconnectedCallback();}
  protected updated(changed:Map<PropertyKey,unknown>){
    if(changed.has("hass")&&!changed.get("hass"))void this.load();
  }
  private async load(){
    if(!this.isConnected||!this.hass||this.busy)return;
    const g=++this.generation;
    this.busy=true;this.failed=false;
    try{
      const devices=selectableDevices(await discover(this.hass));
      if(g===this.generation)this.devices=devices;
    }catch{if(g===this.generation){this.devices=[];this.failed=true;}}
    finally{if(g===this.generation)this.busy=false;}
  }
  private change(key:"entity"|"name",value:string){
    const config={...this.config,[key]:value};
    if(key==="name"&&!value)delete config.name;
    this.config=config;
    this.dispatchEvent(new CustomEvent("config-changed",{detail:{config},bubbles:true,composed:true}));
  }
  static styles=css`
    :host{display:grid;gap:16px;padding:8px;color:var(--primary-text-color)}
    label{display:grid;gap:6px;font-size:.95rem}
    input,select,button{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:10px;min-height:44px;width:100%}
    input:focus-visible,select:focus-visible,button:focus-visible{outline:2px solid var(--primary-color)}
    p{margin:0;color:var(--secondary-text-color)}
  `;
  render(){
    const t=strings(this.hass?.language);
    const current=this.config.entity??"";
    return html`
      <label>${t.device}<select .value=${current} @change=${(e:Event)=>this.change("entity",(e.target as HTMLSelectElement).value)}>
        <option value="" ?selected=${!current} disabled>${t.choose}</option>
        ${current&&!this.devices.some(d=>d.entity_id===current)?html`<option value=${current} selected>${current}</option>`:nothing}
        ${this.devices.map(d=>html`<option value=${d.entity_id??""} ?selected=${d.entity_id===current}>${d.name} — ${d.entity_id}</option>`)}
      </select></label>
      <label>${t.optionalName}<input .value=${this.config.name??""} @change=${(e:Event)=>this.change("name",(e.target as HTMLInputElement).value)}></label>
      ${this.busy?html`<p role="status">${t.loading}</p>`:nothing}
      ${this.failed?html`<p role="alert">${t.error}</p>`:nothing}
      ${!this.busy&&!this.failed&&!this.devices.length?html`<p>${t.missing}</p>`:nothing}
      <button @click=${this.load} ?disabled=${this.busy}>${t.refresh}</button>
    `;
  }
}
if(!customElements.get("ledvance-lights-card-editor"))customElements.define("ledvance-lights-card-editor",LedvanceLightsCardEditor);
