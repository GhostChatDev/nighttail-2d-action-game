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
(function () {
  window.drawScenery = function drawScenery(ctx, W, H, GROUND, cam, t, helpers) {
    if (!ctx || !helpers) return;
    const { rect, rr, poly, circ, oval, limb, label, drawTombstone, drawWildflower } = helpers;
    // Reference graveyard hill staircase & arched shrine in the background
    const sx = 240 - (cam * 0.25) % 480;
    for (let i = 0; i < 6; i++) {
      rr(sx + i * 14, GROUND - 38 - i * 11, 28, 10, 2, '#C9C2B2', 1.1);
    }
    // Arched hill shrine at top of steps
    rr(sx + 74, GROUND - 140, 28, 38, [14, 14, 2, 2], '#B8B2A6', 1.3);
    rr(sx + 80, GROUND - 130, 16, 26, [8, 8, 1, 1], '#4E6B48', 1);
    drawTombstone(sx - 24, GROUND - 34, 15, 22, '#9C9689');
    drawTombstone(sx + 48, GROUND - 66, 14, 20, '#7D786D');
    // Upper-left floating mossy island with gravestone & tulips
    const ix = 135 - (cam * 0.45) % 480, iy = 112 + Math.sin(t * 1.6) * 2;
    rr(ix, iy + 5, 96, 18, 5, '#23201B', 1.3);
    rr(ix - 2, iy, 100, 8, 4, '#7CA142', 1.2);
    rect(ix + 2, iy + 1, 92, 2.5, '#96B856');
    drawTombstone(ix + 40, iy, 16, 22, '#595652');
    drawWildflower(ix + 18, iy, '#F2C14E');
    drawWildflower(ix + 28, iy, '#E86F68');
    drawWildflower(ix + 68, iy, '#F4978E');
    drawWildflower(ix + 78, iy, '#E86F68');
    // Wooden arrow signpost on left starting ground
    const px = 38 - cam;
    if (px > -40 && px < W + 40) {
      rr(px + 8, GROUND - 26, 5, 26, 1.5, '#7a5c3e', 1.1);
      poly([px, GROUND - 22, px + 24, GROUND - 22, px + 30, GROUND - 16, px + 24, GROUND - 10, px, GROUND - 10], '#9E7B56', 1.2);
      limb([px + 6, GROUND - 16, px + 20, GROUND - 16], 1.5, '#F5F3EC');
    }
  };
})();

