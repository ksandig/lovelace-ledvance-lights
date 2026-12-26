import {LitElement,css,html,nothing} from "lit";
import type {Device,Hass} from "./api";
import {getPlayer,request,type Player,type Profile,type Station} from "./music-player";

type Library={revision:number;stations:Station[]};
type Section="saved"|"search"|"custom";

class MusicStudio extends LitElement {
  static properties={hass:{attribute:false},device:{attribute:false}};
  declare hass:Hass;
  declare device:Device;
  private player?:Player;
  private library?:Library;
  private targets:Pick<Device,"entry_id"|"device_id">[]=[];
  private profiles:Profile[]=[];
  private results:Station[]=[];
  private section:Section="saved";
  private open=true;
  private query="";
  private searched=false;
  private loading=false;
  private error=false;
  private searchId=0;
  private refresh=()=>this.requestUpdate();
  private tr(de:string,en:string){return this.hass.language?.startsWith("de")?de:en;}
  connectedCallback(){super.connectedCallback();if(this.hass)this.attach();}
  disconnectedCallback(){
    this.player?.removeEventListener("change",this.refresh);
    this.searchId++;super.disconnectedCallback();
  }
  protected updated(changed:Map<PropertyKey,unknown>){
    if(changed.has("hass")&&this.hass){
      if(!this.player)this.attach();else this.player.hass=this.hass;
    }
  }
  private attach(){
    this.player=getPlayer(this.hass);
    this.player.addEventListener("change",this.refresh);
    this.open=!this.player.station;
    void this.load();
  }
  private async run(action:()=>Promise<void>){
    if(this.loading)return;
    this.loading=true;this.error=false;this.refresh();
    try{await action();}catch{this.error=true;}
    finally{this.loading=false;this.refresh();}
  }
  private load(){
    return this.run(async()=>{
      const [lib,profiles,targets]=await Promise.all([
        request<Library>(this.hass,"stations/list"),
        request<{profiles:Profile[];presets:Profile[]}>(this.hass,"profiles/list"),
        request<{devices:Pick<Device,"entry_id"|"device_id">[]}>(this.hass,"devices")]);
      this.targets=targets.devices;
      this.library=lib;this.profiles=[...profiles.presets,...profiles.profiles];
      if(!lib.stations.length)this.section="search";
      if(this.player&&!this.player.session&&!this.profiles.some(x=>x.id===this.player!.profile))
        this.player.profile="preset:ambient_flow";
    });
  }
  private search(e:SubmitEvent){
    e.preventDefault();
    const id=++this.searchId;
    void this.run(async()=>{
      const result=await request<{stations:Station[]}>(this.hass,"search",{name:this.query.trim(),limit:25});
      if(id===this.searchId){this.results=result.stations;this.searched=true;}
    });
  }
  private save(action:string,args:Record<string,unknown>){
    return this.run(async()=>{
      this.library=await request<Library>(this.hass,"stations/"+action,{...args,revision:this.library!.revision});
      if(action==="custom")this.section="saved";
    });
  }
  private custom(e:SubmitEvent){
    e.preventDefault();
    const data=new FormData(e.target as HTMLFormElement);
    void this.save("custom",{name:data.get("name"),url:data.get("url")});
  }
  private row(station:Station){
    const id=station.id??"radio:"+station.uuid;
    const saved=this.library?.stations.some(s=>s.id===id);
    const custom=id.startsWith("custom:");
    const label=custom?this.tr("Sender löschen","Delete station"):saved?this.tr("Favorit entfernen","Remove favorite"):this.tr("Als Favorit speichern","Save favorite");
    return html`<div class="row station"><button class="grow" @click=${()=>this.tune(station)}>
      <ha-icon icon="mdi:play-circle-outline"></ha-icon><span>${station.name}</span></button>
      <button aria-label=${label} title=${label} ?disabled=${this.loading} class=${saved&&!custom?"star":""}
        @click=${()=>{
          if(custom&&!confirm(this.tr("Sender löschen?","Delete station?")+" "+station.name))return;
          void (saved?this.save("remove",{station_id:id}):this.save("favorite",{name:station.name,uuid:station.uuid}));
        }}><ha-icon icon=${custom?"mdi:delete-outline":saved?"mdi:star":"mdi:star-outline"}></ha-icon></button></div>`;
  }
  private async tune(station:Station){
    const player=this.player!;
    const epoch=++this.searchId;
    await player.play(station);
    if(epoch===this.searchId && player.station===station && player.status==="playing"){
      this.open=false;this.refresh();
    }
  }
  private stations(){
    const t=this.tr.bind(this);
    const sections={saved:t("Favoriten","Favorites"),search:t("Suche","Search"),custom:t("Eigene URL","Custom URL")};
    const list=this.section==="saved"?this.library?.stations??[]:this.results;
    return html`<div class="library">
      <div class="row tabs">${(Object.keys(sections) as Section[]).map(k=>html`
        <button aria-pressed=${this.section===k} @click=${()=>{this.section=k;this.refresh();}}>${sections[k]}</button>`)}</div>
      ${this.section==="custom"?html`<form class="custom" @submit=${this.custom}>
        <input required name="name" maxlength="160" placeholder="Name" aria-label="Name">
        <input required name="url" type="url" maxlength="2048" placeholder="https://…" aria-label="Stream URL">
        <button class="accent" ?disabled=${this.loading}>${t("Sender speichern","Save station")}</button></form>`:html`
      ${this.section==="search"?html`<form class="row" @submit=${this.search}>
        <input class="grow" type="search" aria-label=${t("Sendersuche","Station search")} placeholder=${t("Sender bei Radio Browser suchen","Search Radio Browser")}
          .value=${this.query} maxlength="160" @input=${(e:Event)=>{this.query=(e.target as HTMLInputElement).value;}}>
        <button class="accent" ?disabled=${this.loading} aria-label=${t("Suchen","Search")}><ha-icon icon="mdi:magnify"></ha-icon></button></form>`:nothing}
      <div class="results">${list.map(s=>this.row(s))}</div>
      ${!list.length&&!this.loading&&(this.section==="saved"||this.searched)?html`<p>${this.section==="saved"?t("Noch keine Favoriten","No favorites yet"):t("Keine Sender gefunden","No stations found")}</p>`:nothing}`}
    </div>`;
  }
  render(){
    const p=this.player;
    if(!p||!this.hass)return nothing;
    const t=this.tr.bind(this);
    const playing=p.status==="playing", waiting=p.status==="connecting";
    const states={idle:t("Gestoppt","Stopped"),connecting:t("Verbinde …","Connecting …"),playing:t("Wiedergabe","Playing"),paused:t("Pausiert","Paused"),failed:t("Stream nicht verfügbar. Anderen Modus probieren.","Stream unavailable. Try the other mode.")};
    const warnings={light:t("Musiklicht nicht verfügbar. Profil, LAN und Analysemodus prüfen.","Music light unavailable. Check profile, LAN and analysis mode."),
      busy:t("Lampe belegt oder Wiederherstellung offen.","Light busy or recovery pending."),lost:t("Lichtsitzung beendet. Lampenzustand prüfen.","Light session ended. Check light state."),
      restore:t("Wiederherstellung unbestätigt. Lampe prüfen.","Restore unconfirmed. Check light."),
      blocked:t("Zum Starten erneut Play drücken.","Press play again to start."),"":""};
    const label=playing?t("Pause","Pause"):t("Abspielen","Play");
    const supported=this.targets.some(d=>d.entry_id===this.device.entry_id&&d.device_id===this.device.device_id);
    const external=/Android/i.test(navigator.userAgent)?p.externalLink:undefined;
    const mine=!p.session||p.entity===this.device.entity_id;
    return html`<section class="deck">
      <div class="row">
        <div class="cover"><ha-icon icon="mdi:radio"></ha-icon></div>
        <div class="grow"><strong>${p.station?.name??t("Sender auswählen","Choose a station")}</strong>
        <small role="status">${states[p.status]} · ${t("Dieses Gerät","This device")}</small></div>
      </div>
      <div class="row transport">
        <button class="accent round" aria-label=${label} ?disabled=${waiting||!p.station} @click=${()=>playing?p.stop("paused"):p.resume()}><ha-icon icon=${playing?"mdi:pause":"mdi:play"}></ha-icon></button>
        <button aria-label="Stop" ?disabled=${p.status==="idle"} @click=${()=>p.stop()}><ha-icon icon="mdi:stop"></ha-icon></button>
        <ha-icon icon=${p.volume?"mdi:volume-high":"mdi:volume-off"}></ha-icon>
        <input class="grow" aria-label=${t("Lautstärke","Volume")} type="range" min="0" max="100" .value=${String(Math.round(p.volume*100))}
         @input=${(e:Event)=>p.setVolume(Number((e.target as HTMLInputElement).value)/100)}>
      </div>
      <div class="row"><button class="grow" aria-expanded=${this.open} @click=${()=>{this.open=!this.open;this.refresh();}}>
        <ha-icon icon="mdi:playlist-music"></ha-icon>${t("Sender","Stations")}<ha-icon icon=${this.open?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button>
        <select aria-label=${t("Analysemodus","Analysis mode")} ?disabled=${playing||waiting||p.busy||!!p.session}
          @change=${(e:Event)=>{p.stop();p.mode=(e.target as HTMLSelectElement).value as "direct"|"hybrid";p.notify();}}>
          <option value="direct" ?selected=${p.mode==="direct"}>Direct</option>
          <option value="hybrid" ?selected=${p.mode==="hybrid"}>Hybrid</option></select></div>
      ${external?html`<details class="external">
        <summary>${t("Hintergrundwiedergabe mit VLC","Background playback with VLC")}</summary>
        <p>${t("Nur Radio. Übergibt die Stream-URL an VLC auf diesem Gerät und stoppt die Wiedergabe hier. VLC muss installiert sein. Zum Beenden VLC verwenden.",
          "Radio only. Shares the stream URL with VLC on this device and stops local playback. Requires VLC. Stop playback in VLC.")}</p>
        <a href=${external} referrerpolicy="no-referrer" @click=${(e:MouseEvent)=>{
          if(p.externalLink!==external){e.preventDefault();return;}
          p.record("vlc");p.stop();
        }}>${t("In VLC öffnen","Open in VLC")}</a></details>`:nothing}
    </section>
    ${this.open&&this.library?this.stations():nothing}
    ${this.loading?html`<progress></progress>`:nothing}
    ${this.error?html`<p role="alert">${t("Musik-API oder Eingabe prüfen.","Check Music API or input.")} <button @click=${this.load}>${t("Neu laden","Reload")}</button></p>`:nothing}
    <div class="light">
      <div class="row"><div class="grow"><strong>${t("Musiklicht","Music light")}</strong>
      <small role="status">${p.busy?"…":p.session?(mine?p.session.state==="live"?t("Aktiv","Active"):t("Warte auf Musik","Waiting for music"):p.entity):this.library&&!supported?t("Kein LAN-Zugriff","LAN unavailable"):t("Aus","Off")}</small></div>
      <button class=${p.session?"":"accent"} ?disabled=${p.busy||(!p.session&&(!supported||!playing||!this.device.can_control||!this.device.available||!this.profiles.length))}
       @click=${()=>p.session?p.stopLight():p.startLight(this.device)}>${p.session?t("Licht stoppen","Stop light"):t("Licht starten","Start light")}</button></div>
      <select aria-label=${t("Lichtprofil","Light profile")} ?disabled=${!mine||p.busy||!this.profiles.length}
       @change=${async(e:Event)=>{const select=e.target as HTMLSelectElement;await p.selectProfile(select.value);select.value=p.profile;}}>
       ${this.profiles.map(s=>html`<option value=${s.id} ?selected=${s.id===p.profile}>${s.name}</option>`)}</select>
    </div>
    ${p.events.length?html`<details @toggle=${this.refresh}><summary>${t("Wiedergabeprotokoll","Playback log")}</summary>
      <pre>${p.events.join("\n")}</pre></details>`:nothing}
    ${p.warning?html`<p role="alert">${warnings[p.warning]}</p>`:nothing}`;
  }
  static styles=css`
    :host{display:block;color:var(--primary-text-color);font-size:14px;--accent:var(--primary-color,#039be5)}
    *{box-sizing:border-box;min-width:0}
    section,.library,.light,.custom{display:grid;gap:12px}
    .deck{background:var(--secondary-background-color);border-radius:16px;padding:14px}
    .row{display:flex;align-items:center;gap:8px}.grow{flex:1}
    .cover,.round{width:48px;height:48px;flex:none;display:grid;place-items:center}
    .cover{border-radius:14px;background:linear-gradient(135deg,#4051ae,#007c88);color:white;--mdc-icon-size:28px}
    strong,small{display:block;overflow-wrap:anywhere}strong{font-size:16px}small{font-size:13px;color:var(--secondary-text-color);margin-top:4px}
    button,input,select{font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:12px;min-height:44px;padding:8px}
    button{display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;min-width:44px;overflow-wrap:anywhere}
    button:disabled{opacity:.45;cursor:default}ha-icon{flex:none}button.round{border-radius:50%}
    button.accent{background:var(--accent);color:var(--text-primary-color,white);border-color:transparent;font-weight:600}
    input[type=range]{accent-color:var(--accent);padding:0;margin:0}
    .light,.library{padding-top:14px}.light select,progress{width:100%}.tabs button{flex:1;padding:5px}
    button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}
    .results{max-height:232px;overflow-y:auto}.station{border-bottom:1px solid var(--divider-color)}
    .station button{border:0;text-align:left;justify-content:flex-start}.star{color:#d69000}
    p{margin:8px 0;color:var(--secondary-text-color)}[role=alert]{color:var(--error-color)}
    details{margin-top:12px;color:var(--secondary-text-color)}summary{cursor:pointer;padding:8px 0}pre{white-space:pre-wrap;font-size:12px}
    .external{margin:0}.external a{display:block;color:var(--accent);padding:12px 0}
    :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  `;
}
if(!customElements.get("ledvance-music-studio"))customElements.define("ledvance-music-studio",MusicStudio);
