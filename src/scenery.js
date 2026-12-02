"use strict";
/* ============ src/scenery.js — Hand-Inked Cozy-Gothic Graveyard Landscape ============
   Renders the 5-layer reference composition:
   1. Cream parchment sky (#F4EFE3) with soft cloud silhouettes & tiny birds
   2. Distant sage-mist hills, layered pine trees, and pale tombstones
   3. Winding stone cemetery staircase ascending to the arched hill shrine + graves
   4. Moss-capped dark cobblestone ground blocks, floating mossy islands, wooden arrow
      signpost, 6 pit spikes, wildflowers, and the gothic stone mausoleum portal
   5. Heavy pitch-black (#0D110E) foreground tree trunks, canopies, and bottom shrubbery
======================================================================================*/

window.drawScenery = function drawScenery(t) {
  sky(t);
  farScene(t);
  midGraveyard(t);
  const lw = LEVEL_W();

  // Upper-left floating mossy island (with gravestone & colorful tulips as in reference)
  const isl1X = 390, isl1Y = GROUND - 205, isl1W = 240;
  drawFloatingIsland(isl1X, isl1Y, isl1W, t);
  drawIslandGraveAndTulips(isl1X, isl1Y, isl1W, t);

  // Lower-right floating mossy island (under the 2 purple crystals & 3 gold coins)
  const isl2X = 855, isl2Y = GROUND - 110, isl2W = 165;
  drawFloatingIsland(isl2X, isl2Y, isl2W, t);

  // Main ground blocks separated by the spike pit (left) and wildflower gap (right)
  groundBlock(0, GROUND, 430, 140);
  groundBlock(610, GROUND, 240, 140);
  groundBlock(1020, GROUND, lw - 1020, 140);

  // Pit floor below the 6 spikes
  groundBlock(425, GROUND + 64, 190, 80);

  // Dense wildflowers across every grass edge and in the wildflower gap
  wildflowers(40, GROUND - 4, 9);
  wildflowers(625, GROUND - 4, 8);
  wildflowers(865, GROUND + 18, 7);
  wildflowers(1040, GROUND - 4, 10);

  // Wooden arrow signpost on left starting platform
  drawSign();

  // 6 sharp stone spikes in the left pit
  for (const s of spikes) drawSpike(s);

  // Right-side gothic stone mausoleum with black doorway & glowing star
  drawMausoleum(t);
};

function drawIslandGraveAndTulips(x0, y0, w0, t) {
  const x = x0 - camX;
  const y = y0 + Math.sin(t + x0) * 2.5;
  // Weathered rounded gravestone in center of upper island
  ctx.fillStyle = C.stone2;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 98, y - 58, 42, 58, [20, 20, 2, 2]);
  ctx.fill();
  ctx.stroke();
  // Stepped stone plinth
  ctx.fillStyle = C.stone;
  ctx.beginPath();
  ctx.roundRect(x + 90, y - 12, 58, 12, 3);
  ctx.fill();
  ctx.stroke();
  // Etched cross on gravestone
  ctx.beginPath();
  ctx.moveTo(x + 119, y - 44);
  ctx.lineTo(x + 119, y - 28);
  ctx.moveTo(x + 113, y - 38);
  ctx.lineTo(x + 125, y - 38);
  ctx.stroke();

  // Tall tulips flanking the gravestone (yellow, coral-pink, red)
  const tulips = [
    [x + 36, -48, '#F2C14E'],
    [x + 62, -38, '#E86F68'],
    [x + 165, -46, '#F4978E'],
    [x + 194, -44, '#E86F68']
  ];
  for (const [tx, th, col] of tulips) {
    const sway = Math.sin(t * 2 + tx * 0.05) * 2;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tx, y);
    ctx.quadraticCurveTo(tx + sway * 0.5, y + th * 0.5, tx + sway, y + th);
    ctx.stroke();
    // Leaf blades
    ctx.fillStyle = C.grass;
    ctx.beginPath();
    ctx.ellipse(tx - 6, y - 14, 4, 11, -0.35, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Tulip cup
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(tx + sway, y + th - 6, 8, 11, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}
