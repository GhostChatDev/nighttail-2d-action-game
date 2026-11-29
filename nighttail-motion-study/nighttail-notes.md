# Nighttail Motion Study Notes

A one-page study of timing, colour and motion rules, used for the game's menus.

- **Feeling:** copper ink settling on paper.
- **3D:** no. The motion is CSS, SVG and one canvas.
- **System:** one small custom system of tokens, nothing borrowed.

Open `nighttail-motion.html`, drag across the ink field, and try the four states.

## Rules taken into the game

| Area | Rule |
|---|---|
| Touch | Targets at least 44–48 px; text contrast at least 4.5:1 |
| Motion | One motion idea per screen; motion explains a state change, it is not decoration |
| Tokens | Colours and spacing come from named tokens, so later screens don't drift |
| Colour | Contrast first, then the hue |
| Effects | Pointer-driven smoke only while on screen; stop when hidden |

## Motion thesis

350–600 ms for authored moves, no bounce as a reflex, one signature curve: `cubic-bezier(0.16, 1, 0.3, 1)`. Press 140 ms, arrive 280 ms, draw 420 ms, settle 320 ms. Exit is faster than enter.

## Contrast, measured

- Ink on paper: 15.0:1.
- Muted on paper: 5.1:1.
- Paper on deep copper: 8.1:1.
- Copper `#9A3E24` on paper is 5.8:1, so it can be a large mark, not body text.
