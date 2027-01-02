# Street brutalist
Streetwear drop promo built on one rising flood line: type as tall as the water, products thrown around by it, then a date card.

**Use for** drops, lookbooks, merch, events with a date and 2-4 items. **Not for** long copy, calm brands, anything that needs more than one accent colour.

## What makes it read as this style
1. One heavy family (Archivo 900, width axis 62-125) at two sizes that are far apart. Micro data in JetBrains Mono 700.
2. Rubber type: letters are cut where their strokes are vertical, so stems stretch and bars keep their weight.
3. Hard grid: text column x 84-888, full-height measuring rail on the right, 6 px rules, no rounded corners, no shadows.
4. Paper, ink, one spot colour. The products are printed in the same spot colour with a halftone.
5. Real streetwear furniture: barcode, SKU, price, spec lines, one sticker with a local joke, a ticker.
6. Nothing fades. Things are thrown, stretched, drowned or squeezed.

Palette: paper `#e2e1d9`, ink `#0c0c0b`, spot `#ffcd00`. Type px: hook and date 200-920 tall, prices 116, question 112, names 62, mono 34-36.

## Motion signature (30 fps, 150 bpm, beat = 12 f)
| Frames | Leader | Follows / overlaps | Curve |
|---|---|---|---|
| 0-20 | hook word drops like four pistons, frame 0 is mid-drop | letters 1.7 f apart; the line below is knocked down and recovers | `sb.hit` |
| 24-45 | word one stretches, pushes word two down | 2 f lag, letters keep breathing | `sb.surge` |
| 47-60 | letters pull up (anticipation), then dive through the floor | question is shoved out by them | `rs.swing` into `power3.in` |
| 60-82 | **their stems shrink into the barcode** | width and height end at different times, outer bars last | `rs.push`, `rs.enter`, `rs.over` |
| every 60 | water dips 46 px, surges, stretches the next word | old product is flung up and left, new one drops / shoots up / floats down; header rolls 3 f behind | `sb.surge`, gravity `power2.in` |
| 251-264 | flood fills the frame, stems squeeze to a slit | 1 beat of near silence | `power3.in` |
| 264-285 | slit opens into the spot colour, stems contract into the date | slots 10-20 f later, CTA on beat 24 | `rs.enter`, `rs.over` |
| 315-333 | card drains: its level falls, the print only sags | hook word chases the level into frame 0 | `power2.in` |

Bed: water swell, ticker towed by the water, a 5% push on the products.

## Transitions
Stems to barcode, surge (the wave is the cut), squeeze to slit. No wipes, no fades, no flashes: at the peak the frame changes colour once.

## Sound
Phonk or UK garage at 140-150. Impact on the first drop, thuds on landings, snap for the sticker, short riser into the one boom at beat 22.

## Adapting
- Products: cut-out PNG/WebP, `src` in CONTENT. 2-4 items spread over beats 6-21 by themselves. `enter`: drop, surge, float.
- `level` is any number 0-45. Swap floods for price, degrees, days: change `unit` and the words.
- Shorter: 2 items and 8.8 s. Longer: add 5 beats per item and raise `data-duration`.
- Real photos: cut them out, go high contrast, tint the main colour to the spot. Keep any halftone soft (dots at a third of full contrast): hard dots shimmer as soon as the product moves.

## Good against cheap
Good: one physical cause moves everything. Cheap: glitch, shake and strobe on every beat, five fonts, a grid that nothing sits on.

Genre: streetwear drop posters and brutalist type reels, as a general idiom. Product art, names and prices are invented samples. Depth words follow local flood-gauge language.
