"use strict";
/* ============ Nighttail — Heroine, Creatures & Collectibles Renderer (src/actors.js) ============ */
(function () {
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

