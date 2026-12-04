// Nighttail: The Hollow Crown — game rules. Pure logic, no drawing. Runs in the browser (window.NT) and in Node (tests).
(function (root) {
  'use strict';
  const STEP = 1 / 60, GROUND = 230, VIEW_W = 480, VIEW_H = 270;
  const GRAV = 1000, RUN = 130, JUMP = 330, DASH = 300, BUF = 7;
  const seg = (x, w) => [x, GROUND, w, 120];
  const block = (x, top, w, h) => [x, top, w, h];
  const AREAS = [
    { name: 'Silent Causeway', width: 1500, exit: 1460,
      solids: [seg(0, 520), seg(580, 400), seg(1040, 460), block(300, 186, 70, 12), block(760, 180, 80, 12)],
      foes: [['spear', 420], ['spear', 860], ['bow', 1250]] },
    { name: 'Ashen Cloister', width: 1700, exit: 1660,
      solids: [seg(0, 460), seg(520, 380), block(640, 192, 32, 38), seg(960, 340), seg(1360, 340),
        block(1080, 180, 90, 12), block(1290, 196, 40, 12), block(1480, 192, 32, 38)],
      foes: [['spear', 360], ['bow', 760], ['spear', 860], ['bow', 1180], ['spear', 1580]] },
    { name: 'Drowned Belfry', width: 1750, arena: 1270,
      solids: [seg(0, 400), block(460, 200, 60, 12), seg(580, 300), block(940, 196, 60, 12), seg(1060, 690)],
      foes: [['bow', 330], ['spear', 700], ['bow', 840], ['spear', 1150]] }
  ];
  // Story 2: Neon Relay. Same rules; 'spear' = baton enforcer, 'bow' = pulse drone.
  const AREAS2 = [
    { name: 'Rain Market', width: 1550, exit: 1510,
      solids: [seg(0, 560), seg(620, 380), seg(1060, 490), block(340, 184, 80, 12), block(820, 182, 80, 12)],
      foes: [['spear', 440], ['bow', 900], ['spear', 1200]] },
    { name: 'Glass Overpass', width: 1700, exit: 1660,
      solids: [seg(0, 480), seg(540, 360), block(660, 192, 32, 38), seg(960, 360), seg(1380, 320),
        block(1100, 182, 90, 12), block(1500, 192, 32, 38)],
      foes: [['bow', 380], ['spear', 820], ['bow', 1150], ['spear', 1260], ['spear', 1600]] },
    { name: 'Relay Tower', width: 1750, arena: 1270,
      solids: [seg(0, 420), block(480, 200, 60, 12), seg(600, 300), block(960, 196, 60, 12), seg(1080, 670)],
      foes: [['spear', 340], ['bow', 760], ['spear', 1160]] }
  ];
  // Story 0: Dawn Caravan, the prologue (the repository's first game). Same rules, shorter areas.
  const AREAS0 = [
    { name: 'Prism Hollow', width: 1300, exit: 1260,
      solids: [seg(0, 600), seg(660, 640), block(380, 186, 80, 12)],
      foes: [['spear', 480], ['bow', 1000]] },
    { name: 'Scrap Canopy', width: 1450, exit: 1410,
      solids: [seg(0, 500), seg(560, 400), seg(1020, 430), block(780, 184, 80, 12)],
      foes: [['spear', 400], ['bow', 820], ['spear', 1200]] },
    { name: 'Dawn Engine', width: 1600, arena: 1150,
      solids: [seg(0, 420), block(480, 198, 60, 12), seg(600, 1000)],
      foes: [['bow', 320], ['spear', 800]] }
  ];
  const STORIES = { 0: { areas: AREAS0, boss: 'THE CLOSED SUN' }, 1: { areas: AREAS, boss: 'THE BELL REGENT' }, 2: { areas: AREAS2, boss: 'THE RELAY WARDEN' } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function makePools(g) {
    g.shots = []; g.parts = [];
    for (let i = 0; i < 48; i++) g.shots.push({ on: false, x: 0, y: 0, w: 8, h: 4, vx: 0, vy: 0, grav: 0, hostile: false, dmg: 1, kind: 'dart', life: 0, pierce: false, hitId: -1 });
    for (let i = 0; i < 160; i++) g.parts.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#fff', size: 2 });
  }
  function rnd(g) { g.seed = (g.seed * 1664525 + 1013904223) >>> 0; return g.seed / 4294967296; }
  function emit(g, x, y, color, n, speed) {
    for (const q of g.parts) {
      if (n <= 0) break;
      if (q.on) continue;
      const a = rnd(g) * 6.283, v = speed * (0.4 + rnd(g) * 0.6);
      q.on = true; q.x = x; q.y = y; q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v - 30;
      q.life = q.max = 0.25 + rnd(g) * 0.25; q.color = color; q.size = 1.5 + rnd(g) * 2; n--;
    }
  }
  function fire(g, x, y, vx, vy, hostile, dmg, kind, opts) {
    for (const s of g.shots) {
      if (s.on) continue;
      s.on = true; s.x = x; s.y = y; s.vx = vx; s.vy = vy; s.hostile = hostile; s.dmg = dmg; s.kind = kind;
      s.w = kind === 'bell' ? 12 : kind === 'wave' ? 18 : 10; s.h = kind === 'bell' ? 12 : kind === 'wave' ? 12 : 4;
      s.grav = kind === 'bell' ? 600 : 0; s.life = 2.5; s.pierce = !!(opts && opts.pierce); s.hitId = -1;
      return s;
    }
    return null;
  }
  // Difficulty: foe hp/speed/sight, wind-up time, player health, boss hp multiplier, spikes per area (grows each area).
  const DIFFS = {
    normal: { foeHp: 1, speed: 1, sight: 1, wind: 1, hp: 5, boss: 1, traps: 0, trapGrow: 0 },
    hard: { foeHp: 2, speed: 1.4, sight: 1.6, wind: 0.6, hp: 3, boss: 2.5, traps: 3, trapGrow: 2 },
    nightmare: { foeHp: 3, speed: 1.8, sight: 2.5, wind: 0.4, hp: 1, boss: 5, traps: 5, trapGrow: 4 }
  };
  function makeTraps(g, i) {
    const D = DIFFS[g.diff], n = D.traps + D.trapGrow * i, A = g.areas[i], out = [];
    if (!n) return out;
    const floors = A.solids.filter(s => s[1] === GROUND), end = A.arena || A.exit || A.width;
    for (let k = 0; k < n; k++) {
      const s = floors[k % floors.length], lo = Math.max(s[0] + 30, 140), hi = Math.min(s[0] + s[2] - 50, end - 60);
      if (hi <= lo) continue;
      const x = Math.round(lo + rnd(g) * (hi - lo));
      if (!out.some(t => Math.abs(t.x - x) < 40)) out.push({ x, y: GROUND - 8, w: 22, h: 8 });
    }
    return out;
  }
  function create(moon, seed, story, diff) {
    const st = story === 2 ? 2 : story === 0 ? 0 : 1;
    const g = { story: st, diff: Object.prototype.hasOwnProperty.call(DIFFS, diff) ? diff : 'normal', areas: STORIES[st].areas, moon: moon === 'blood' ? 'blood' : 'pale', mode: 'play', area: 0, seed: seed >>> 0 || 7, events: [],
      stats: { time: 0, kills: 0, freed: 0, steals: 0, deaths: 0 }, trauma: 0, freeze: 0, cam: 0, pcam: 0, tick: 0 };
    makePools(g); loadArea(g, 0); return g;
  }
  function makeFoe(g, kind, x) {
    const hp = Math.round((g.moon === 'blood' ? 6 : 4) * DIFFS[g.diff].foeHp);
    return { kind, x, y: GROUND - 30, px: x, py: GROUND - 30, w: 18, h: 30, vx: 0, face: -1, hp, max: hp, state: 'walk', t: 0, dead: false, lastHit: -1, flash: 0, armed: true };
  }
  function loadArea(g, i) {
    const A = g.areas[i];
    g.area = i; g.mode = 'play'; g.locked = false; g.boss = null; g.endT = 0;
    g.solids = A.solids.map(s => ({ x: s[0], y: s[1], w: s[2], h: s[3] }));
    g.foes = A.foes.map(f => makeFoe(g, f[0], f[1])); g.traps = makeTraps(g, i);
    for (const s of g.shots) s.on = false;
    for (const q of g.parts) q.on = false;
    g.p = { x: 40, y: GROUND - 28, px: 40, py: GROUND - 28, w: 16, h: 28, vx: 0, vy: 0, face: 1, ground: false, coyote: 0, jumps: 0,
      dash: 0, dashCD: 0, airDash: false, atk: 0, atkId: 0, dartCD: 0, ammo: 8, ammoT: 0, hp: DIFFS[g.diff].hp, maxHp: DIFFS[g.diff].hp, inv: 0,
      weapon: null, weaponT: 0, safeX: 40, squash: 0, landT: 0 };
    g.cam = g.pcam = 0;
  }
  function moveBody(g, b, dt) {
    b.x += b.vx * dt;
    for (const s of g.solids) if (overlap(b, s)) { if (b.vx > 0) b.x = s.x - b.w; else if (b.vx < 0) b.x = s.x + s.w; b.vx = 0; }
    const wasGround = b.ground; b.ground = false; b.y += b.vy * dt;
    for (const s of g.solids) if (overlap(b, s)) {
      if (b.vy > 0) { b.y = s.y - b.h; b.ground = true; b.under = s; } else if (b.vy < 0) b.y = s.y + s.h;
      b.vy = 0;
    }
    return wasGround;
  }
  function hurtPlayer(g, dmg) {
    const p = g.p;
    if (g.mode !== 'play' || p.inv > 0 || p.dash > 0) return false;
    p.hp -= dmg; p.inv = 1; p.hurtT = 0.25; p.vx = -p.face * 120; p.vy = -160; g.trauma = Math.min(1, g.trauma + 0.5); g.freeze = 3;
    emit(g, p.x + 8, p.y + 14, '#ff91ac', 10, 140); g.events.push('hurt');
    if (p.hp <= 0) { p.hp = 0; g.mode = 'dead'; g.stats.deaths++; g.events.push('dead'); }
    return true;
  }
  function weakened(f) { return !f.dead && f.hp > 0 && f.hp <= Math.ceil(f.max / 3); }
  function damageFoe(g, f, dmg) {
    f.hp -= dmg; f.flash = 0.12; g.freeze = Math.max(g.freeze, 2); g.trauma = Math.min(1, g.trauma + 0.15);
    emit(g, f.x + 9, f.y + 12, '#6ff2ff', 6, 120); g.events.push('hit');
    if (f.hp <= 0) { f.dead = true; g.stats.kills++; emit(g, f.x + 9, f.y + 15, '#c4b9da', 14, 160); g.events.push('down'); }
  }
  function damageBoss(g, dmg) {
    const b = g.boss;
    if (!b || b.dead) return;
    b.hp -= dmg; b.flash = 0.12; g.freeze = Math.max(g.freeze, 3); g.trauma = Math.min(1, g.trauma + 0.2);
    emit(g, b.x + 22, b.y + 24, '#6ff2ff', 8, 150); g.events.push('hit');
    if (b.hp <= b.max / 2 && b.phase === 1) { b.phase = 2; g.events.push('phase'); }
    if (b.hp <= 0) { b.hp = 0; b.dead = true; g.endT = 1.6; g.trauma = 1; emit(g, b.x + 22, b.y + 30, '#f2efff', 40, 220); g.events.push('bossdown'); }
  }
  // 3-hit combo: cut, rising cut, then a wide finisher with more reach.
  function swordBox(p) {
    const reach = (p.weapon === 'spear' ? 46 : 30) + (p.combo === 2 ? 10 : 0);
    const top = p.combo === 1 ? p.y - 6 : p.y + 2, h = p.combo === 1 ? 32 : 24;
    return { x: p.face > 0 ? p.x + p.w - 2 : p.x - reach + 2, y: top, w: reach, h };
  }
  function trySteal(g) {
    const p = g.p;
    for (const f of g.foes) {
      if (!weakened(f) || Math.abs(f.x + 9 - (p.x + 8)) > 40 || Math.abs(f.y - p.y) > 30) continue;
      f.dead = true; f.armed = false; g.stats.freed++; g.stats.steals++;
      p.weapon = f.kind; p.weaponT = 12; emit(g, f.x + 9, f.y + 10, '#9befc1', 18, 140); g.events.push('steal');
      return true;
    }
    return false;
  }
  root.NT_parts = { DIFFS, STEP, GROUND, VIEW_W, VIEW_H, GRAV, RUN, JUMP, DASH, BUF, AREAS, AREAS0, AREAS2, STORIES, clamp, overlap, rnd, emit, fire, create, loadArea, moveBody, hurtPlayer, weakened, damageFoe, damageBoss, swordBox, trySteal };
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
  'use strict';
  const N = root.NT_parts;
  const { DIFFS, STEP, GROUND, VIEW_W, VIEW_H, GRAV, RUN, JUMP, DASH, AREAS, clamp, overlap, rnd, emit, fire, create, loadArea, moveBody, hurtPlayer, weakened, damageFoe, damageBoss, swordBox, trySteal } = N;
  const take = (inp, k) => { if (inp.buf[k] > 0) { inp.buf[k] = 0; return true; } return false; };
  function makeInput() { return { left: false, right: false, jumpHeld: false, buf: { jump: 0, slash: 0, dart: 0, dash: 0, steal: 0 } }; }
  function press(inp, k) { inp.buf[k] = N.BUF; }

  function updatePlayer(g, inp, dt) {
    const p = g.p;
    p.inv = Math.max(0, p.inv - dt); p.dashCD = Math.max(0, p.dashCD - dt); p.dartCD = Math.max(0, p.dartCD - dt);
    p.atk = Math.max(0, p.atk - dt); p.squash *= 0.85;
    if (p.weapon) { p.weaponT -= dt; if (p.weaponT <= 0) { p.weapon = null; g.events.push('weaponlost'); } }
    if (p.ammo < 8) { p.ammoT += dt; if (p.ammoT > 1.2) { p.ammoT = 0; p.ammo++; } }
    const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (p.ground) { p.coyote = 0.1; p.jumps = 0; p.airDash = false; } else p.coyote -= dt;
    if (inp.buf.jump > 0) {
      if (p.coyote > 0) { inp.buf.jump = 0; p.vy = -JUMP; p.coyote = 0; p.jumps = 1; p.squash = -0.25; g.events.push('jump'); emit(g, p.x + 8, p.y + p.h, '#c4b9da', 4, 50); }
      else if (p.jumps < 2) { inp.buf.jump = 0; p.vy = -JUMP * 0.9; p.jumps = 2; p.squash = -0.2; g.events.push('jump'); emit(g, p.x + 8, p.y + p.h, '#6ff2ff', 6, 70); }
    }
    if (!inp.jumpHeld && p.vy < -120) p.vy += GRAV * 1.2 * dt;
    if (take(inp, 'dash') && p.dashCD <= 0 && (p.ground || !p.airDash)) {
      if (dir) p.face = dir; p.dash = 0.16; p.dashCD = 0.4; if (!p.ground) p.airDash = true; g.events.push('dash');
    }
    if (p.dash > 0) { p.dash -= dt; p.vx = p.face * DASH; p.vy = 0; if (g.tick % 3 === 0) emit(g, p.x + 8, p.y + 20, '#7d4dff', 1, 20); }
    else { p.vx += (dir * RUN - p.vx) * Math.min(1, dt * 18); if (dir) p.face = dir; p.vy = Math.min(420, p.vy + GRAV * dt); }
    if (take(inp, 'steal')) { if (!trySteal(g)) g.events.push('nosteal'); }
    if (take(inp, 'slash') && p.atk <= 0) { p.atk = 0.22; p.atkId++; p.combo = p.comboT > 0 ? (p.combo + 1) % 3 : 0; p.comboT = 0.55; if (p.combo === 2) p.vx = p.face * 220; g.events.push('slash'); }
    p.comboT = Math.max(0, (p.comboT || 0) - dt); p.hurtT = Math.max(0, (p.hurtT || 0) - dt);
    if (take(inp, 'dart') && p.dartCD <= 0) {
      if (p.weapon === 'bow') { fire(g, p.face > 0 ? p.x + 16 : p.x - 10, p.y + 12, p.face * 360, 0, false, 2, 'arrow', { pierce: true }); p.dartCD = 0.25; g.events.push('dart'); }
      else if (p.ammo > 0) { p.ammo--; fire(g, p.face > 0 ? p.x + 16 : p.x - 10, p.y + 12, p.face * 340, 0, false, 1, 'dart'); p.dartCD = 0.18; g.events.push('dart'); }
    }
    const fall = p.vy, was = moveBody(g, p, dt);
    if (!was && p.ground && fall > 200) { p.squash = 0.25; emit(g, p.x + 8, p.y + p.h, '#c4b9da', 5, 60); g.events.push('land'); }
    const A = g.areas[g.area], minX = g.locked ? A.arena : 0;
    p.x = clamp(p.x, minX, A.width - p.w);
    if (p.ground && p.under && p.under.y === GROUND && p.x > p.under.x + 10 && p.x + p.w < p.under.x + p.under.w - 10) p.safeX = p.x;
    if (g.traps) for (const t of g.traps) if (overlap(p, t) && hurtPlayer(g, 1)) { emit(g, t.x + 11, t.y, '#ff91ac', 6, 90); if (g.mode !== 'play') return; }
    if (p.y > VIEW_H + 40) {
      p.x = p.safeX; p.y = GROUND - p.h; p.vx = p.vy = 0; p.dash = 0; p.inv = 0; hurtPlayer(g, 1); p.inv = 1.2; p.vx = 0; p.vy = 0;
    }
    if (p.atk > 0.05 && p.atk < 0.19) {
      const box = swordBox(p), dmg = (p.weapon === 'spear' ? 3 : 2) + (p.combo === 2 ? 1 : 0);
      for (const f of g.foes) if (!f.dead && f.lastHit !== p.atkId && overlap(box, f)) { f.lastHit = p.atkId; damageFoe(g, f, dmg); }
      const b = g.boss;
      if (b && !b.dead && b.lastHit !== p.atkId && overlap(box, b)) { b.lastHit = p.atkId; damageBoss(g, dmg); }
      for (const s of g.shots) if (s.on && s.hostile && s.kind === 'arrow' && overlap(box, s)) { s.hostile = false; s.vx = p.face * 360; emit(g, s.x, s.y, '#f2efff', 4, 80); }
    }
  }
  function updateFoes(g, dt) {
    const p = g.p, blood = g.moon === 'blood', D = DIFFS[g.diff], spd = (blood ? 55 : 42) * D.speed;
    for (let i = g.foes.length - 1; i >= 0; i--) {
      const f = g.foes[i];
      if (!f || f.dead) continue;
      f.px = f.x; f.py = f.y; f.flash = Math.max(0, f.flash - dt); f.t -= dt;
      const dx = p.x + 8 - (f.x + 9), dist = Math.abs(dx);
      if (weakened(f) && f.state !== 'reel' && f.state !== 'up') { f.state = 'reel'; f.t = 3; }
      if (f.state === 'reel') { if (f.t <= 0) { f.state = 'up'; } continue; }
      if (f.state === 'walk' || f.state === 'up') {
        f.face = dx < 0 ? -1 : 1;
        if (f.kind === 'spear') {
          if (dist < 200 * D.sight) f.x += f.face * spd * dt;
          if (dist < 36 && Math.abs(p.y - f.y) < 30) { f.state = 'wind'; f.t = 0.45 * D.wind; }
        } else if (dist < 250 * D.sight && Math.abs(p.y - f.y) < 50 * D.sight && f.t <= 0) { f.state = 'wind'; f.t = 0.6 * D.wind; }
        const ahead = { x: f.x + (f.face > 0 ? f.w + 2 : -4), y: GROUND + 4, w: 2, h: 2 };
        if (f.kind === 'spear' && !g.solids.some(s => overlap(ahead, s))) f.x -= f.face * spd * dt;
      } else if (f.state === 'wind' && f.t <= 0) {
        if (f.kind === 'spear') { f.state = 'strike'; f.t = 0.18; }
        else { fire(g, f.face > 0 ? f.x + 18 : f.x - 10, f.y + 10, f.face * 170, 0, true, 1, 'arrow'); f.state = 'walk'; f.t = blood ? 1.0 : 1.6; }
      } else if (f.state === 'strike') {
        const box = { x: f.face > 0 ? f.x + f.w : f.x - 26, y: f.y + 6, w: 26, h: 16 };
        if (overlap(box, p)) hurtPlayer(g, 1);
        if (f.t <= 0) { f.state = 'rest'; f.t = 0.7; }
      } else if (f.state === 'rest' && f.t <= 0) f.state = 'walk';
      if (overlap(f, p)) hurtPlayer(g, 1);
    }
  }
  function spawnBoss(g) {
    const A = g.areas[g.area], hp = Math.round((g.moon === 'blood' ? 40 : 30) * DIFFS[g.diff].boss);
    g.locked = true; g.solids.push({ x: A.arena - 20, y: 0, w: 20, h: GROUND });
    g.boss = { x: A.width - 120, y: GROUND - 56, px: A.width - 120, py: GROUND - 56, w: 44, h: 56, vx: 0, face: -1, hp, max: hp, phase: 1,
      state: 'idle', t: 1.2, n: 0, flash: 0, lastHit: -1, dead: false };
    g.events.push('boss');
  }
  function updateBoss(g, dt) {
    const b = g.boss, p = g.p, A = g.areas[g.area];
    if (!b || b.dead) return;
    b.px = b.x; b.py = b.y; b.flash = Math.max(0, b.flash - dt); b.t -= dt;
    const fast = (b.phase === 2 ? 0.75 : 1) * (g.moon === 'blood' ? 0.85 : 1) * (g.diff === 'nightmare' ? 0.6 : g.diff === 'hard' ? 0.8 : 1);
    if (b.state !== 'lunge') b.face = p.x < b.x ? -1 : 1;
    if (b.state === 'idle' && b.t <= 0) {
      b.n++; const pick = b.n % (b.phase === 2 ? 3 : 2);
      b.state = pick === 0 ? 'windL' : pick === 1 ? 'windB' : 'windW'; b.t = 0.55 * fast; b.vx = 0;
    } else if (b.state === 'windL' && b.t <= 0) { b.state = 'lunge'; b.t = 0.5; b.vx = b.face * 330; }
    else if (b.state === 'lunge') {
      b.x = clamp(b.x + b.vx * dt, A.arena, A.width - b.w);
      if (b.t <= 0) { b.state = 'idle'; b.t = 1.0 * fast; b.vx = 0; }
    } else if (b.state === 'windB' && b.t <= 0) {
      const xs = b.phase === 2 ? [-60, 0, 60] : [-30, 30];
      for (const o of xs) fire(g, clamp(p.x + o, A.arena + 10, A.width - 20), -20, 0, 0, true, 1, 'bell');
      b.state = 'idle'; b.t = 1.3 * fast; g.events.push('bell');
    } else if (b.state === 'windW' && b.t <= 0) {
      fire(g, b.x + (b.face > 0 ? b.w : -18), GROUND - 12, b.face * 200, 0, true, 1, 'wave');
      b.state = 'idle'; b.t = 1.1 * fast;
    }
    if (overlap(b, p)) hurtPlayer(g, 1);
  }
  function updateShots(g, dt) {
    const p = g.p;
    for (const s of g.shots) {
      if (!s.on) continue;
      s.life -= dt; s.vy += s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.life <= 0 || s.y > VIEW_H + 20) { s.on = false; continue; }
      if (s.kind === 'bell' && s.y + s.h >= GROUND) { s.on = false; emit(g, s.x + 6, GROUND, '#c4b9da', 8, 120); g.trauma = Math.min(1, g.trauma + 0.2); continue; }
      if (s.kind !== 'bell' && s.kind !== 'wave' && g.solids.some(o => overlap(s, o))) { s.on = false; emit(g, s.x, s.y, '#f2efff', 3, 60); continue; }
      if (s.hostile) { if (overlap(s, p) && hurtPlayer(g, s.dmg)) s.on = false; continue; }
      let hit = false;
      for (const f of g.foes) if (!f.dead && overlap(s, f)) { damageFoe(g, f, s.dmg); hit = true; break; }
      if (!hit && g.boss && !g.boss.dead && overlap(s, g.boss)) { damageBoss(g, s.dmg); hit = true; }
      if (hit && !s.pierce) s.on = false;
    }
  }
  function step(g, inp) {
    for (const k in inp.buf) if (inp.buf[k] > 0) inp.buf[k]--;
    if (g.mode !== 'play') return;
    if (g.freeze > 0) { g.freeze--; return; }
    const dt = STEP, p = g.p, A = g.areas[g.area];
    g.tick++; g.stats.time += dt; p.px = p.x; p.py = p.y; g.pcam = g.cam;
    for (const s of g.shots) { s.px = s.x; s.py = s.y; }
    updatePlayer(g, inp, dt); if (g.mode !== 'play') return;
    updateFoes(g, dt); updateBoss(g, dt); updateShots(g, dt);
    for (const q of g.parts) if (q.on) { q.life -= dt; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.life <= 0) q.on = false; }
    g.trauma = Math.max(0, g.trauma - dt * 1.6);
    const minCam = g.locked ? A.arena - 20 : 0;
    g.cam += (clamp(p.x + 8 - VIEW_W * 0.4, minCam, A.width - VIEW_W) - g.cam) * Math.min(1, dt * 6);
    if (A.arena && !g.boss && p.x > A.arena + 60) spawnBoss(g);
    if (A.exit && p.x >= A.exit) { g.mode = 'clear'; g.events.push('clear'); }
    if (g.boss && g.boss.dead) { g.endT -= dt; if (g.endT <= 0) { g.mode = 'ending'; g.events.push('ending'); } }
  }
  function nextArea(g) { if (g.area < g.areas.length - 1) loadArea(g, g.area + 1); }
  // Reaching the boss arena is a checkpoint: a retry starts at the arena gate with full health.
  function retry(g) {
    const atBoss = !!g.boss; loadArea(g, g.area);
    if (atBoss) { const A = g.areas[g.area]; g.p.x = g.p.px = g.p.safeX = A.arena + 70; g.cam = g.pcam = A.arena - 20; g.foes.length = 0; spawnBoss(g); }
  }
  const api = { DIFFS, STEP, GROUND, VIEW_W, VIEW_H, AREAS, AREAS0: N.AREAS0, AREAS2: N.AREAS2, STORIES: N.STORIES, create, step, nextArea, retry, makeInput, press, weakened, swordBox };
  root.NT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
