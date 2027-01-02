# Footage: cutting real clips

Contents: 1 First · 2 Choose moments · 3 Rhythm · 4 Speed ramps · 5 Zooms and moves · 6 Transitions · 7 Colour · 8 The edit list · 9 Style starters · 10 Commands · 11 Limits

`scripts/edit.mjs` reads a short JSON list and cuts, ramps, moves, joins, grades and mixes. Put titles and graphics on top as a transparent composition (`overlays`).

## 1. First
- **Rights.** Use only clips, music and sounds the user made, licensed, or has permission for. Credit is not permission. A music `bed` is a placeholder; swap it for a track they may use before posting.
- **Talking head?** If the project has free247editor, let it cut, caption and lay out the speaking video; use this skill for graphics over it. Without it, start from `--silence` (section 9).
- **Look at the footage.** `--scout` every clip, then pull a few stills and look. Never choose in-points from file names.

## 2. Choose moments
- Cut **on the action peak**: the foot lands, the glass touches, the head turns. `--scout` lists the fastest moments. Put one on a beat with `"hit": {"src": 3.2, "at": "beat 8"}`.
- Enter a shot already moving and leave before it finishes. Skip the camera settling at the start and the wait at the end.
- **Match direction.** If the picture moves left at the end of A, B should move left too. `--scout` names the direction of every camera move.
- **Match position.** Keep the eye in the same place across the cut (within about 200 px of 1080), using `focus`, or `match` for an exact lock.
- Change size or angle between neighbours: wide, then close. Two similar framings read as a mistake.
- Strongest shot first, second strongest last.

## 3. Rhythm
- Set `bpm` and write cuts as `"at": "beat 8"`. Beats are computed from the start each time, so they never drift, and a beat cut lands on the beat or a hair early. `beatOffset` is the second where beat 0 falls. `scripts/beats.mjs` finds both in a song.
- Do not cut on every beat. Usual shape: hold 2-4 beats, a burst of 1-beat shots before the drop, the drop on the best moment, then hold a full bar.
- Accents inside a shot (`punch`, `flash`) go on beats that have no cut. One accent per beat.
- With speech, the sentence wins over the beat.

## 4. Speed ramps
`speed` is a number, a preset, or `[[place 0..1, speed], ...]` along the clip's time on screen. Speed changes smoothly and never jumps.

| Preset | Feels like |
|---|---|
| `hero` | rush in, slow on the pose, rush out |
| `velocity` | fast, slow, fast: for edits cut on the beat |
| `transit` | fast only at both ends, to carry a transition |
| `launch` / `settle` | speeds up into the next cut / arrives fast, then calms |
| `bullet`, `montage`, `pour` | near-freeze; slow then burst; slow as the liquid lands |

- Slow the moment that matters and rush the travel. A ramp on a still shot does nothing.
- Clean slow motion needs frames: 60 fps footage goes to 0.5x, 120 to 0.25x. Below that the tool invents in-between frames. Good on faces and slow shapes, weak on hands, wheels and things crossing. Look at the result, or use `"step": 12` for a deliberate choppy look. Footage under 18 fps fades between its real frames instead, because invented ones flicker: play it at full speed.
- Sped-up parts get motion blur along the real movement. Footage at 1x is left as the camera shot it.

## 5. Zooms and moves
- **Punch-in** (talking, jokes): a hard cut to `"zoom": 1.13` on the word that matters. Stay under 1.3 on 1080p sources.
- `push` / `pull`: slow zoom so a hold is never dead. About 3% per second. Linear on purpose, so it is still moving at the cut.
- `punch`: a 10-14% hit on a beat that falls back. `snap`: zooms in fast and stays. `pan`: travels across a wide shot. `handheld`: small breathing.
- `focus: [x, y]` is the point to keep in a vertical crop of a wide clip: eyes, hands, product. `"fit": "blur"` keeps the whole wide picture over a blurred fill.
- Not every shot needs a move. If the subject moves well, leave the camera alone.

## 6. Transitions
Every moving transition is one curve split by the cut: A speeds up, the cut falls on the fastest frame, B carries the same speed and settles. So the speed never drops at the join.

**Nobody should notice:** plain cut on movement (the default, most cuts). `{"type":"cut","dir":"left"}` or `"carry":"in"` adds a small nudge across it. `match` holds an object in the same place.
**Everybody should feel:** `whip` (dir), `zoom`, `zoomout`, `spin`, `push` (dir), `flash`, `glitch`.
**Time or mood passes:** `dissolve`, `luma`, `burn`, `dip`.

- Use the direction the footage already has. A car driving up leaves with `whip` up. Going against it feels like a bump.
- At most one loud transition in three cuts, and one loud type per video.
- `dissolve`, `luma`, `push`, `burn` and `glitch` show both clips at once, so leave 0.3 s of spare footage at the join. The tool warns when there is none.
- Keep bright flashes under three a second. Busy detail flickers too when it races past: fruit skin sweeping by a white wall, or a `whip` or `spin` onto packed shelves. `edit.mjs` prints `strobing` with the clips to blame, by the same measure `critic.mjs` fails on. Use a plain cut there, lower `amount`, or swap the shot. Do not ignore it.
- `"sfx": "auto"` puts a soft whoosh on the loud ones. Plain cuts stay silent.

## 7. Colour
Fix exposure first, then run `grade.mjs sheet` and choose from the picture, not from the name.

| Mood | Look |
|---|---|
| honest, product, tech | `natural`, `clean-commercial` |
| people, weddings, memories | `portrait-film`, `warm-film`, `golden-hour` |
| travel, action | `teal-orange`; street and markets `green-film` |
| quiet luxury | `old-money` |
| serious story | `moody-doc`, `noir` |
| cars, gym, night | `phonk-night` |
| parties, photo dump, nostalgia | `y2k-digicam`, `vhs` |
| beauty, romance | `pastel-dream`; food and drink `food-warm` |

One look per video. Use `{"name":"warm-film","strength":0.7}` when it shouts. Skin stays within about 7 degrees of its own hue in every colour look, light to dark. `phonk-night` and `noir` push very dark skin close to black, so lower `strength` or light the face. Screenshots, logos and products that must match a brand colour: `natural` or none.

## 8. The edit list
```json
{
  "fps": 30, "bpm": 120, "look": "teal-orange",
  "music": { "src": "my-track.mp3", "start": 12.4, "gain": -12 },
  "sfx": "auto",
  "clips": [
    { "src": "walk.mp4", "in": 4.2, "dur": "3 beats", "speed": "launch", "focus": [0.5, 0.5], "move": "push" },
    { "src": "car.mp4", "at": "beat 3", "hit": { "src": 6.2, "at": "beat 5" }, "speed": "transit", "transition": "zoom" },
    { "src": "jump.mp4", "at": "beat 6", "hit": { "src": 18.0, "at": "beat 8" }, "speed": "velocity", "transition": { "type": "whip", "dir": "up" } },
    { "src": "hands.mp4", "at": "beat 10", "in": 5.9, "zoom": 1.2, "transition": { "type": "cut", "dir": "left" } },
    { "src": "street.mp4", "at": "beat 12", "dur": "6 beats", "in": 10.3, "speed": "settle",
      "move": [{ "type": "push", "to": 1.1 }, { "type": "punch", "at": ["beat 14"] }], "transition": { "type": "push", "dir": "left" } }
  ],
  "overlays": [{ "src": "title.mov", "at": "beat 6" }]
}
```
Paths are relative to the JSON file. A clip follows the one before unless it has `at`, and lasts until the next clip's `at`. Times: `1.5`, `"14f"`, `"2 beats"`, `"beat 4"` (the first beat is 0), `"bar 2"`. Without `fps` it uses the footage's own 24, 25 or 30. Every field: `--schema`.

## 9. Style starters (one clip each; repeat with variation)
- **Velocity edit:** `{"at":"beat 4","hit":{"src":3.2,"at":"beat 6"},"speed":"hero","move":"push","transition":"zoom"}`. 2-4 beats per clip.
- **Travel:** `{"at":"bar 1","speed":"transit","transition":{"type":"whip","dir":"left"}}`, direction from `--scout`. Two in three joins stay plain cuts.
- **Photo dump:** `{"src":"01.jpg","dur":"1 beat","fit":"cover"}` x 10-16, look `y2k-digicam`, `"flash":true` on the downbeat only. No slow zooms. Hold the last one.
- **Talking head without free247editor:** run `--silence`, set `focus` to the eyes, move the 1.13 zooms onto key words. B-roll over speech: `"keepAudio":{"lead":0.2}` starts a voice before its picture, `{"tail":0.3}` lets it run over the next one.
- **Food, product:** `{"hit":{"src":5.1,"at":"beat 4"},"speed":"pour","move":{"type":"push","to":1.06},"keepAudio":"ambient"}`. Cut on the sound of the pour.
- **Vlog:** plain cuts, 1-2.5 s each, `"move":"handheld"`, clip sound kept, `natural`.
- **Old money:** `{"dur":"1 bar","speed":0.6,"move":{"type":"push","to":1.04}}` at 60-80 bpm, plain cuts or one long dissolve.
- **Phonk:** calm close-ups for 4 beats each, then from the drop 1-2 beats each with `"shake":true` on the drop only.

## 10. Commands
```
node scripts/edit.mjs --scout clip.mp4                  motion, cuts, peaks, camera direction
node scripts/edit.mjs --silence talk.mp4 --out e.json   removes pauses, writes a first edit list
node scripts/edit.mjs e.json --plan                     timeline and warnings, no render
node scripts/edit.mjs e.json --draft --cuts             half size, plus a sheet of frames around every cut
node scripts/edit.mjs e.json                            full quality
node scripts/grade.mjs sheet clip.mp4 --out looks.jpg   one frame in every look
node scripts/grade.mjs apply in.mp4 --look old-money --strength .8 --out out.mp4
node scripts/grade.mjs cube warm-film --out w.cube      for Premiere, Resolve or CapCut
```
Loop: scout, write the list, `--plan`, `--draft --cuts`, look at the cuts sheet, fix what the `!` lines say, `critic.mjs`, then full quality.

## 11. Limits
- No tracking, no cutting people out, no stabilising. Small or shaky sources stay small or shaky; the tool warns past 2x enlargement.
- HDR phone clips become normal colour automatically (checked on a generated HLG clip only). Log footage needs its own conversion LUT first.
- At the edge of a `whip` or `zoom` the picture is mirrored for a few blurred frames. If it shows, lower `amount`.
- Invented slow-motion frames can smear where two things cross.
- Clip sound stays in sync through cuts and ramps. At a constant slow speed it can sit about one frame early.
- It needs ffmpeg 5.1 or newer.
