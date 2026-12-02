"use strict";
/* ============ Nighttail — Heroine, Creatures & Collectibles Renderer (src/actors.js) ============ */
(function () {
  window.NighttailActors = {
    version: "1.2.0",
    getState() {
      return {
        hearts: typeof hearts !== "undefined" ? hearts : 3,
        coins: typeof save !== "undefined" ? save.coins : 138,
        flowers: typeof flowers !== "undefined" ? flowers : 2,
        crystals: typeof crystals !== "undefined" ? crystals : 1,
        level: typeof level !== "undefined" ? level : 1
      };
    }
  };
})();
