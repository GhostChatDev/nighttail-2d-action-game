# Style lock: Nighttail neon rooftops

Target picture: `design/reference.png` (1344×756, 16:9). Every new picture follows it.

## Rendering
- Logical screen 480×270. Drawn at a whole-number zoom (1×, 2×, 3×, 4×) with
  image smoothing OFF and CSS `image-rendering: pixelated`. Leftover space is letterbox.
- Sprites: crisp 16-bit pixel art, side view, 1 px dark outline (#0b0a18), no blur,
  no soft shadows. Hero about 44 px tall, soldier about 58 px tall on the 480×270 screen.
- Positions are rounded to whole pixels before drawing.

## Locked palette (hex)
| Role | Hex |
|---|---|
| Sky top / bottom | #1e1838 / #3a2550 |
| Purple haze, clouds | #5a3a6e |
| Far buildings | #2a2440 |
| Mid buildings | #3b3050 |
| Neon cyan | #3fe0f0 |
| Hot pink | #f0508c |
| Moon | #f2eed8 |
| Floor stone / reflections | #4a5260 / #5ad0e0 |
| Brick wall | #3a2a30 |
| Crates | #8a6a4a |
| HUD panel / border / text | #1a1a2a / #6a6a80 / #f0f0f0 |
| Sparks | #ffb020 |
| Tower lights | #e03040 |
| Outline | #0b0a18 |

## Cast
- Rook (hero): small brown monkey ninja, white gi, pink headband and hand wraps,
  long curled tail, glowing cyan energy katana. Swings leave a cyan arc trail.
- Spear soldier: tall, dark purple armour, cyan visor, pink glow lines and gloves,
  long spear with a silver blade. Bow soldier: same armour, shown with a pink tint.
- Bell Regent (boss): the soldier art drawn larger with a gold-pink tint.

## World layers (back to front)
1. Sky gradient, moon with soft glow, drifting purple clouds (parallax 0.05).
2. Far skyline with lit windows and radio towers with blinking red lights (0.2).
3. Mid buildings with cyan and pink neon signs, water tower (0.45).
4. Play layer: rooftop parapet, pipes, vents, door hut, crates, wet stone floor with
   cyan/pink puddle shimmer, dark brick wall below (1.0).
5. Rain streaks in front (diagonal, light #9ab0d8 at low opacity), splashes on landing.

## HUD (pixel font, white, all caps)
- Top-left: dark chamfered panel, monkey face icon, 5 white segments with dark gaps.
- Top-centre: area name, e.g. `DISTRICT 4 - ROOFTOPS`.
- Top-right: dart icon, `DART: 08`, outlined `PAUSE` button (no fill).
- Bottom-left: chamfered panel `CR: 1,420`.

## Effects
- Hit: 2–3 frame hit-stop, trauma shake (off with reduced motion), orange/yellow spark burst.
- Telegraph: soldier wind-up shows a pink outline ring and spear pull-back before the thrust.

## Never
No text in pictures, no logos, no real brands, no existing game's characters.
Sprites on flat magenta #ff00ff, keyed from the corner pixel.
