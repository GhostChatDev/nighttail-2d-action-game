# Nighttail: The Hollow Crown

A fast side-scrolling castle action game for the browser. Rook, a monkey courier, crosses Vesper Keep at night with a sword, darts, a dash and a double jump.

## Story (Story 1)
- **Setup:** Rook slips into Vesper Keep at midnight to find his sister Mira.
- **Trouble:** the keep's guards wear stolen village voices, and the great bell will ring them all into the Crown's army.
- **Turn:** Mira went in on purpose. The guards are the villagers, and every weapon you take back frees a voice.

## Play it
**Play online:** https://ghostchatdev.github.io/nighttail-2d-action-game/nighttail/

Run `python3 -m http.server 8000` in the repository folder and open `http://localhost:8000/nighttail/` (or `/nighttail/` on the published site). Opening `nighttail/index.html` straight from the file also plays, but Chrome then blocks the cut-out step, so the sprites keep their magenta backdrop. Pick **Pale Moon** (standard) or **Blood Moon** (harder hits, more health), then press **Start**.

Route: intro → Silent Causeway → Ashen Cloister → Drowned Belfry → the Bell Regent (boss) → ending.

| Action | Keyboard | Phone |
| --- | --- | --- |
| Move | ← → or A D | ◀ ▶ |
| Jump / double jump | Z, Space, ↑ or W | Jump |
| Sword | X or J | Sword |
| Dart | C or K | Dart |
| Dash | Shift or L | Dash |
| Steal weapon (from a weakened guard, marked STEAL) | V or E | Steal |
| Pause | Esc or P | II |

A stolen spear or bow lasts a few seconds. Your best time is saved on this device.

## Files
- `nighttail/game.js`: game rules (fixed 1/60 s step, areas, combat, weapon steal, boss), no drawing.
- `nighttail/render.js`: drawing, sound, keyboard and touch input, screens.
- `nighttail/art/`: pictures (sprites on magenta, cut out when the game loads).
- `tests/nighttail-playthrough.test.mjs`: a bot plays both moon routes start to finish (`npm test`, Node 22).
- `nighttail.md`: design notes. `DESIGN.md`: colours and layout.

All names, art and sound are original.

---
<img src="https://ghostchat.tech/icons/ghost-code-dev.png" width="20" height="20" alt="" align="top"> Built by [Ghost Code Dev](https://ghostchat.tech)
