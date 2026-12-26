import {runInNewContext} from "node:vm";
import {afterEach,expect,it,vi} from "vitest";
import {Player,vlcIntent,reference,request,streamUrl} from "../src/music-player";
import processor from "../src/music-worklet.js?raw";
import type {Device,Hass} from "../src/api";

afterEach(()=>{vi.unstubAllGlobals();});

it("produces timed six-band features at the analysis rate",()=>{
  type Frame={sequence:number;audio_time:number;rms:number;flux:number;bands:number[]};
  const frames:Frame[]=[];
  let worklet!:{process(input:Float32Array[][]):boolean};
  runInNewContext(processor,{
    sampleRate:22050,currentTime:0,
    AudioWorkletProcessor:class{port={postMessage:(frame:Frame)=>frames.push(frame)};},
    registerProcessor:(name:string,C:new()=>typeof worklet)=>{
      expect(name).toBe("ledvance-analysis");worklet=new C();
    }
  });
  worklet.process([[new Float32Array(2048)]]);
  expect(frames[0].rms).toBe(0);
  const tone=Float32Array.from({length:22050},(_,i)=>Math.sin(i*2*Math.PI*1000/22050));
  worklet.process([[tone,tone]]);
  expect(frames).toHaveLength(21);
  expect(frames[1].flux).toBeGreaterThan(0);
  expect(frames[20].audio_time-frames[0].audio_time).toBeCloseTo(1,8);
  expect(frames[20].rms).toBeCloseTo(Math.SQRT1_2,2);
  expect(frames[20].bands).toHaveLength(6);
  expect(frames[20].bands[3]).toBeCloseTo(.5,2);
});

it.each(["javascript:alert(1)","https://u:p@radio.example.org","https://radio.example.org:82","https://radio.example.org/#a"])("rejects %s",url=>{
  expect(()=>streamUrl(url)).toThrow();
});
it("resolves saved and search stations separately",()=>{
  expect(reference({name:"A",uuid:"a"})).toEqual({radio_uuid:"a"});
  expect(reference({name:"B",id:"custom:b"})).toEqual({station_id:"custom:b"});
});
it("rejects incompatible replies",async()=>{
  await expect(request({callWS:async()=>({version:2})} as unknown as Hass,"status")).rejects.toThrow();
});

const light={device_id:"lamp",entry_id:"entry",entity_id:"light.test",can_control:true,available:true} as Device;
it.each([true,false])("returns ownership on stop, including a late start (%s)",async late=>{
  vi.stubGlobal("Audio",class{
    onplaying?:()=>void;
    async play(){this.onplaying?.();}
    pause(){} removeAttribute(){} load(){}
  });
  let accept!:(s:unknown)=>void;
  const start=new Promise(resolve=>{accept=resolve;});
  const callWS=vi.fn(async({type}:{type:string})=>type.endsWith("/start")?start:{version:1,url:"https://radio.example.org/"});
  const p=new Player({callWS} as unknown as Hass);
  p.mode="hybrid";
  await p.play({name:"Radio",uuid:"a"});
  expect(p.status).toBe("playing");
  expect(callWS).toHaveBeenCalledTimes(1);
  const ready=p.startLight(light);
  if(late)p.stop();
  accept({version:1,active:true,session:"test"});
  await ready;
  if(!late){
    expect(p.session?.session).toBe("test");
    await p.stopLight();
    expect(p.status).toBe("playing");
    p.stop();
  }
  expect(p.session).toBeUndefined();
  expect(callWS).toHaveBeenCalledTimes(3);
  expect(callWS).toHaveBeenLastCalledWith({type:"hass_ledvance/music/v1/stop",session:"test"});
});

import {RadioControls} from "../src/music-session";

function fakeSession(){
  const actions=new Map<string,(()=>void)|null>();
  const session={
    metadata:null as object|null, playbackState:"none",
    setActionHandler(action:string,callback:(()=>void)|null){
      actions.set(action,callback);
    }
  };
  vi.stubGlobal("navigator",{mediaSession:session});
  vi.stubGlobal("MediaMetadata",class{constructor(data:object){Object.assign(this,data);}});
  return {session,actions};
}

it("supports hardware pause, live resume and stop without restarting light",async()=>{
  const {session,actions}=fakeSession();
  vi.stubGlobal("Audio",class{
    onplaying?:()=>void;
    async play(){this.onplaying?.();}
    pause(){} removeAttribute(){} load(){}
  });
  const callWS=vi.fn(async()=>({version:1,url:"https://radio.example.org/?private=1"}));
  const p=new Player({callWS} as unknown as Hass);
  p.mode="hybrid";
  await p.play({name:"Radio",uuid:"a"});
  expect(session.metadata).toMatchObject({title:"Radio"});
  expect(session.playbackState).toBe("playing");
  const stale=actions.get("pause");
  stale?.();
  expect(p.status).toBe("paused");
  expect(session.playbackState).toBe("paused");
  actions.get("play")?.();
  await vi.waitFor(()=>expect(p.status).toBe("playing"));
  stale?.();
  expect(p.status).toBe("playing");
  expect(callWS).toHaveBeenCalledTimes(2);
  actions.get("stop")?.();
  expect(p.status).toBe("idle");
  expect(session.metadata).toBeNull();
  expect(session.playbackState).toBe("none");
  expect([...actions.values()]).toEqual([null,null,null]);
  expect(JSON.stringify(p.events)).not.toContain("private");
});

it("leaves a replacement session alone and tolerates missing controls",()=>{
  const {session,actions}=fakeSession();
  const c=new RadioControls(), handler=vi.fn();
  c.start("A",handler,handler,handler);
  const next=session.metadata={title:"Another app"};
  actions.get("stop")?.();
  c.clear();
  expect(handler).not.toHaveBeenCalled();
  expect(session.metadata).toBe(next);
  vi.stubGlobal("navigator",{});
  c.start("B",handler,handler,handler);
  c.pause();
  c.clear();
});


it("pins the Android handoff to VLC and excludes intent fragments",()=>{
  expect(vlcIntent("https://radio.example.org/live?a=1&b=2")).toBe(
    "intent://radio.example.org/live?a=1&b=2#Intent;scheme=https;action=android.intent.action.VIEW;type=audio/*;package=org.videolan.vlc;end");
  for(const url of ["intent://evil","file:///local","https://radio.example.org/#Intent;package=other;end",
    "https://radio.example.org/#","https://a:b@radio.example.org/"])expect(()=>vlcIntent(url)).toThrow();
});
