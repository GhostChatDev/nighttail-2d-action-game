# Nighttail: The Hollow Crown

Rook, a monkey courier, climbs into Vesper Keep to find his sister Mira. The Bell Regent rings a cracked bell that keeps the castle asleep. At the top, Rook learns the bell guards the Mercy Engine, and Mira chose to stay with it.

## Play

Open `index.html` in a browser (desktop or phone). No install, no build step, no outside files. Press **Start**.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | A / D or arrow keys | ◀ ▶ |
| Jump | Space | Jump |
| Blade (ground and air) | J | Blade |
| Dart | K | Dart |
| Steal a weapon | L | Steal |
| Dash (short cooldown) | Shift | Dash |
| Pause | Escape | Pause |

**Steal:** hit a guard twice with the blade, stand next to it, press **L**. You carry its halberd for a while.

## What this build includes

- Title screen, three connected areas of Vesper Keep, then the Bell Regent.
- The Bell Regent shows a windup before every attack and enters a second phase at half health; defeating it shows the ending.
- Pause, Settings (sound on/off, volume, the keys), and a defeat screen whose Retry returns to the last checkpoint.
- A checkpoint at the start of each area, saved in the browser (survives a refresh).
- Art drawn in code on a canvas: moonlit castle with parallax layers, hit flashes, light screen shake, particles.
- Sound effects and a music loop made with Web Audio; they start after the first tap or key, and the game runs without sound.
- Touch buttons (48 px or more) on phones, landscape and portrait.

## Project layout

- `index.html`: page, screens, styles
- `src/levels.js` areas, `src/actors.js` Rook, enemies and boss, `src/draw.js` drawing, `src/audio.js` sound, `src/main.js` screens, input, saving, loop
- `nighttail.md`: the design. `nighttail-motion-study/`: movement study
- `tests/game.smoke.mjs`: browser check. `ghost-checks.json`: browser tests

**Test hook:** open `index.html?test` to show test buttons and counters; `window.nighttailTest` can jump to an area, set health and skip to the boss.

## Left for the full Story 1 campaign

- The sanctuary hub and the choice of routes after the introduction.
- The remaining wings and their bosses (see the boss roster in `nighttail.md`).
- Moon states (Pale Moon and Blood Moon) and their rewards.
- The lantern companion, relics and boss techniques.
- More enemy types, secrets and shortcuts; richer art and a longer score.
- Story beats for Mira and the Mercy Engine across the hour, and a full ending sequence.

MIT License.

---
<img src="https://ghostchat.tech/icons/ghost-code-dev.png" width="20" height="20" alt="" align="top"> Built by [Ghost Code Dev](https://ghostchat.tech)
