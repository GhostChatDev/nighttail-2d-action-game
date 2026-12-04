# PRODUCT.md: NIGHTTAIL

## 1. In one sentence
A fast-paced neon cyberpunk 2D action platformer with Dead Cells movement fluidity, Mega Man Zero 4 saber-and-laser combat, free-aim raycast lasers, and full Verlet ragdoll physics in the browser.

## 2. Who it is for
- **Main user:** Action-platformer players on desktop (keyboard + mouse / gamepad) and mobile/tablet (on-screen virtual move stick, aim stick, and action buttons).
- **What they do today instead:** Play desktop-only action games or rigid browser platformers without physics ragdolls, free-aim laser reflection, or responsive animation cancelling.

## 3. The problem
Browser 2D action games often use static box sprites and stiff controls. NIGHTTAIL delivers a 60 Hz fixed-timestep action platformer at crisp 480x270 pixel density with full skeletal Verlet ragdolls, physics cloth tails, 360-degree laser aiming with mirror reflection, 7 distinct enemy archetypes, 4 parallax stages, 2 multi-phase bosses, and persistent Dojo upgrades.

## 4. Core screens & Core loop
1. **Title & Story Screen:** Animated neon skyline, skippable 3-beat story intro, Start Game, Dojo Hub, Settings.
2. **Neon Dojo Hub:** Upgrade Health, Energy, Saber Damage, Dash Cooldown, and Laser Output using collected Cells; equip passive Cyber-Elf helpers; select Stages 1–4.
3. **Gameplay & HUD (Stages 1–4):**
   - **Core loop:** Run / dash / wall-slide / wall-kick / roll → 3-hit saber combo / jump slash / uppercut / ground pound / timed parry → free-aim laser sight (tap for fast bolt, hold & release for piercing reflecting beam) → watch enemies stagger with active-ragdoll hits and shatter into physical Verlet ragdolls on death → collect Cells & Elf pickups → clear checkpoints and bosses.
4. **Mission Complete & Rank Card:** S/A/B/C grading based on clear time, damage taken, and kills; advances to next stage or Dojo Hub.
5. **Pause, Settings, Game Over & Victory/Credits:** Instant restart, stage select, volume/bloom/shake/difficulty toggles, and final credits with career run statistics.

## 5. Must-have for version 1
- [x] Crisp 480x270 internal pixel art canvas with integer scaling, optional bloom/glow pass, 4 parallax stage themes, and recreated neon HUD (cyan segmented health, pink energy bar, 4 pink-bordered icon slots, pixel digits 0–9).
- [x] Dead Cells + Mega Man Zero 4 movement and combat: coyote time, jump buffer, 6-frame input buffer, variable jump, double jump, ground/air dash with afterimages, roll, slide, wall slide/kick, 3-hit saber combo, jump slash, uppercut, ground pound, timed parry, hit-stop, screen shake, and kill slow-mo.
- [x] Real Verlet skeletal ragdoll physics (10-part skeleton: head, torso, hips, 2 upper arms, 2 forearms, 2 thighs, 2 shins) with tile collisions, active-ragdoll hit stagger (0.3s), physics cloth chains (headband, sash, boss cape), and 30-body cap fading into neon sparks.
- [x] 360° Free-aim + Laser Gun (mouse, gamepad right stick, touch aim stick) with cyan raycast sight, tap bolts, hold-to-charge piercing laser beam (0.4s) that reflects off mirror panels, recoil, and pink energy heat/overheat bar.
- [x] 7 enemy types (Baton Ninja, Gunner Ninja, Flying Drone, Shield Ninja, Bomb Thrower, Heavy Brute, Sniper) + 2 multi-phase bosses (Cyan-Mask Brute at Stage 2, Magenta Cape Swordsman at Stage 4) + hazards (spikes, laser grids, moving platforms, breakable crates, electrified floors).
- [x] WebAudio synth soundtrack (stage synthwave loop, boss theme) and procedural SFX.
- [x] Persistent localStorage save for Cells, Dojo upgrades, Elf perks, unlocked stages, best ranks, and settings.

## 6. Out of scope for version 1
- Online multiplayer, external server leaderboards, or external CDN dependencies.

## 7. Platforms & Privacy
- Web browsers (desktop Chrome/Firefox/Safari/Edge and mobile iOS/Android) opening `index.html` directly with zero external dependencies.
- All progress stored locally in `localStorage` (`nighttail_cyber_save_v1`); no accounts, no tracking.
