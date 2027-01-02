#!/usr/bin/env node
// Is every frame always the same frame? The renderer draws in several pages at once, each jumping around in time. If a frame looks different depending on where the page was before, things pop by a few pixels where the pieces meet.
//   node twice.mjs <dir|index.html> [--n 40] [--from s --to s]
// Opens the piece twice, walks forward in one page and backward in the other, and compares words, boxes and pixels at the same times.
import path from 'node:path'; import { args, launch, serve, openComp, compFile } from './lib/core.mjs';
const o = args(); if (!o._[0]) { console.error('usage: node twice.mjs <dir|index.html> [--n 40] [--from s --to s]'); process.exit(1); }
const file = compFile(o._[0]), srv = await serve(path.dirname(file)), b = await launch(); let bad = 0;
try {
  const [A, B] = await Promise.all([openComp(b, srv.url, file, {}), openComp(b, srv.url, file, {})]), { fps, dur } = A.meta, n = +(o.n || 40), from = +(o.from || 0), to = Math.min(+(o.to || dur), dur);
  const T = Array.from({ length: n }, (_, i) => Math.round((from + (to - from) * (i + .5) / n) * fps) / fps);
  const snap = () => { const out = [], seen = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < .02) return 0; } return 1; };
    document.querySelectorAll('body *').forEach((e, i) => { if (/^(SCRIPT|STYLE|AUDIO)$/.test(e.tagName) || !seen(e)) return; const r = e.getBoundingClientRect(), c = getComputedStyle(e); out.push([i, e.children.length ? '' : (e.textContent || '').trim().slice(0, 24), e.id ? '#' + e.id : '.' + (e.className?.baseVal ?? e.className), r.x.toFixed(1), r.y.toFixed(1), r.width.toFixed(1), r.height.toFixed(1), (+c.opacity).toFixed(2), c.color]); });
    const pix = [...document.querySelectorAll('canvas')].map((c, k) => { try { const s = document.createElement('canvas'); s.width = 54; s.height = 96; const g = s.getContext('2d'); g.drawImage(c, 0, 0, 54, 96); return [k, c.id, [...g.getImageData(0, 0, 54, 96).data]]; } catch { return [k, c.id, []]; } }); return { out, pix }; };
  const walk = async (c, ts) => { const r = {}; for (const t of ts) { await c.seek(t); r[t] = await c.page.eval(snap); } return r; };
  const [f, r] = await Promise.all([walk(A, T), walk(B, [...T].reverse())]); const names = new Map();
  for (const t of T) { const m = new Map(r[t].out.map(x => [x[0], x])), why = []; for (const x of f[t].out) { const y = m.get(x[0]); if (!y) { why.push([x, 'only there one way']); continue; } const d = [3, 4, 5, 6].map(i => Math.abs(x[i] - y[i])), w = []; if (Math.max(...d) > .6) w.push(`moves ${Math.max(...d).toFixed(1)} px`); if (Math.abs(x[7] - y[7]) > .03) w.push(`opacity ${x[7]} or ${y[7]}`); if (x[1] !== y[1]) w.push(`says "${x[1]}" or "${y[1]}"`); if (x[1] && x[8] !== y[8]) w.push(`colour ${x[8]} or ${y[8]}`); if (w.length) why.push([x, w.join(', ')]); }
    f[t].pix.forEach(([k, id, a], i) => { const c = r[t].pix[i]?.[2] || []; let s = 0, mx = 0; for (let j = 0; j < a.length; j++) { const d = Math.abs(a[j] - c[j]); s += d; if (d > mx) mx = d; } if (mx > 6) why.push([[0, '', 'canvas ' + (id || k)], `pixels differ by up to ${mx}`]); });
    if (why.length) { bad++; for (const [x, w] of why) { const key = (x[1] || x[2]); if (!names.has(key)) names.set(key, `${t.toFixed(2)}s  "${key}"  ${w}`); } } }
  console.log(`${path.basename(path.dirname(file))}: ${n} moments drawn twice, ${bad} came out different`); for (const l of [...names.values()].slice(0, 20)) console.log('  FAIL ' + l);
  if (bad) console.log('  Cause is nearly always a fromTo whose starting value is not the value the element already has. Set the same start state where the element first appears, or leave immediateRender on.'); else console.log('  steady: every frame is always the same frame');
} finally { await b.close(); srv.close(); } process.exit(bad ? 1 : 0);
