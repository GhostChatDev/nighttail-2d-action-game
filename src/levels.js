// Vesper Keep: three connected areas, then the Bell Regent's tower. Each area starts at a checkpoint.
// Units are canvas pixels (the view is 480 x 270). The floor top is at y = 230.
window.NT = window.NT || {};
NT.FLOOR = 230;
NT.areas = [
  {
    name: "Moat Gate",
    hint: "A/D to run, Space to jump, J to cut. Reach the far gate.",
    width: 1600,
    sky: ["#141026", "#2a2140"],
    start: { x: 40, y: 190 },
    solids: [
      { x: 0, y: 230, w: 620, h: 40 },
      { x: 680, y: 230, w: 920, h: 40 },
      { x: 300, y: 180, w: 90, h: 10 },
      { x: 560, y: 190, w: 80, h: 10 },
      { x: 900, y: 175, w: 110, h: 10 },
      { x: 1180, y: 200, w: 60, h: 30 },
    ],
    enemies: [
      { type: "guard", x: 460 },
      { type: "guard", x: 1000 },
      { type: "wisp", x: 1300, y: 150 },
    ],
  },
  {
    name: "Lantern Cloister",
    hint: "Shift dashes. Hit a guard twice, then press L to steal its weapon.",
    width: 1800,
    sky: ["#120e22", "#30243e"],
    start: { x: 40, y: 190 },
    solids: [
      { x: 0, y: 230, w: 500, h: 40 },
      { x: 560, y: 230, w: 400, h: 40 },
      { x: 1030, y: 230, w: 770, h: 40 },
      { x: 220, y: 175, w: 100, h: 10 },
      { x: 700, y: 180, w: 120, h: 10 },
      { x: 960, y: 200, w: 70, h: 10 },
      { x: 1300, y: 170, w: 120, h: 10 },
    ],
    enemies: [
      { type: "guard", x: 380 },
      { type: "wisp", x: 760, y: 130 },
      { type: "guard", x: 1150 },
      { type: "guard", x: 1500 },
      { type: "wisp", x: 1600, y: 140 },
    ],
  },
  {
    name: "Bell Stair",
    hint: "K throws darts at wisps you can't reach.",
    width: 1800,
    sky: ["#100c1e", "#382a44"],
    start: { x: 40, y: 190 },
    solids: [
      { x: 0, y: 230, w: 1800, h: 40 },
      { x: 260, y: 195, w: 80, h: 35 },
      { x: 340, y: 165, w: 80, h: 65 },
      { x: 640, y: 180, w: 120, h: 10 },
      { x: 980, y: 195, w: 60, h: 35 },
      { x: 1260, y: 175, w: 140, h: 10 },
    ],
    enemies: [
      { type: "wisp", x: 520, y: 120 },
      { type: "guard", x: 800 },
      { type: "guard", x: 1100 },
      { type: "wisp", x: 1350, y: 110 },
      { type: "guard", x: 1550 },
    ],
  },
  {
    name: "The Bell Tower",
    hint: "Watch the Regent's windup, then move.",
    width: 480,
    sky: ["#0e0a1a", "#2e1f3a"],
    start: { x: 40, y: 190 },
    boss: true,
    solids: [
      { x: 0, y: 230, w: 480, h: 40 },
      { x: 90, y: 170, w: 70, h: 10 },
      { x: 320, y: 170, w: 70, h: 10 },
    ],
    enemies: [{ type: "regent", x: 360 }],
  },
];
// The exit of each area is its right edge; the boss tower has no exit (beating the Regent ends the game).
NT.areas.forEach((a) => { a.exit = a.boss ? Infinity : a.width - 30; });
