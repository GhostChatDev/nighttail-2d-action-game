# Nighttail design system

- Colours: ink `#0c0a14` (background), surface `#1b1628`, border `#3a3150`, paper `#f3ede3` (text), muted `#b8aec8`, accent moon `#e8c46a`, success `#9fe0d0`, danger `#e06a6a`.
- Type: system UI stack; 14 px body, 20 px titles, 32 px hero title.
- Spacing: 8, 16, 24, 32. One radius: 8 px for cards and buttons.
- Components: title, pause, settings, defeat and ending screens (HTML over the canvas); HUD at the edges (health, area, dash, weapon, boss bar); touch pad (48 px+ buttons).
- Game view: 480 x 270 canvas scaled to fit; parallax sky, moon, far towers, near arches; Rook and enemies as bright silhouettes.
- Motion: UI 150-200 ms ease-out; hit flash 10 frames, screen shake 2-12 px, small particles. Reduced motion respected.
