/* grain.js: textured flat shapes. Shading follows the outline of whatever it is put on, also while that outline morphs,
   because it is an inner shadow (blurred, offset alpha) dissolved into dots, not a picture of grain.
   GK.filter(id, {tones, edge, freq, box})   SVG filter markup: put it in <defs>, then filter="url(#id)"
   GK.sprite(w, h, svg, opts)                the same look drawn once into an <img>: use it for anything that only moves. GK.copy(img) reuses the same picture
   GK.boil(ids)                              redraws the grain 10x a second and the edge 6x a second, like hand-inked frames
   GK.ring(f, hits, period, decay)           follow-through in closed form: every hit starts a fading swing (seek-safe)
   GK.keys(tl, obj, prop, [[frame, value, ease]...])   one property, many keys, each with its own ease
   GK.smooth(points, closed)                 points to a soft path. GK.P(x, y) formats a pair */
(() => {
  const P = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
  const GK = window.GK = { P };
  GK.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)); GK.lerp = (a, b, t) => a + (b - a) * t;

  GK.smooth = (p, closed = true) => { const n = p.length, g = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; let d = 'M' + P(...p[0]);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += 'C' + P(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6) + ' ' + P(c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6) + ' ' + P(...c); } return closed ? d + 'Z' : d; };

  /* tones: [{dx, dy, blur, c, k}]  light comes from the top left, so shadows use +dx +dy and highlights use -dx -dy. k is the density. */
  GK.filter = (id, { tones = [], edge = 7, freq = .62, box, seed = 3 } = {}) => {
    const tone = (t, i) => `<feOffset in="src" dx="${-t.dx}" dy="${-t.dy}"/><feGaussianBlur stdDeviation="${t.blur}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 1"/><feComposite in2="n" operator="arithmetic" k1="0" k2="${t.k ?? 1}" k3="1" k4="-1"/><feComponentTransfer><feFuncA type="linear" slope="5"/></feComponentTransfer><feComposite in2="src" operator="in" result="m${i}"/><feFlood flood-color="${t.c}"/><feComposite in2="m${i}" operator="in" result="s${i}"/>`;
    const b = box ? `filterUnits="userSpaceOnUse" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"` : 'x="-12%" y="-12%" width="124%" height="124%"';
    return `<filter id="${id}" ${b} color-interpolation-filters="sRGB">${edge ? `<feTurbulence class="gk-edge" type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="2" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${edge}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7" result="src"/>` : `<feOffset in="SourceGraphic" result="src"/>`}<feTurbulence class="gk-grain" type="fractalNoise" baseFrequency="${freq}" numOctaves="1" seed="${seed}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 -1" result="n"/>${tones.map(tone).join('')}<feMerge><feMergeNode in="src"/>${tones.map((_, i) => `<feMergeNode in="s${i}"/>`).join('')}</feMerge></filter>`; };

  GK.boil = (sel = '.gk-grain', fps = 10, edgeFps = 6) => { const live = () => [...document.querySelectorAll('filter[data-live]')]; let gk = -1, ek = -1; const L = live();
    RS.onFrame(t => { const a = Math.floor(t * fps + 1e-6), b = Math.floor(t * edgeFps + 1e-6) % 3; if (a !== gk) { gk = a; L.forEach((f, i) => f.querySelector('.gk-grain').setAttribute('seed', 3 + (a * 7 + i) % 23)); } if (b !== ek) { ek = b; L.forEach(f => f.querySelector('.gk-edge')?.setAttribute('seed', 2 + b)); } }); };

  /* draw a shaded picture once, before the first frame, and keep it as an image (copies share one decoded picture). body may use filter="url(#t)" (tones) and filter="url(#u)" (tones2) ... */
  GK.sprite = async (w, h, body, filters = {}, cls = '') => { const defs = Object.entries(filters).map(([id, o]) => GK.filter(id, o)).join(''); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0);
    const o = new Image(); o.decoding = 'sync'; o.alt = ''; o.src = URL.createObjectURL(await new Promise(r => c.toBlob(r))); await o.decode(); o.width = w; o.height = h; o.className = cls; o.style.cssText = `position:absolute;left:0;top:0;max-width:none;width:${w}px;height:${h}px`; return o; };
  GK.copy = src => src.cloneNode();

  /* hits: [[frame, amount], ...]. 'sin' starts from rest (sway after a push), 'cos' starts at full size (squash on contact) */
  GK.ring = (f, hits, period = 14, decay = 12, shape = 'sin') => { let s = 0; for (const [at, amp] of hits) { const x = f - at; if (x < 0 || x > decay * 7) continue; const a = 2 * Math.PI * x / period; s += amp * Math.exp(-x / decay) * (shape === 'sin' ? Math.sin(a) : Math.cos(a)); } return s; };

  GK.keys = (tl, o, prop, keys, ease = 'rs.swing') => { o[prop] = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, v0] = keys[i - 1], [b, v1, e = ease] = keys[i]; if (v0 !== v1) tl.fromTo(o, { [prop]: v0 }, { [prop]: v1, duration: (b - a) / RS.fps, ease: e, immediateRender: false }, a / RS.fps); } return o; };
})();
