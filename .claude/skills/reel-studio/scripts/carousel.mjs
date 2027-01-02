#!/usr/bin/env node
// Static design: carousels, single posts and Reel covers from one JSON, in any theme of assets/graphics.
//   node carousel.mjs content.json --theme riso-print --size 1080x1350 --out out/    slide-01.png ..., sheet.jpg, grid-preview.jpg
//   node carousel.mjs content.json --theme all --out out/       same content in every theme, one folder each
//   node carousel.mjs --cover "Title with *one* accent" --frame clip.mp4@2.3 --theme swiss-grid --out out/    Reel cover 1080x1920
//   node carousel.mjs content.json --theme retro-futurist --animate --out out/       writes out/reel/index.html, a composition for render.mjs
//   node carousel.mjs --list                                    themes and slide types
// Sizes: 1080x1350 (4:5 feed), 1080x1440 (3:4, same shape as the profile grid), 1080x1920 (story).
// Options: --only 1,4  --jpg (JPEG slides, for schedulers)  --kicker, --sub, --handle (with --cover)  --strict (exit 2 when a check fails)
import fs from 'node:fs'; import path from 'node:path';
import { args, launch, serve, ff, ffRaw, tmp, SKILL } from './lib/core.mjs';
const o = args(undefined, ['animate', 'strict', 'list', 'jpg']); const GFX = path.join(SKILL, 'assets/graphics'); const themes = fs.readdirSync(GFX).filter(d => fs.existsSync(path.join(GFX, d, 'index.html')));
const die = m => { console.error(m); process.exit(1); };
if (o.list) { console.log('themes: ' + themes.join(', ') + '\nslide types: cover, statement, steps, list, comparison, quote, number, image, cta'); process.exit(); }
if (!o._[0] && !o.cover) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 9).join('\n')); process.exit(1); }
const [W, H] = o.cover ? [1080, 1920] : o.animate ? [1080, 1920] : String(o.size || '1080x1350').split('x').map(Number); if (![1350, 1440, 1920].includes(H) || W !== 1080) die('--size must be 1080x1350, 1080x1440 or 1080x1920');
const list = o.theme === 'all' ? themes : [o.theme || themes[0]]; for (const t of list) if (!themes.includes(t)) die(`No theme "${t}". Themes: ${themes.join(', ')}`);
const OUT = path.resolve(o.out || 'carousel'); fs.mkdirSync(OUT, { recursive: true });

/* ---------- content ---------- */
let content, base = process.cwd();
if (o.cover) { if (o.cover === true) die('--cover needs a title'); content = { handle: o.handle || '', series: o.kicker || '', slides: [{ type: 'cover', kicker: o.kicker || '', title: String(o.cover), sub: o.sub || '' }] };
  if (o.frame) { const [, src, t] = String(o.frame).match(/^(.*?)(?:@([\d.]+))?$/); if (!fs.existsSync(src)) die('No file ' + src); let f = path.resolve(src); if (t != null || /\.(mp4|mov|webm|mkv|m4v)$/i.test(src)) { f = path.join(tmp('frame'), 'frame.png'); await ff(['-ss', String(t || 0), '-i', src, '-frames:v', '1', '-vf', "scale='min(1440,iw)':-2", f]); } content.slides[0].image = { src: f, cutout: !!o.cutout }; } }
else { const f = path.resolve(o._[0]); if (!fs.existsSync(f)) die('No file ' + f); base = path.dirname(f); try { content = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { die(`${path.basename(f)} is not valid JSON: ${e.message}`); } if (!Array.isArray(content.slides) || !content.slides.length) die('The content file needs a "slides" list.'); if (content.slides.length > 20) die('Instagram takes 20 slides at most; this file has ' + content.slides.length); }
const notes = []; const mounts = {}; const media = [];
content.slides.forEach((s, i) => { if (typeof s.image === 'string') s.image = { src: s.image }; if (!s.image?.src) return; if (/^https?:/.test(s.image.src)) { notes.push(`slide ${i + 1}: download the image first, remote files are not loaded`); delete s.image; return; }
  const f = path.resolve(base, s.image.src); if (!fs.existsSync(f)) { notes.push(`slide ${i + 1}: no image at ${f}`); delete s.image; return; } const d = path.dirname(f); let k = Object.keys(mounts).find(k => mounts[k] === d); if (!k) mounts[k = `/__m${Object.keys(mounts).length}/`] = d; media.push({ slide: s, file: f }); s.image.src = k + encodeURIComponent(path.basename(f)); });

const srv = await serve(path.join(SKILL, 'assets'), mounts), br = await launch(), work = tmp('carousel'); let bad = 0;
try { for (const t of list) { const dir = list.length > 1 ? path.join(OUT, t) : OUT; fs.mkdirSync(dir, { recursive: true }); if (o.animate) { const { writeReel } = await import('./lib/deck-reel.mjs'); await writeReel({ theme: t, dir: path.join(dir, 'reel'), content, media, browser: br, srv }); } else bad += await stills(t, dir); } }
catch (e) { console.error(String(e.message || e)); bad = 99; } finally { await br.close(); srv.close(); fs.rmSync(work, { recursive: true, force: true }); }
process.exit(bad === 99 ? 1 : bad && o.strict ? 2 : 0);

async function stills(theme, dir) {
  const p = await br.page(W, H); const errs = []; p.onErr(e => errs.push(String(e.message || e))); p.onLog(e => errs.push(e)); const data = { content, w: W, h: H, cover: !!o.cover };
  await (p.raw.addInitScript ? p.raw.addInitScript(v => { window.__deckData = v; }, data) : p.raw.evaluateOnNewDocument(v => { window.__deckData = v; }, data)); await p.goto(`${srv.url}/graphics/${theme}/index.html`);
  const R = await p.eval(async () => { await DECK.ready; return { warn: DECK.warn, meta: DECK.meta }; }).catch(e => { throw new Error(`${theme}: ${errs[0] || e.message}`); });
  const shot = async () => Buffer.from((await p.cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data, 'base64'); const only = o.only ? String(o.only).split(',').map(n => n - 1) : null; const files = [], msgs = [...notes, ...R.warn.map(w => (w.slide ? `slide ${w.slide}: ` : '') + w.msg)]; let fails = 0;
  for (let i = 0; i < R.meta.N; i++) { if (only && !only.includes(i)) continue; const f = path.join(dir, o.cover ? 'cover.png' : `slide-${String(i + 1).padStart(2, '0')}.png`); const look = mode => p.eval(m => { const c = document.body.classList; c.remove('hide-text', 'solo'); if (m) c.add(m); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, mode); const raw = async n => { const x = path.join(work, n); fs.writeFileSync(x, await shot()); return ffRaw(['-i', x, '-f', 'rawvideo', '-pix_fmt', 'rgb24']); };
    await p.eval(i => DECK.show(i), i); await look(''); fs.writeFileSync(f, await shot()); const boxes = await p.eval(i => DECK.audit(i), i); await look('hide-text'); const b = await raw('bare.png'); await look('solo'); const s = await raw('solo.png'); await look(''); const a = await ffRaw(['-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24']); files.push(f);
    for (const m of check(boxes, a, b, s)) { msgs.push(`slide ${i + 1}: ${m}`); fails++; } }
  if (o.jpg) for (const f of files) { await ff(['-i', f, '-q:v', '2', '-pix_fmt', 'yuvj444p', f.replace(/png$/, 'jpg')]); }
  if (!o.cover && files.length > 1) await sheet(files, path.join(dir, 'sheet.jpg')); if (!only || only.includes(0)) await grid(files[0], path.join(dir, 'grid-preview.jpg'));
  console.log(`${theme}: ${files.length} image${files.length > 1 ? 's' : ''} in ${dir}`); [...new Set(msgs)].forEach(m => console.log('  ! ' + m)); [...new Set(errs)].slice(0, 4).forEach(e => console.log('  page error: ' + e)); if (!msgs.length) console.log('  checks passed: copy length, fit, contrast, safe area, overlaps'); await p.raw.close(); return fails; }

/* Everything is measured on pixels. A = the slide, B = the slide without its text, S = the text alone, unclipped, each run in its own ID colour.
   A glyph that exists in S but makes no difference between A and B is covered, cut off, or the same colour as what is behind it. */
function check(boxes, A, B, S) { const out = [], lin = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, L = (D, k) => .2126 * lin(D[k]) + .7152 * lin(D[k + 1]) + .0722 * lin(D[k + 2]); const safe = o.cover ? { l: 64, r: W - 64, t: 240, b: 1680 } : { l: 56, r: W - 56, t: H > 1500 ? 250 : 48, b: H > 1500 ? H - 250 : H - 40 };
  const said = new Set(), full = out.push.bind(out); let cur = ''; out.push = m => { const k = cur + m.replace(/^".*?"/, '').replace(/[\d.]+/g, '#'); if (!said.has(k)) { said.add(k); full(m); } }; // one message per block and fault, not one per line
  for (const q of boxes) { const nm = `"${q.text}"`; cur = q.key; if (q.x < 0 || q.x + q.w > W) out.push(`${nm} runs across the seam or off the slide`); else if (q.x < safe.l - 1 - q.px * .05 || q.x + q.w > safe.r + 1 + q.px * .05 || q.y < safe.t - q.px * .22 || q.y + q.h > safe.b + q.px * .25) { if (!q.label) out.push(`${nm} leaves the safe area (x ${Math.round(q.x)}-${Math.round(q.x + q.w)}, y ${Math.round(q.y)}-${Math.round(q.y + q.h)})`); } if (q.px < (q.label ? 22 : 30)) out.push(`${nm} is ${q.px.toFixed(0)} px, too small on a phone`);
    const x0 = Math.max(0, q.x | 0), x1 = Math.min(W, Math.ceil(q.x + q.w)), y0 = Math.max(0, q.y | 0), y1 = Math.min(H, Math.ceil(q.y + q.h)), step = Math.max(14, q.px * .55), cols = Math.max(1, Math.round((x1 - x0) / step)), want = new Float32Array(cols), got = new Float32Array(cols), con = []; const [ir, ig, ib] = [(q.id & 15) * 16, (q.id >> 4 & 15) * 16, (q.id >> 8) * 32];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = (y * W + x) * 3; if (Math.abs(S[k] - ir) + Math.abs(S[k + 1] - ig) + Math.abs(S[k + 2] - ib) > 9) continue; const c = Math.min(cols - 1, Math.floor((x - x0) / (x1 - x0) * cols)); want[c]++; if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 40) { got[c]++; const a = L(A, k), b = L(B, k); con.push((Math.max(a, b) + .05) / (Math.min(a, b) + .05)); } }
    const total = want.reduce((a, v) => a + v, 0); if (total < 8) continue; const seen = con.length, lost = want.reduce((n, w, c) => n + (w > total / cols * .25 && got[c] < w * .55 ? 1 : 0), 0); if (seen < total * .15) { out.push(`${nm} cannot be seen: covered, cut off, or the same colour as its background`); continue; } if (lost) out.push(`${nm} is partly covered or cut off (about ${lost} of ${cols} letters, ${Math.round(100 - seen / total * 100)}% of its ink)`);
    con.sort((a, b) => a - b); const c = con[Math.floor(seen * .2)], need = q.px >= 52 ? 3 : 4.5; if (c < need) out.push(`${nm} contrast ${c.toFixed(1)}:1, needs ${need}:1`); }
  cur = '';
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.key === b.key) continue; const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), ins = q => [q.y + (q.h - q.px * .74) / 2, q.y + (q.h + q.px * .74) / 2], [a0, a1] = ins(a), [b0, b1] = ins(b), iy = Math.min(a1, b1) - Math.max(a0, b0); if (ix > 6 && iy > 5) full(`"${a.text}" and "${b.text}" overlap`); }
  return out; }

/* sheet: the whole strip with real seams on top, then rows of five large enough to judge */
async function sheet(files, out) { const n = files.length, per = Math.min(5, n), w = 400, h = Math.round(w * H / W), rows = Math.ceil(n / per), sw = Math.floor(per * w / n / 2) * 2, sh = Math.round(sw * H / W / 2) * 2, head = rows > 1; const f = []; files.forEach((_, i) => f.push(`[${i}]split=2[s${i}][b${i}]`, `[s${i}]scale=${sw}:${sh}:flags=area[t${i}]`, `[b${i}]scale=${w}:${h}:flags=lanczos[u${i}]`));
  const P = []; if (head) files.forEach((_, i) => P.push([`t${i}`, i * sw, 0])); else files.forEach((_, i) => f.push(`[t${i}]nullsink`)); const top = head ? sh + 24 : 0; files.forEach((_, i) => P.push([`u${i}`, (i % per) * w, top + Math.floor(i / per) * (h + 24)])); f.push(`color=c=0x6f6f6f:s=${per * w}x${top + rows * (h + 24) - 24}[z]`); let cur = 'z'; P.forEach(([k, x, y], i) => { f.push(`[${cur}][${k}]overlay=${x}:${y}:format=gbrp[o${i}]`); cur = `o${i}`; });
  f.push(`[${cur}]scale=out_range=full,format=yuvj444p[out]`); await ff([...files.flatMap(x => ['-i', x]), '-filter_complex', f.join(';'), '-map', '[out]', '-frames:v', '1', '-q:v', '2', out]); }
/* how the cover survives the profile: 3:4 crop at reading size, then at real grid size among neutral tiles */
async function grid(file, out) { const ch = Math.min(H, 1440), cw = Math.round(ch * 3 / 4), g = [130, 173]; const crop = `crop=${Math.min(W, cw)}:${ch}`; const cells = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(r === 1 && c === 1)) cells.push(`drawbox=x=${800 + c * (g[0] + 3)}:y=${140 + r * (g[1] + 3)}:w=${g[0]}:h=${g[1]}:color=0x${(r + c) % 2 ? 'c9c9c9' : 'dadada'}:t=fill`);
  await ff(['-i', file, '-filter_complex', `[0]${crop},split=3[a][b][c];[a]scale=720:960:flags=lanczos[A];[b]scale=${g[0]}:${g[1]}:flags=area[B];[c]scale=68:90:flags=area[C];color=c=0xf1f1f1:s=1240x1000,${cells.join(',')}[z];[z][A]overlay=20:20:format=gbrp[p];[p][B]overlay=${800 + g[0] + 3}:${140 + g[1] + 3}:format=gbrp[q];[q][C]overlay=800:760:format=gbrp,scale=out_range=full,format=yuvj444p`, '-frames:v', '1', '-q:v', '2', out]); }
