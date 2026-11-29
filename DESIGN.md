# Nighttail design system

**Feeling:** cold moonlight on old stone. **System:** one look, drawn in code on a 480×270 canvas, scaled up to fit the screen.

## Colours (CSS variables in index.html)

| Token | Hex | Use |
|---|---|---|
| --night | #0d0b14 | Background, screen backdrops |
| --stone | #2a2536 | Castle walls, panels |
| --paper | #f3ede3 | Text, buttons |
| --muted | #b9ad9c | Secondary text |
| --copper | #c8643c | Accent: Rook's scarf, the stolen weapon, focus ring |
| --moon | #e9e4d4 | Moon, rim light |
| --danger | #d8433a | Damage, boss windup cue |

## Type and space

- System UI for the interface, a serif (Iowan / Palatino / Georgia) for titles.
- Sizes: 14 body, 20 title, 32 hero.
- Spacing in steps of 8 (8, 16, 24, 32). One corner radius: 8 px.

## Components

HUD pills (health, area, dash, weapon) at the top edge, a boss bar at the bottom edge, and full-screen panels (title, pause, settings, defeat, ending). Touch pads sit at the bottom corners; every button is at least 48 px.

## Motion

UI transitions take 150–200 ms and ease out. In the game: hit flashes, light screen shake, small particles and a glowing windup before every boss attack.
