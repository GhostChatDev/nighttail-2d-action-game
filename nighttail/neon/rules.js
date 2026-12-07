// Neon training room: deterministic 60Hz rules, independent of the existing castle campaign.
(function (root) {
  'use strict';
  const STEP = 1 / 60, W = 480, H = 270, FLOOR = 220;
  const PLATFORMS = [
    { x: 112, y: 168, w: 76, h: 8 },
    { x: 292, y: 156, w: 80, h: 8 }
  ];
  const MOVES = {
    combo1: { startup: 5, active: 5, recovery: 10, reach: 31, height: 20, damage: 1, knock: 65, cancelAt: 8 },
    combo2: { startup: 6, active: 5, recovery: 11, reach: 36, height: 27, damage: 1, knock: 85, cancelAt: 9 },
    combo3: { startup: 9, active: 6, recovery: 16, reach: 42, height: 24, damage: 2, knock: 150, cancelAt: 15 },
    air: { startup: 5, active: 7, recovery: 12, reach: 34, height: 30, damage: 1, knock: 80, cancelAt: 12 },
    dash: { startup: 4, active: 8, recovery: 12, reach: 38, height: 22, damage: 2, knock: 120, cancelAt: 12 },
    heavy: { startup: 18, active: 7, recovery: 22, reach: 46, height: 30, damage: 3, knock: 180, cancelAt: 25 },
    laser: { startup: 10, active: 5, recovery: 18, reach: 400, height: 8, damage: 1, knock: 45, cancelAt: 16 }
  };
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function input() { return { left: false, right: false, jumpHeld: false, buffer: {} }; }
  function press(i, key) { i.buffer[key] = 7; }
  function consume(i, key) { if (i.buffer[key] > 0) { delete i.buffer[key]; return true; } return false; }
  function player() {
    return {
      x: 55, y: FLOOR - 30, px: 55, py: FLOOR - 30, w: 18, h: 30, vx: 0, vy: 0, face: 1,
      ground: true, coyote: 6, jumps: 0, dash: 0, dashCooldown: 0, airDash: false,
      hp: 5, maxHp: 5, inv: 0, attack: null, combo: 0, comboTimer: 0, serial: 0,
      anim: 'idle', animTick: 0, turnTimer: 0, runTicks: 0, stopTimer: 0, landTimer: 0,
      headband: [
        { x: 55, y: FLOOR - 24 },
        { x: 49, y: FLOOR - 23 },
        { x: 43, y: FLOOR - 22 }
      ]
    };
  }
  function enemy(kind) {
    return kind === 'guard'
      ? { kind, x: 300, y: FLOOR - 32, px: 300, py: FLOOR - 32, w: 20, h: 32, hp: 6, maxHp: 6, state: 'approach', timer: 0, face: -1, vx: 0, vy: 0, lastHit: 0, flash: 0 }
      : { kind, x: 345, y: FLOOR - 52, px: 345, py: FLOOR - 52, w: 26, h: 20, hp: 5, maxHp: 5, state: 'hover', timer: 60, face: -1, vx: 0, vy: 0, lastHit: 0, flash: 0, beamX: 0 };
  }
  function create(checkpoint) {
    const wave = checkpoint === 1 ? 1 : 0;
    return {
      mode: 'play', wave, checkpoint: wave, player: player(),
      foe: enemy(wave ? 'drone' : 'guard'),
      tick: 0, freeze: 0, trauma: 0, events: [], deaths: 0
    };
  }
  function retry(g) {
    const fresh = create(g.checkpoint); fresh.deaths = g.deaths;
    Object.assign(g, fresh);
  }
  function next(g) {
    if (g.mode !== 'clear' || g.wave !== 0) return;
    const deaths = g.deaths; Object.assign(g, create(1)); g.deaths = deaths; g.events.push('checkpoint');
  }
  function phase(p) {
    if (!p.attack) return 'idle';
    const m = MOVES[p.attack.name], t = p.attack.frame;
    return t < m.startup ? 'startup' : t < m.startup + m.active ? 'active' : 'recovery';
  }
  function attackBox(p) {
    if (!p.attack || phase(p) !== 'active') return null;
    const m = MOVES[p.attack.name], dir = p.attack.dir || p.face;
    return {
      x: dir > 0 ? p.x + p.w : p.x - m.reach,
      y: p.y + (p.h - m.height) / 2,
      w: m.reach,
      h: m.height
    };
  }
  function begin(p, name, g, dir) {
    if (dir) p.face = dir;
    p.attack = { name, frame: 0, id: ++p.serial, dir: p.face };
    p.anim = name;
    p.animTick = 0;
    g.events.push(name === 'laser' ? 'laser' : 'attack');
  }
  function damagePlayer(g) {
    const p = g.player;
    if (g.mode !== 'play' || p.inv > 0 || p.dash > 0) return false;
    p.hp--; p.inv = 60; p.vy = -160; p.vx = -p.face * 100;
    p.attack = null; p.anim = 'hurt'; p.animTick = 0;
    g.freeze = 3; g.trauma = Math.min(1, (g.trauma || 0) + 0.45);
    g.events.push('hurt');
    if (p.hp <= 0) { p.hp = 0; g.mode = 'dead'; p.anim = 'defeat'; g.deaths++; }
    return true;
  }
  function updateHeadband(p) {
    if (!p.headband || !p.headband.length) return;
    const anchorX = p.x + (p.face > 0 ? 4 : p.w - 4);
    const anchorY = p.y + 6;
    p.headband[0].x = anchorX;
    p.headband[0].y = anchorY;
    for (let k = 1; k < p.headband.length; k++) {
      const prev = p.headband[k - 1], cur = p.headband[k];
      const targetX = prev.x - p.face * 5 - p.vx * 0.018;
      const targetY = prev.y + 1 + Math.sin((p.animTick + k * 5) * 0.25) * 1.2 - p.vy * 0.01;
      cur.x += (targetX - cur.x) * 0.45;
      cur.y += (targetY - cur.y) * 0.45;
    }
  }
  function deriveAnim(p, dir) {
    if (p.hp <= 0) return 'defeat';
    if (p.inv > 46) return 'hurt';
    if (p.attack) return p.attack.name;
    if (p.dash > 0) return p.ground ? 'dash' : 'airDash';
    if (!p.ground) return p.vy < 0 ? 'jump' : 'fall';
    if (p.landTimer > 0) return 'land';
    if (p.turnTimer > 0) return 'turn';
    if (dir !== 0) return p.runTicks < 5 ? 'runStart' : 'runLoop';
    if (p.stopTimer > 0) return 'runStop';
    return 'idle';
  }
  function updatePlayer(g, i) {
    const p = g.player, dir = Number(i.right) - Number(i.left);
    if (p.inv) p.inv--;
    if (p.dashCooldown) p.dashCooldown--;
    if (p.comboTimer) p.comboTimer--;
    if (p.turnTimer) p.turnTimer--;
    if (p.stopTimer) p.stopTimer--;
    if (p.landTimer) p.landTimer--;
    if (p.ground) { p.coyote = 6; p.jumps = 0; p.airDash = false; } else if (p.coyote) p.coyote--;
    if (i.buffer.jump > 0 && (p.ground || p.coyote || p.jumps < 2)) {
      consume(i, 'jump');
      p.vy = p.jumps ? -290 : -320;
      p.jumps = p.ground || p.coyote ? 1 : 2;
      p.ground = false; p.coyote = 0; p.landTimer = 0;
      g.events.push('jump');
    }
    if (i.buffer.dash > 0 && !p.dashCooldown && (p.ground || !p.airDash)) {
      consume(i, 'dash');
      if (dir) p.face = dir;
      p.dash = 10; p.dashCooldown = 28;
      if (!p.ground) p.airDash = true;
      g.events.push('dash');
    }
    if (p.dash) {
      p.dash--; p.vx = p.face * 300; p.vy = 0;
    } else {
      const prevRun = Math.abs(p.vx) > 25;
      if (dir && dir !== p.face && !p.attack && p.ground) p.turnTimer = 4;
      if (dir && !p.attack) p.face = dir;
      if (dir) p.runTicks++; else { if (prevRun && p.ground) p.stopTimer = 5; p.runTicks = 0; }
      p.vx += (dir * 135 - p.vx) * 0.3;
      p.vy = Math.min(440, p.vy + 1000 * STEP);
      if (!i.jumpHeld && p.vy < -120) p.vy += 20;
    }
    if (!p.attack) {
      if (consume(i, 'heavy')) { p.combo = 0; begin(p, 'heavy', g, dir); }
      else if (consume(i, 'laser')) { p.combo = 0; begin(p, 'laser', g, dir); }
      else if (consume(i, 'attack')) {
        if (p.dash) { p.combo = 0; begin(p, 'dash', g, dir); }
        else if (!p.ground) { p.combo = 0; begin(p, 'air', g, dir); }
        else { p.combo = p.comboTimer ? p.combo % 3 + 1 : 1; p.comboTimer = 50; begin(p, 'combo' + p.combo, g, dir); }
      }
    }
    p.px = p.x; p.py = p.y;
    p.x = clamp(p.x + p.vx * STEP, 0, W - p.w);
    p.y += p.vy * STEP;
    let landed = false;
    if (p.y >= FLOOR - p.h) {
      if (!p.ground && p.vy > 150) { g.events.push('land'); p.landTimer = 5; }
      p.y = FLOOR - p.h; p.vy = 0; landed = true;
    } else if (p.vy >= 0) {
      for (let k = 0; k < PLATFORMS.length; k++) {
        const pl = PLATFORMS[k];
        if (p.x + p.w > pl.x + 2 && p.x < pl.x + pl.w - 2 && p.py + p.h <= pl.y + 2 && p.y + p.h >= pl.y) {
          if (!p.ground && p.vy > 150) { g.events.push('land'); p.landTimer = 5; }
          p.y = pl.y - p.h; p.vy = 0; landed = true; break;
        }
      }
    }
    p.ground = landed;
    if (p.attack) {
      const box = attackBox(p), f = g.foe, move = MOVES[p.attack.name];
      if (box && f.hp > 0 && f.lastHit !== p.attack.id && overlap(box, f)) {
        f.lastHit = p.attack.id; f.hp -= move.damage; f.flash = 8;
        f.vx = p.face * move.knock;
        g.freeze = move.damage >= 2 ? 4 : 2;
        g.trauma = Math.min(1, (g.trauma || 0) + (move.damage >= 2 ? 0.35 : 0.2));
        g.events.push('hit');
        if (f.hp <= 0) { f.hp = 0; f.vy = -120; g.mode = g.wave ? 'win' : 'clear'; g.events.push('down'); }
      }
      p.attack.frame++;
      if (p.attack.frame >= move.startup + move.active + move.recovery) p.attack = null;
    }
    p.anim = deriveAnim(p, dir);
    p.animTick++;
    updateHeadband(p);
  }
  function updateEnemy(g) {
    const f = g.foe, p = g.player;
    f.px = f.x; f.py = f.y;
    if (f.flash) f.flash--;
    f.x = clamp(f.x + f.vx * STEP, 20, W - f.w - 20); f.vx *= 0.85;
    if (f.timer > 0) f.timer--;
    if (f.kind === 'guard') {
      if (f.state === 'approach') {
        f.face = p.x < f.x ? -1 : 1;
        if (Math.abs(p.x - f.x) < 46 && Math.abs(p.y - f.y) < 40) { f.state = 'windup'; f.timer = 30; }
        else if (Math.abs(p.x - f.x) < 240) f.x = clamp(f.x + f.face * 38 * STEP, 20, W - f.w - 20);
      } else if (f.state === 'windup' && !f.timer) { f.state = 'strike'; f.timer = 8; g.events.push('enemy'); }
      else if (f.state === 'strike') {
        const box = { x: f.face < 0 ? f.x - 28 : f.x + f.w, y: f.y + 4, w: 28, h: 22 };
        if (overlap(box, p)) damagePlayer(g);
        if (!f.timer) { f.state = 'recover'; f.timer = 35; }
      } else if (f.state === 'recover' && !f.timer) f.state = 'approach';
    } else {
      if (f.state === 'hover' && !f.timer && Math.abs(f.x - p.x) < 300) { f.beamX = clamp(p.x + p.w / 2, 12, W - 12); f.state = 'charge'; f.timer = 36; }
      else if (f.state === 'charge' && !f.timer) { f.state = 'fire'; f.timer = 12; g.events.push('enemy'); }
      else if (f.state === 'fire') {
        if (overlap({ x: f.beamX - 7, y: 0, w: 14, h: FLOOR }, p)) damagePlayer(g);
        if (!f.timer) { f.state = 'recover'; f.timer = 45; }
      } else if (f.state === 'recover' && !f.timer) { f.state = 'hover'; f.timer = 35; }
    }
  }
  function enemyAttackBox(f) {
    if (!f || f.hp <= 0) return null;
    if (f.kind === 'guard' && f.state === 'strike') return { x: f.face < 0 ? f.x - 28 : f.x + f.w, y: f.y + 4, w: 28, h: 22 };
    if (f.kind === 'drone' && f.state === 'fire') return { x: f.beamX - 7, y: 0, w: 14, h: FLOOR };
    return null;
  }
  function step(g, i) {
    if (g.mode !== 'play') return;
    g.tick++;
    if (g.trauma > 0) g.trauma = Math.max(0, g.trauma - 0.03);
    if (g.freeze > 0) { g.freeze--; return; }
    updatePlayer(g, i);
    if (g.mode === 'play') updateEnemy(g);
    for (const key of Object.keys(i.buffer)) if (--i.buffer[key] <= 0) delete i.buffer[key];
  }
  const api = { STEP, W, H, FLOOR, PLATFORMS, MOVES, input, press, create, retry, next, phase, attackBox, enemyAttackBox, damagePlayer, step };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NeonRules = api;
})(typeof window === 'undefined' ? globalThis : window);
