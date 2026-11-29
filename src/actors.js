// Rook, the guards, the lantern wisps and the Bell Regent. One update = one fixed step (1/60 s).
window.NT = window.NT || {};
(function () {
  const GRAV = 0.42, MAXFALL = 7.5, RUN = 2.1, JUMP = 7.6, DASH = 5.6;
  const hitbox = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  NT.hitbox = hitbox;

  function moveBody(o, solids) {
    o.x += o.vx;
    for (const s of solids) if (hitbox(o, s)) { o.x = o.vx > 0 ? s.x - o.w : s.x + s.w; o.vx = 0; }
    o.y += o.vy; o.onGround = false;
    for (const s of solids) if (hitbox(o, s)) {
      if (o.vy > 0) { o.y = s.y - o.h; o.onGround = true; } else o.y = s.y + s.h;
      o.vy = 0;
    }
  }

  NT.makePlayer = (x, y) => ({ kind: "rook", x, y, w: 14, h: 26, vx: 0, vy: 0, face: 1, onGround: false,
    hp: 8, maxHp: 8, inv: 0, dashT: 0, dashCd: 0, atkT: 0, airAtk: false, dartCd: 0, coyote: 0, jumpBuf: 0,
    weapon: null, anim: 0, hitIds: new Set() });

  NT.makeEnemy = (d) => {
    if (d.type === "guard") return { kind: "guard", x: d.x, y: NT.FLOOR - 30, w: 16, h: 30, vx: 0, vy: 0, face: -1,
      hp: 3, hits: 0, weak: 0, armed: true, state: "walk", t: 0, flash: 0, dead: false, id: Math.random() };
    if (d.type === "wisp") return { kind: "wisp", x: d.x, y: d.y, baseY: d.y, w: 14, h: 14, vx: 0, vy: 0, hp: 1,
      t: Math.random() * 6, flash: 0, dead: false, id: Math.random() };
    return { kind: "regent", x: d.x, y: NT.FLOOR - 64, w: 40, h: 64, vx: 0, vy: 0, face: -1, hp: 24, maxHp: 24,
      phase: 1, state: "idle", t: 90, attack: null, windups: 0, flash: 0, dead: false, id: Math.random() };
  };

  NT.hurtPlayer = (g, n, fromX) => {
    const p = g.player;
    if (p.inv > 0 || g.mode !== "play" || g.testGod) return;
    p.hp = Math.max(0, p.hp - n); p.inv = 60; p.vx = p.x < fromX ? -3 : 3; p.vy = -4;
    g.shake = 6; g.flash = 4; NT.audio.play("hurt"); NT.burst(g, p.x + 7, p.y + 12, "#c8643c", 8);
    if (p.hp <= 0) g.onDefeat();
  };

  NT.hitEnemy = (g, e, n) => {
    if (e.dead || e.flash > 0) return false;
    e.hp -= n; e.flash = 10; g.shake = Math.max(g.shake, 2); NT.audio.play("hit");
    NT.burst(g, e.x + e.w / 2, e.y + e.h / 2, e.kind === "wisp" ? "#9fe0d0" : "#f3ede3", 6);
    if (e.kind === "guard") {
      e.hits++; e.vx = g.player.x < e.x ? 2 : -2; e.state = "stagger"; e.t = 20;
      if (e.hits >= 2 && e.armed && e.hp > 0) { e.weak = 240; g.toast("Guard weakened: press L (Steal) to take its weapon"); }
    }
    if (e.kind === "regent" && e.phase === 1 && e.hp <= e.maxHp / 2) {
      e.phase = 2; e.state = "idle"; e.t = 50; g.shake = 10; NT.audio.play("bell");
      g.toast("The Regent cracks the bell: phase two");
    }
    if (e.hp <= 0) {
      e.dead = true; NT.burst(g, e.x + e.w / 2, e.y + e.h / 2, "#e9e4d4", 16);
      if (e.kind === "regent") g.onBossDown();
    }
    return true;
  };

  NT.trySteal = (g) => {
    const p = g.player;
    for (const e of g.enemies) {
      if (e.dead || e.kind !== "guard" || e.weak <= 0 || !e.armed) continue;
      if (Math.abs(e.x + e.w / 2 - (p.x + p.w / 2)) < 44 && Math.abs(e.y - p.y) < 40) {
        e.armed = false; e.weak = 0; e.dead = true; p.weapon = "Halberd"; g.stolen++;
        NT.audio.play("steal"); NT.burst(g, e.x + 8, e.y + 10, "#c8643c", 12);
        g.toast("Stolen: Halberd. Your blade reaches further and hits harder.");
        return true;
      }
    }
    g.toast("Nothing to steal: hit a guard twice first");
    return false;
  };

  NT.updatePlayer = (g) => {
    const p = g.player, k = g.input, s = g.solids;
    p.anim++;
    if (p.inv > 0) p.inv--;
    if (p.dashCd > 0) p.dashCd--;
    if (p.dartCd > 0) p.dartCd--;
    if (k.tap.jump) p.jumpBuf = 8; else if (p.jumpBuf > 0) p.jumpBuf--;
    p.coyote = p.onGround ? 6 : Math.max(0, p.coyote - 1);
    if (k.tap.dash && p.dashCd === 0) {
      p.dashT = 10; p.dashCd = 45; p.vy = 0; NT.audio.play("dash"); g.dashes++;
      NT.burst(g, p.x + 7, p.y + 20, "#6b6258", 5);
    }
    if (p.dashT > 0) { p.dashT--; p.vx = p.face * DASH; p.vy = 0; }
    else {
      const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      if (dir) p.face = dir;
      const target = dir * RUN;
      p.vx += (target - p.vx) * (p.onGround ? 0.35 : 0.18);
      if (Math.abs(p.vx) < 0.05) p.vx = 0;
      if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = -JUMP; p.jumpBuf = 0; p.coyote = 0; NT.audio.play("jump"); g.jumps++; }
      if (!k.jump && p.vy < -2.5) p.vy = -2.5; // short hop when jump is released early
      p.vy = Math.min(MAXFALL, p.vy + GRAV);
    }
    moveBody(p, s);
    if (p.x < 0) p.x = 0;
    if (p.x > g.area.width - p.w) p.x = g.area.width - p.w;
    if (p.y > 300) { NT.hurtPlayer(g, 2, p.x); if (g.mode === "play") { p.x = g.lastSafe.x; p.y = g.lastSafe.y; p.vx = p.vy = 0; } }
    else if (p.onGround) g.lastSafe = { x: p.x, y: p.y };
    // Blade: ground slash in front, air slash a wider arc.
    if (k.tap.attack && p.atkT === 0) { p.atkT = 18; p.airAtk = !p.onGround; p.hitIds.clear(); NT.audio.play("slash"); g.swings++; }
    if (p.atkT > 0) {
      p.atkT--;
      if (p.atkT > 6 && p.atkT < 16) {
        const reach = p.weapon ? 34 : 24;
        const box = p.airAtk ? { x: p.face > 0 ? p.x - 4 : p.x - reach + 4, y: p.y - 6, w: reach + 14, h: 40 }
          : { x: p.face > 0 ? p.x + p.w : p.x - reach, y: p.y + 2, w: reach, h: 20 };
        for (const e of g.enemies) if (!e.dead && !p.hitIds.has(e.id) && hitbox(box, e)) {
          if (NT.hitEnemy(g, e, p.weapon ? 2 : 1)) p.hitIds.add(e.id);
        }
      }
    }
    if (k.tap.dart && p.dartCd === 0 && g.shots.filter((d) => !d.hostile).length < 3) {
      p.dartCd = 18; NT.audio.play("dart");
      g.shots.push({ x: p.x + (p.face > 0 ? p.w : -8), y: p.y + 10, w: 8, h: 3, vx: p.face * 6, vy: 0, life: 70, hostile: false });
    }
    if (k.tap.steal) NT.trySteal(g);
  };

  function updateGuard(g, e) {
    const p = g.player;
    if (e.flash > 0) e.flash--;
    if (e.weak > 0) { e.weak--; if (e.weak === 0 && e.hp > 0) e.hits = 0; }
    e.t--;
    const dx = p.x - e.x;
    if (e.state === "stagger") { e.vx *= 0.85; if (e.t <= 0) e.state = "walk"; }
    else if (e.state === "walk") {
      e.vx = e.weak > 0 ? 0 : Math.sign(dx) * 0.7; e.face = Math.sign(dx) || e.face;
      if (Math.abs(dx) > 260) e.vx = 0;
      if (Math.abs(dx) < 40 && Math.abs(p.y - e.y) < 30 && e.weak <= 0 && e.t <= 0) { e.state = "windup"; e.t = 30; e.vx = 0; }
    } else if (e.state === "windup") { if (e.t <= 0) { e.state = "strike"; e.t = 12; } }
    else if (e.state === "strike") {
      const box = { x: e.face > 0 ? e.x + e.w : e.x - 22, y: e.y + 4, w: 22, h: 20 };
      if (hitbox(box, p)) NT.hurtPlayer(g, 1, e.x);
      if (e.t <= 0) { e.state = "walk"; e.t = 50; }
    }
    e.vy = Math.min(MAXFALL, e.vy + GRAV);
    const ox = e.x;
    moveBody(e, g.solids);
    // Guards don't walk off ledges.
    const ahead = { x: e.x + (e.vx > 0 ? e.w : -2), y: e.y + e.h + 2, w: 2, h: 4 };
    if (e.onGround && !g.solids.some((s) => hitbox(ahead, s))) e.x = ox;
    if (e.state !== "strike" && hitbox(e, p) && e.weak <= 0) NT.hurtPlayer(g, 1, e.x);
  }

  function updateWisp(g, e) {
    const p = g.player;
    if (e.flash > 0) e.flash--;
    e.t += 0.04;
    const dx = p.x - e.x;
    if (Math.abs(dx) < 200) e.x += Math.sign(dx) * 0.5;
    e.y = e.baseY + Math.sin(e.t * 2) * 18;
    if (hitbox(e, p)) NT.hurtPlayer(g, 1, e.x);
  }

  // The Bell Regent: every attack has a visible windup (glow, raised bell, a cue word) before it lands.
  function updateRegent(g, e) {
    const p = g.player;
    if (e.flash > 0) e.flash--;
    e.face = p.x < e.x ? -1 : 1;
    e.t--;
    const fast = e.phase === 2;
    if (e.state === "idle" && e.t <= 0) {
      const pool = fast ? ["slam", "toll", "charge"] : ["slam", "toll"];
      e.attack = pool[Math.floor(g.rand() * pool.length)];
      e.state = "windup"; e.t = fast ? 40 : 55; e.windups++; NT.audio.play("windup");
    } else if (e.state === "windup") {
      if (e.t <= 0) {
        e.state = "act";
        if (e.attack === "slam") {
          e.t = 20; g.shake = 8; NT.audio.play("bell");
          for (const dir of [-1, 1]) g.shots.push({ x: e.x + e.w / 2, y: NT.FLOOR - 14, w: 14, h: 14, vx: dir * (fast ? 3.6 : 2.8), vy: 0, life: 140, hostile: true, wave: true });
        } else if (e.attack === "toll") {
          e.t = 30; NT.audio.play("bell");
          const n = fast ? 5 : 3;
          for (let i = 0; i < n; i++) g.shots.push({ x: 30 + g.rand() * 420, y: -10 - i * 30, w: 10, h: 12, vx: 0, vy: 2.2, life: 200, hostile: true, shard: true });
        } else { e.t = 40; e.vx = e.face * 4.2; }
      }
    } else if (e.state === "act") {
      if (e.attack === "charge") { e.x += e.vx; if (e.x < 10 || e.x > 430) { e.vx = 0; e.x = Math.max(10, Math.min(430, e.x)); } }
      if (e.t <= 0) { e.state = "idle"; e.vx = 0; e.t = fast ? 45 : 70; }
    }
    if (hitbox(e, p)) NT.hurtPlayer(g, e.state === "act" && e.attack === "charge" ? 2 : 1, e.x + e.w / 2);
  }

  NT.updateWorld = (g) => {
    for (const e of g.enemies) {
      if (e.dead) continue;
      if (e.kind === "guard") updateGuard(g, e);
      else if (e.kind === "wisp") updateWisp(g, e);
      else updateRegent(g, e);
    }
    for (let i = g.shots.length - 1; i >= 0; i--) {
      const d = g.shots[i];
      if (!d) continue;
      d.x += d.vx; d.y += d.vy; d.life--;
      let gone = d.life <= 0;
      if (d.shard && d.y > NT.FLOOR - d.h) gone = true;
      if (!d.hostile && !gone) {
        for (const e of g.enemies) if (!e.dead && hitbox(d, e)) { NT.hitEnemy(g, e, 1); gone = true; break; }
        if (!gone && g.solids.some((s) => hitbox(d, s))) gone = true;
      } else if (d.hostile && !gone && hitbox(d, g.player)) { NT.hurtPlayer(g, 1, d.x); gone = true; }
      if (gone) g.shots.splice(i, 1);
    }
    g.enemies = g.enemies.filter((e) => !e.dead || e.kind === "regent");
    for (let i = g.parts.length - 1; i >= 0; i--) {
      const q = g.parts[i];
      q.x += q.vx; q.y += q.vy; q.vy += 0.15; q.life--;
      if (q.life <= 0) g.parts.splice(i, 1);
    }
  };

  NT.burst = (g, x, y, color, n) => {
    if (g.parts.length > 160) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2;
      g.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 20 + Math.random() * 15, color });
    }
  };
})();
