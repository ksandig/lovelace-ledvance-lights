/// <reference types="vite/client" />
import {describe,it,expect} from "vitest";
import tile from "../src/scene-tile.ts?raw";
import card from "../src/ledvance-card.ts?raw";
import basic from "../src/scene-editor.ts?raw";

// Source-level guardrails for Lit template branches; not a browser rendering test.
describe("F07/F09 template guardrails",()=>{
 it("renders a separate gapless flag palette, without a hidden animation layer",()=>{
   expect(tile).toContain('flag?html`<span class="flag-palette">');
   expect(tile).toContain('p!.colors.map(c=>html');
   expect(tile).toContain('display:flex;gap:0;overflow:hidden');
   expect(tile).toContain('flex:1 1 0;min-width:0');
   expect(tile).not.toContain('class="animation"');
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

describe("F11 single-layer animated previews",()=>{
 it("animates the rounded preview background rather than a translated overlay",()=>{
   expect(tile).toContain('.preview.animated{background-size:200% 100%;background-repeat:no-repeat;background-position:0% 50%}');
   expect(tile).toContain('backgroundPosition:"0% 50%"');
   expect(tile).toContain('backgroundPosition:"100% 50%"');
   expect(tile).not.toContain('translateX(');
   expect(tile).toContain('p?.animated?flowingBackground(p.colors):paletteBackground');
   expect(tile).toContain('this.animation?.pause()');
   expect(tile).toContain('this.animation.play()');
 });
});

describe("F11a preview border clipping",()=>{
 it("clips all preview backgrounds inside the border",()=>{
   expect(tile).toMatch(/\.preview\{[^}]*background-clip:padding-box[^}]*\}/);
 });
});

describe("017 Basic per-colour controls",()=>{
 it("renders indexed HSV sliders only inside collapsible colour blocks",()=>{
  expect(basic).toContain('aria-expanded=\${this.expanded===i}');
  for(const field of ["hue","saturation","value"])expect(basic).toContain('{field:"'+field+'",index:i}');
  expect(basic).not.toContain('{field:"saturation"},1000');expect(basic).not.toContain('{field:"value"},1000');
  expect(basic).toContain('{field:"timing_a"},100,1');
 });
});
