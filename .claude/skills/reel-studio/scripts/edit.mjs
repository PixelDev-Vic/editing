#!/usr/bin/env node
// Cut raw footage from a readable edit list.  node edit.mjs <edit.json> [options]
//   --out f.mp4     output (default: renders/<name>.mp4 beside the edit file)     --draft   half size, quick
//   --plan          print the timeline and warnings, render nothing               --cuts    also save a sheet of the frames around every cut
//   --from s --to s render a slice                                                --workers N
// Helpers:
//   node edit.mjs --scout clip.mp4                 where the motion is: cuts, peaks, calm parts, camera direction (to choose in points and whip directions)
//   node edit.mjs --silence talk.mp4 --out e.json  find the pauses and write a first cut with punch-ins  [--min .3] [--thresh dB] [--air .06,.12]
//   node edit.mjs --schema                         every field with its default
import fs from 'node:fs'; import path from 'node:path'; import { args, probe } from './lib/core.mjs'; import { plan, RAMPS, TRANSITIONS, EASES } from './lib/footage-plan.mjs';
const o = args(undefined, ['draft', 'plan', 'cuts', 'schema', 'quiet', 'lossless']); const log = (...a) => o.quiet || console.log(...a);
const SCHEMA = `{
  fps: "auto" (the footage's own 24/25/30), width: 1080, height: 1920, bpm, beatOffset: 0 (second of beat 0), lead: 0 (frames a beat cut comes early)
  look: "warm-film" | {name, strength}    finish: {grain, halation, vignette, ...} | false    shutter: 180 (degrees of motion blur, 0 = none)
  music: {src | bed, start, gain: -14}    sfx: "auto" | [{at, name, gain}]    fadeIn / fadeOut: seconds
  clips: [{
    src            video or still
    in, out | dur  seconds of source in/out; dur is time on screen ("2 beats", "14f", 1.5). With "at" on the next clip, length follows from it
    at             start on the timeline: "beat 4", "bar 2", seconds. Otherwise it follows the clip before
    hit            {src: 3.2, at: "beat 8"}: slides "in" so that source second 3.2 lands on that beat
    speed          1 | [[place 0..1, speed], ...] | ${Object.keys(RAMPS).join(' | ')}    reverse: true    freeze: {at, dur}    step: 12 (choppy, frames per second)
    retime         auto | flow | blend | nearest
    fit            cover | blur | contain     focus: [x, y] 0..1, the point to keep     zoom: 1.12     background, y (contain, blur)
    move           push {from, to} | pull | pan {from:[x,y], to:[x,y]} | punch {at:[...], amount} | snap {at, to} | handheld {amount} | roll; several as a list; ease: ${Object.keys(EASES).join(', ')}
    transition     how this clip arrives: ${Object.keys(TRANSITIONS).join(', ')}; {type, dir: left|right|up|down, dur, amount}; cut takes dir or carry: in|out; match takes from/to [x,y,size]
    flash, shake   true | {at, amount|amp, dur, dir} or a list
    grade          another look for this clip     keepAudio: true | "ambient" | {role, gain dB, lead, tail} (lead = J-cut, tail = L-cut)
  }]
  overlays: [{src: "title.mov|webm|png", at, dur, x, y (centre, 0..1), scale, opacity, hold, blend: "screen"}]
}
Times: 1.5, "1.5s", "14f", "beat 4" (beat 0 is the first), "bar 2", "2 beats".`;
try {
  if (o.schema) { console.log(SCHEMA); process.exit(0); }
  if (o.scout || o.silence) { const H = await import('./lib/footage-scout.mjs'); await (o.scout ? H.scout(o.scout === true ? o._[0] : o.scout, o) : H.silence(o.silence === true ? o._[0] : o.silence, o)); process.exit(0); }
  const file = o._[0]; if (!file) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 9).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
  let edit; try { edit = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/^\s*\/\/.*$/gm, '')); } catch (e) { throw new Error(`${file}: ${e.message}`); } const dir = path.dirname(path.resolve(file)), name = path.basename(file, '.json');
  const show = P => { const rows = P.clips.map(c => { const v = c.keys.map(k => k[1]), sp = Math.min(...v) === Math.max(...v) ? `${v[0]}x` : `${Math.min(...v)}-${Math.max(...v)}x`; const beat = P.T.bpm ? ((c.f0 / P.fps - P.T.beatOffset) * P.T.bpm / 60).toFixed(2).padStart(6) : ''; return `  ${String(c.i).padStart(2)}  ${(c.f0 / P.fps).toFixed(2).padStart(6)}  ${beat} ${String(c.n).padStart(4)}f  ${(c.tr ? c.tr.type + (c.tr.dir ? ' ' + c.tr.dir : '') : c.i ? 'cut' : '').padEnd(12)} ${path.basename(c.src).slice(0, 26).padEnd(26)} ${c.S.image ? 'still' : `${c.t0.toFixed(2)}-${(c.t0 + c.used).toFixed(2)}`.padEnd(13)} ${sp}`; }); log(`${P.N} frames, ${(P.N / P.fps).toFixed(2)} s at ${P.fps} fps\n  clip start ${P.T.bpm ? '   beat' : ''}  length arrives by   source                     source time   speed\n${rows.join('\n')}`); for (const w of new Set(P.warn)) log('  ! ' + w); };
  if (o.plan) { show(plan(edit, { dir })); process.exit(0); }
  const { renderEdit } = await import('./lib/footage.mjs'); show(plan(edit, { dir, scale: o.draft ? .5 : 1 })); const out = path.resolve(o.out || path.join(dir, 'renders', name + (o.draft ? '-draft' : '') + '.mp4'));
  const r = await renderEdit(edit, { dir, out, draft: o.draft, workers: +o.workers || 0, log, cuts: o.cuts, from: +o.from || 0, to: +o.to || 0, lossless: o.lossless }); const p = probe(out); log(`  motion  ${r.qa.line}`); for (const b of r.qa.bad) log('  ! ' + b); log(`${out}\n  ${p.w}x${p.h} ${p.fps}fps ${p.dur.toFixed(2)}s ${(p.size / 1e6).toFixed(1)}MB${p.audio ? ' with sound' : ' silent'}  (${r.secs.toFixed(0)} s to render)${r.sheet ? '\n  cuts: ' + r.sheet : ''}`); process.exit(0);
} catch (e) { console.error(String(e.message || e)); process.exit(1); }
