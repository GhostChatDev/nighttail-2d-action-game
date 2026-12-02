# DESIGN.md — Cozy-Gothic Forest Graveyard Platformer

## 1. Reference Analysis (Region by Region)

### Overall Composition & Framing
- **Aspect & Framing:** Landscape storybook 2D platformer framed on the left, right, and bottom by pitch-black (`#0D110E`) hand-inked tree trunks, high leafy canopies, and foreground bush silhouettes.
- **Top-Left HUD:**
  - Three coral-red hand-inked heart icons (`#E86F68` fill, `#F4978E` top-left highlight, `#141612` outline) in a horizontal row.
  - Directly below the hearts: one gold oval coin icon (`#F2C14E` with `#D99B26` inner rim) and bold white text `× 138` with a crisp dark outline.
- **Top-Right Inventory Hotbar:**
  - Two rounded square slots (`48×48px` visual scale, `#141814CC` fill, `#E8E4D9` 2px border, `#141612` outer stroke).
  - **Slot 1:** White 5-petal graveyard flower (`#F5F3EC`) with green stem (`#7CA142`), `x2` count inside bottom-right, and a white keycap badge `1` (`#F5F3EC` fill, `#141612` text) centered on the bottom border.
  - **Slot 2:** Faceted purple crystal (`#9B6B9E` / `#C490D1`), `x1` count inside bottom-right, and a white keycap badge `2` centered on the bottom border.
- **Sky & Far Background (Center-Top):**
  - Warm cream parchment sky (`#F4EFE3` to `#EAE2D0`) with soft ink-outlined clouds and tiny flying bird silhouettes (`#141612`).
  - Distant misty pine silhouettes (`#B8C4A8`, `#8FA481`, `#688060`) and pale distant gravestones (`#D8D2C5`).
- **Midground Graveyard Hill (Center to Right):**
  - Winding stone staircase (`#C9C2B2`, `#9C9689`) climbing from the lower-left gap up to a gothic arched stone shrine (`#B8B2A6`) on the hill crest.
  - Rounded weathered tombstones (`#9C9689`, `#7D786D`) with etched crosses and cracks nestled among olive bushes (`#4E6B48`, `#375135`) and tiny pink/white blossoms.
- **Playable Foreground Stage:**
  - **Left Ground Platform:** Thick mossy grass top (`#7CA142`, `#96B856` overhanging blades) over dark crosshatched earth and stone blocks (`#23201B`, `#3A352E`). Holds a wooden arrow signpost (`#9E7B56`, white `→`) and the heroine.
  - **Spike Pit (Left-Center Gap):** Six sharp metallic-grey floor spikes (`#C5C9C6` with `#7B807D` shading and `#141612` ink outlines) set on a low stone ledge.
  - **Upper-Left Floating Island:** Suspended mossy stone island topped with a dark rounded gravestone (`#595652`) and tall yellow/pink/coral tulips (`#F2C14E`, `#E56B6F`, `#F4978E`).
  - **Center Ground Platform:** Mossy stone platform patrolled by a cute red-spotted toadstool creature (`#D1493B` cap with `#F5EFE0` spots, `#F5EFE0` plump body, dot eyes, stubby legs).
  - **Lower-Right Floating Island:** Smaller mossy ledge holding two floating faceted purple crystals (`#9B6B9E`, `#C490D1`), with three gold coins (`#F2C14E`) arranged in a row above it.
  - **Right Ground Platform & Mausoleum Goal:** Mossy stone platform guarded by a floating pale sheet ghost (`#DCE2D0`) in front of a tall gothic stone mausoleum (`#B8B2A6`, `#8E887C`) with a pitch-black arched doorway (`#0A0B0D`), a tiny star glint inside, stepped base, and white crystal clusters at its sides.

## 2. Color Tokens (CSS & Canvas Palette)
- `--bg-sky: #F4EFE3` (parchment cream sky)
- `--bg-cloud: #EAE2D0` (warm cloud wash)
- `--mist-sage: #B8C4A8` (distant tree mist)
- `--pine-mid: #688060` (midground conifers)
- `--foliage-olive: #4E6B48` (graveyard bushes)
- `--foliage-deep: #375135` (deep canopy shadow)
- `--grass-bright: #96B856` (lit moss rim)
- `--grass-mid: #7CA142` (turf cap)
- `--earth-dark: #23201B` (crosshatched soil & stone)
- `--stone-light: #C9C2B2` (mausoleum & steps highlight)
- `--stone-mid: #9C9689` (gravestone body)
- `--ink: #141612` (primary hand-inked outline)
- `--vignette: #0D110E` (foreground silhouette frame)
- `--accent-heart: #E86F68` (coral heart fill)
- `--accent-coin: #F2C14E` (gold coin & yellow tulip)
- `--accent-crystal: #A874B8` (amethyst crystal)
- `--hero-hair: #D96B43` (ginger wavy bob)
- `--hero-cloak: #3B4A36` (dark mossy tartan cloak)

## 3. Typography & Spacing Scale
- **Font Stack:** `"Trebuchet MS", "Gill Sans", system-ui, sans-serif` for clean storybook numerals (`× 138`, `x2`, `x1`, `[1]`, `[2]`) with `tabular-nums`.
- **Spacing Scale:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`.
- **Corner Radii:** `8px` for HUD item slots, `4px` for keycap badges, `14px` for storybook modal panels.

## 4. Component List
1. **Inked Storybook Canvas (`canvas#game`):** Multi-layer parallax renderer (sky, distant pines, graveyard stairs & shrine, mossy cobblestone platforms, foreground vignette bushes).
2. **Storybook HUD Overlay:** Top-left 3-heart health cluster + `× 138` coin counter; top-right `[1]` Flower and `[2]` Crystal inventory slots; subtle pause/workshop triggers.
3. **Playable Actors:** Ginger-haired heroine in plaid cloak (idle, walk, jump, fall, dash, attack poses), Red-Spotted Toadstool walker, Sheet Ghost, Gold Coins, Purple Crystals, and White Flowers.
4. **Responsive Touch & Gamepad Controls:** Left virtual joystick (`#stick`) and right action cluster (`#combat`) for phone/tablet play.
