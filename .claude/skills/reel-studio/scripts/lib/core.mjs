// Shared helpers: browser lookup, local file server, page opening, ffmpeg calls.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchDirect } from './cdp.mjs';
export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const RS_DIR = path.join(SKILL, 'assets/rs');

export function args(argv = process.argv.slice(2), flags = []) { const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const [k, v] = a.slice(2).split(/=(.*)/s); if (v !== undefined) o[k] = v; else if (flags.includes(k) || i + 1 >= argv.length || argv[i + 1].startsWith('--')) o[k] = true; else o[k] = argv[++i]; } else o._.push(a); } return o; }

function roots() { const r = [process.cwd() + '/', SKILL + '/']; let d = process.cwd(); for (let i = 0; i < 5; i++) { r.push(path.join(d, 'kit') + '/'); d = path.dirname(d); r.push(d + '/'); }
  try { r.push(path.join(execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['root', '-g'], { shell: process.platform === 'win32' }).toString().trim(), 'x')); } catch {} return [...new Set(r)]; }
async function load(name) { try { return await import(name); } catch {} for (const r of roots()) { try { return await import(pathToFileURL(createRequire(r).resolve(name)).href); } catch {} } return null; }
function chromePath() { const c = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome-stable', '/usr/bin/microsoft-edge', '/snap/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'), 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
  return c.find(p => p && fs.existsSync(p) && fs.statSync(p).isFile()); }
const FLAGS = ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--hide-scrollbars', '--disable-partial-raster', '--allow-file-access-from-files', '--enable-unsafe-swiftshader'];
/* One tiny interface over Playwright or Puppeteer, whichever the machine has. */
export async function launch() { const exe = chromePath(); if (process.env.RS_BROWSER === 'direct') return launchDirect(exe, FLAGS, wrap);
  const pw = await load('playwright') || await load('playwright-core'); const chromium = pw?.chromium || pw?.default?.chromium;
  let last; if (chromium) { for (const o of [{}, { executablePath: chromePath() }]) { try { const b = await chromium.launch({ args: FLAGS, ...o }); return { close: () => b.close(), page: async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const p = await c.newPage(); const cdp = await c.newCDPSession(p); return wrap(p, cdp, e => p.on('pageerror', e), e => p.on('console', m => m.type() === 'error' && e(m.text()))); } }; } catch (e) { last = e; } } }
  const pm = await load('puppeteer') || await load('puppeteer-core'); const pp = pm?.default || pm;
  if (pp?.launch) { const o = { headless: true, args: [...FLAGS, '--no-sandbox'] }; let b; try { b = await pp.launch(o); } catch { b = await pp.launch({ ...o, executablePath: chromePath() }); }
    return { close: () => b.close(), page: async (w, h) => { const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); const cdp = await p.createCDPSession(); return wrap(p, cdp, e => p.on('pageerror', e), e => p.on('console', m => m.type() === 'error' && e(m.text()))); } }; }
  if (exe) return launchDirect(exe, FLAGS, wrap);
  throw new Error('No browser found. Install Google Chrome (or set CHROME_PATH to a Chrome, Edge or Chromium program file)' + (last ? '\n' + last.message : '')); }
function wrap(p, cdp, onErr, onLog) { return { raw: p, cdp, eval: (f, a) => p.evaluate(f, a), goto: u => p.goto(u, { waitUntil: 'load', timeout: 60000 }), onErr, onLog,
  shot: async ({ type = 'jpeg', quality = 94, alpha = false } = {}) => { const r = await cdp.send('Page.captureScreenshot', { format: type, ...(type === 'jpeg' ? { quality } : {}), optimizeForSpeed: true, captureBeyondViewport: false }); return Buffer.from(r.data, 'base64'); } }; }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary' };
/* Serves the composition's folder. Anything under rs/ that the project lacks falls back to the skill's own copy. */
export function serve(dir, mounts = {}) { dir = path.resolve(dir); const inside = (b, f) => { const r = path.relative(b, f); return !r.startsWith('..') && !path.isAbsolute(r); };
  const srv = http.createServer((q, s) => { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = null; for (const [m, d] of Object.entries(mounts)) if (u.startsWith(m)) { const c = path.join(d, u.slice(m.length)); if (inside(d, c)) f = c; }
    if (!f) { f = path.join(dir, u); if (!inside(dir, f)) { s.writeHead(403); return s.end(); } if (!fs.existsSync(f)) { const k = u.indexOf('/rs/'); if (k >= 0) { const c = path.join(RS_DIR, u.slice(k + 4)); if (inside(RS_DIR, c)) f = c; } } }
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { s.writeHead(404); return s.end('not found'); } s.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'access-control-allow-origin': '*' }); fs.createReadStream(f).pipe(s); });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${srv.address().port}`, close: () => srv.close() }))); }

export function compFile(p) { let f = path.resolve(p); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) throw new Error('No composition at ' + f); return f; }
/* Opens a composition ready to seek. Returns its metadata. */
export async function openComp(browser, base, file, { alpha = false, vars } = {}) {
  const html = fs.readFileSync(file, 'utf8'); const tag = html.match(/<[^>]*data-composition-id[^>]*>/)?.[0] || ''; const at = (k, d) => +(tag.match(new RegExp(`data-${k}="([\\d.]+)"`))?.[1] ?? d);
  const meta = { w: at('width', 1080), h: at('height', 1920), fps: at('fps', 30), dur: at('duration', 0) }; const page = await browser.page(meta.w, meta.h); const errs = []; page.onErr(e => errs.push(String(e.message || e))); page.onLog(e => errs.push(e));
  if (vars) await (page.raw.addInitScript ? page.raw.addInitScript(v => { window.__rsVars = v; }, vars) : page.raw.evaluateOnNewDocument(v => { window.__rsVars = v; }, vars));
  await page.goto(`${base}/${encodeURIComponent(path.basename(file))}?render=1`);
  await page.eval(async () => { const t0 = Date.now(); while (!Object.keys(window.__timelines || {}).length && !window.__rsError) { if (Date.now() - t0 > 30000) throw new Error('No timeline was registered on window.__timelines within 30 s'); await new Promise(r => setTimeout(r, 30)); } if (window.__rsError) throw new Error(window.__rsError); await document.fonts.ready; });
  if (alpha) { await page.cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }); await page.eval(() => { document.documentElement.style.background = document.body.style.background = 'transparent'; }); }
  if (!meta.dur) meta.dur = await page.eval(() => Math.max(...Object.values(window.__timelines).map(t => t.duration())));
  meta.sfx = await page.eval(() => window.__rsSfx || []); meta.music = await page.eval(() => window.__rsMusic || null);
  const seek = t => page.eval(async t => { if (window.__rsSeek) await window.__rsSeek(t); else for (const tl of Object.values(window.__timelines)) tl.totalTime(t); }, t);
  return { page, meta, seek, errs }; }

/* JPEG readers assume BT.601. Without this, frames pulled from BT.709 video come out with shifted reds. */
const jpegSafe = a => { const i = a.indexOf('-vf'); if (!/\.jpe?g$/i.test(a.at(-1)) || a.includes('-filter_complex')) return a; const fix = 'scale=out_color_matrix=bt601:out_range=pc,format=yuvj420p'; return i < 0 ? [...a.slice(0, -1), '-vf', fix, a.at(-1)] : a.map((x, k) => k === i + 1 ? `${x},${fix}` : x); };
export function ff(a, { input, quiet = true } = {}) { a = jpegSafe(a); return new Promise((ok, no) => { const p = spawn('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...a], { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] }); let e = ''; p.stderr.on('data', d => { e += d; if (e.length > 2e5) e = e.slice(-1e5); }); p.on('error', no); p.on('close', c => c ? no(new Error('ffmpeg failed:\n' + e.slice(-1800))) : ok(e)); }); }
export function ffRaw(a) { return new Promise((ok, no) => { const p = spawn('ffmpeg', ['-hide_banner', '-nostdin', '-v', 'error', ...a, '-'], { stdio: ['ignore', 'pipe', 'pipe'] }); const b = []; let e = ''; p.stdout.on('data', d => b.push(d)); p.stderr.on('data', d => e += d); p.on('error', no); p.on('close', c => c ? no(new Error('ffmpeg: ' + e.slice(-1500))) : ok(Buffer.concat(b))); }); }
export function probe(f) { const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', f]).toString()); const v = j.streams.find(s => s.codec_type === 'video'), a = j.streams.find(s => s.codec_type === 'audio'); const [n, d] = (v?.avg_frame_rate || '30/1').split('/').map(Number); const rot = Math.abs(v?.side_data_list?.find(s => s.rotation != null)?.rotation || 0) % 180 === 90;
  return { w: rot ? v.height : v?.width, h: rot ? v.width : v?.height, fps: n / (d || 1) || 30, dur: +(j.format.duration || v?.duration || 0), audio: !!a, vcodec: v?.codec_name, pix: v?.pix_fmt, space: v?.color_space, bitrate: +j.format.bit_rate || 0, size: +j.format.size }; }
export const tmp = n => fs.mkdtempSync(path.join(os.tmpdir(), `rs-${n}-`));
export const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round((s.length - 1) * p)))]; };
export const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
export const spark = (a, w = 90) => { const g = ' ▁▂▃▄▅▆▇█', m = Math.max(1e-9, ...a); const n = Math.min(w, a.length); let s = ''; for (let i = 0; i < n; i++) { const q = a.slice(Math.floor(i * a.length / n), Math.max(Math.floor(i * a.length / n) + 1, Math.floor((i + 1) * a.length / n))); s += g[Math.round(Math.max(...q) / m * 8)]; } return s; };
