# Nighttail: The Hollow Crown

## Fixed visual system
Original painted castle assets; no third-party game art, names or music.
Reference: `nighttail/art/reference.jpg`.

- Background #0d0b1f; surface #211836; border #665486; text #f2efff.
- Muted #c4b9da; accent #6ff2ff; success #9befc1; danger #ff91ac.
- Violet shadow #7d4dff; far castle #2a1850.
- One font stack: system-ui, sans-serif. Body 14px; title 20px; hero 32px.
- Spacing: 8, 16, 24, 32px. Radius: 8px. Figures: tabular numbers.

## Reference, region by region
- Top edge: health left, area center, ammunition and pause right.
- Playfield: side-on 16:9 camera, moonlit indigo sky and layered castle spires.
- Lower third: stone rampart, Rook left of center, masked guards ahead.
- Actors: brown monkey courier, blue scarf, curled tail, cyan short sword.
- Cool cyan rims and violet shadows; background quieter than combat silhouettes.
- Touch controls below the canvas rather than over the player on narrow phones.

## Stories and combat animation
- Story 0: Dawn Caravan is first; Story 1: The Hollow Crown and Story 2: Neon Relay follow.
- Difficulty: Normal (five hearts), Hard (three), Nightmare (one; fresh default).
- Nightmare adds more spikes per area, tougher aware guards and a boss with five times the health.
- Story and difficulty choices are stored locally; game rules default to Normal without a supplied difficulty.
- Combat reuses the original local artwork with lightweight 2D animation: run, airborne and three slash phases, with anticipation and follow-through.
- The optional Blender source was not rendered in this environment; no missing PNG frames are loaded.
- Arcs, sparks and short afterimages make attacks readable. Reduced motion removes afterimages, shake and flash.

## Story 2: Neon Relay
Reference: `nighttail/art/s2/reference.jpg`. Same palette tokens, UI and rules.
- Hero Vela: white-and-pink cyber runner (one pose, `hero-idle`).
- Foes: baton enforcer (uses the spear rules), pulse drone (uses the bow rules).
- Boss: the Relay Warden in the Relay Tower arena. Background: neon skyline.
- Areas: Rain Market, Glass Overpass, Relay Tower. Ending: "The Open Signal".
- Three beats: Vela shuts down the loyalty broadcast; enforcers and drones guard
  relays full of stolen voices; the tower is a lifeboat holding the voices.

## Screens and components
Title with short skippable story and moon choice; gameplay canvas and HUD;
area-clear card; pause; settings; defeat; final ending with run statistics.
Buttons have hover, pressed, disabled and focus states. Loading and asset errors
appear in the title card. No accounts or external requests are needed to play.

## Implementation
Fixed 60Hz rules with a five-step catch-up cap; interpolated rendering.
Images are local; sprite backgrounds keyed from the corner pixel at load.
Projectile and effect pools are reused. Reduced motion disables shake/flash.
Area checkpoints and best time are local to the browser. No claimed physical
phone benchmark: 60fps is a target, not a measured device result.
