# Nighttail: The Hollow Crown

Rook, a monkey courier, climbs into Vesper Keep to find his sister Mira. A bell keeps ringing up in the tower. The Bell Regent guards it. At the top, Rook finds out what the Mercy Engine really is.

An original 2D side-scrolling action game for the browser. Everything (art, music, sound) is made in code. There are no outside files and no build step.

## Play

Open `index.html` in a browser, or serve the folder (`python3 -m http.server 8080`) and go to http://localhost:8080. It works on desktop and on phones, in landscape and portrait.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Run | A / D or ← → | ◀ ▶ |
| Jump | Space (or W / ↑) | Jump |
| Blade (ground and air) | J | Blade |
| Dart (ranged) | K | Dart |
| Steal a weapon | L | Steal |
| Dash (short, with a cooldown) | Shift | Dash |
| Pause | Escape | Pause / II |

**Stealing:** hit a guard twice with the blade, then press L while it staggers. You get its halberd, which reaches further and hits harder.

## What this build includes

- A title screen, then three connected areas of Vesper Keep: Moat Gate, Lantern Cloister and Bell Stair.
- The Bell Regent boss in the bell tower. Every attack has a visible windup, and the boss enters a second phase at half health.
- An ending screen.
- Pause, Settings (sound on/off, volume, the key list), and a defeat screen whose Retry restarts at the last checkpoint.
- A checkpoint at the start of each area, saved in `localStorage`, so it survives a page refresh.
- A moonlit castle with layered parallax, drawn on a canvas. Hit flashes, light screen shake and small particles.
- Sound effects and a music loop made with Web Audio. They start after the first tap or key press, and the game plays fine with sound off.
- A test hook for browser checks: open `index.html?test` for `window.nighttailTest` (`goArea`, `toBoss`, `setHealth`, `hurtBoss`, `toExit`, `god`, `state`) and a small panel of test buttons.

## Files

`index.html` (page, screens, touch buttons) · `src/audio.js` · `src/levels.js` · `src/actors.js` · `src/draw.js` · `src/main.js` · `nighttail.md` (the full design) · `DESIGN.md` (look and tokens) · `ghost-checks.json` (browser tests).

## Left for the full Story 1 campaign

- The castle sanctuary hub and the choice of routes after the introduction.
- The rest of the boss roster and their wings (see `nighttail.md`, section 3).
- Moon states (Pale Moon and Blood Moon) and their rewards.
- The lantern companion, relics and boss-earned techniques.
- More enemy types, secrets, looping shortcuts and movement-gated routes.
- Mira and the Mercy Engine as a playable final act, and the other hero monkeys.
- A finished art pass, more music, and remappable keys.
- About one hour of content in total. This build is a short slice.

## License

MIT. See `LICENSE`.

---
<img src="https://ghostchat.tech/icons/ghost-code-dev.png" width="20" height="20" alt="" align="top"> Built by [Ghost Code Dev](https://ghostchat.tech)
