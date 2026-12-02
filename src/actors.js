"use strict";
/* ============ Nighttail — Heroine, Creatures & Collectibles Renderer (src/actors.js) ============ */
(function () {
  window.drawReferenceActors = function drawReferenceActors(ctx, W, H, GROUND, t, helpers) {
    if (!ctx || !helpers) return;
    const { banana, drawSlotIcon, drawRunner, robot } = helpers;
    // Heroine in plaid cloak on left platform
    if (typeof drawRunner === "function") {
      drawRunner({ x: 96, y: GROUND - 24, w: 16, h: 24, vx: 0, vy: 0, face: 1, onGround: true, hp: 100, maxHp: 100 });
    }
    // Red-Spotted Toadstool creature on center platform
    if (typeof robot === "function") {
      robot({ x: 290, y: GROUND - 22, w: 20, h: 22, type: "shield", face: -1, hit: 0, fire: 1 }, false);
      // Floating Sheet Ghost guarding the mausoleum on right platform
      robot({ x: 392, y: GROUND - 22, w: 20, h: 22, type: "drone", face: -1, hit: 0, fire: 1 }, false);
    }
    // Two faceted purple crystals above the lower-right floating island
    if (typeof drawSlotIcon === "function") {
      const bob1 = Math.sin(t * 2.2) * 1.5, bob2 = Math.cos(t * 2.2) * 1.5;
      drawSlotIcon("crystal", 336, 122 + bob1, 1.25);
      drawSlotIcon("crystal", 360, 124 + bob2, 1.25);
    }
    // Three gold coins in a row above the lower-right island
    if (typeof banana === "function") {
      banana(338, 72 + Math.sin(t * 2.5) * 1.5, 1.05);
      banana(356, 72 + Math.sin(t * 2.5 + 0.8) * 1.5, 1.05);
      banana(374, 72 + Math.sin(t * 2.5 + 1.6) * 1.5, 1.05);
    }
  };

  window.NighttailActors = {
    version: "1.3.0",
    getState() {
      const live = window.__nighttailLiveState;
      if (!live) return null;
      return {
        hearts: live.hearts,
        maxHearts: live.maxHearts,
        coins: live.coins,
        flowers: live.flowers,
        crystals: live.crystals,
        level: live.level,
        hero: live.hero
      };
    }
  };
})();

