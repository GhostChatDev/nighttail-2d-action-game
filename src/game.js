"use strict";
/* ============ Nighttail — Controls, Item Actions, Hazards & Stage Progression (src/game.js) ============ */
(function () {
  window.NighttailGame = {
    version: "1.2.0",
    useItem: function (slot) {
      if (typeof useItem === "function") useItem(slot);
    },
    damagePlayer: function (amount) {
      if (typeof state !== "undefined" && state !== "play") {
        state = "play";
        if (typeof hideCard === "function") hideCard();
      }
      if (typeof damage === "function") damage(amount || 1);
    },
    completeLevel: function () {
      if (typeof state !== "undefined" && state !== "play") {
        state = "play";
        if (typeof hideCard === "function") hideCard();
      }
      if (typeof levelComplete === "function") levelComplete();
    }
  };
})();
