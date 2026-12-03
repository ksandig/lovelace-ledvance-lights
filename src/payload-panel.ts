import {LitElement,html,css,nothing} from "lit";
import {live} from "lit/directives/live.js";
import {decodeScene,type Hass,type SceneDescription} from "./api";
import {encodeWire,normalizePayload,checkedPayload,importedDraft} from "./payload-model";
import type {SceneDraft} from "./scene-draft";
import {strings} from "./localize";

class LedvancePayloadPanel extends LitElement{
 static properties={draft:{attribute:false},display:{attribute:false},hass:{attribute:false},language:{attribute:false},disabled:{type:Boolean},uncommitted:{type:Boolean},open:{state:true},raw:{state:true},busy:{state:true},checked:{state:true},imported:{state:true},error:{state:true},notice:{state:true}};
 declare draft:SceneDraft;declare display:SceneDraft;declare hass?:Hass;declare language?:string;declare disabled:boolean;declare uncommitted:boolean;
 declare open:boolean;declare raw:string;declare busy:boolean;declare checked?:SceneDescription;declare imported?:SceneDescription;declare error:string;declare notice:string;
 private token=0;
 constructor(){super();this.open=false;this.raw="";this.busy=false;this.error="";this.notice="";}
 disconnectedCallback(){this.token++;this.busy=false;super.disconnectedCallback();}
 protected updated(changed:Map<PropertyKey,unknown>){
  if(changed.has("draft")||changed.has("disabled")||changed.has("uncommitted")){
   this.token++;this.busy=false;this.checked=undefined;this.imported=undefined;this.error="";this.notice="";
  }
 }
 private get blocked(){return this.disabled||this.uncommitted||!this.hass;}
 private toggle(){this.open=!this.open;}
 private async check(kind:"current"|"import"){
  if(this.blocked||this.busy)return;
  const t=strings(this.language),base=this.draft,raw=this.raw,h=this.hass!,token=++this.token;
  this.busy=true;this.error="";this.notice="";
  if(kind==="current")this.checked=undefined;else this.imported=undefined;
  try{
   const payload=kind==="current"?encodeWire(base):normalizePayload(raw);
   const result=checkedPayload(payload,await decodeScene(h,payload),kind==="import"?t.payloadBlockWarning:undefined);
   if(token!==this.token||!this.isConnected||this.blocked||base!==this.draft||(kind==="import"&&raw!==this.raw))return;
   if(kind==="current")this.checked=result;else this.imported=result;
  }catch(e){if(token===this.token)this.error=e instanceof Error?e.message:typeof e==="object"&&e!==null&&"message" in e?String(e.message):t.payloadError;}
  finally{if(token===this.token)this.busy=false;}
 }
 private apply(){
  if(this.blocked||this.busy||!this.imported?.valid)return;
  const t=strings(this.language),result=this.imported;
  if(normalizePayload(this.raw)!==result.payload)return;
  const warnings=result.issues.filter(i=>i.warning).map(i=>i.message);
  if(!window.confirm([t.payloadConfirm,...warnings].join("\n")))return;
  const next=importedDraft(this.draft,result);
  this.dispatchEvent(new CustomEvent("payload-import",{detail:next,bubbles:true,composed:true}));
  this.raw="";this.imported=undefined;this.checked=undefined;
 }
 private async copy(){
  if(this.uncommitted)return;
  const t=strings(this.language);
  this.notice="";this.error="";
  try{await navigator.clipboard.writeText(encodeWire(this.draft));this.notice=t.payloadCopied;}
  catch{this.error=t.payloadCopyError;this.renderRoot.querySelector<HTMLTextAreaElement>(".wire")?.select();}
 }
 private issues(result?:SceneDescription){
  const t=strings(this.language);if(!result)return nothing;
  return html`<p role="status" class=${result.valid?"":"error"}>${result.valid?(result.issues.length?t.payloadWarnings:t.payloadValid):t.invalidScene}</p>
   ${result.issues.length?html`<ul>${result.issues.map(i=>html`<li class=${i.warning?"warning":"error"}>${i.warning?t.payloadWarning:t.payloadError}: ${i.block_index===null?"":t.colour+" "+(i.block_index+1)+" · "}${i.field}: ${i.message}</li>`)}</ul>`:nothing}`;
 }
 static styles=css`
 :host{display:block;min-width:0}.panel{display:grid;gap:10px;border:1px solid var(--divider-color);border-radius:9px;padding:8px}.body{display:grid;gap:10px;min-width:0}.toggle{display:flex;align-items:center;justify-content:space-between;text-align:left;width:100%}button,textarea{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px;min-height:44px;min-width:0}button{cursor:pointer}button:disabled{opacity:.5;cursor:default}button:focus-visible,textarea:focus-visible{outline:2px solid var(--primary-color)}textarea{width:100%;font-family:monospace;overflow-wrap:anywhere;resize:vertical;min-height:78px}label{display:grid;gap:5px;min-width:0}.actions{display:flex;flex-wrap:wrap;gap:6px}.actions button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px}p,ul{margin:0;font-size:.85rem;overflow-wrap:anywhere}ul{padding-left:20px}.error{color:var(--error-color)}.warning{color:var(--warning-color,var(--primary-text-color))}.meta{color:var(--secondary-text-color)}hr{width:100%;border:0;border-top:1px solid var(--divider-color)}
 `;
 render(){
  const t=strings(this.language);if(!this.draft)return nothing;
  let payload="";try{payload=encodeWire(this.display??this.draft);}catch{}
  const count=(this.display??this.draft).blocks.length;
  return html`<div class="panel"><button class="toggle" aria-expanded=${this.open} @click=${()=>this.toggle()}><span><ha-icon icon="mdi:code-braces"></ha-icon> DP25-Payload</span><ha-icon icon=${this.open?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button>
  ${this.open?html`<div class="body">
   <label>${t.payloadCurrent}<textarea class="wire" readonly .value=${live(payload)} rows="3" spellcheck="false"></textarea></label>
   <p class="meta">${payload.length/2} Byte · ${count} ${t.payloadBlocks} · Header 0x${payload.slice(0,2).toUpperCase()} · ${this.uncommitted?t.payloadPending:this.checked?t.payloadChecked:t.payloadUnchecked}</p>
   <div class="actions"><button ?disabled=${!payload||this.uncommitted} @click=${()=>this.copy()}><ha-icon icon="mdi:content-copy"></ha-icon>${t.payloadCopy}</button><button ?disabled=${this.blocked||this.busy||!payload} @click=${()=>this.check("current")}>${t.payloadValidate}</button></div>
   ${this.issues(this.checked)}
   <hr>
   <label>${t.payloadImport}<textarea rows="4" spellcheck="false" autocapitalize="off" .value=${live(this.raw)} ?disabled=${this.disabled} @input=${(e:Event)=>{this.token++;this.busy=false;this.raw=(e.target as HTMLTextAreaElement).value;this.imported=undefined;this.error="";this.notice="";}}></textarea></label>
   <div class="actions"><button ?disabled=${this.blocked||this.busy||!this.raw.trim()} @click=${()=>this.check("import")}>${t.payloadValidate}</button><button ?disabled=${this.blocked||this.busy||!this.imported?.valid} @click=${()=>this.apply()}>${t.payloadApply}</button></div>
   ${this.imported?html`<p class="meta">${this.imported.payload.length/2} Byte · ${this.imported.blocks.length} ${t.payloadBlocks} · Header 0x${this.imported.payload.slice(0,2).toUpperCase()}</p>`:nothing}
   ${this.issues(this.imported)}
   ${this.busy?html`<p role="status">${t.payloadChecking}</p>`:nothing}
   ${this.error?html`<p class="error" role="alert">${this.error}</p>`:nothing}
   ${this.notice?html`<p role="status">${this.notice}</p>`:nothing}
   <p class="meta">${t.payloadNotice}</p>
  </div>`:nothing}</div>`;
 }
}
if(!customElements.get("ledvance-payload-panel"))customElements.define("ledvance-payload-panel",LedvancePayloadPanel);
