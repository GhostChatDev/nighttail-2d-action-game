"use strict";
/* ============ Nighttail — Controls, Item Actions, Hazards & Stage Progression (src/game.js) ============ */
(function () {
  window.NighttailGame = {
    version: "1.3.0",
    useItem: function (slot) {
      if (typeof window.__nighttailUseItem === "function") return window.__nighttailUseItem(slot);
      return false;
    },
    damagePlayer: function (amount) {
      if (typeof window.__nighttailDamagePlayer === "function") return window.__nighttailDamagePlayer(amount || 1);
      return false;
    },
    completeLevel: function () {
      if (typeof window.__nighttailCompleteLevel === "function") return window.__nighttailCompleteLevel();
      return false;
    }
  };
})();

