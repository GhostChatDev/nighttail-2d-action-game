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
    const sx = 250 - (cam * 0.25) % 480;
    for (let i = 0; i < 6; i++) {
      rr(sx + i * 11, GROUND - 26 - i * 9, 28, 9, 2, '#C9C2B2', 1.1);
    }
    // Arched hill shrine at top of steps
    rr(sx + 52, GROUND - 108, 26, 36, [13, 13, 2, 2], '#B8B2A6', 1.3);
    rr(sx + 58, GROUND - 99, 14, 24, [7, 7, 1, 1], '#4E6B48', 1);
    drawTombstone(sx - 66, GROUND - 38, 13, 20, '#D8D2C5');
    drawTombstone(sx - 28, GROUND - 55, 14, 22, '#9C9689');
    drawTombstone(sx - 22, GROUND - 12, 16, 23, '#9C9689');
    drawTombstone(sx + 6, GROUND - 28, 13, 19, '#B8B2A6');
    // Upper-left floating mossy island with gravestone & tulips
    const ix = 160 - (cam * 0.45) % 480, iy = 88 + Math.sin(t * 1.6) * 1.5;
    rr(ix, iy + 5, 96, 17, 5, '#23201B', 1.3);
    rr(ix - 2, iy, 100, 8, 4, '#7CA142', 1.2);
    rect(ix + 2, iy + 1, 92, 2.5, '#96B856');
    drawTombstone(ix + 38, iy, 16, 22, '#595652');
    drawWildflower(ix + 14, iy, '#F2C14E');
    drawWildflower(ix + 24, iy, '#E86F68');
    drawWildflower(ix + 64, iy, '#F4978E');
    drawWildflower(ix + 76, iy, '#E86F68');
    // Lower-right floating mossy island (for purple crystals & coins above)
    const rx = 318 - cam, ry = 136 + Math.cos(t * 1.4) * 1.2;
    if (rx > -80 && rx < W + 40) {
      rr(rx, ry + 4, 62, 13, 4, '#23201B', 1.3);
      rr(rx - 1, ry, 64, 7, 3.5, '#7CA142', 1.2);
      rect(rx + 2, ry + 1, 58, 2, '#96B856');
    }
    // Playable foreground mossy platforms & 6-spike pit (when in reference/menu preview or start of stage)
    if (cam < 60) {
      // Left platform
      rr(16 - cam, GROUND, 156, H - GROUND, 4, '#23201B', 1.4);
      rr(14 - cam, GROUND - 2, 160, 8, 4, '#7CA142', 1.3);
      rect(18 - cam, GROUND - 1, 152, 2.5, '#96B856');
      // Wooden arrow signpost on left starting ground
      const px = 38 - cam;
      rr(px + 2, GROUND - 26, 4.5, 25, 1.5, '#7a5c3e', 1.1);
      rr(px + 17, GROUND - 24, 4, 23, 1.5, '#7a5c3e', 1.1);
      poly([px - 1, GROUND - 21, px + 26, GROUND - 21, px + 33, GROUND - 14.5, px + 26, GROUND - 8, px - 1, GROUND - 8], '#9E7B56', 1.2);
      limb([px + 6, GROUND - 14.5, px + 22, GROUND - 14.5], 1.8, '#F5F3EC');
      poly([px + 19, GROUND - 18, px + 26, GROUND - 14.5, px + 19, GROUND - 11], '#F5F3EC', .8);
      // Spike pit ledge + 6 metallic floor spikes
      const spx = 176 - cam;
      rr(spx, GROUND + 18, 66, H - GROUND, 2, '#23201B', 1.3);
      for (let i = 0; i < 6; i++) {
        const kx = spx + 4 + i * 10, ky = GROUND + 18;
        poly([kx, ky, kx + 4, ky - 16, kx + 8, ky], '#C5C9C6', 1.2);
        poly([kx + 4, ky - 16, kx + 7.5, ky, kx + 4, ky], '#7B807D', 0);
      }
      // Center platform (under toadstool)
      rr(242 - cam, GROUND, 84, H - GROUND, 4, '#23201B', 1.4);
      rr(240 - cam, GROUND - 2, 88, 8, 4, '#7CA142', 1.3);
      rect(244 - cam, GROUND - 1, 80, 2.5, '#96B856');
      drawWildflower(252 - cam, GROUND - 2, '#F4978E');
      // Wildflower gap tombstone
      drawTombstone(332 - cam, GROUND + 12, 13, 18, '#B8B2A6');
      drawWildflower(348 - cam, GROUND + 4, '#A874B8');
      drawWildflower(360 - cam, GROUND + 2, '#F5F3EC');
      // Right platform + Gothic stone mausoleum goal
      rr(380 - cam, GROUND, 110, H - GROUND, 4, '#23201B', 1.4);
      rr(378 - cam, GROUND - 2, 114, 8, 4, '#7CA142', 1.3);
      rect(382 - cam, GROUND - 1, 106, 2.5, '#96B856');
      const mx = 424 - cam;
      rr(mx - 8, GROUND - 14, 52, 14, 2, '#9C9689', 1.3);
      rr(mx - 4, GROUND - 20, 44, 8, 2, '#B8B2A6', 1.2);
      rr(mx, GROUND - 78, 36, 60, [18, 18, 2, 2], '#B8B2A6', 1.4);
      rr(mx + 4, GROUND - 72, 28, 52, [14, 14, 1, 1], '#8E887C', 1.1);
      rr(mx + 9, GROUND - 60, 18, 40, [9, 9, 1, 1], '#0A0B0D', 1.2);
      circ(mx + 18, GROUND - 45, 1.5, '#F5F3EC');
    }
  };
})();

