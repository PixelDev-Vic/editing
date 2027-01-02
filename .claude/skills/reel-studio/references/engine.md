# Engine: how to write, move and render a composition

Contents: 1 Contract · 2 Skeleton · 3 Motion helpers · 4 Text · 5 Texture · 6 Sound cues · 7 Footage · 8 Commands · 9 Traps

A composition is one `index.html` that is a pure function of time. The renderer seeks it frame by frame. The same file opens in any browser (it loops, with a scrubber; arrow keys step a frame) and drops into a HyperFrames kit, because it uses the same contract.

## 1. Contract
- One root: `data-composition-id`, `data-start="0"`, `data-duration`, `data-width`, `data-height`, `data-fps` (30), optional `data-bpm`.
- Build everything inside `RS.ready(tl => { ... })`. It waits for fonts and images, hands you a paused GSAP timeline, and registers it on `window.__timelines`.
- No `Math.random`, `Date`, `requestAnimationFrame`, `setTimeout`, CSS animations or transitions. Randomness comes from `RS.rng(seed)`, per-frame drawing from `RS.onFrame((t, frame) => {})`.
- All assets are local files. Fonts: `rs/fonts/fonts.css`; add more with `scripts/fonts.mjs add "Family:axes" --dir <project>/rs/fonts`.
- `rs/` is resolved from the project folder, and falls back to the skill's own copy while rendering.

## 2. Skeleton
```html
<link rel="stylesheet" href="rs/fonts/fonts.css"><link rel="stylesheet" href="rs/rs.css">
<div id="root" data-composition-id="my-reel" data-start="0" data-duration="8" data-width="1080" data-height="1920" data-fps="30" data-bpm="120"> ...scenes... </div>
<script src="rs/vendor/gsap.min.js"></script><script src="rs/vendor/CustomEase.min.js"></script><script src="rs/rs.js"></script>
<script>const { f } = RS; RS.ready(tl => { /* choreography */ });</script>
```
Other GSAP plugins in `rs/vendor/` register themselves when their script tag comes before `rs.js`: SplitText, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin.

Nest wrappers, one job each: `scene > camera (push) > group (move) > element (entrance) > inner (drift, boil)`. Two tweens on the same property of the same element do not add up, they fight.

## 3. Motion helpers
Time: `f(12)` = 12 frames in seconds. `RS.beat(4)` = time of beat 4 at `data-bpm`. `RS.snap(t)` = nearest beat.

| Ease | Job |
|---|---|
| `rs.enter` / `rs.enterSoft` | arrive: fast attack, long settle |
| `rs.land` / `rs.easy` | arrive with a short run-up and a visible glide / gentle small moves |
| `rs.exit` | leave: accelerates, always shorter than the entrance |
| `rs.move` / `rs.swing` | travel between two on-screen places |
| `rs.snap`, `rs.push` | hard middle; joined scene push |
| `rs.over`, `rs.overBig` | overshoot 7% / 16% and settle |
| `rs.antic` | pulls back 8%, then goes |
| `rs.whipIn` / `rs.whipOut` | leave at peak speed / arrive at peak speed: a pair for the two sides of a cut |
| `RS.live(land, drift)` | lands early and keeps gliding to the end of the tween: no frozen tail |
| `RS.spring({stiffness,damping,mass,dur})` | physical settle |
| `RS.bezier(name,x1,y1,x2,y2)` | register your own |

| Helper | Use |
|---|---|
| `RS.flow(tl, steps, {at, overlap:.6})` | chain steps so each starts while the last still moves |
| `RS.parts(tl, el, {y:[from,to,dur,delay,ease], scale:[...], rotation:[...]}, at)` | one element whose properties finish at different times |
| `RS.through(tl, el, 'x', [[0,0],[.4,400],[.9,700]], at)` | multi-key path that carries speed through the middle keys |
| `RS.handoff(tl, A, B, at, {mode:'push'\|'cut'\|'zoom', axis, dir})` | scene change at peak speed; `at` is the fastest frame |
| `RS.push(tl, cam, {at, dur, from, to, x, y})` | slow linear camera, one per scene, never restarted mid-scene |
| `RS.drift(el, {x,y,rot,scale,speed,seed})` | smooth wander under a hold (uses CSS translate/rotate/scale, so it never fights GSAP transforms) |
| `RS.stag(amount, pow, from)` | uneven stagger: `stagger: RS.stag(f(8), .7)` |
| `RS.draw(tl, 'path', {at, dur, stagger})` | stroke draw-on |
| `RS.count(tl, '#n', {from, to, at, dur, fmt})` | rolling number with tabular figures |
| `RS.wander(t, seed)` | smooth noise -1..1 for handheld moves in `onFrame` |

## 4. Text
`RS.split(sel, {by:'word'|'char'|'line', mask:true})` returns the spans. With `mask:true`, enter from `yPercent: 150` so nothing peeks out before its turn. `RS.fit(sel, widthPx)` sizes one line to a width: call it before splitting. Universal safe box is `.safe` (x 84-888, y 270-1440).

## 5. Texture
`RS.grain({amount:.09, fps:15, blend:'overlay'})`, `RS.vignette({amount:.35})`, `RS.boil(sel, {fps:10, px:1.5, deg:.5})` for hand-made jitter. Grain and boil step at 8-15 fps on purpose.

## 6. Sound cues
`RS.sfx(time, name, {gain:-10})` beside the keyframe it belongs to. `time` is when the visual event lands (contact frame for pops and impacts, fastest frame for whooshes, reveal frame for risers); the mixer lines up each sound's own peak with it. `RS.music({bed:'...', gain:-14})` uses a generated bed at `data-bpm`, `RS.music({src:'music.mp3', start:12.4})` uses a file the user has rights to. Names and beds: `node scripts/sfx.mjs list`.

## 7. Footage
`<video class="clip" src="clip.mp4" data-start="1" data-duration="3" data-media-start="4.2" data-playback-rate="1" muted>` is extracted and swapped in frame-accurately. Add `data-has-audio="true"` to keep its sound. Cutting, ramps and grades on raw footage belong to `scripts/edit.mjs` (see `footage.md`); use a composition for graphics over it.

## 8. Commands
```
node scripts/new.mjs <folder> --style <name>        copy a template into a self-contained project
node scripts/motion-xray.mjs <folder>               how it moves: dead zones, overlap, hard stops (2 s, run often)
node scripts/render.mjs <folder> --draft            fast half-size draft
node scripts/render.mjs <folder> --still 0,1.2,3    PNG stills
node scripts/critic.mjs <video> --comp <folder>     how it looks and sounds: sheets + measurements
node scripts/render.mjs <folder> --blur 6           final with real motion blur
node scripts/render.mjs <folder> --out x.mov        transparent overlay for another editor
```

## 9. Traps
- `gsap.from` and `gsap.to` record start values when first rendered: for anything that appears later in the timeline use `fromTo` with `immediateRender:false`, or the element flashes early. Give it the same start state with a `tl.set` where it first appears, so it does not change look when its move begins. The engine always arrives at a frame from earlier in time, so overlapping moves resolve the same way every time; canvases you draw yourself must still be cleared on every frame. `scripts/twice.mjs` proves both.
- GSAP percentage keyframes stop at every key unless you set `easeEach:'none'`. Use `RS.through`.
- Out-eases finish early: `expo.out` has covered 90% of its distance after a third of its time. Schedule the next move from there, not from the tween's end.
- `filter: blur()` on large layers is slow. Use `--blur` at render time for motion blur.
- Put the scene's background colour on the scene, and the page behind it in the same colour as the scene that is arriving, or a seam shows during pushes.
