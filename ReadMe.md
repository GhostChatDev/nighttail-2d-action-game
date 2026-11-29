# Nighttail: The Hollow Crown

An original 2D action game for the browser. Rook, a monkey courier, climbs into Vesper Keep to find his sister Mira. A bell keeps ringing above. At the top waits the Bell Regent, and behind it the Mercy Engine.

## How to play

Open `index.html` in a browser (desktop or phone). No install, no outside files. Press **Start**. Fight through three areas of the keep, then beat the Bell Regent.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Run | A / D or ← → | ◀ ▶ |
| Jump | Space, W or ↑ | Jump |
| Blade (ground and air) | J | Blade |
| Dart | K | Dart |
| Steal a weakened guard's weapon | L (hit the guard twice first) | Steal |
| Dash (short cooldown) | Shift | Dash |
| Pause | Escape | Pause |

## What this build includes

- Title screen, three connected areas (Moat Gate, Lantern Cloister, Bell Stair), the Bell Regent boss (a visible windup before each attack, phase two at half health) and the ending.
- Run, jump, dash, ground and air blade, darts, weapon stealing.
- Pause, settings (sound on/off, volume, keys), defeat screen with Retry from the last checkpoint.
- A checkpoint at the start of each area, kept after a page refresh.
- Art drawn in code on a canvas, parallax, hit flashes, screen shake, particles. Sound and music made in code; they start after the first tap or key.
- Test hook: `window.nighttailTest` (open `index.html?test` to show test buttons).

## Files

- `index.html` – page and screens · `src/levels.js` areas · `src/actors.js` Rook, enemies, boss · `src/draw.js` drawing · `src/audio.js` sound · `src/main.js` screens, input, saving, loop
- `nighttail.md` – the design · `nighttail-motion-study/` – movement study · `tests/game.smoke.mjs` and `ghost-checks.json` – browser checks

## Left for the full Story 1 campaign

- The castle sanctuary hub and a choice of routes after the introduction.
- More wings and bosses, Moon states (Pale Moon / Blood Moon).
- The lantern companion, relics and boss techniques.
- More enemy types, secrets and shortcuts, a map.
- Full music for each area, controller support, a save slot screen.

MIT licence.

---
<img src="https://ghostchat.tech/icons/ghost-code-dev.png" width="20" height="20" alt="" align="top"> Built by [Ghost Code Dev](https://ghostchat.tech)
