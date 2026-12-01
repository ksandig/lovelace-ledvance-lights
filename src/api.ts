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
  id: string; name: string; source: "tuya" | "user"; category: string; effect: string | null;
}
export interface Device {
  entry_id: string; device_id: string; entity_id: string | null; name: string;
  available: boolean; mode: "hybrid" | "lan_only" | "cloud_only";
  storage_available: boolean; cloud_refresh_allowed: boolean;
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
  const result = requireV1(await hass.callWS<SceneList>({type:"hass_ledvance/scenes/list",entry_id:device.entry_id,device_id:device.device_id}));
  if (!Array.isArray(result.scenes)) throw new Error("Invalid scene response");
  return result;
}
