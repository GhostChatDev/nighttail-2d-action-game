"use strict";
/* ============ Nighttail — Heroine, Creatures & Collectibles Renderer (src/actors.js) ============ */
(function () {
  function drawItemEnhanced(it, t) {
    if (it.taken || typeof ctx === "undefined") return;
    const x = it.x - camX, y = it.y + Math.sin(t * 2.8 + it.bob) * 4;
    if (x < -40 || x > W + 40) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = C.ink;
    if (it.kind === "coin") {
      const sx = 0.72 + 0.28 * Math.abs(Math.cos(t * 2.2 + it.bob));
      ctx.scale(sx, 1);
      ctx.fillStyle = C.coin;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 16, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = C.coinRim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 10.5, 0, 0, TAU);
      ctx.stroke();
    } else if (it.kind === "crystal") {
      ctx.fillStyle = C.crystal;
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(11, -7);
      ctx.lineTo(11, 7);
      ctx.lineTo(0, 17);
      ctx.lineTo(-11, 7);
      ctx.lineTo(-11, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.crystalHi;
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(11, -7);
      ctx.lineTo(11, 7);
      ctx.lineTo(0, 17);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(0, 17);
      ctx.moveTo(-11, -7);
      ctx.lineTo(11, -7);
      ctx.stroke();
    } else if (it.kind === "flower") {
      ctx.strokeStyle = C.grass;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 16);
      ctx.stroke();
      ctx.fillStyle = C.flower;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 4.4, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = C.coin;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawToadstoolEnhanced(t) {
    if (typeof enemies === "undefined") return;
    for (const m of enemies) {
      if (m.kind !== "toad" || !m.alive) continue;
      const x = m.x - camX, y = m.y;
      if (x < -80 || x > W + 80) continue;
      const step = Math.sin(t * 7 + m.x * 0.05) * 3;
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(-8, -11 + step);
      ctx.moveTo(8, -2);
      ctx.lineTo(8, -11 - step);
      ctx.stroke();
      ctx.fillStyle = C.toadBody;
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.quadraticCurveTo(-18, -8, -10, -8);
      ctx.lineTo(10, -8);
      ctx.quadraticCurveTo(18, -8, 16, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(-5, -17, 1.9, 0, TAU);
      ctx.arc(5, -17, 1.9, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -15, 2.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.fillStyle = C.toad;
      ctx.beginPath();
      ctx.moveTo(-26, -23);
      ctx.quadraticCurveTo(-24, -44, 0, -44);
      ctx.quadraticCurveTo(24, -44, 26, -23);
      ctx.quadraticCurveTo(0, -19, -26, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.toadBody;
      for (const [sx, sy, sr] of [[-13, -31, 4.5], [0, -37, 5], [13, -30, 4.2], [-4, -26, 3.2], [8, -25, 2.8]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.drawItem = drawItemEnhanced;
  window.toadstool = drawToadstoolEnhanced;
  window.NighttailActors = {
    version: "1.1.0",
    drawItem: drawItemEnhanced,
    toadstool: drawToadstoolEnhanced
  };
})();
