/* reel-studio runtime. Load after gsap.min.js + CustomEase.min.js. No Math.random, no clocks: every frame is a pure function of t.
   The timeline contract (window.__timelines[id], data-composition-id) matches HyperFrames, so a composition renders in either engine. */
(() => {
  const root = () => document.querySelector('[data-composition-id]');
  const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);
  window.__timelines = window.__timelines || {};
  window.__rsFrame = window.__rsFrame || []; window.__rsSfx = window.__rsSfx || []; window.__rsText = window.__rsText || [];

  const RS = window.RS = { version: '1.0.0', fps: 30, seed: 7 };
  gsap.config({ nullTargetWarn: true }); gsap.registerPlugin(CustomEase);
  for (const P of ['SplitText', 'DrawSVGPlugin', 'MorphSVGPlugin', 'MotionPathPlugin']) if (window[P]) gsap.registerPlugin(window[P]);

  /* ---------- eases: named by job, so choreography reads as intent ---------- */
  const E = {
    enter:  '.16,1,.3,1',      // fast attack, long settle: the default entrance
    enterSoft: '.22,.8,.24,1', // calmer entrance for editorial and luxury
    land:   '.23,0,.19,1',     // short run-up, long glide: commonest strong curve in 1,605 measured AE files
    easy:   '.33,0,.67,1',     // After Effects Easy Ease: small moves, breathing, draw-ons. Ends of a path only
    exit:   '.7,0,.84,0',      // accelerates away: always shorter than the entrance
    move:   '.65,0,.15,1',     // on-screen travel, point A to B
    snap:   '.85,0,.1,1',      // hard middle, reads as a cut
    swing:  '.45,0,.2,1',      // gentle on-screen move
    push:   '.6,0,.12,1',      // joined scene push: peak speed a third of the way in, long settle
    whipIn: '.9,0,1,.45',      // leaves at peak speed: pair with whipOut at the cut
    whipOut:'0,.55,.1,1',      // arrives already at peak speed
  };
  for (const [k, v] of Object.entries(E)) CustomEase.create('rs.' + k, v);
  CustomEase.create('rs.over', 'M0,0 C0.14,0.72 0.2,1.07 0.42,1.07 0.62,1.07 0.7,1 1,1');          // ~7% overshoot, one settle
  CustomEase.create('rs.overBig', 'M0,0 C0.12,0.8 0.17,1.16 0.36,1.16 0.54,1.16 0.55,0.975 0.7,0.975 0.84,0.975 0.88,1 1,1');
  CustomEase.create('rs.antic', 'M0,0 C0.1,0 0.14,-0.08 0.26,-0.08 0.42,-0.08 0.44,1 1,1');           // pulls back, then goes
  RS.bezier = (name, x1, y1, x2, y2) => CustomEase.create(name, [x1, y1, x2, y2].join(','));
  /* live ease: lands fast, then keeps drifting until the tween ends, so a hold is never a dead stop.
     land = share of the tween spent landing; drift = share of distance left for the drift. */
  RS.live = (land = 0.3, drift = 0.08) => t => {
    const u = Math.min(1, t / land); const a = 1 - Math.pow(2, -10 * u) + Math.pow(2, -10) * u;
    return (1 - drift) * a + drift * t;
  };
  RS.spring = ({ stiffness = 170, damping = 18, mass = 1, dur = 1 } = {}) => t => {
    const w = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass)), x = t * dur;
    const f = x => z < 1 ? 1 - Math.exp(-z * w * x) * (Math.cos(w * Math.sqrt(1 - z * z) * x) + z / Math.sqrt(1 - z * z) * Math.sin(w * Math.sqrt(1 - z * z) * x))
      : 1 - Math.exp(-w * x) * (1 + w * x);
    return f(x) / f(dur);
  };

  /* ---------- deterministic randomness ---------- */
  RS.rng = (seed = RS.seed) => { let a = seed >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.range = (a, b) => a + (b - a) * r(); r.int = (a, b) => Math.floor(r.range(a, b + 1)); r.pick = l => l[Math.floor(r() * l.length)]; r.sign = () => r() < .5 ? -1 : 1; return r; };
  /* smooth 1D value noise, for wander and handheld: RS.wander(t, seed) in -1..1 */
  RS.wander = (t, seed = 1) => { const h = n => { let x = Math.imul((n | 0) ^ (seed * 374761393), 668265263); x = Math.imul(x ^ x >>> 13, 1274126177); return ((x ^ x >>> 16) >>> 0) / 2147483648 - 1; };
    const i = Math.floor(t), f = t - i, s = f * f * f * (f * (f * 6 - 15) + 10); return h(i) * (1 - s) + h(i + 1) * s; };

  /* ---------- time ---------- */
  RS.f = n => n / RS.fps;                                    // frames -> seconds
  RS.beat = (n, bpm = RS.bpm || 120, offset = RS.beatOffset || 0) => offset + n * 60 / bpm;
  RS.snap = (t, bpm = RS.bpm || 120, div = 1) => { const b = 60 / bpm / div, o = RS.beatOffset || 0; return o + Math.round((t - o) / b) * b; };

  /* ---------- text ---------- */
  /* Splits text into words/chars/lines. mask:true wraps each unit so it can rise from behind an edge. Keeps spaces and inline tags' classes. */
  RS.split = (sel, { by = 'word', mask = false } = {}) => {
    const out = []; for (const el of gsap.utils.toArray(sel)) {
      if (!el.dataset.rsText) el.dataset.rsText = el.innerHTML.replace(/<br[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      const mk = (cls, txt) => { const s = document.createElement('span'); s.className = cls; if (txt != null) s.textContent = txt; return s; };
      const walk = node => { for (const n of [...node.childNodes]) {
        if (n.nodeType === 1) { if (n.tagName !== 'BR') walk(n); continue; }
        if (n.nodeType !== 3) continue; const frag = document.createDocumentFragment();
        for (const part of n.textContent.split(/(\s+)/)) { if (!part) continue; if (/^\s+$/.test(part)) { frag.append(' '); continue; }
          const w = mk('rs-w'); if (by === 'char') { for (const g of (Intl.Segmenter ? [...new Intl.Segmenter().segment(part)].map(x => x.segment) : [...part])) { const c = mk('rs-c', g); if (mask) { const m = mk('rs-m'); m.append(c); w.append(m); } else w.append(c); out.push(c); } frag.append(w); }
          else { w.textContent = part; if (mask) { const m = mk('rs-m'); m.append(w); frag.append(m); } else frag.append(w); out.push(w); } }
        n.replaceWith(frag); } };
      walk(el);
      if (by === 'line') { const words = out.splice(0); const rows = []; let y = null;
        for (const w of words.filter(w => el.contains(w))) { const b = w.getBoundingClientRect(), mid = b.top + b.height / 2; if (y == null || Math.abs(mid - y) > b.height * .5) { rows.push([]); y = mid; } rows.at(-1).push(w); }
        el.textContent = ''; for (const r of rows) { const l = mk('rs-l'), inner = mk('rs-w'); inner.style.display = 'block'; r.forEach((w, i) => { if (i) inner.append(' '); const k = w.cloneNode(true); inner.append(k); });
          if (mask) { const m = mk('rs-m'); m.append(inner); l.append(m); } else l.append(inner); el.append(l); out.push(inner); } }
    } return out; };
  /* shrink-to-fit: sets font-size so the element's text fills `width` px on one line (big-type layouts). Call before splitting. */
  RS.fit = (sel, width, { max = 900, min = 20 } = {}) => gsap.utils.toArray(sel).map(el => { el.style.whiteSpace = 'nowrap'; el.style.display = 'inline-block'; el.style.fontSize = '100px';
    const w = el.scrollWidth || el.getBoundingClientRect().width; const s = Math.max(min, Math.min(max, 100 * width / w)); el.style.fontSize = s + 'px'; return s; });

  /* ---------- choreography: the "no dead zones" toolkit ---------- */
  /* flow(): start each step while the previous one is still moving. overlap .6 = starts when 40% of the previous step's time has passed.
     steps: [{t:target, from:{}, to:{}, dur, ease, overlap, stagger}]; returns the end time. */
  RS.flow = (tl, steps, { at = 0, overlap = 0.6 } = {}) => { let start = at, prev = null, end = at;
    for (const s of steps) { const dur = s.dur ?? .6; if (prev != null) start = start + prev * (1 - (s.overlap ?? overlap)); start += s.delay || 0;
      const to = { ...s.to, duration: dur, ease: s.ease || 'rs.enter', stagger: s.stagger }; s.from ? tl.fromTo(s.t, s.from, { ...to, immediateRender: s.immediateRender ?? true }, start) : tl.to(s.t, to, start);
      const n = gsap.utils.toArray(s.t).length, st = typeof s.stagger === 'number' ? s.stagger * (n - 1) : (s.stagger?.amount ?? (s.stagger?.each || 0) * (n - 1)); prev = dur + st; end = Math.max(end, start + prev); }
    return end; };
  /* offset the properties of one element so it does not land all at once: {y:[from,to,dur,delay,ease], ...} */
  RS.parts = (tl, target, props, at = 0) => { for (const [k, [a, b, dur = .6, delay = 0, ease = 'rs.enter']] of Object.entries(props)) tl.fromTo(target, { [k]: a }, { [k]: b, duration: dur, ease, overwrite: false }, at + delay); return tl; };
  /* handoff(): scene A hands its momentum to scene B. `at` is the moment of peak speed (put the whoosh and the beat there).
     mode 'push'  full-bleed scenes travel joined on one driver: no gap, speeds match by construction.
     mode 'cut'   pass CONTENT wrappers (backgrounds stay put): A accelerates out, hard swap on the fastest frame, B arrives at that speed and settles.
     mode 'zoom'  camera flies forward through A into B (both grow: never grow then shrink). */
  RS.handoff = (tl, A, B, at, { mode = 'push', axis = 'y', dir = -1, dur = 22, out = 8, in: inn = 18, dist = .5, sceneA, sceneB } = {}) => {
    const P = axis === 'x' ? 'xPercent' : 'yPercent', size = axis === 'x' ? RS.width : RS.height;
    if (mode === 'push') { const d = RS.f(dur), t0 = at - d * .36; tl.set(B, { autoAlpha: 0 }, 0).set(B, { autoAlpha: 1 }, t0).fromTo(B, { [P]: -100 * dir }, { [P]: 0, duration: d, ease: 'rs.push', immediateRender: false }, t0).fromTo(A, { [P]: 0 }, { [P]: 100 * dir, duration: d, ease: 'rs.push', immediateRender: false }, t0).set(A, { autoAlpha: 0 }, t0 + d); return tl; }
    const fo = RS.f(out), fi = RS.f(inn); const sA = sceneA || A, sB = sceneB || B;
    if (mode === 'zoom') { tl.to(A, { scale: 2.6, duration: fo, ease: 'power3.in' }, at - fo).fromTo(B, { scale: .62 }, { scale: 1, duration: fi, ease: 'expo.out', immediateRender: false }, at); }
    else { const k = 4 * dist * size / out, dB = k * inn / 4; tl.to(A, { [axis]: dir * dist * size, duration: fo, ease: 'power3.in' }, at - fo).fromTo(B, { [axis]: -dir * dB }, { [axis]: 0, duration: fi, ease: 'power3.out', immediateRender: false }, at); }
    tl.set(sA, { autoAlpha: 0 }, at).set(sB, { autoAlpha: 1 }, at); tl.set(sB, { autoAlpha: 0 }, 0); return tl; };
  /* ambient life under a hold. Small on purpose: you should feel it, not see it. */
  RS.drift = (target, { x = 0, y = 0, rot = 0, scale = 0, speed = .35, seed = 3, from = 0, to = 1e9 } = {}) => { const els = gsap.utils.toArray(target).map((el, i) => ({ el, i }));
    RS.onFrame(t => { if (t < from || t > to) return; const k = Math.min(1, (t - from) / .6); for (const { el, i } of els) { const s = seed + i * 17; el.style.translate = `${x * k * RS.wander(t * speed + i, s)}px ${y * k * RS.wander(t * speed + i * 2, s + 1)}px`; if (rot) el.style.rotate = `${rot * k * RS.wander(t * speed + i * 3, s + 2)}deg`; if (scale) el.style.scale = 1 + scale * k * RS.wander(t * speed + i * 4, s + 3); } }); };
  /* one slow continuous push for the whole scene (linear on purpose: a camera that eases to a stop is a dead zone) */
  RS.push = (tl, target, { at = 0, dur, from = 1, to = 1.06, x = 0, y = 0 } = {}) => tl.fromTo(target, { scale: from, x: 0, y: 0 }, { scale: to, x, y, duration: dur ?? RS.duration - at, ease: 'none' }, at);
  /* stagger times that accelerate (pow>1) or decelerate (pow<1): uniform stagger reads as a machine */
  RS.stag = (amount, pow = .7, from = 'start') => (i, el, list) => { const n = list.length - 1 || 1; let k = from === 'end' ? n - i : from === 'center' ? Math.abs(i - n / 2) * 2 : i; return amount * Math.pow(k / n, pow); };
  /* through(): a path of keys that never stops in the middle. keys: [[seconds,value],...]. Zero speed only at the ends and at true reversals. */
  RS.through = (tl, target, prop, keys, at = 0) => { const L = keys.length - 1, T = keys[L][0] - keys[0][0]; const m = keys.map((k, i) => { const p = keys[i - 1], n = keys[i + 1]; if (!p || !n) return 0; const a = (k[1] - p[1]) / (k[0] - p[0]), b = (n[1] - k[1]) / (n[0] - k[0]); if (a * b <= 0) return 0; const s = (n[1] - p[1]) / (n[0] - p[0]); return Math.sign(s) * Math.min(Math.abs(s), 3 * Math.abs(a), 3 * Math.abs(b)); });
    const val = x => { let i = 0; while (i < L - 1 && x > keys[i + 1][0]) i++; const [x0, y0] = keys[i], [x1, y1] = keys[i + 1], h = x1 - x0, t = Math.max(0, Math.min(1, (x - x0) / h)), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m[i + 1]; };
    const o = { p: 0 }, set = gsap.quickSetter(target, prop, /scale|opacity/i.test(prop) ? '' : /rotat/i.test(prop) ? 'deg' : 'px'); set(val(keys[0][0])); return tl.to(o, { p: 1, duration: T, ease: 'none', onUpdate: () => set(val(keys[0][0] + o.p * T)), data: 'through' }, at + keys[0][0]); };
  /* draw a stroke on */
  RS.draw = (tl, sel, { at = 0, dur = .5, ease = 'rs.move', stagger = 0, from = 0, to = 1 } = {}) => { for (const p of gsap.utils.toArray(sel)) { p.setAttribute('pathLength', 1000); p.style.strokeDasharray = `${to * 1000} 1200`; }
    return tl.fromTo(sel, { strokeDashoffset: 1000 * (1 - from) + 20 }, { strokeDashoffset: 0, duration: dur, ease, stagger, autoRound: false }, at); };
  /* rolling number: RS.count(tl,'#n',{from:0,to:1250000,at,dur,fmt}) */
  RS.count = (tl, sel, { from = 0, to = 100, at = 0, dur = 1, ease = 'rs.enter', fmt = n => Math.round(n).toLocaleString('en-US') } = {}) => { const el = gsap.utils.toArray(sel)[0], o = { v: from }; el.style.fontVariantNumeric = 'tabular-nums'; el.textContent = fmt(from); return tl.to(o, { v: to, duration: dur, ease, onUpdate: () => { el.textContent = fmt(o.v); } }, at); };

  /* ---------- sound cues live beside the keyframes they belong to ---------- */
  /* time = when the visual event LANDS. The mixer shifts each sound so its own peak hits that moment. */
  RS.sfx = (time, name, opt = {}) => { window.__rsSfx.push({ t: +(+time).toFixed(4), name, ...opt }); };
  RS.music = (opt) => { window.__rsMusic = opt; };            // {bed:'lofi'|..., bpm, gain} or {src:'track.mp3', gain, start}

  /* ---------- per-frame hooks (canvas, boil, grain) ---------- */
  RS.onFrame = fn => { window.__rsFrame.push(fn); };
  /* hand-made jitter: holds each pose for 1/fps seconds ("on twos" = 12-15) */
  RS.boil = (sel, { fps = 10, px = 1.5, deg = .5, seed = 11 } = {}) => { const els = gsap.utils.toArray(sel); RS.onFrame(t => { const k = Math.floor(t * fps + 1e-6); els.forEach((el, i) => { const r = RS.rng(seed + k * 131 + i * 977); el.style.translate = `${r.range(-px, px).toFixed(2)}px ${r.range(-px, px).toFixed(2)}px`; el.style.rotate = `${r.range(-deg, deg).toFixed(3)}deg`; }); }); };
  /* grain over everything. amount .06-.14 reads as film; above .2 reads as a filter */
  RS.grain = ({ amount = .09, size = 1, fps = 15, blend = 'overlay', mono = true, parent, seed = 5 } = {}) => { const n = 320, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), r = RS.rng(seed);
    const g = () => { const v = (r() + r() + r()) / 3; return Math.max(0, Math.min(255, 127.5 + (v - .5) * 420)); };
    for (let i = 0; i < im.data.length; i += 4) { const v = g(); im.data[i] = v; im.data[i + 1] = mono ? v : g(); im.data[i + 2] = mono ? v : g(); im.data[i + 3] = 255; } x.putImageData(im, 0, 0);
    const d = document.createElement('div'); d.className = 'rs-over rs-grain'; d.dataset.layoutIgnore = ''; d.style.cssText = `background:url(${c.toDataURL()});background-size:${n * size}px;opacity:${amount};mix-blend-mode:${blend};z-index:9000`; (parent || root()).append(d);
    RS.onFrame(t => { const k = Math.floor(t * fps + 1e-6), q = RS.rng(seed + k * 97); d.style.backgroundPosition = `${q.int(0, n)}px ${q.int(0, n)}px`; }); return d; };
  RS.vignette = ({ amount = .35, parent } = {}) => { const d = document.createElement('div'); d.className = 'rs-over'; d.style.cssText = `background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(0,0,0,${amount}) 115%);z-index:8900`; (parent || root()).append(d); return d; };

  /* ---------- boot ---------- */
  /* RS.ready(build): waits for fonts + images, then build(tl) makes the timeline and it is registered. */
  const r0 = () => { const r = root(); RS.width = num(r.dataset.width, 1080); RS.height = num(r.dataset.height, 1920); RS.duration = num(r.dataset.duration, 8); RS.fps = num(r.dataset.fps, 30); RS.bpm = num(r.dataset.bpm, RS.bpm); RS.id = r.dataset.compositionId; r.style.width = RS.width + 'px'; r.style.height = RS.height + 'px'; return r; };
  let building = false;
  RS.ready = build => { building = true; window.__rsReady = (async () => { if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })); r0();
      const fams = new Set(); for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); fams.add(`${s.fontStyle} ${s.fontWeight} 48px ${s.fontFamily}`); }
      await Promise.all([...fams].map(f => document.fonts.load(f, 'AaBb0\u20B1\u00F1').catch(() => {}))); await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      const tl = gsap.timeline({ paused: true }); await build(tl); if (tl.duration() < RS.duration) tl.set({}, {}, RS.duration);
      tl.eventCallback('onUpdate', () => { if (!rewinding) runHooks(tl.time()); }); window.__timelines[RS.id] = tl; tl.progress(1, true).progress(0, true).totalTime(0.0001).totalTime(0); runHooks(0); dev(tl); return true; })().catch(e => { window.__rsError = String(e && e.stack || e); console.error(e); throw e; }); return window.__rsReady; };
  const clips = () => RS._clips ||= [...document.querySelectorAll('[data-start][data-duration]')].filter(e => !e.hasAttribute('data-composition-id') && !/^(AUDIO)$/.test(e.tagName));
  let rewinding = false;
  const runHooks = t => { const fr = Math.floor(t * RS.fps + 1e-4); for (const h of window.__rsFrame) h(t, fr); for (const c of clips()) { const s = +c.dataset.start, on = t >= s - 1e-4 && t < s + +c.dataset.duration - 1e-4; c.style.visibility = on ? '' : 'hidden'; } };
  /* the renderer calls this; awaiting it guarantees the frame is fully painted */
  /* always arrive from before: going backward, GSAP applies overlapping tweens in reverse order and another one wins, so a frame would depend on where the page was last */
  window.__rsSeek = async t => { t = Math.max(0, t); for (const tl of Object.values(window.__timelines)) { if (t <= tl.totalTime()) { rewinding = true; tl.totalTime(0, false).totalTime(1e-4, false); rewinding = false; /* events stay on, so counters and onUpdate values rewind too */ } if (t > 1e-4) tl.totalTime(t, false); else tl.totalTime(0, false); } runHooks(t);
    if (window.__rsVideo) await window.__rsVideo(t); };

  /* dev player: open index.html in any browser to watch it loop with a scrubber. Off inside renderers and editors. */
  const dev = tl => { if (navigator.webdriver || window.top !== window || window.__hyperframes || /render/.test(location.search)) return; document.body.classList.add('rs-dev'); const r = root();
    const fit = () => { const k = Math.min(innerWidth / RS.width, (innerHeight - 34) / RS.height); r.style.transform = `translate(${(innerWidth - RS.width * k) / 2}px,0) scale(${k})`; }; fit(); addEventListener('resize', fit);
    const bar = document.createElement('div'); bar.id = 'rs-bar'; bar.innerHTML = '<button>pause</button><input type=range min=0 max=1000 value=0><span></span>'; document.body.append(bar); const [b, i, s] = bar.children; let play = true, t = 0, last = performance.now();
    b.onclick = () => { play = !play; b.textContent = play ? 'pause' : 'play'; }; i.oninput = () => { t = i.value / 1000 * RS.duration; play = false; b.textContent = 'play'; window.__rsSeek(t); };
    addEventListener('keydown', e => { if (e.key === ' ') b.click(); if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { play = false; t = Math.max(0, Math.min(RS.duration, t + (e.key === 'ArrowRight' ? 1 : -1) / RS.fps)); window.__rsSeek(t); } });
    const loop = n => { const d = (n - last) / 1000; last = n; if (play) { t = (t + d) % RS.duration; window.__rsSeek(t); i.value = t / RS.duration * 1000; } s.textContent = `${t.toFixed(2)}s f${Math.round(t * RS.fps)}`; requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
})();
