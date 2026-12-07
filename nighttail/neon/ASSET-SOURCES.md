# Neon M1 asset sources

| Asset | Source | Used in game | Rights / status |
| --- | --- | --- | --- |
| Fighter, guard, drone | Hybrid: sliced reference sheets (`4.png`, `8.png`, `13.png`, `2.jpg`) flood-fill keyed at runtime in `render.js`, with code-drawn fallback and active hitbox overlay | Yes | Reference sheets uploaded by repo owner; treated as reference-derived prototype slices until commercial rights are confirmed |
| Skyline, roof, fences, vents and ledges | Hybrid: `2.jpg` (R02 cyberpunk skyline) backdrop + `render.js` rooftop platforms and collision edges | Yes | Reference backdrop (`2.jpg`) + code-drawn readable collision foreground |
| Dust and dash trails | Original pooled effects in `play.js` | Yes | Placeholder |
| Sounds | Web Audio oscillators in `play.js` | Yes, after interaction unless muted | Synthesized placeholder tones, no recordings or music |
| Uploaded reference files (20 files) | `../docs/references/` (`0.png`, `1.jpg`, `2.jpg`, `3.jpg`, `4.png`, `5.png`, `6.jpg`, `8.png`, `9.png`, `10.png`, `11.png`, `13.png`, `15.png`, `16.png`, `16-2.png`, `17.png`, `18.png`, `21.png`, `22.png`, `23.png`) | Audited in full across all 20 files; `2.jpg`, `4.png`, `8.png`, `13.png` loaded directly in M1 `render.js` | Reference sheets (not pre-sliced commercial sprites; PNGs/JPGs are 3-channel RGB with baked solid or checkerboard backgrounds, not native alpha) |
| Existing painted castle assets | Existing separate campaign | No reuse by this room | Unchanged; this document makes no new licensing claim |

## Complete Audit of the 20 uploaded files in `nighttail/docs/references/`

The repository contains **20 image files** in `nighttail/docs/references/` (compared to 19 entries R01–R19 in `nighttail-visual-bible`). Every file is 3-channel RGB (no native PNG alpha channel); checkerboard backgrounds are baked into the RGB pixels:

| File | Dimensions & Size | Transparency / Background | Mapped Reference (R01–R19) & M1/M2 Status |
| --- | --- | --- | --- |
| `0.png` | 1184×880 PNG (1,106 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R07** — Guard, punch, hurt, knockdown, recovery poses (5 white hero poses). Needs slicing for M2 hit reactions. |
| `1.jpg` | 1024×559 JPG (367 KB) | Opaque dark cyan/neon city background | **R01** — White neon fighter (cyan eyes, pink headband & gloves) in rainy neon city. Main hero silhouette & color identity. |
| `2.jpg` | 1024×559 JPG (323 KB) | Opaque cyberpunk skyline with white border | **R02** — Pixel-art rooftop & cyberpunk skyline. **Used in M1** (`render.js` crops the outer white border and renders the skyline backdrop). |
| `3.jpg` | 1024×768 JPG (729 KB) | Opaque dark grid character sheet | **R03** — Martial artist turnaround character sheet (front, side, back, 3/4, portrait). Proportions & turnaround reference. |
| `4.png` | 1184×864 PNG (824 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R05** — Pixel-art running poses of white fighter (2×2 grid of 4 run frames). **Used in M1** (`render.js` flood-fill keys background & slices 4 frames). |
| `5.png` | 1024×768 PNG (999 KB) | Opaque neon rooftop speed-line scene | **R04** — Fighter punching across rooftops with flowing pink headband & cyan trail. Attack exaggeration reference. |
| `6.jpg` | 1024×768 JPG (382 KB) | Opaque black background with white silhouettes | **R06** — Fighting silhouettes (6 martial arts key poses: punches, low stance, high kick). |
| `8.png` | 1184×864 PNG (823 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R08** — Dark sword fighter (2×2 grid, cyan blades, glowing eyes, pink scarf). **Used in M1** as the ground guard/elite sprite sheet. |
| `9.png` | 1184×880 PNG (1,071 KB) | Baked light/checkerboard background (RGB, no alpha) | **R09** — Heavy purple fighter (pink fists, 4 ground-slam poses across the sheet). Needs slicing for M2/M3 heavy slam enemy. |
| `10.png` | 1184×864 PNG (888 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R10** — Armored purple guard (2×2 grid, cyan visor, long electro-staff weapon). Ready for M2/M3 patrol guard. |
| `11.png` | 1184×864 PNG (782 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R11** — Orange-coated sword fighter (2×2 grid, cyan blade). Ready for M2/M3 fast sword rival / boss. |
| `13.png` | 1184×864 PNG (950 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R13** — Hovering laser drone (2×2 grid: idle, charge, beam, damaged). **Used in M1** (`render.js` flood-fill keys & slices the 4 drone states). |
| `15.png` | 1024×768 PNG (1,123 KB) | Baked light/checkerboard background (RGB, no alpha) | **R18** — Dark armored heavy boss / rival (cyan mask, orange chest, oversized pink gauntlet, multi-pose sheet). Needs slicing for M3 boss. |
| `16.png` | 1024×768 PNG (1,377 KB) | Opaque dark purple/navy UI sheet | **R14** — Neon HUD sheet (health bar, icons, portrait, digits, frames). Reference for M4 HUD polish. |
| `16-2.png` | 1024×768 PNG (1,210 KB) | Opaque dark industrial tile sheet | **R15** — Industrial rooftop tiles (platforms, stairs, ladders, fences, vents, crates, arrow pad). Reference for M4 tileset slicing. |
| `17.png` | 1024×768 PNG (1,269 KB) | Opaque dark rainy neon street scene | **R16** — Rainy neon night market (cyan/pink stalls, signs, wet street, skyline). Story 1 market mood & parallax backdrop. |
| `18.png` | 1024×768 PNG (1,355 KB) | Opaque dark background with neon bursts | **R17** — Pixel-art combat VFX sheet (cyan hit bursts, rings, sparks, dust, pink slashes). Needs additive or dark-key slicing for M4 VFX. |
| `21.png` | 1024×768 PNG (1,354 KB) | Opaque neon interior with white border | **R19 (variant A)** — Neon dojo / sanctuary with city view & training dummies (safe hub & training room concept). |
| `22.png` | 1024×768 PNG (1,269 KB) | Opaque/bordered sheet with props & architectural elements | **R19 (variant B) / Sanctuary & prop sheet** — Additional dojo/sanctuary architectural and training prop elements (20th file beyond the 19 R01–R19 index entries). |
| `23.png` | 1184×864 PNG (807 KB) | Baked grey/white checkerboard (RGB, no alpha) | **R12** — Long-armed purple claw creature (2×2 grid, reaching & lunging poses). Ready for M2/M3 agile enemy. |

## Save isolation

The neon room uses only `nighttail.neon.checkpoint.v1` (values `0` or `1`).
It does not migrate, clear or write the root or castle campaign's saved progress.
`Start` and `Restart room` reset only this room's checkpoint. After the guard is
defeated, the drone checkpoint is saved; reloading offers Continue.
Browser storage can be unavailable; in that case play remains in memory.
