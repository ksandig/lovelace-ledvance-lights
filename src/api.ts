export interface SceneBlock {
  timing_a: number; timing_b: number; transition: number;
  hue: number; saturation: number; value: number;
  white_brightness: number; white_temperature: number;
}
export interface SceneDescription {
  payload: string; header: number; blocks: SceneBlock[]; valid: boolean;
  issues: { field: string; message: string; block_index: number | null; warning: boolean }[];
}
export interface Scene extends SceneDescription {
  id: string; name: string; source: "tuya" | "user" | "builtin"; category: string; effect: string | null;
}
export interface Device {
  entry_id: string; device_id: string; entity_id: string | null; name: string;
  available: boolean; mode: "hybrid" | "lan_only" | "cloud_only";
  storage_available: boolean; cloud_refresh_allowed: boolean;
  builtin_catalog_profile?: string | null;
  can_control: boolean; can_manage_scenes: boolean;
}
export interface SceneList {
  version: 1; scenes: Scene[]; current: SceneDescription | null;
  work_mode: string | null; active_effect: string | null; is_on: boolean | null;
  can_control: boolean; can_manage_scenes: boolean;
}
export interface Hass {
  language?: string;
  states: Record<string, { state: string; attributes: Record<string, unknown> }>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
}
export function requireV1<T extends {version: number}>(result: T): T {
  if (result?.version !== 1) throw new Error("Unsupported scene API version");
  return result;
}
export async function discover(hass: Hass): Promise<Device[]> {
  const result = requireV1(await hass.callWS<{version: number; devices: Device[]}>({type:"hass_ledvance/scenes/devices"}));
  if (!Array.isArray(result.devices)) throw new Error("Invalid device response");
  return result.devices;
}
export async function listScenes(hass: Hass, device: Device): Promise<SceneList> {
  // Older API-v1 backends reject unknown keys. Discovery is the capability gate.
  const options = device.builtin_catalog_profile === "ledvance-standard-dp25-rgbw-v1"
    ? {include_builtin:true,language:hass.language?.toLowerCase().startsWith("de")?"de":"en"} : {};
  const result = requireV1(await hass.callWS<SceneList>({type:"hass_ledvance/scenes/list",entry_id:device.entry_id,device_id:device.device_id,...options}));
  if (!Array.isArray(result.scenes)) throw new Error("Invalid scene response");
  return result;
}

export type CardConfig = { type?: string; entity?: string; name?: string };
export function selectableDevices(devices: Device[]): Device[] {
  return devices.filter(d => typeof d.entity_id === "string" && d.entity_id.startsWith("light."));
}
export function canWrite(device?: Device, library?: SceneList, state?: {state: string}): boolean {
  return !!(device?.available && device.can_control && library?.can_control && state?.state && ["on","off"].includes(state.state));
}
export class CommandGate {
  private pending = false;
  get busy() { return this.pending; }
  async run<T>(allowed: boolean, action: () => Promise<T>): Promise<T> {
    if (!allowed) throw new Error("Control unavailable");
    if (this.pending) throw new Error("Command already pending");
    this.pending=true;
    try { return await action(); } finally { this.pending=false; }
  }
}
export async function lightCommand(hass: Hass, device: Device, action: "turn_on" | "turn_off", data: Record<string,unknown> = {}) {
  if (!device.entity_id || !device.available || !device.can_control) throw new Error("Control unavailable");
  return hass.callWS({type:"call_service",domain:"light",service:action,service_data:data,target:{entity_id:device.entity_id}});
}

export function canManage(device?:Device,library?:SceneList):boolean{
 return !!(device?.storage_available&&device.can_manage_scenes&&library?.can_manage_scenes);
}
export async function encodeScene(hass:Hass,header:number,blocks:SceneBlock[]):Promise<SceneDescription>{
 const r=requireV1(await hass.callWS<SceneDescription&{version:number}>({type:"hass_ledvance/scenes/encode",header,blocks}));
 if(typeof r.payload!=="string"||!Array.isArray(r.issues)||typeof r.valid!=="boolean")throw Error("Invalid encode response");
 return r;
}
export async function mutateScene(hass:Hass,device:Device,library:SceneList,action:"create_scene"|"update_scene"|"delete_scene",data:{name?:string;payload?:string;scene_id?:string}){
 if(!canManage(device,library))throw Error("Scene management unavailable");
 return hass.callWS({type:"call_service",domain:"hass_ledvance",service:action,service_data:{...data,entry_id:device.entry_id}});
}

export async function decodeScene(hass:Hass,payload:string):Promise<SceneDescription>{
 const result=requireV1(await hass.callWS<SceneDescription&{version:number}>({type:"hass_ledvance/scenes/decode",payload}));
 return result;
}
