# Neon M1 asset sources

| Asset | Source | Used in game | Rights / status |
| --- | --- | --- | --- |
| Fighter, guard, drone | Hybrid: sliced reference sheets (`4.png`, `8.png`, `2.jpg`) keyed at runtime in `render.js`, with code-drawn fallback and active hitbox overlay | Yes | Reference sheets uploaded by repo owner; treated as reference-derived prototype slices until commercial rights are confirmed |
| Skyline, roof, fences, vents and ledges | Hybrid: `2.jpg` (R02 cyberpunk skyline) backdrop + `render.js` rooftop platforms and collision edges | Yes | Reference backdrop (`2.jpg`) + code-drawn readable collision foreground |
| Dust and dash trails | Original pooled effects in `play.js` | Yes | Placeholder |
| Sounds | Web Audio oscillators in `play.js` | Yes, after interaction unless muted | Synthesized placeholder tones, no recordings or music |
| Uploaded reference files (20 files) | `../docs/references/` (`0.png`, `1.jpg`, `2.jpg`, `3.jpg`, `4.png`, `5.png`, `6.jpg`, `8.png`, `9.png`, `10.png`, `11.png`, `13.png`, `15.png`, `16.png`, `16-2.png`, `17.png`, `18.png`, `21.png`, `22.png`, `23.png`) | Audited; `1.jpg`, `2.jpg`, `3.jpg`, `4.png`, `6.jpg`, `8.png` visually inspected this round | Reference sheets (not pre-sliced commercial sprites; PNGs/JPGs have baked solid or checkerboard backgrounds, not native alpha) |
| Existing painted castle assets | Existing separate campaign | No reuse by this room | Unchanged; this document makes no new licensing claim |

## Audit of the 20 uploaded files in `nighttail/docs/references/`

The repository contains **20 image files** in `nighttail/docs/references/` (compared to 19 entries R01–R19 in `nighttail-visual-bible`, because both `16.png` and `16-2.png` are present and numbers jump across `0`–`23`):

1. **`1.jpg` (367 KB) → R01:** White neon martial artist hero with cyan glowing eyes, pink headband, pink gloves, standing in a rainy neon street. Opaque JPEG.
2. **`2.jpg` (323 KB) → R02:** Pixel-art rooftop & cyberpunk skyline with neon billboards, vents, fences, and purple/cyan night lighting. Opaque JPEG; used as the M1 stage backdrop.
3. **`3.jpg` (729 KB) → R03:** Multi-angle turnaround character sheet of the white martial artist hero (front, side, back, 3/4, portrait) on a dark grid background. Opaque JPEG; requires background removal and scale normalization.
4. **`4.png` (824 KB) → R05:** Pixel-art running cycle of the white fighter (4 frames in a 2×2 grid). **Transparency check:** Has a baked-in grey/white checkerboard background (not real alpha transparency) and faint grid watermarks; requires corner/checkerboard color keying and per-frame slicing.
5. **`6.jpg` (382 KB) → R06:** White martial arts silhouettes on a black background (6 key combat stances: punches, kicks, low guard). Opaque JPEG; silhouette study for keyframing, not colored sprites.
6. **`8.png` (823 KB) → R08:** Dark sword fighter rival/elite (4 action poses in a 2×2 grid with cyan energy blades and pink scarf). **Transparency check:** Baked-in checkerboard background (not real alpha); requires checkerboard keying and slicing.
7. **Remaining 14 files (`0.png`, `5.png`, `9.png`, `10.png`, `11.png`, `13.png`, `15.png`, `16.png`, `16-2.png`, `17.png`, `18.png`, `21.png`, `22.png`, `23.png`):** Present in `nighttail/docs/references/` (ranging from 763 KB to 1,377 KB) corresponding to the remaining R04, R07, and R09–R19 sheets. Files over 977 KB (`0.png`, `5.png`, `9.png`, `15.png`, `16.png`, `16-2.png`, `17.png`, `18.png`, `21.png`, `22.png`) exceed the direct viewer size limit and require slicing/downscaling before per-frame inspection.

## Save isolation

The neon room uses only `nighttail.neon.checkpoint.v1` (values `0` or `1`).
It does not migrate, clear or write the root or castle campaign's saved progress.
`Start` and `Restart room` reset only this room's checkpoint. After the guard is
defeated, the drone checkpoint is saved; reloading offers Continue.
Browser storage can be unavailable; in that case play remains in memory.
