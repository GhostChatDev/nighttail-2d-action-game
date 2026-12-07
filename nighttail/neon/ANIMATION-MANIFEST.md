# Neon training room animation and asset manifest

This separate M1 room loads the uploaded reference images from `../docs/references/`
(`2.jpg` for the R02 rooftop backdrop, `4.png` for the R05 hero run frames,
`8.png` for the R08 enemy poses, and `13.png` for the R13 aerial laser drone) with runtime
flood-fill background/checkerboard keying in `render.js`, paired with readable code-drawn
combat telegraphs and hitboxes.
Rules run at 60 Hz. Existing castle assets, characters, stories and save keys remain separate.

| Subject | Source and frames | Timing / loop | Pivot | Events | Status |
| --- | --- | --- | --- | --- | --- |
| Fighter idle, turn, run start/stop | `../docs/references/4.png` (R05 top-left frame) + `render.js` fallback | State durations in `rules.js`; idle loops | Top-left 18×30 collision box, mirrored about facing edge | State labels in debug | Reference slice with runtime checkerboard keying (prototype; full dedicated idle/turn sheets pending M2) |
| Run loop | `../docs/references/4.png` (R05 4-frame 2×2 grid) | Five ticks per frame; loops | Same collision pivot | None | Reference 4-frame run cycle sliced & keyed at runtime |
| Jump, fall, hurt, defeat | `../docs/references/4.png` (R05 airborne/stride slice) + `render.js` | State-driven; invulnerability visibility every four ticks | Same collision pivot | Jump/hurt tones | Placeholder reuse of R05 frames; dedicated R07 (`0.png`) hurt/knockdown slicing planned for M2 |
| Ground/air dash, land | `../docs/references/4.png` (R05 lunging slice) + lowered upper body | Dash ten ticks; land timer five ticks | Feet at collision-box bottom | Dash trails, landing dust and tones in `play.js` | Reference slice + procedural trail |
| Headband & Tail | Two 4-node secondary motion chains in `rules.js` (`headband` and `tail`) | Smoothed Verlet-like spring follow each rules step | Head and lower-back anchors | None | Procedural secondary physics chains for scarf and monkey tail |
| Combo 1/2/3 | `../docs/references/4.png` + `ANIM_PACK` pose lunge/bob + 3-pass curved prism slash arcs (`drawSlashArc` in `render.js`) | Startup/active/recovery: 5/5/10, 6/5/11, 9/6/16 ticks | Facing edge; height centered on player | Rules hitbox, hit-stop, hit particles and tones | Data-driven `ANIM_PACK` frame stepping + multi-pass curved neon slash arcs |
| Air/dash/heavy attacks | `ANIM_PACK` frame indices + curved prism slash arcs (`r: 24..34`) | 5/7/12, 4/8/12, 18/7/22 ticks | Facing edge, centered vertically | Damage once per attack ID | Data-driven `ANIM_PACK` + curved slash arcs |
| Knockdown / Defeat Ragdoll | 6-limb articulated ragdoll (`head`, `torso`, `armL`, `armR`, `legL`, `legR`) via `spawnRagdoll` & `stepRagdoll` in `rules.js` | Triggered on enemy or player defeat; runs at 60 Hz even during `clear`/`win`/`dead` | Limb centers with torso distance constraints (`d <= 22`), gravity, floor bounce, wall rebound, and angular velocity | Triggered on `hp <= 0` (`down` / `hurt`) | Controlled 6-limb articulated defeat ragdoll (never affects live player control or collision boxes) |
| Laser | Raised arm and horizontal beam | 10/5/18 ticks | Facing edge, player center | Left/right hitbox and tone | Placeholder beam over hero slice |
| Guard | `../docs/references/8.png` (R08 2×2 action poses) + windup/strike indicator | 30-tick windup, 8-tick strike, 35-tick recovery | Top-left 20×32 box | Attack and impact tones | Reference slice keyed at runtime + explicit telegraph overlay |
| Drone | `../docs/references/13.png` (R13 2×2 drone states: idle, charge, beam, damaged) + charge column and solid beam in `render.js` | 36-tick charge, 12-tick beam, 45-tick recovery | Top-left 26×20 box | Beam warning and attack tone | Reference 4-frame R13 drone sheet sliced & keyed at runtime + code-drawn beam telegraph |
| Rooftop | `../docs/references/2.jpg` (R02 skyline backdrop) + high-contrast collision floor/platforms in `render.js` | Static | 480×270 canvas origin | None | Reference backdrop (`2.jpg`) + readable collision geometry |
| Dust/trails | Reused pools in `play.js` | Dust 14 ticks, trails eight ticks | World coordinates | Land, dash, hit | Placeholder |
| Sound | Web Audio square-wave tones in `play.js` | Approximately 70 ms; user gesture required | Not applicable | Jump, dash, attack, laser, hit, hurt, land, enemy, down, checkpoint | Placeholder; no music |

## Combat and animation limitations

`MOVES` defines hitbox timing and damage. Attacks cannot cancel into other attacks;
queued inputs last seven rules ticks and start after recovery if still buffered.
`cancelAt` values are reserved data, not implemented cancel windows.
Animation state is derived from rules; M2 will expand the sheet slicer across all
20 uploaded files in `nighttail/docs/references/`.
Hit-stop freezes rules for two to four ticks. Knockback is controlled velocity,
not ragdoll. Enemy defeat stops the room; no physical defeat sequence is claimed.
Reduced motion hides dust/trails and disables shake; reduced flash disables
impact flashes and player invulnerability blinking. Telegraphs stay visible.

The uploaded PNG sheets (`4.png`, `8.png`, `13.png`) contain baked-in grey/white checkerboard
backgrounds rather than native PNG alpha transparency; `render.js` flood-fill keys out the
connected border and checkerboard background pixels at load time and crops out bottom-right
labels so sprites render cleanly over the R02 (`2.jpg`) rooftop backdrop.
