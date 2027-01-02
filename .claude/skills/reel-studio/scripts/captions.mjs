#!/usr/bin/env node
// Transcript in, captioned composition out.
//   node captions.mjs <raw.json|words.json|talk.srt> --preset bold-pop --out my-captions [--video talk.mp4]
//     reads Whisper/Groq verbose_json, ElevenLabs, Deepgram, AssemblyAI, whisper.cpp, [{text,start,end,speaker}], .srt, .vtt
//     without --video the page is transparent: render it with  render.mjs my-captions --out captions.mov  (or .webm) and lay it over any edit
//   --fix "sintachat=SintaChat,ai=AI,sinta chat=SintaChat,um="   corrections, whole words, any case ("um=" deletes)
//   --lint            print every chunk: time, length, reading speed, size, line breaks, emphasis, problems
//   --accent "#FF5A36" --y 1100 --size 96 --at 0.5   common overrides;  --set '{"accent2":"#fff"}' for any other
//   --size-canvas 1080x1350    canvas without a video (default 1080x1920)      --list   show presets
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import os from 'node:os';
import { args, RS_DIR, probe, launch, serve, openComp } from './lib/core.mjs';
const o = args(undefined, ['lint', 'list']); globalThis.RS = {}; vm.runInThisContext(fs.readFileSync(path.join(RS_DIR, 'rs-captions.js'), 'utf8'), { filename: 'rs-captions.js' }); const { RS } = globalThis;
if (o.list) { for (const [k, p] of Object.entries(RS.captionPresets)) console.log(k.padEnd(14), `${p.fam} ${p.wt}, ${p.size}px, about ${Math.round(p.ideal)} words a chunk, ${p.maxLines || 2} line(s) max`); process.exit(); }
if (!o._[0] || (!o.out && !o.lint)) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 11).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
const die = m => { console.error('x ' + m); process.exit(1); };

const src = fs.readFileSync(o._[0], 'utf8'); let raw; try { raw = /^\s*[[{]/.test(src) ? JSON.parse(src) : src; } catch (e) { die(`${o._[0]} is not valid JSON: ${e.message}`); }
const words = RS.captionWords(raw, { fix: typeof o.fix === 'string' ? o.fix : '' }); if (!words.length) die('no words found in ' + o._[0]);
const preset = o.preset || 'bold-pop'; if (!RS.captionPresets[preset]) die(`no preset "${preset}". Pick one of: ${Object.keys(RS.captionPresets).join(', ')}`);
const over = { ...(o.set ? JSON.parse(o.set) : {}) }; for (const k of ['accent', 'color']) if (o[k]) over[k] = o[k]; for (const k of ['y', 'x', 'size', 'at', 'from', 'to', 'width']) if (o[k] != null) over[k] = +o[k];
const cfg = RS.captionConfig({ preset, ...over });

let W = 1080, H = 1920, fps = 30, dur = words.at(-1).end + (over.at || 0) + cfg.tail + cfg.exitDur + .1, video = '';
if (o['size-canvas']) [W, H] = o['size-canvas'].split('x').map(Number);
const out = path.resolve(typeof o.out === 'string' ? o.out : path.join(os.tmpdir(), 'rs-captions-lint')); fs.mkdirSync(out, { recursive: true });
if (o.video) { const v = probe(o.video), k = 1080 / Math.min(v.w, v.h); W = Math.round(v.w * k / 2) * 2; H = Math.round(v.h * k / 2) * 2; fps = Math.min(60, +v.fps.toFixed(3)); dur = v.dur; const name = 'video' + path.extname(o.video).toLowerCase(), to = path.join(out, name); if (path.resolve(o.video) !== to) { fs.rmSync(to, { force: true }); try { fs.linkSync(o.video, to); } catch { fs.copyFileSync(o.video, to); } }
  video = `\n  <video class="clip fill" style="width:100%;height:100%;object-fit:cover" src="${name}" data-start="0" data-duration="${dur.toFixed(3)}" muted></video>${v.audio ? `\n  <audio src="${name}" data-role="voice" data-start="0" data-duration="${dur.toFixed(3)}"></audio>` : ''}`; } // sound on its own tag: render.mjs swaps <video> for images before it looks for sound
dur = Math.ceil(dur * fps) / fps;
const list = words.map(w => '  ' + JSON.stringify({ text: w.em ? `*${w.text}*` : w.text, start: +w.start.toFixed(3), end: +w.end.toFixed(3), ...(w.speaker != null ? { speaker: w.speaker } : {}) })).join(',\n').replace(/</g, '\\u003c');
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Captions: ${preset}</title>
<link rel="stylesheet" href="rs/fonts/fonts.css"><link rel="stylesheet" href="rs/rs.css"></head><body>
<div id="root" data-composition-id="captions" data-start="0" data-duration="${+dur.toFixed(3)}" data-width="${W}" data-height="${H}" data-fps="${fps}">${video}
</div>
<script src="rs/vendor/gsap.min.js"></script><script src="rs/vendor/CustomEase.min.js"></script><script src="rs/rs.js"></script><script src="rs/rs-captions.js" data-presets="${preset}"></script>
<script>
// Edit freely: fix a spelling, nudge a time, wrap a word in *stars* to emphasise it.
const WORDS = [
${list}
];
RS.ready(tl => { RS.captions(tl, WORDS, ${JSON.stringify({ preset, ...over })}); });
</script></body></html>
`);
if (o.out) { const to = path.join(out, 'rs'); for (const f of ['rs.js', 'rs.css', 'rs-captions.js', 'vendor', 'fonts']) fs.cpSync(path.join(RS_DIR, f), path.join(to, f), { recursive: true }); console.log(`${words.length} words, ${W}x${H} ${fps}fps ${dur.toFixed(2)}s, preset ${preset}\n${path.join(out, 'index.html')}\n  look: render.mjs ${o.out} --draft     ${o.video ? `final: render.mjs ${o.out} --out final.mp4` : `overlay: render.mjs ${o.out} --out captions.mov`}`); }

if (o.lint) { const s = await serve(out), b = await launch(); let R, errs; try { const c = await openComp(b, s.url, path.join(out, 'index.html')); R = (await c.page.eval(() => window.__rsCaptions))[0]; errs = c.errs; } finally { await b.close(); s.close(); }
  console.log(`\n  #    in    out   sec  ch/s  size  text   ( / = line break, [ ] = emphasis )`); R.chunks.forEach((c, i) => { let t = c.lines.join(' / '); const hot = [...c.hot]; t = t.split(' ').map(x => { const k = hot.indexOf(x); if (k >= 0) { hot.splice(k, 1); return `[${x}]`; } return x; }).join(' '); console.log(`${String(i + 1).padStart(3)} ${c.in.toFixed(2).padStart(6)} ${c.out.toFixed(2).padStart(6)} ${(c.out - c.in).toFixed(2).padStart(5)} ${c.cps.toFixed(1).padStart(5)} ${String(c.size).padStart(5)}  ${t}${c.flags.length ? '   <- ' + c.flags.join(', ') : ''}`); });
  const ch = words.reduce((n, w) => n + w.text.length + 1, 0), n = R.chunks.length, bad = R.chunks.filter(c => c.flags.length), hot = R.chunks.reduce((n, c) => n + c.hot.length, 0); console.log(`\n  ${n} chunks, ${(ch / (words.at(-1).end - words[0].start)).toFixed(1)} chars/s overall, emphasis on ${hot} of ${words.length} words, ${bad.length} flagged`);
  const conf = (Array.isArray(raw) ? raw : raw.words || raw.segments?.flatMap(s => s.words || []) || []).filter(w => (w.confidence ?? w.probability ?? w.score ?? 1) < .55).map(w => (w.word ?? w.text).trim()); if (conf.length) console.log(`  low confidence, check the spelling: ${conf.join(', ')}`);
  const long = words.slice(1).map((w, i) => [words[i], w]).filter(([a, b]) => b.start - a.end > cfg.bridge); if (long.length) console.log(`  pauses with no caption: ${long.map(([a, b]) => `${a.end.toFixed(1)}-${b.start.toFixed(1)}s`).join(', ')}  (put a visual beat there)`);
  console.log('  short = under the preset\'s minimum time, fast = over its reading speed, shrunk = long word set under 62% size, bad break = splits a phrase'); if (errs.length) console.log('  page errors: ' + errs.slice(0, 4).join(' | ')); if (R.chunks.some(c => c.flags.includes('outside safe box'))) process.exitCode = 2; }
