// Drawing: moonlit Vesper Keep with layered parallax, Rook, the enemies, shots and particles. All shapes in code.
window.NT = window.NT || {};
(function () {
  const W = 480, H = 270;
  // Seeded skyline so every load draws the same keep.
  function seeded(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const farTowers = [], midArches = [], stars = [];
  (function build() {
    const r = seeded(7);
    for (let i = 0; i < 60; i++) stars.push({ x: r() * W, y: r() * 150, s: r() < 0.2 ? 2 : 1 });
    for (let x = 0; x < 1400; x += 40 + r() * 50) farTowers.push({ x, w: 24 + r() * 30, h: 60 + r() * 90, spire: r() < 0.5 });
    for (let x = 0; x < 2400; x += 90 + r() * 40) midArches.push({ x, w: 60 + r() * 30, h: 70 + r() * 40 });
  })();

  function sky(c, g) {
    const a = g.area, grd = c.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, a.sky[0]); grd.addColorStop(1, a.sky[1]);
    c.fillStyle = grd; c.fillRect(0, 0, W, H);
    c.fillStyle = "#e9e4d4";
    for (const s of stars) { c.globalAlpha = 0.4 + 0.4 * Math.sin(g.t * 0.03 + s.x); c.fillRect(s.x, s.y, s.s, s.s); }
    c.globalAlpha = 1;
    // Moon with a soft halo.
    const mx = 380 - g.cam * 0.02, my = 56;
    const halo = c.createRadialGradient(mx, my, 10, mx, my, 70);
    halo.addColorStop(0, "rgba(233,228,212,.35)"); halo.addColorStop(1, "rgba(233,228,212,0)");
    c.fillStyle = halo; c.fillRect(mx - 70, my - 70, 140, 140);
    c.fillStyle = "#e9e4d4"; c.beginPath(); c.arc(mx, my, 20, 0, 7); c.fill();
    c.fillStyle = "rgba(160,150,140,.35)"; c.beginPath(); c.arc(mx - 6, my - 4, 4, 0, 7); c.arc(mx + 7, my + 6, 3, 0, 7); c.fill();
  }

  function parallax(c, g) {
    // Far towers (slow), then mid arches, then near pillars (fast).
    c.fillStyle = "#231c33";
    const o1 = -(g.cam * 0.2) % 1400;
    for (const k of [0, 1400]) for (const t of farTowers) {
      const x = t.x + o1 + k; if (x > W || x + t.w < 0) continue;
      c.fillRect(x, 200 - t.h, t.w, t.h + 70);
      if (t.spire) { c.beginPath(); c.moveTo(x - 2, 200 - t.h); c.lineTo(x + t.w / 2, 170 - t.h); c.lineTo(x + t.w + 2, 200 - t.h); c.fill(); }
    }
    c.fillStyle = "#d8b25a";
    for (const k of [0, 1400]) for (const t of farTowers) {
      const x = t.x + o1 + k + t.w / 2 - 1; if (x > W || x < 0) continue;
      if ((t.x | 0) % 3 === 0) c.fillRect(x, 215 - t.h, 2, 3);
    }
    c.fillStyle = "#1a1527";
    const o2 = -(g.cam * 0.5) % 2400;
    for (const k of [0, 2400]) for (const a of midArches) {
      const x = a.x + o2 + k; if (x > W || x + a.w < 0) continue;
      c.fillRect(x, H - a.h - 40, 10, a.h + 40); c.fillRect(x + a.w - 10, H - a.h - 40, 10, a.h + 40);
      c.beginPath(); c.moveTo(x, H - a.h - 40); c.quadraticCurveTo(x + a.w / 2, H - a.h - 90, x + a.w, H - a.h - 40); c.lineTo(x + a.w, H - a.h - 30);
      c.quadraticCurveTo(x + a.w / 2, H - a.h - 72, x, H - a.h - 30); c.fill();
    }
  }

  function world(c, g) {
    for (const s of g.solids) {
      const x = s.x - g.cam;
      if (x > W || x + s.w < 0) continue;
      c.fillStyle = "#3a3346"; c.fillRect(x, s.y, s.w, s.h);
      c.fillStyle = "#544a62"; c.fillRect(x, s.y, s.w, 3);
      c.fillStyle = "#2a2536";
      for (let bx = 0; bx < s.w; bx += 16) for (let by = 8; by < s.h; by += 10) c.fillRect(x + bx + ((by / 10) % 2) * 8, s.y + by, 1, 8);
    }
    // Exit gate and checkpoint banner.
    const a = g.area;
    if (a.exit !== Infinity) {
      const x = a.exit - g.cam;
      c.fillStyle = "#14101c"; c.fillRect(x, 170, 26, 60);
      c.fillStyle = "#c8643c"; c.fillRect(x - 3, 166, 32, 4); c.fillRect(x - 3, 166, 4, 64); c.fillRect(x + 25, 166, 4, 64);
    }
    const cx = a.start.x - g.cam - 20;
    c.fillStyle = "#6b6258"; c.fillRect(cx, 196, 2, 34);
    c.fillStyle = "#c8643c"; c.beginPath(); c.moveTo(cx + 2, 196); c.lineTo(cx + 14, 201); c.lineTo(cx + 2, 206); c.fill();
  }

  function rook(c, g) {
    const p = g.player, x = Math.round(p.x - g.cam), y = Math.round(p.y);
    if (p.inv > 0 && Math.floor(p.inv / 4) % 2) return;
    c.save(); c.translate(x + p.w / 2, y); c.scale(p.face, 1);
    const run = p.onGround && Math.abs(p.vx) > 0.4 ? Math.sin(p.anim * 0.35) : 0;
    // Tail: a long curl behind him.
    c.strokeStyle = "#5a3a24"; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, 18);
    c.quadraticCurveTo(-16, 16 + run * 3, -14, 4 + Math.sin(p.anim * 0.1) * 2); c.stroke();
    c.fillStyle = "#7a4e30"; // body
    c.fillRect(-5, 9, 10, 11);
    c.fillStyle = "#c8643c"; c.fillRect(-6, 10, 12, 5); // courier scarf
    c.fillStyle = "#3b2a1e"; c.fillRect(-6, 13, 4, 6); // satchel
    c.fillStyle = "#7a4e30"; c.fillRect(-5, 0, 10, 10); // head
    c.fillStyle = "#d9b48a"; c.fillRect(-1, 3, 6, 6); // face
    c.fillStyle = "#0d0b14"; c.fillRect(2, 4, 2, 2);
    c.fillStyle = "#7a4e30"; c.fillRect(-7, 2, 3, 4); // ear
    c.fillStyle = "#4a3020"; // legs
    c.fillRect(-4, 20, 3, 6 + run * 2); c.fillRect(1, 20, 3, 6 - run * 2);
    if (p.dashT > 0) { c.fillStyle = "rgba(243,237,227,.3)"; c.fillRect(-20, 8, 12, 2); c.fillRect(-24, 15, 14, 2); }
    if (p.atkT > 6) {
      const reach = p.weapon ? 34 : 24;
      c.strokeStyle = p.weapon ? "#e8a070" : "#f3ede3"; c.lineWidth = 3; c.beginPath();
      if (p.airAtk) c.arc(0, 13, reach * 0.8, -2.4, 1.2); else c.arc(4, 12, reach * 0.7, -1.1, 0.9);
      c.stroke();
    }
    c.restore();
  }

  function enemy(c, g, e) {
    const x = Math.round(e.x - g.cam), y = Math.round(e.y);
    if (x > W + 60 || x < -60) return;
    const white = e.flash > 0 && e.flash % 4 < 2;
    if (e.kind === "guard") {
      c.save(); c.translate(x + e.w / 2, y); c.scale(e.face, 1);
      c.fillStyle = white ? "#fff" : "#4b5466"; c.fillRect(-7, 6, 14, 18); // armour
      c.fillStyle = white ? "#fff" : "#2c3240"; c.fillRect(-6, -2, 12, 9); // helm
      c.fillStyle = e.weak > 0 ? "#e8a070" : "#9fe0d0"; c.fillRect(1, 2, 4, 2); // visor glow
      c.fillStyle = "#1e222c"; c.fillRect(-5, 24, 4, 6); c.fillRect(1, 24, 4, 6);
      if (e.armed) {
        const raise = e.state === "windup" ? -10 : e.state === "strike" ? 6 : 0;
        c.fillStyle = "#6b6258"; c.fillRect(6, -6 + raise, 2, 30);
        c.fillStyle = "#c9c2b4"; c.fillRect(4, -10 + raise, 8, 5);
      }
      if (e.state === "windup") { c.fillStyle = "#d8433a"; c.fillRect(-2, -12, 4, 6); }
      c.restore();
      if (e.weak > 0 && e.armed) { c.fillStyle = "#e8a070"; c.font = "600 9px system-ui"; c.textAlign = "center"; c.fillText("L", x + e.w / 2, y - 12); }
    } else if (e.kind === "wisp") {
      const gl = c.createRadialGradient(x + 7, y + 7, 1, x + 7, y + 7, 14);
      gl.addColorStop(0, white ? "#fff" : "#cff5ea"); gl.addColorStop(1, "rgba(159,224,208,0)");
      c.fillStyle = gl; c.fillRect(x - 8, y - 8, 30, 30);
      c.fillStyle = "#0d0b14"; c.fillRect(x + 4, y + 5, 2, 2); c.fillRect(x + 9, y + 5, 2, 2);
    } else if (!e.dead) regent(c, g, e, x, y, white);
  }

  function regent(c, g, e, x, y, white) {
    const wind = e.state === "windup";
    if (wind) {
      const r = 30 + Math.sin(g.t * 0.5) * 4;
      c.fillStyle = e.phase === 2 ? "rgba(216,67,58,.28)" : "rgba(233,228,212,.2)";
      c.beginPath(); c.arc(x + e.w / 2, y + 30, r + 10, 0, 7); c.fill();
    }
    c.fillStyle = white ? "#fff" : "#2a2238"; // robe
    c.beginPath(); c.moveTo(x, y + e.h); c.lineTo(x + 8, y + 18); c.lineTo(x + e.w - 8, y + 18); c.lineTo(x + e.w, y + e.h); c.fill();
    c.fillStyle = white ? "#fff" : "#d9d2c2"; c.fillRect(x + 12, y + 6, 16, 14); // mask
    c.fillStyle = e.phase === 2 ? "#d8433a" : "#0d0b14"; c.fillRect(x + 15, y + 11, 3, 3); c.fillRect(x + 22, y + 11, 3, 3);
    c.fillStyle = "#c8643c"; for (let i = 0; i < 4; i++) c.fillRect(x + 11 + i * 5, y + 1, 3, 6); // hollow crown
    const by = wind && e.attack !== "charge" ? y - 22 : y + 26; // bell, raised during a windup
    c.fillStyle = "#b08a3c"; c.beginPath(); c.moveTo(x + e.w / 2 - 10, by + 16); c.quadraticCurveTo(x + e.w / 2, by - 6, x + e.w / 2 + 10, by + 16); c.fill();
    if (e.phase === 2) { c.strokeStyle = "#0d0b14"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + e.w / 2, by + 2); c.lineTo(x + e.w / 2 + 3, by + 9); c.lineTo(x + e.w / 2 - 1, by + 15); c.stroke(); }
  }

  NT.draw = (c, g) => {
    c.save();
    if (g.shake > 0) c.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
    sky(c, g); parallax(c, g); world(c, g);
    for (const e of g.enemies) enemy(c, g, e);
    rook(c, g);
    for (const d of g.shots) {
      const x = d.x - g.cam;
      c.fillStyle = !d.hostile ? "#f3ede3" : d.wave ? "rgba(216,178,90,.85)" : "#d8433a";
      if (d.wave) { c.beginPath(); c.arc(x + 7, d.y + 14, 9, Math.PI, 0); c.fill(); } else c.fillRect(x, d.y, d.w, d.h);
    }
    for (const q of g.parts) { c.globalAlpha = Math.min(1, q.life / 20); c.fillStyle = q.color; c.fillRect(q.x - g.cam, q.y, 2, 2); }
    c.globalAlpha = 1;
    c.restore();
    if (g.flash > 0) { c.fillStyle = "rgba(216,67,58," + g.flash * 0.06 + ")"; c.fillRect(0, 0, W, H); }
  };
})();
