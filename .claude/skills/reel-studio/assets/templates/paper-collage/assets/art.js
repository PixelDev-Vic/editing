/* Original drawings for paper-collage, as SVG text so they also work when the file is opened straight from disk.
   Grey parts become a halftone "archive photo"; saturated parts stay flat coloured paper (see Paper.cutout).
   Vehicle grid: ground y=600, short jeep is 1000 wide, nose points right, the cut is at x=422. */
window.ART = (() => {
  const svg = (w, h, body, vb) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}">${body}</svg>`;
  const defs = `<defs>
    <linearGradient id="side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9c6bd"/><stop offset=".3" stop-color="#9b988f"/><stop offset="1" stop-color="#5f5c55"/></linearGradient>
    <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6dc"/><stop offset=".22" stop-color="#bdbab0"/><stop offset="1" stop-color="#77746c"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f4ec"/><stop offset=".5" stop-color="#bfc0bb"/><stop offset="1" stop-color="#e6e4da"/></linearGradient>
    <linearGradient id="seat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b3934"/><stop offset="1" stop-color="#6b685f"/></linearGradient></defs>`;
  const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .4 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="#fbf9f1"/>`; };
  const rear = defs + `
    <ellipse cx="42" cy="398" rx="27" ry="96" fill="#26241f"/><ellipse cx="36" cy="398" rx="13" ry="60" fill="#4b4842"/>
    <rect x="58" y="248" width="34" height="96" rx="6" fill="#57544c"/><rect x="92" y="300" width="120" height="34" rx="8" fill="#3b3934"/>
    <path d="M92 236 q16 -8 26 4 l10 92 l-36 0z" fill="url(#seat)"/>
    <path d="M60 322 L404 322 L404 330 L422 420 L422 500 L330 500 A127 127 0 0 0 80 500 L60 500Z" fill="url(#side)"/>
    <path d="M60 322 L404 322 L405 336 L60 336Z" fill="#efece2"/>
    <path d="M330 500 A127 127 0 0 0 80 500 L94 500 A113 113 0 0 1 316 500Z" fill="#2a2823"/>
    <path d="M120 356 L352 350" stroke="#3a3731" stroke-width="9" stroke-linecap="round"/><path d="M118 345 l-34 4 q-8 10 2 18 l34 -4z" fill="#4a473f"/><rect x="168" y="343" width="12" height="24" fill="#e0ddd2"/><rect x="292" y="340" width="12" height="24" fill="#e0ddd2"/>
    <rect x="346" y="392" width="44" height="58" rx="5" fill="#6a675e"/><rect x="352" y="398" width="32" height="8" fill="#d7d4c9"/><rect x="60" y="474" width="26" height="26" fill="#3a3731"/>
    <circle cx="204" cy="366" r="0"/>`;
  const front = defs + `
    <path d="M436 226 q22 -10 32 6 l10 176 l-44 0z" fill="url(#seat)"/><rect x="436" y="388" width="104" height="34" rx="9" fill="#46433c"/>
    <path d="M422 436 L540 436 Q560 434 566 414 L592 330 L602 318 L612 318 L612 500 L422 500Z" fill="url(#side)"/>
    <path d="M422 436 L540 436 L540 448 L422 448Z" fill="#dedbd0"/>
    <path d="M606 322 L552 268" stroke="#37342e" stroke-width="9"/><ellipse cx="549" cy="262" rx="12" ry="47" transform="rotate(38 549 262)" fill="none" stroke="#211f1b" stroke-width="10"/>
    <path d="M604 320 L576 158 L618 150 L650 316Z" fill="#4a473f"/><path d="M612 308 L588 170 L610 165 L638 305Z" fill="url(#glass)"/>
    <path d="M602 318 L612 306 L926 326 L938 340 L938 452 L612 470Z" fill="url(#hood)"/><path d="M612 306 L926 326 L932 335 L604 317Z" fill="#f7f4ea"/>
    <path d="M660 372 h74 M660 386 h74 M660 400 h74" stroke="#4b4840" stroke-width="6"/>${star(872, 362, 27)}
    <path d="M690 420 L930 420 L930 500 L678 500Z" fill="#1f1d19"/>
    <path d="M966 396 L704 396 Q690 398 684 410 L652 486 L652 502 L676 502 L716 416 L966 416Z" fill="#8a877d"/><path d="M966 394 L704 394 L700 403 L966 403Z" fill="#f1eee4"/>
    <path d="M924 324 L950 330 L950 456 L924 456Z" fill="#4c4941"/><ellipse cx="954" cy="368" rx="14" ry="22" fill="#eeebe1"/><ellipse cx="961" cy="368" rx="7" ry="18" fill="#fffef8"/>
    <rect x="936" y="452" width="58" height="24" rx="4" fill="#3b3932"/><rect x="936" y="452" width="58" height="7" fill="#a5a298"/>`;
  const wheel = (() => { let t = ''; for (let i = 0; i < 26; i++) t += `<rect x="-9" y="-113" width="18" height="17" rx="3" fill="#15130f" transform="rotate(${i * 360 / 26})"/>`; let b = ''; for (let i = 0; i < 5; i++) b += `<circle cx="0" cy="-27" r="6" fill="#33312b" transform="rotate(${i * 72})"/>`;
    return svg(236, 236, `<g transform="translate(118 118)">${t}<circle r="104" fill="#23211c"/><circle r="92" fill="none" stroke="#45423a" stroke-width="5"/><circle r="66" fill="#68655c"/><path d="M-66 0 A66 66 0 0 1 20 -63 L0 0Z" fill="#85827a"/><circle r="66" fill="none" stroke="#35322c" stroke-width="6"/><circle r="42" fill="#56534b"/>${b}<circle r="13" fill="#f4f1e7"/></g>`); })();
  /* people seen from outside the window: backs of heads. shirt = paper colour */
  const heads = {
    short: `<path d="M34 78 Q30 16 78 14 Q126 16 122 78 Q118 108 78 110 Q38 108 34 78Z" fill="#23201c"/><path d="M50 40 Q66 20 92 26" stroke="#6f6b62" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    bun: `<circle cx="78" cy="16" r="21" fill="#2b2823"/><path d="M34 80 Q32 26 78 24 Q124 26 122 80 Q116 106 78 108 Q40 106 34 80Z" fill="#2b2823"/><path d="M48 52 Q62 34 84 34" stroke="#7d786d" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    cap: `<path d="M36 74 Q40 104 78 108 Q116 104 120 74Z" fill="#332f29"/><path d="M30 76 Q28 14 78 12 Q128 14 126 76 Q78 62 30 76Z" fill="#2f5fd0"/><path d="M58 70 Q78 46 98 70 Q78 63 58 70Z" fill="#332f29"/><circle cx="78" cy="14" r="6" fill="#f4f1e7"/>`,
    long: `<path d="M26 150 Q22 18 78 14 Q134 18 130 150 Q104 160 78 158 Q52 160 26 150Z" fill="#1d1a16"/><path d="M48 44 Q44 90 50 140 M70 30 Q64 90 72 146" stroke="#5b564d" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    grey: `<path d="M34 78 Q30 18 78 16 Q126 18 122 78 Q118 106 78 108 Q38 106 34 78Z" fill="#d8d4c8"/><path d="M46 60 Q60 34 90 32 M52 84 Q70 96 102 86" stroke="#9a958a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    curly: `<g fill="#26221d"><circle cx="46" cy="56" r="24"/><circle cx="64" cy="34" r="24"/><circle cx="92" cy="33" r="24"/><circle cx="110" cy="56" r="24"/><circle cx="52" cy="84" r="22"/><circle cx="104" cy="84" r="22"/><circle cx="78" cy="66" r="38"/></g><path d="M58 34 q8 -10 18 -6 M88 30 q10 -4 16 6" stroke="#6f6a60" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  };
  const person = (kind, shirt, dark) => svg(156, 230, `<path d="M40 66 q-16 -4 -14 14 q3 16 20 14z M116 66 q16 -4 14 14 q-3 16 -20 14z" fill="#b9a893"/><path d="M58 96 L98 96 L102 140 L54 140Z" fill="#a3937e"/><path d="M0 230 Q0 136 54 126 Q78 142 102 126 Q156 136 156 230Z" fill="${shirt}"/><path d="M54 126 Q78 144 102 126 L106 134 Q78 156 50 134Z" fill="${dark}"/>${heads[kind]}`);
  const driver = svg(190, 300, `<path d="M6 300 Q0 168 62 150 L112 152 Q148 176 142 300Z" fill="#f2b92f"/><path d="M96 176 Q142 186 182 214" stroke="#f2b92f" stroke-width="36" stroke-linecap="round" fill="none"/><path d="M150 204 L184 216" stroke="#b5a48e" stroke-width="28" stroke-linecap="round"/><path d="M60 110 L104 110 L110 160 Q84 172 58 156Z" fill="#9c8c77"/><path d="M40 72 Q38 30 84 28 Q126 30 126 66 L138 88 L126 94 Q128 126 98 126 Q56 128 46 100Z" fill="#c2b19a"/><path d="M38 78 Q30 24 84 20 Q118 20 126 52 L84 58 Q74 70 74 92 L60 98 Q44 96 38 78Z" fill="#1f1c18"/><path d="M34 62 Q36 10 88 10 Q128 14 130 54 L172 60 Q170 70 126 66 Q78 56 34 62Z" fill="#d93a21"/><circle cx="110" cy="72" r="5" fill="#1f1c18"/><path d="M102 106 q12 4 20 -2" stroke="#5a4c3d" stroke-width="5" fill="none"/>`);
  /* one scissor blade with its handle; pivot at 150,300. The other blade is the mirror image */
  const blade = svg(300, 620, `<defs><linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="#f4f2ea"/><stop offset=".55" stop-color="#b5b3aa"/><stop offset="1" stop-color="#7d7b73"/></linearGradient></defs>
    <path d="M128 300 L150 606 Q176 560 178 330 L174 280 L150 262Z" fill="url(#m)"/><path d="M150 262 L174 280 Q150 220 118 196 L96 214Z" fill="#8c8a81"/>
    <path fill-rule="evenodd" d="M124 200 Q150 150 116 66 Q92 10 48 24 Q2 42 22 116 Q44 184 96 214Z M102 158 Q112 120 92 78 Q76 48 58 56 Q38 68 52 108 Q68 146 102 158Z" fill="#d93a21"/><circle cx="150" cy="300" r="13" fill="#4a4840"/><circle cx="147" cy="297" r="5" fill="#f4f2ea"/>`);
  const marker = svg(620, 92, `<rect x="0" y="12" width="210" height="68" rx="16" fill="#d93a21"/><rect x="196" y="6" width="330" height="80" rx="12" fill="#f5f2e8"/><rect x="236" y="26" width="200" height="40" rx="6" fill="#d93a21"/><path d="M526 14 L580 32 L580 60 L526 78Z" fill="#34312b"/><path d="M580 34 L614 40 L606 58 L580 58Z" fill="#b92a16"/>`);
  return { svg, rear: svg(1000 * .46, 640, rear, '-10 0 460 640'), front: svg(620, 640, front, '392 0 620 640'), wheel, person, driver, blade, marker, kinds: Object.keys(heads) };
})();
