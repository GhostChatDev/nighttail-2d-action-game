# Neon training room animation and asset manifest

All visuals in this room are code-drawn placeholders in `play.js`; no reference or generated image is used. Existing castle assets and saves are separate and unchanged. Synthetic sound tones are generated in `play.js` after user interaction.

| Subject | Source | Frames and timing | Pivot | Events | Status |
| --- | --- | --- | --- | --- | --- |
| Fighter | `play.js` rectangles | Single static pose; game rules step at 60 Hz | Top-left collision box | Jump, dash, attack, damage and landing emit sound events | Placeholder; no authored poses or secondary physics |
| Strikes and laser | `play.js` hitbox rectangles; timing from `rules.js` | Single active-window shape per attack; startup, active and recovery in `MOVES` | Player collision box and facing | Active hitbox, hit-stop and sound | Placeholder; no authored trails or impact effects |
| Ground guard | `play.js` rectangles | Single static pose; windup and strike indicator | Top-left collision box | Enemy attack and damage sound | Placeholder |
| Laser drone | `play.js` rectangles | Single static pose; dashed charge indicator then beam | Top-left collision box | Enemy attack and damage sound | Placeholder |
| Room | `play.js` rectangles | Static backdrop | Canvas origin | None | Placeholder |

No reference sheet has been cleaned, sliced, scaled or checked for transparency. Original reference images and permission information must be supplied before they can be evaluated for use. A still image or rectangle is not a finished animation. The fighter's physics are controlled movement and knockback only; there is no articulated ragdoll.
