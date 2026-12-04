# DESIGN.md: NIGHTTAIL

## Game brief
- **Pitch:** A white-gi cyberpunk martial artist with a flowing neon headband battles through four rain-slicked neon stages, wielding a 3-hit energy saber, free-aim laser cannon, and physics-driven ragdoll combat.
- **Core loop:** run / dash / wall-kick → slash / uppercut / ground-pound / parry → free-aim laser bolt or charged reflecting laser beam → shatter enemies into full physical Verlet ragdolls → collect cells & Elf helpers → upgrade in the Neon Dojo Hub.
- **Win and lose conditions:**
  - **Win:** Clear Stages 1–4, defeat the Cyan-Mask Brute (Stage 2 boss, 3 phases) and the Magenta Cape Swordsman (Stage 4 boss, 4 phases), earning a mission rank (S/A/B/C) based on time, damage taken, and kills.
  - **Lose:** Health reaches 0; shows Game Over with run stats and instant restart or return to Dojo Hub.

## Art direction & Fixed visual system
Original procedural pixel art matching the attached neon cyberpunk reference sheets at 480x270 internal resolution with crisp integer pixel scaling and optional neon bloom pass.

### Palette tokens
- Background deep navy: `#080716` (`--color-bg`)
- Elevated surface / panels: `#15122e` (`--color-surface`)
- Panel border / angled brackets: `#392e68` (`--color-border`)
- Primary text / white gi: `#f4f2ff` (`--color-text`)
- Muted label text: `#a99fd1` (`--color-muted`)
- Neon cyan accent (health bar, laser sight, saber blade, brute mask): `#2cf5ff` (`--color-accent`)
- Hot magenta / pink accent (weapon energy bar, headband, visors, tiles, arm cannon): `#ff2a85` (`--color-magenta`)
- Deep purple (ninja suits, mid-ground buildings): `#4d237a` (`--color-purple`)
- Solar orange / yellow accent (boss cape, sparks, crates, explosions): `#ff8c24` (`--color-orange`) and `#ffe347` (`--color-yellow`)
- Success / rank S / heal: `#39ff9c` (`--color-success`)
- Danger / overheat / hazard: `#ff3366` (`--color-danger`)

### Typography & Layout scale
- Font stack: `'Courier New', ui-monospace, SFMono-Regular, Menlo, monospace` plus crisp 5x7 procedural pixel digits (0–9) in the canvas HUD.
- Sizes: HUD pixel font 7px/14px internal; UI overlay body 14px; section title 20px; hero title 32px.
- Spacing scale: 4, 8, 12, 16, 24, 32 px.
- Corner style: 4px sharp angled cyber brackets (`clip-path` / beveled corners).
- Figures: `font-variant-numeric: tabular-nums`.

## Reference images, region by region
1. **HUD sheet:**
   - Top-left segmented cyan health bar inside dark angled frame (`#15122e` with `#ff2a85` & `#2cf5ff` trim).
   - Pink weapon-energy / laser heat bar directly below health, plus overheat warning flash.
   - Four dark icon slots with pink borders (`#ff2a85`): Fist (Combo/Parry), Blade (3-hit Saber), Boots (Dash/Wall-Kick), Gun/Drone (Free-Aim Laser & Elf helper).
   - Crisp pixel numbers `0-9` for score, cells, combo meter, stage timer, and floating damage popups.
   - Neon angled corner brackets framing the HUD.
2. **Characters:**
   - **Player:** White-headed martial artist in white gi with cyan/pink shading, glowing cyan eyes, and physics-simulated flowing red/pink headband and waist sash.
   - **Basic Enemies:** Purple stick-figure ninjas (`#4d237a`) with glowing pink visors (`#ff2a85`)—Baton Ninja and Gunner Ninja; Black stick fighters with pink gloves (Shield Ninja, Bomb Thrower, Sniper); Dark purple Heavy Brute with orange ground-punch shockwave.
   - **Flying Drones:** Round white/grey drones with antennas, cyan core rim, and pink thruster beams.
   - **Mini-Boss (Stage 2):** Cyan-Mask Brute with horned cyan mask, dark jacket, white legs, and huge pink arm cannon (3 phases: cannon barrage, dash punch, ground slam).
   - **Final Boss (Stage 4):** Magenta Armored Swordsman with flowing physics orange cape and cyan energy blade (4 phases: teleport slashes, energy blade waves, aerial dive, overdrive barrage).
3. **VFX & Tileset sheets:**
   - **VFX:** Magenta/pink starbursts, yellow sparkles, cyan-white smoke puffs, cyan slash arcs, pink energy shards, orange flames, dash afterimages, rain splashes, and scorched tiles.
   - **Tileset:** Pink/magenta tech platform blocks, orange metal crates (breakable for cells/loot), stairs, railings, chain fences with cyan trim, mirror/glass reflection panels, spikes, laser grids, moving platforms, and electrified floors.
4. **4 Stage Backgrounds (3+ parallax layers each, rain, flickering neon signs):**
   - **Stage 1:** Neon Dojo Interior (hanging lanterns, magenta shoji window, glowing circuit floor).
   - **Stage 2:** Rooftop Skyline at Night (crescent moon, pink cityscape haze, railings, neon billboards).
   - **Stage 3:** Alley Market (hanging lanterns, pink storefront awnings, steaming street stalls).
   - **Stage 4:** Rainy Wet Street at Night (shop awnings, lit windows, blue/pink puddle reflections on wet asphalt).

## Screens and states
- Title screen (animated neon city + skippable 3-beat story intro), Neon Dojo Hub (spend cells on Health, Energy, Damage, Dash, Laser upgrades + Elf helper perks + Stage Select 1–4), Mission Start banner, Boss Intro name card, Pause modal, Settings modal (volume, bloom, screen shake, difficulty, control hints), Game Over card, Mission Complete rank card (S/A/B/C), Victory / Credits screen.
