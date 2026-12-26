/// <reference types="vite/client" />
import type {Device,Hass} from "./api";
import {RadioControls} from "./music-session";
import processor from "./music-worklet.js?raw";

export type Station = {name:string; id?:string; uuid?:string};
export type Profile = {id:string; name:string};
type Session = {active:boolean; state:string; session:string; generation:string};
type Mode = "direct" | "hybrid";
type Status = "idle" | "connecting" | "playing" | "paused" | "failed";
export const reference = (s:Station) => s.uuid ? {radio_uuid:s.uuid} : {station_id:s.id};
export function streamUrl(raw:string) {
  const url = new URL(raw);
  if (!["http:","https:"].includes(url.protocol) || url.username || url.password || url.port || url.hash)
    throw Error("Invalid URL");
  return url.href;
}
// Only the already resolved media URL may supply the data part of this intent.
export function vlcIntent(raw:string){
  const url=streamUrl(raw);
  if(url.includes("#"))throw Error("Invalid stream fragment");
  const scheme=url.split(":")[0];
  return "intent:"+url.slice(scheme.length+1)+"#Intent;scheme="+scheme+
    ";action=android.intent.action.VIEW;type=audio/*;package=org.videolan.vlc;end";
}
export async function request<T>(hass:Hass, action:string, args:Record<string,unknown>={}):Promise<T> {
  const result = await hass.callWS<T & {version:number}>({...args,type:"hass_ledvance/music/v1/"+action});
  if (result?.version !== 1) throw Error("API");
  return result;
}

// One audio instance per page, independent of dashboard element lifetime.
export class Player extends EventTarget {
  station?:Station;
  status:Status="idle";
  mode:Mode="direct";
  volume=.35;
  profile="preset:ambient_flow";
  session?:Session;
  entity?:string;
  busy=false;
  warning="" as ""|"light"|"restore"|"lost"|"busy"|"blocked";
  private controls=new RadioControls();
  readonly events:string[]=[];
  private origin=0;
  record(event:string){
    const media=this.media;
    const time=media?Math.round(media.currentTime):"-";
    const context=this.context?.state??"-";
    this.events.push([Math.round((Date.now()-this.origin)/1000)+"s",event,this.mode,
      this.session?"light":"radio",context,"t="+time].join(" "));
    if(this.events.length>24)this.events.shift();
  }
  get externalLink(){
    if(this.status!=="playing"||!this.media?.src||this.session||this.busy)return;
    try{return vlcIntent(this.media.src);}catch{return;}
  }
  private media?:HTMLAudioElement;
  private context?:AudioContext;
  private gain?:GainNode;
  private epoch=0;
  private pendingFrame=false;
  private polling=false;
  private timer?:ReturnType<typeof setInterval>;
  private deadline?:ReturnType<typeof setTimeout>;
  private lightEpoch=0;
  constructor(public hass:Hass){super();}
  notify(){this.dispatchEvent(new Event("change"));}
  setVolume(v:number){
    this.volume=v;
    if(this.gain)this.gain.gain.value=v;
    else if(this.media)this.media.volume=v;
    this.notify();
  }
  private release(){
    clearTimeout(this.deadline);
    const m=this.media;
    this.media=undefined;
    this.epoch++;
    if(m){m.pause();m.removeAttribute("src");m.load();}
    void this.context?.close().catch(()=>{});
    this.context=undefined;this.gain=undefined;
  }
  stop(status:Status="idle"){
    if(this.media)this.record(status);
    if(status==="paused")this.controls.pause();else this.controls.clear();
    this.release();
    if(this.warning==="blocked")this.warning="";
    this.status=status;
    void this.stopLight();
    this.notify();
  }
  async play(station:Station){
    this.stop("connecting");
    this.station=station;
    this.origin=Date.now();
    this.events.length=0;
    const token=this.epoch, media=this.media=new Audio();
    const direct=this.mode==="direct";
    const fail=()=>{if(token===this.epoch)this.stop("failed");};
    const trace=(event:string)=>{if(token===this.epoch)this.record(event);};
    const timeout=()=>{trace("timeout");fail();};
    this.deadline=setTimeout(timeout,20000);
    media.onerror=()=>{trace("error-"+media.error?.code);fail();};
    media.onended=()=>{trace("ended");fail();};
    media.onstalled=()=>trace("stalled");
    media.onpause=()=>{if(token===this.epoch && this.status==="playing")this.stop("paused");};
    media.onwaiting=()=>{
      if(token!==this.epoch)return;
      trace("waiting");
      this.status="connecting";clearTimeout(this.deadline);this.deadline=setTimeout(timeout,20000);this.notify();
    };
    media.onplaying=()=>{
      if(token!==this.epoch)return;
      trace("playing");
      clearTimeout(this.deadline);this.status="playing";
      this.controls.start(station.name,
        ()=>{if(this.status==="paused")this.resume();},
        ()=>this.stop("paused"),()=>this.stop());
      this.notify();
    };
    this.notify();
    try {
      if(direct){
        media.crossOrigin="anonymous";
        const ctx=this.context=new AudioContext({sampleRate:22050});
        ctx.onstatechange=()=>trace("context");
        await ctx.resume();
        if(token!==this.epoch)return;
        const script=URL.createObjectURL(new Blob([processor],{type:"text/javascript"}));
        try{await ctx.audioWorklet.addModule(script);}finally{URL.revokeObjectURL(script);}
        if(token!==this.epoch)return;
        const node=new AudioWorkletNode(ctx,"ledvance-analysis",{numberOfOutputs:0});
        const source=ctx.createMediaElementSource(media);
        this.gain=ctx.createGain();this.gain.gain.value=this.volume;
        source.connect(this.gain).connect(ctx.destination);source.connect(node);
        node.onprocessorerror=fail;
        node.port.onmessage=({data})=>{
          const {clock,...frame}=data;
          if(token===this.epoch && ctx.currentTime-clock<.15 && this.status==="playing")
            void this.sendFrame(frame);
        };
      }else media.volume=this.volume;
      const {url}=await request<{url:string}>(this.hass,"stations/resolve",reference(station));
      if(token!==this.epoch)return;
      media.src=streamUrl(url);
      await media.play();
    }catch(error){
      if(token!==this.epoch)return;
      if(error instanceof Error && error.name==="NotAllowedError" && media.src){
        clearTimeout(this.deadline);this.status="paused";this.warning="blocked";this.notify();
      }else fail();
    }
  }
  resume(){
    if(this.warning==="blocked" && this.media){
      const token=this.epoch;
      this.warning="";this.status="connecting";this.notify();
      void this.media.play().catch(()=>{if(token===this.epoch)this.stop("failed");});
    }else if(this.station)void this.play(this.station);
  }
  private async sendFrame(frame:Record<string,unknown>){
    const session=this.session;
    if(!session || this.pendingFrame || this.mode!=="direct")return;
    this.pendingFrame=true;
    try{await request(this.hass,"feature",{...frame,session:session.session,generation:session.generation});}
    catch{if(session===this.session){this.warning="lost";void this.stopLight();}}
    finally{this.pendingFrame=false;}
  }
  private async poll(){
    const current=this.session;
    if(!current||this.polling)return;
    this.polling=true;
    try{
      const data=await request<Session>(this.hass,"status");
      if(this.session!==current)return;
      if(!data.active||data.session!==current.session)throw Error();
      current.state=data.state;this.notify();
    }catch{if(this.session===current){this.warning="lost";void this.stopLight();}}
    finally{this.polling=false;}
  }
  async startLight(device:Device){
    if(this.status!=="playing"||!this.station||this.busy||this.session||!device.can_control)return;
    const token=++this.lightEpoch;
    this.busy=true;this.warning="";this.notify();
    try{
      const result=await request<Session>(this.hass,"start",{entry_id:device.entry_id,device_id:device.device_id,
        confirm:true,mode:this.mode,profile_id:this.profile,...(this.mode==="hybrid"?reference(this.station):{})});
      if(!result.active||!result.session)throw Error();
      if(token!==this.lightEpoch || this.status!=="playing"){await this.end(result);return;}
      this.session=result;this.entity=device.entity_id??undefined;
      this.timer=setInterval(()=>void this.poll(),1500);
    }catch(e){this.warning=(e as {code?:string})?.code==="busy"?"busy":"light";}
    finally{this.busy=false;this.notify();}
  }
  private async end(current:Session){
    try{
      const result=await request<{recovery_pending:boolean}>(this.hass,"stop",{session:current.session});
      if(result.recovery_pending)this.warning="restore";
    }catch{if(this.warning!=="lost")this.warning="restore";}
  }
  async stopLight(){
    this.lightEpoch++;
    clearInterval(this.timer);
    const s=this.session;
    if(!s)return;
    this.session=undefined;this.entity=undefined;this.busy=true;this.notify();
    try{await this.end(s);}finally{this.busy=false;this.notify();}
  }
  async selectProfile(profile:string){
    const current=this.session;
    if(!current){this.profile=profile;this.notify();return;}
    if(this.busy)return;
    this.busy=true;this.notify();
    try{
      await request(this.hass,"apply_profile",{session:current.session,profile_id:profile});
      if(current===this.session)this.profile=profile;
    }catch{if(current===this.session)this.warning="light";}
    if(current===this.session)this.busy=false;
    this.notify();
  }
}

let player:Player|undefined;
export function getPlayer(hass:Hass) {
  if(!player){
    player=new Player(hass);
    window.addEventListener("pagehide",()=>{player?.record("pagehide");player?.stop();});
    document.addEventListener("visibilitychange",()=>{
      if(!player?.station)return;
      player.record(document.visibilityState);
      player.notify();
    });
  }
  player.hass=hass;
  return player;
}
