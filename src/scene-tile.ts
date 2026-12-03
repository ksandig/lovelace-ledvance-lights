import {LitElement,html,css,nothing} from "lit";
import {previewPlan,paletteBackground,flowingBackground,isDynamic,isFlag,type PreviewPlan} from "./scene-preview";
import type {Scene} from "./api";
import {strings} from "./localize";
import {sourceLabel} from "./scene-label";

class LedvanceSceneTile extends LitElement{
 static properties={scene:{attribute:false},label:{attribute:false},active:{type:Boolean},disabled:{type:Boolean},language:{attribute:false},motion:{type:Boolean},visible:{state:true}};
 declare scene?:Scene;declare label?:string;declare active:boolean;declare disabled:boolean;declare language?:string;declare motion:boolean;declare visible:boolean;
 private observer?:IntersectionObserver;
 private animation?:Animation;
 private plan?:PreviewPlan;
 private payload?:string;
 private previousValid?:boolean;
 private previousKind?:string;
 private media?:MediaQueryList;
 private readonly visibilityChanged=()=>this.updateAnimation();
 constructor(){super();this.active=false;this.disabled=true;this.motion=true;this.visible=false;}
 connectedCallback(){
   super.connectedCallback();
   this.media=window.matchMedia("(prefers-reduced-motion: reduce)");
   this.media.addEventListener("change",this.visibilityChanged);
   document.addEventListener("visibilitychange",this.visibilityChanged);
   if(typeof IntersectionObserver!=="undefined"){
     this.observer=new IntersectionObserver(entries=>{this.visible=entries.some(e=>e.isIntersecting);});
     this.observer.observe(this);
   }
   this.requestUpdate();
 }
 disconnectedCallback(){
   this.observer?.disconnect();this.observer=undefined;this.visible=false;
   this.media?.removeEventListener("change",this.visibilityChanged);
   document.removeEventListener("visibilitychange",this.visibilityChanged);
   this.animation?.cancel();this.animation=undefined;
   super.disconnectedCallback();
 }
 protected willUpdate(){
   const kind=this.scene?.source+":"+this.scene?.category;
   if(this.scene?.payload!==this.payload||this.scene?.valid!==this.previousValid||kind!==this.previousKind){
     this.previousKind=kind;
     this.payload=this.scene?.payload;this.previousValid=this.scene?.valid;
     this.plan=this.scene?previewPlan(this.scene):undefined;
     this.animation?.cancel();this.animation=undefined;
   }
 }
 protected updated(){this.updateAnimation();}
 private updateAnimation(){
   const target=this.renderRoot.querySelector<HTMLElement>(".preview.animated");
   const running=this.isConnected&&this.visible&&!document.hidden&&this.motion&&!this.media?.matches&&!!this.plan?.animated;
   if(!running){
     this.animation?.pause();
     return;
   }
   if(!target||!this.plan)return;
   if(typeof target.animate!=="function")return;
   if(!this.animation)this.animation=target.animate([{backgroundPosition:"0% 50%"},{backgroundPosition:"100% 50%"}],{duration:this.plan.duration,iterations:Infinity,easing:"linear"});
   this.animation.play();
 }
 static styles=css`
 :host{display:block;min-width:0}
 button{display:grid;grid-template-rows:56px auto;width:100%;height:100%;min-height:100px;padding:0;overflow:hidden;text-align:left;border:1px solid var(--divider-color);border-radius:12px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;cursor:pointer;box-sizing:border-box}
 button:disabled{opacity:.55;cursor:default}
 button.active{border-color:var(--primary-color);outline:2px solid var(--primary-color);outline-offset:-2px}
 button:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px}
 .preview{position:relative;display:block;margin:5px 5px 0;border-radius:8px;overflow:hidden;border:1px solid var(--divider-color);background-clip:padding-box}
 .flag-palette{position:absolute;inset:0;display:flex;gap:0;overflow:hidden}
 .flag-palette>span{flex:1 1 0;min-width:0}
 .preview.animated{background-size:200% 100%;background-repeat:no-repeat;background-position:0% 50%}
 .check{position:absolute;top:5px;right:5px;border-radius:50%;background:var(--card-background-color);color:var(--primary-color);padding:3px;--mdc-icon-size:16px}
 .body{display:grid;gap:4px;padding:8px;align-content:start;min-width:0}
 .name{font-size:.9rem;font-weight:500;overflow-wrap:anywhere}
 .meta{display:flex;gap:4px;align-items:center;color:var(--secondary-text-color);font-size:.72rem;flex-wrap:wrap}
 .meta ha-icon{--mdc-icon-size:14px}
 `;
 render(){
   const s=this.scene,t=strings(this.language),p=this.plan;
   if(!s)return nothing;
   const flag=isFlag(s)&&!!p;
   const palette=flag?"var(--secondary-background-color)":p?.animated?flowingBackground(p.colors):paletteBackground(p?.colors??[]);
   return html`<button class=${this.active?"active":""} aria-pressed=${this.active} aria-label=${(this.label??s.name)+" — "+sourceLabel(s,this.language)+(this.active?" – "+t.activeScene:"")} ?disabled=${this.disabled||!s.valid||!s.effect} @click=${()=>this.dispatchEvent(new CustomEvent("scene-select",{detail:{id:s.id},bubbles:true,composed:true}))}>
   <span class=${"preview"+(p?.animated?" animated":"")} style=${"background-image:"+(p?.animated?palette:"none")+";background-color:"+(p?.animated?"transparent":flag?"var(--secondary-background-color)":p?.colors.length===1?p.colors[0]:"var(--secondary-background-color)") + (!p?.animated&&!flag&&p&&p.colors.length>1?";background-image:"+palette:"")} aria-hidden="true">${flag?html`<span class="flag-palette">${p!.colors.map(c=>html`<span style=${"background-color:"+c}></span>`)}</span>`:nothing}${this.active?html`<ha-icon class="check" icon="mdi:check"></ha-icon>`:nothing}</span>
   <span class="body"><span class="name">${this.label??s.name}</span><span class="meta">${s.source==="user"?html`<ha-icon icon="mdi:account"></ha-icon>`:nothing}<span>${sourceLabel(s,this.language)} · ${!s.valid?t.invalidScene:isDynamic(s)?t.dynamicFilter:t.staticFilter}</span></span></span>
   </button>`;
 }
}
if(!customElements.get("ledvance-scene-tile"))customElements.define("ledvance-scene-tile",LedvanceSceneTile);
