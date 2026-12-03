import type {Scene} from "./api";
import {strings} from "./localize";

/** Keep localized names independent of technical native effect strings. */
export function sourceLabel(scene:Scene,language?:string):string{
 const t=strings(language);
 return scene.source==="user"?t.userFilter:scene.source==="tuya"?t.tuyaSource:
   scene.category==="flag"?t.oemFlagSource:t.oemMoodSource;
}

/** Disambiguate same-source names without exposing implementation IDs.
 * Sort stable IDs only for numbering, leaving catalog order intact.
 */
export function sceneLabel(scene:Scene,scenes:Scene[]):string{
 const peers=scenes.filter(s=>s.source===scene.source&&s.category===scene.category&&s.name===scene.name)
   .map(s=>s.id).sort();
 return peers.length>1?scene.name+" ("+(peers.indexOf(scene.id)+1)+")":scene.name;
}

/** Management selector follows native HA source-first naming, but uses the card locale. */
export function templateLabel(scene:Scene,scenes:Scene[],language?:string):string{
 const t=strings(language);
 const de=language?.toLowerCase().startsWith("de");
 const prefix=scene.source==="user"?(de?t.userFilter:"custom"):
   scene.source==="tuya"?t.tuyaSource:
   scene.category==="flag"?(de?"OEM - Flagge":"OEM - flag"):(de?"OEM - Szene":"OEM - scene");
 return prefix+" - "+sceneLabel(scene,scenes);
}
