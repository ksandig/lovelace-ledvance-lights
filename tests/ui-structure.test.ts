/// <reference types="vite/client" />
import {describe,it,expect} from "vitest";
import tile from "../src/scene-tile.ts?raw";
import card from "../src/ledvance-card.ts?raw";

// Source-level guardrails for Lit template branches; not a browser rendering test.
describe("F07/F09 template guardrails",()=>{
 it("renders a separate gapless flag palette, without a hidden animation layer",()=>{
   expect(tile).toContain('flag?html`<span class="flag-palette">');
   expect(tile).toContain('p!.colors.map(c=>html');
   expect(tile).toContain('display:flex;gap:0;overflow:hidden');
   expect(tile).toContain('flex:1 1 0;min-width:0');
   expect(tile).toContain(':p?.animated?html`<span class="animation"');
 });
 it("uses a single native button with existing guarded command path for power",()=>{
   expect(card).toContain('<header><button class=');
   expect(card).toContain('aria-pressed=${on}');
   expect(card).toContain('?disabled=${disabled||!power}');
   expect(card).toContain('if(power)void this.command(power)');
   expect(card).not.toContain('class="power"');
 });
 it("routes explicit scene mode through guarded command path",()=>{
   expect(card).toContain('sceneModeCommand(state.attributes,this.library?.work_mode)');
   expect(card).toContain('if(data)void this.command("turn_on",data)');
 });
});
