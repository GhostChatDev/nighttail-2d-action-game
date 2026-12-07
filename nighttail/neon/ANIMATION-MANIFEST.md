# Neon training room animation and asset manifest

This separate M1 room uses original code-drawn placeholders in `render.js`.
It does not use or reproduce the original reference sheets. Rules run at 60 Hz.
Existing castle assets, characters, stories and save keys remain separate.

| Subject | Source and frames | Timing / loop | Pivot | Events | Status |
| --- | --- | --- | --- | --- | --- |
| Fighter idle, turn, run start/stop | `render.js`, shared standing pose | State durations in `rules.js`; idle loops | Top-left 18×30 collision box, mirrored about facing edge | State labels in debug | Placeholder; distinct authored frames missing |
| Run loop | `render.js`, two alternating leg positions | Five ticks per leg position; loops | Same collision pivot | None | Placeholder procedural poses |
| Jump, fall, hurt, defeat | `render.js`, shared standing pose | State-driven; invulnerability visibility every four ticks | Same collision pivot | Jump/hurt tones | Placeholder; full pose pack missing |
| Ground/air dash, land | `render.js`, lowered upper body | Dash ten ticks; land timer five ticks | Feet at collision-box bottom | Dash trails, landing dust and tones in `play.js` | Placeholder |
| Headband | Three linked points from `rules.js` | Smoothed follow each rules step | Head anchor | None | Procedural secondary follow, not articulated ragdoll |
| Combo 1/2/3 | Startup guard pose, active rectangle plus differing pink accents | Startup/active/recovery: 5/5/10, 6/5/11, 9/6/16 ticks | Facing edge; height centered on player | Rules hitbox, hit-stop, hit particles and tones | Placeholder; not finished punch/kick animation |
| Air/dash/heavy attacks | Shared startup and active rectangle | 5/7/12, 4/8/12, 18/7/22 ticks | Facing edge, centered vertically | Damage once per attack ID | Placeholder |
| Laser | Raised arm and horizontal beam | 10/5/18 ticks | Facing edge, player center | Left/right hitbox and tone | Placeholder |
| Guard | Static block pose, exclamation mark, windup line/strike rectangle | 30-tick windup, 8-tick strike, 35-tick recovery | Top-left 20×32 box | Attack and impact tones | Placeholder |
| Drone | Static block pose, charge color and dashed column, solid beam | 36-tick charge, 12-tick beam, 45-tick recovery | Top-left 26×20 box | Beam warning and attack tone | Placeholder |
| Rooftop | Skyline, fence, vents and ledges in `render.js` | Static | 480×270 canvas origin | None | Placeholder |
| Dust/trails | Reused pools in `play.js` | Dust 14 ticks, trails eight ticks | World coordinates | Land, dash, hit | Placeholder |
| Sound | Web Audio square-wave tones in `play.js` | Approximately 70 ms; user gesture required | Not applicable | Jump, dash, attack, laser, hit, hurt, land, enemy, down, checkpoint | Placeholder; no music |

## Combat and animation limitations

`MOVES` defines hitbox timing and damage. Attacks cannot cancel into other attacks;
queued inputs last seven rules ticks and start after recovery if still buffered.
`cancelAt` values are reserved data, not implemented cancel windows.
Animation state is derived from rules; there is no data-driven sprite-frame/event
player yet. This is M1 scaffolding, not the M2 animation system.
Hit-stop freezes rules for two to four ticks. Knockback is controlled velocity,
not ragdoll. Enemy defeat stops the room; no physical defeat sequence is claimed.
Reduced motion hides dust/trails and disables shake; reduced flash disables
impact flashes and player invulnerability blinking. Telegraphs stay visible.

No original reference sheet has been cleaned, sliced, scaled or checked for
transparency. Each needs original-file inspection, ownership confirmation,
consistent scale/pivots, slicing and missing-frame review before integration.
