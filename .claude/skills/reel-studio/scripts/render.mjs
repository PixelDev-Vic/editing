#!/usr/bin/env node
// Render a composition to video, frame by frame.  node render.mjs <dir|index.html> [options]
//   --out f.mp4      output (default: <dir>/renders/<name>.mp4). .mov = ProRes 4444 with alpha, .webm = VP9 with alpha
//   --draft          half size, jpeg: for looking at, not for delivery
//   --blur N         motion blur: N sub-frames per frame (6 is good, 1 = off), --shutter 180
//   --fps N          override        --from s --to s   render a slice
//   --still t[,t..]  PNG stills instead of a video, into --out folder
//   --lossless       PNG capture (3x slower; only for heavy gradients)
//   --no-audio       skip sound      --workers N       browser pages in parallel (default: cpu count, max 6)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { args, launch, serve, openComp, compFile, ff, ffRaw, probe, tmp } from './lib/core.mjs';
const o = args(undefined, ['draft', 'no-audio', 'alpha', 'quiet', 'lossless']); if (!o._[0]) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 10).join('\n')); process.exit(1); }
const file = compFile(o._[0]), dir = path.dirname(file), work = tmp('render'); const log = (...a) => o.quiet || console.log(...a);
const name = path.basename(dir) + (path.basename(file) === 'index.html' ? '' : '-' + path.basename(file, '.html'));
const out = path.resolve(o.out || path.join(dir, 'renders', o.still ? name : name + (o.draft ? '-draft' : '') + '.mp4')); const ext = path.extname(out).toLowerCase(); const alpha = o.alpha || ext === '.mov' || ext === '.webm';
const srv = await serve(dir, { '/__frames/': path.join(work, 'v') }); const browser = await launch(); const t0 = Date.now(); let code = 0;
try {
  const first = await openComp(browser, srv.url, file, { alpha }); const { meta } = first; const fps = +(o.fps || meta.fps); const S = o.draft ? 1 : Math.max(1, +(o.blur || 1)), shutter = (+(o.shutter || 180)) / 360;
  const from = +(o.from || 0), to = Math.min(+(o.to || meta.dur), meta.dur), N = Math.round((to - from) * fps);
  const media = await first.page.eval(() => [...document.querySelectorAll('audio[src],video[data-has-audio="true"]')].map(a => ({ src: a.getAttribute('src'), start: +(a.dataset.start || 0), dur: a.dataset.duration ? +a.dataset.duration : null, offset: +(a.dataset.mediaStart || 0), gain: +(a.dataset.volume ?? 1), rate: +(a.dataset.playbackRate || 1), role: a.dataset.role || (a.tagName === 'VIDEO' ? 'voice' : 'music') }))); // read before prepVideo swaps the <video> tags for images
  await prepVideo(first, fps); if (first.errs.length) log('page errors:\n  ' + [...new Set(first.errs)].slice(0, 8).join('\n  '));
  if (o.still) { fs.mkdirSync(out, { recursive: true }); for (const t of String(o.still).split(',').map(Number)) { await first.seek(t); const f = path.join(out, `${t.toFixed(2).padStart(6, '0')}s.png`); fs.writeFileSync(f, await first.page.shot({ type: 'png' })); log(f); } }
  else {
    fs.mkdirSync(path.dirname(out), { recursive: true }); const W = Math.max(1, Math.min(+(o.workers || Math.min(6, os.cpus().length)), N)); const pages = [first]; while (pages.length < W) { const c = await openComp(browser, srv.url, file, { alpha }); await prepVideo(c, fps, true); pages.push(c); }
    const type = alpha || o.lossless ? 'png' : 'jpeg', e = type === 'png' ? 'png' : 'jpg'; const total = N * S; let next = 0, done = 0; const CH = Math.max(8, Math.ceil(total / W / 6));
    await Promise.all(pages.map(async c => { while (next < total) { const a = next; next += CH; for (let i = a; i < Math.min(total, a + CH); i++) { const fr = Math.floor(i / S), sub = i % S; await c.seek(from + fr / fps + sub / S * shutter / fps); fs.writeFileSync(path.join(work, `f${String(i).padStart(6, '0')}.${e}`), await c.page.shot({ type, quality: o.draft ? 88 : 97 })); if (++done % Math.ceil(total / 5) === 0) log(`  ${Math.round(done / total * 100)}%  ${(done / ((Date.now() - t0) / 1000)).toFixed(1)} captures/s`); } } }));
    const vf = []; if (S > 1) vf.push(`tmix=frames=${S}:weights='${Array(S).fill(1).join(' ')}'`, `select='eq(mod(n\\,${S})\\,${S - 1})'`, `setpts=N/${fps}/TB`); if (o.draft) vf.push('scale=iw/2:-2');
    let wav = null; if (!o['no-audio'] && (meta.sfx.length || meta.music || media.length)) { try { const { mixCues } = await import('./sfx.mjs'); wav = path.join(work, 'mix.wav'); await mixCues({ cues: meta.sfx, music: meta.music, media, dur: meta.dur, dir, out: wav }); } catch (er) { wav = null; log('sound skipped: ' + er.message); } }
    const A = wav ? ['-ss', String(from), '-t', String(to - from), '-i', wav] : [];
    const enc = ext === '.mov' ? ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le'] : ext === '.webm' ? ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '24', '-b:v', '0', '-row-mt', '1']
      : ['-c:v', 'libx264', '-preset', o.draft ? 'veryfast' : 'medium', '-crf', o.draft ? '23' : '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart'];
    if (ext === '.mp4') vf.push('scale=out_color_matrix=bt709:out_range=tv', 'format=yuv420p');
    await ff(['-framerate', String(fps * S), '-i', path.join(work, `f%06d.${e}`), ...A, ...(vf.length ? ['-vf', vf.join(',')] : []), '-r', String(fps), ...enc, ...(wav ? ['-c:a', ext === '.webm' ? 'libopus' : 'aac', '-b:a', '256k', '-shortest'] : []), out]);
    const p = probe(out); log(`${out}\n  ${p.w}x${p.h} ${p.fps}fps ${p.dur.toFixed(2)}s ${(p.size / 1e6).toFixed(1)}MB${p.audio ? ' with sound' : ' silent'}  (${((Date.now() - t0) / 1000).toFixed(0)}s to render)`);
  }
} catch (e) { console.error(String(e.message || e)); code = 1; } finally { await browser.close(); srv.close(); fs.rmSync(work, { recursive: true, force: true }); }
process.exit(code);

/* <video> tags cannot be seeked frame-accurately, so their frames are extracted first and swapped in as images. */
async function prepVideo(c, fps, reuse) { const vids = await c.page.eval(() => [...document.querySelectorAll('video[src]')].map((v, i) => { v.dataset.rsv = i; return { i, src: v.getAttribute('src'), start: +(v.dataset.start || 0), dur: +(v.dataset.duration || 0), off: +(v.dataset.mediaStart || 0), rate: +(v.dataset.playbackRate || 1), w: v.offsetWidth, h: v.offsetHeight }; })); if (!vids.length) return;
  for (const v of vids) { const d = path.join(work, 'v', String(v.i)); if (!reuse) { fs.mkdirSync(d, { recursive: true }); const src = path.resolve(dir, v.src), info = probe(src), png = /a/.test(info.pix?.slice(3) || '') || src.endsWith('.webm'); v.ext = png ? 'png' : 'jpg'; const dd = v.dur || (info.dur - v.off) / v.rate; const k = Math.min(1, Math.max(v.w / info.w, v.h / info.h) || 1);
      await ff([...(src.endsWith('.webm') ? ['-c:v', 'libvpx-vp9'] : []), '-ss', String(v.off), '-t', String(dd * v.rate), '-i', src, '-vf', `setpts=(PTS-STARTPTS)/${v.rate},fps=${fps}${k < 1 ? `,scale=ceil(iw*${k}/2)*2:-2:flags=lanczos` : ''}`, ...(png ? [] : ['-q:v', '2']), path.join(d, `%05d.${v.ext}`)]); }
    const fl = fs.readdirSync(d); v.n = fl.length; v.ext = path.extname(fl[0] || 'x.jpg').slice(1); }
  await c.page.eval(({ vids, fps }) => { const L = vids.map(v => { const el = document.querySelector(`[data-rsv="${v.i}"]`), im = new Image(); im.className = el.className; im.style.cssText = el.style.cssText; im.id = el.id; for (const a of el.attributes) if (a.name.startsWith('data-') && a.name !== 'data-rsv') im.setAttribute(a.name, a.value); const cs = getComputedStyle(el); im.style.objectFit = cs.objectFit; el.replaceWith(im); return { ...v, im }; }); if (window.RS) RS._clips = null;
    window.__rsVideo = async t => { await Promise.all(L.map(async v => { const k = Math.floor((t - v.start) * fps + 1e-3); if (k < 0 || (v.dur && t >= v.start + v.dur)) return; const u = `/__frames/${v.i}/${String(Math.min(v.n, k + 1)).padStart(5, '0')}.${v.ext}`; if (v.im.dataset.u !== u) { v.im.dataset.u = u; v.im.src = u; await v.im.decode().catch(() => {}); } })); }; }, { vids, fps }); }
