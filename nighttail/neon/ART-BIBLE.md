# Neon M1 visual rules

## Scope and preservation

The optional `/nighttail/neon/` entry point is separate from the painted castle
campaign. It does not replace Rook, the existing stories or the root game.
The root DESIGN.md describes the castle; it has not been changed to neon.
Use the project owner's M1–M8 build order; the older reference index groups later
milestones differently. M2 must wait for the owner's M1 playtest approval.

## Working palette and layout

- Logical canvas: 480×270, 16:9; smoothing off, CSS pixelated scaling.
- Navy #10102B; purple #30204D; cyan #22DDE8; pink #F02B96;
  orange #FF8A30; cream #F5F4EC. Muted edge color #665486.
- Player: white outfit, pink band/gloves, cyan eye and shoe accents.
- Ground enemy: purple armor, cyan visor, pink hands.
- Drone: purple body, cyan core; orange charge warning.
- Quiet skyline behind a bright collision floor and cyan one-way ledge edges.
- Controls below the canvas; labeled buttons at least 48 CSS pixels high/wide.
- Debug: cyan collision, pink enemy hurtbox, orange active attack boxes,
  plus animation/attack/enemy state text.
- Shake, dust and trails respect reduced motion. Impact flash and damage blink
  respect reduced flash. Critical attack warnings remain visible.

## Honest production status

All room art is code-authored placeholder geometry. It is not a finished
pixel-art sprite pack, nor a commercial-ready version of the reference art.
Logical pixels stay crisp, but responsive CSS can use a fractional display scale;
integer pixel scaling across every screen size has not been implemented.
Some movement states share poses. See ANIMATION-MANIFEST.md for exact gaps.

The attached Project-files screenshot shows six image thumbnails, not nineteen
separate source files. Thumbnail identities cannot be reliably assigned to
R01–R19. The guide's R01–R19 map remains an intended reference index, not proof
that nineteen originals have been inspected. Do not sample or slice thumbnails.

## Next asset pass, only after M1 approval

Obtain the original files and confirm rights; count and map each actual file to
R01–R19; inspect true alpha rather than assuming checkerboard transparency;
clean backgrounds if needed; slice sheets; normalize scale and pivots; add
missing authored frames. Keep originals unchanged and record derived outputs.
No generated images or clips were requested or made for this room update.
