// Nighttail: drawing, input, sound and screens. Rules live in game.js (window.NT).
// Pixel renderer: everything is drawn into a 480x270 buffer, then copied to the screen at a whole-number zoom.
(function () {
  'use strict';
  const NT = window.NT, W = NT.VIEW_W, H = NT.VIEW_H, GROUND = NT.GROUND;
  const cv = document.getElementById('c'), sctx = cv.getContext('2d');
  const buf = document.createElement('canvas'); buf.width = W; buf.height = H;
  const ctx = buf.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const $ = id => document.getElementById(id);
  const screens = ['title', 'pause', 'clear', 'dead', 'ending'];
  const show = name => screens.forEach(s => $(s).classList.toggle('on', s === name));
  let g = null, moon = 'pale', running = false, acc = 0, last = 0, shown = '';
  const inp = NT.makeInput(), calm = { on: matchMedia('(prefers-reduced-motion: reduce)').matches };
  $('calmChk').checked = calm.on;
  let best = 0; try { best = +localStorage.getItem('nighttail.best') || 0; } catch (e) { best = 0; }
  let bank = 1420; try { bank = +(localStorage.getItem('nighttail.credits') ?? 1420) || 0; } catch (e) { bank = 1420; }

  // ---- Art: pixel sprites (transparent PNGs, or magenta keyed from the corner pixel), cropped to what is left ----
  const ART = { idle: 'hero-idle', run: 'hero-run', jump: 'hero-jump', slash: 'hero-slash', spear: 'soldier-idle', spearHit: 'soldier-thrust',
    bow: 'bow-idle', bowHit: 'bow-thrust', boss: 'boss-idle', bossHit: 'boss-thrust', hut: 'hut', crates: 'crates', pipe: 'pipe', vent: 'vent', city: 'city-mid' };
  const sprites = {}; let bg = null, pending = 0, failed = 0;
  function keyOut(img) {
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    let px;
    // Opened straight from a file (file://), Chrome blocks reading pixels: keep the art, uncut.
    try { px = x.getImageData(0, 0, w, h); } catch (e) { return { c: img, sx: 0, sy: 0, sw: w, sh: h, uncut: true }; }
    const d = px.data, kr = d[0], kg = d[1], kb = d[2], clear = d[3] === 0; // already transparent: only crop
    const far = i => Math.abs(d[i] - kr) + Math.abs(d[i + 1] - kg) + Math.abs(d[i + 2] - kb);
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      if (clear ? d[i + 3] === 0 : far(i) < 90) { d[i + 3] = 0; continue; }
      const m = Math.min(d[i], d[i + 2]) - d[i + 1];
      if (!clear && m > 40 && far(i) < 250) { d[i] -= m; d[i + 2] -= m; }
      const X = p % w, Y = (p - X) / w; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    x.putImageData(px, 0, 0);
    return x1 > x0 ? { c, sx: x0, sy: y0, sw: x1 - x0 + 1, sh: y1 - y0 + 1 } : null;
  }
  function load(src, done) {
    pending++; const img = new Image();
    img.onload = () => { try { done(img); } catch (e) { failed++; } pending--; status(); };
    img.onerror = () => { failed++; pending--; status(); };
    img.src = src;
  }
  function status() { $('loadMsg').textContent = pending ? 'Loading art…' : failed ? 'Some art did not load; simple shapes stand in.' : 'Ready.'; }
  for (const k in ART) load('art/px/' + ART[k] + '.png', img => { sprites[k] = k === 'city' ? { c: img, sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight } : keyOut(img); });
  load('art/px/sky-far.png', img => { bg = img; });
  let floor = null; // stone floor tile picture, recoloured to the wet rooftop grey when drawn
  if (window.NT_FLOOR_TILE) load(window.NT_FLOOR_TILE, img => { floor = ctx.createPattern(img, 'repeat'); });

  // ---- Sound: tiny synth, starts only after the first tap ----
  let ac = null, muted = false;
  try { muted = localStorage.getItem('nighttail.mute') === '1'; } catch (e) { muted = false; }
  $('muteChk').checked = muted;
  const TONES = { jump: [520, .06, 'square'], slash: [300, .07, 'sawtooth'], dart: [880, .05, 'triangle'], hit: [180, .08, 'square'], hurt: [110, .18, 'sawtooth'], steal: [660, .2, 'triangle'], dash: [240, .08, 'triangle'], boss: [90, .5, 'sawtooth'], bell: [392, .4, 'sine'], bossdown: [196, .8, 'sine'], clear: [784, .3, 'triangle'], down: [140, .12, 'square'] };
  function beep(name) {
    const t = TONES[name]; if (!t || muted || !ac) return;
    const o = ac.createOscillator(), v = ac.createGain(), n = ac.currentTime;
    o.type = t[2]; o.frequency.setValueAtTime(t[0], n); o.frequency.exponentialRampToValueAtTime(t[0] * .6, n + t[1]);
    v.gain.setValueAtTime(.08, n); v.gain.exponentialRampToValueAtTime(.001, n + t[1]); o.connect(v).connect(ac.destination); o.start(n); o.stop(n + t[1] + .02);
  }
  function unlockAudio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } }

  // ---- Input: keyboard, touch pad, and gamepad (standard mapping: Xbox and PlayStation pads) ----
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyZ: 'jump', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyX: 'slash', KeyJ: 'slash', KeyC: 'dart', KeyK: 'dart', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash', KeyV: 'steal', KeyE: 'steal' };
  function down(k) { if (k === 'left' || k === 'right') inp[k] = true; else { if (k === 'jump') inp.jumpHeld = true; NT.press(inp, k); } }
  function up(k) { if (k === 'left' || k === 'right') inp[k] = false; if (k === 'jump') inp.jumpHeld = false; }
  addEventListener('keydown', e => {
    if (e.code === 'KeyP' || e.code === 'Escape') { if (running) pause(); else if (g && shown === 'pause') resume(); return; }
    if (e.code === 'Enter' && shown === 'title') { start(); return; }
    const k = KEYS[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) down(k);
  });
  addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) up(k); });
  addEventListener('blur', () => { inp.left = inp.right = inp.jumpHeld = false; });
  document.querySelectorAll('#pad button').forEach(b => {
    const k = b.dataset.k;
    const on = e => { e.preventDefault(); unlockAudio(); b.classList.add('held'); try { b.setPointerCapture(e.pointerId); } catch (_) { } down(k); };
    const off = () => { b.classList.remove('held'); up(k); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    b.addEventListener('click', e => e.preventDefault());
  });
  const PAD = { 0: 'jump', 2: 'slash', 1: 'dart', 5: 'dash', 7: 'dash', 3: 'steal' }, padWas = {};
  let padStick = 0;
  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; const gp = pads && [...pads].find(Boolean); if (!gp) return;
    for (const i in PAD) { const now = !!(gp.buttons[i] && gp.buttons[i].pressed); if (now && !padWas[i]) down(PAD[i]); if (!now && padWas[i]) up(PAD[i]); padWas[i] = now; }
    const st = gp.buttons[9] && gp.buttons[9].pressed; if (st && !padWas.st) { if (running) pause(); else if (g && shown === 'pause') resume(); else if (shown === 'title') start(); } padWas.st = st;
    const ax = gp.axes[0] || 0, dir = ax < -0.4 || (gp.buttons[14] && gp.buttons[14].pressed) ? -1 : ax > 0.4 || (gp.buttons[15] && gp.buttons[15].pressed) ? 1 : 0;
    if (dir !== padStick) { inp.left = dir < 0; inp.right = dir > 0; padStick = dir; }
  }

  // ---- Screens ----
  document.querySelectorAll('.moon').forEach(b => b.addEventListener('click', () => {
    moon = b.dataset.moon; document.querySelectorAll('.moon').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  function setScreen(name) { shown = name; show(name); running = name === ''; if (running) { last = 0; acc = 0; } }
  function start() { unlockAudio(); g = NT.create(moon, (Date.now() & 0xffff) + 1); $('moonTag').textContent = moon === 'blood' ? 'Blood Moon' : 'Pale Moon'; setScreen(''); }
  function pause() { if (!running) return; setScreen('pause'); }
  function resume() { unlockAudio(); setScreen(''); }
  $('startBtn').addEventListener('click', start);
  $('pauseBtn').addEventListener('click', () => (running ? pause() : g && shown === 'pause' && resume()));
  $('resumeBtn').addEventListener('click', resume);
  $('quitBtn').addEventListener('click', () => setScreen('title'));
  $('deadQuitBtn').addEventListener('click', () => setScreen('title'));
  $('retryBtn').addEventListener('click', () => { NT.retry(g); setScreen(''); });
  $('nextBtn').addEventListener('click', () => { NT.nextArea(g); setScreen(''); });
  $('againBtn').addEventListener('click', start);
  $('muteChk').addEventListener('change', e => { muted = e.target.checked; try { localStorage.setItem('nighttail.mute', muted ? '1' : '0'); } catch (_) { } });
  $('calmChk').addEventListener('change', e => { calm.on = e.target.checked; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  const credits = () => bank + (g ? g.stats.kills * 60 + g.stats.freed * 100 + g.stats.steals * 40 : 0);
  window.NTR = { ctx, sctx, cv, buf, sprites, get bg() { return bg; }, get floor() { return floor; }, calm, W, H, GROUND, credits, spark: null, splash: null };
  window.NTR.hooks = { setScreen, beep, get best() { return best; }, set best(v) { best = v; try { localStorage.setItem('nighttail.best', String(v)); } catch (_) { } } };
  window.NTR.state = () => ({ g, running, shown });
  window.NTR.tick = function (now) {
    requestAnimationFrame(window.NTR.tick);
    pollPad();
    if (running && g) {
      if (!last) last = now; acc += Math.min(0.25, (now - last) / 1000); last = now;
      let n = 0; while (acc >= NT.STEP && n < 5) { const was = g.p.ground; NT.step(g, inp); if (!was && g.p.ground && window.NTR.splash) window.NTR.splash(g.p.x + 8, g.p.y + g.p.h); acc -= NT.STEP; n++; } if (n === 5) acc = 0;
      afterStep();
    }
    window.NTR.draw(g, running ? acc / NT.STEP : 1, now / 1000);
  };
  function afterStep() {
    for (const e of g.events) {
      beep(e);
      if (e === 'hit' && window.NTR.spark) { const f = g.foes.find(o => o.flash > 0) || (g.boss && g.boss.flash > 0 ? g.boss : null); if (f) window.NTR.spark(f.x + f.w / 2, f.y + 8); }
    }
    g.events.length = 0;
    const A = NT.AREAS[g.area];
    if (g.mode === 'clear') { $('clearTitle').textContent = A.name + ' clear'; $('clearText').textContent = 'Area ' + (g.area + 1) + ' of 3. Voices freed so far: ' + g.stats.freed + '. Credits: ' + credits().toLocaleString('en-US') + '. Next: ' + NT.AREAS[g.area + 1].name + '.'; setScreen('clear'); }
    else if (g.mode === 'dead') setScreen('dead');
    else if (g.mode === 'ending') {
      const t = g.stats.time; if (!best || t < best) window.NTR.hooks.best = t;
      bank = credits(); try { localStorage.setItem('nighttail.credits', String(bank)); } catch (_) { }
      $('endStats').textContent = 'Time ' + t.toFixed(1) + 's · best ' + window.NTR.hooks.best.toFixed(1) + 's · guards beaten ' + g.stats.kills + ' · voices freed ' + g.stats.freed + ' · falls ' + g.stats.deaths + ' · CR ' + bank.toLocaleString('en-US') + ' · ' + (g.moon === 'blood' ? 'Blood Moon' : 'Pale Moon');
      g.stats.kills = g.stats.freed = g.stats.steals = 0;
      setScreen('ending');
    }
  }
  // Tapping the PAUSE box drawn in the canvas HUD pauses too.
  cv.addEventListener('pointerup', e => {
    const r = cv.getBoundingClientRect(), k = window.NTR.zoom || 1, dpr = window.NTR.dpr || 1;
    const x = ((e.clientX - r.left) * dpr - (window.NTR.ox || 0)) / k, y = ((e.clientY - r.top) * dpr - (window.NTR.oy || 0)) / k;
    if (x > W - 50 && y < 26 && running) pause();
  });
})();

// ---- Drawing: parallax night city, wet rooftop, pixel sprites, rain, sparks, HUD ----
(function () {
  'use strict';
  const R = window.NTR, NT = window.NT, ctx = R.ctx, W = R.W, H = R.H, GROUND = R.GROUND, S = R.sprites;
  const lerp = (a, b, t) => a + (b - a) * t, r0 = Math.round;
  const P = { sky: '#1e1838', haze: '#3a2550', bld: '#2a2440', cyan: '#3fe0f0', pink: '#f0508c', floor: '#4a5260', floorHi: '#5c6474', brick: '#3a2a30', spark: '#ffb020', moon: '#f2eed8' };
  // Pools: rain streaks, landing splashes and hit sparks are made once and reused.
  let seed = 9; const rn = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const rain = []; for (let i = 0; i < 90; i++) rain.push({ x: rn() * (W + 60), y: rn() * H, v: 260 + rn() * 140 });
  const fx = []; for (let i = 0; i < 40; i++) fx.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, c: '' });
  function burst(x, y, n, c, sp, up) {
    for (const f of fx) { if (!n) break; if (f.on) continue; const a = rn() * Math.PI * (up ? 1 : 2) + (up ? Math.PI : 0);
      f.on = true; f.x = x; f.y = y; f.vx = Math.cos(a) * sp * (0.4 + rn()); f.vy = Math.sin(a) * sp * (0.4 + rn()); f.t = 0.3; f.c = c; n--; }
  }
  R.spark = (x, y) => burst(x, y, 8, P.spark, 140, false);
  R.splash = (x, y) => burst(x, y, 6, '#8fe8f2', 60, true);
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), box = R.cv.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width * dpr)), h = Math.max(1, Math.round(box.height * dpr));
    if (R.cv.width !== w || R.cv.height !== h) { R.cv.width = w; R.cv.height = h; }
    const k = Math.max(1, Math.floor(Math.min(w / W, h / H))); // whole-number zoom keeps every pixel square
    R.zoom = k; R.dpr = dpr; R.ox = Math.floor((w - W * k) / 2); R.oy = Math.floor((h - H * k) / 2);
  }
  // Draws a sprite with its feet on the body's bottom centre. Hero art faces right, guard art faces left.
  function spr(name, cx, bottom, face, artFace, fallback, fw, fh) {
    const s = S[name], flip = face !== artFace;
    if (!s) { ctx.fillStyle = fallback; ctx.fillRect(r0(cx - fw / 2), r0(bottom - fh), fw, fh); return; }
    const x = r0(cx), y = r0(bottom);
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(s.c, s.sx, s.sy, s.sw, s.sh, -r0(s.sw / 2), -s.sh, s.sw, s.sh); ctx.restore();
  }
  function background(cam, t) {
    if (R.bg) ctx.drawImage(R.bg, 0, 0, W, H); else { ctx.fillStyle = P.sky; ctx.fillRect(0, 0, W, H); }
    const glow = 0.12 + (R.calm.on ? 0 : Math.sin(t * 2) * 0.03);
    ctx.fillStyle = 'rgba(242,238,216,' + glow.toFixed(3) + ')'; ctx.fillRect(0, 0, W, 2);
    const c = S.city;
    if (c) { const off = -((cam * 0.35) % c.sw); for (let x = off; x < W; x += c.sw) ctx.drawImage(c.c, r0(x), 18); }
    // Neon signs flicker a little on the mid layer.
    if (!R.calm.on && Math.floor(t * 7) % 23 === 0) { ctx.fillStyle = 'rgba(63,224,240,.06)'; ctx.fillRect(0, 60, W, 130); }
  }
  function rooftop(g, cam) {
    const off = -((cam * 0.7) % 520);
    for (let x = off; x < W; x += 520) {
      if (S.hut) ctx.drawImage(S.hut.c, S.hut.sx, S.hut.sy, S.hut.sw, S.hut.sh, r0(x + 10), GROUND - 12 - S.hut.sh, S.hut.sw, S.hut.sh);
      if (S.crates) ctx.drawImage(S.crates.c, S.crates.sx, S.crates.sy, S.crates.sw, S.crates.sh, r0(x + 400), GROUND - 4 - S.crates.sh, S.crates.sw, S.crates.sh);
    }
    // Parapet wall behind the play floor, with pipes and vents scrolling at play speed.
    ctx.fillStyle = '#3b3a4c'; ctx.fillRect(0, GROUND - 22, W, 18); ctx.fillStyle = '#56566a'; ctx.fillRect(0, GROUND - 22, W, 2);
    ctx.fillStyle = '#2a2838'; for (let x = -(cam % 40); x < W; x += 40) ctx.fillRect(r0(x), GROUND - 20, 1, 16);
    for (let x = -(cam % 300); x < W; x += 300) {
      if (S.pipe) ctx.drawImage(S.pipe.c, S.pipe.sx, S.pipe.sy, S.pipe.sw, S.pipe.sh, r0(x + 60), GROUND - S.pipe.sh, S.pipe.sw, S.pipe.sh);
      if (S.vent) ctx.drawImage(S.vent.c, S.vent.sx, S.vent.sy, S.vent.sw, S.vent.sh, r0(x + 150), GROUND - 4 - S.vent.sh, S.vent.sw, S.vent.sh);
    }
  }
  function solid(g, cam, t) {
    for (const s of g.solids) {
      const x = r0(s.x - cam); if (x > W || x + s.w < 0) continue;
      const deep = s.y >= GROUND, fh = deep ? 22 : Math.min(s.h, 12);
      ctx.fillStyle = P.floor; ctx.fillRect(x, s.y, s.w, fh);
      if (R.floor) { ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(x, s.y); ctx.fillStyle = R.floor; ctx.fillRect(0, 0, s.w, fh); ctx.restore(); }
      ctx.fillStyle = P.floorHi; ctx.fillRect(x, s.y, s.w, 2); ctx.fillStyle = 'rgba(95,227,232,.55)'; ctx.fillRect(x, s.y, s.w, 1);
      ctx.fillStyle = '#3a404c'; for (let k = 24 - ((s.x) % 24); k < s.w; k += 24) ctx.fillRect(x + k, s.y + 2, 1, fh - 2);
      if (deep) {
        // Wet puddles: cyan and pink streaks that shimmer slowly.
        for (let k = 30; k < s.w - 20; k += 70) { const sh = R.calm.on ? 0 : Math.sin(t * 2 + k) * 2;
          ctx.fillStyle = 'rgba(90,208,224,.35)'; ctx.fillRect(x + k + r0(sh), s.y + 8, 22, 2); ctx.fillStyle = 'rgba(240,80,140,.25)'; ctx.fillRect(x + k + 26, s.y + 13, 12, 1); }
        ctx.fillStyle = '#2e3440'; ctx.fillRect(x, s.y + fh, s.w, 3);
        ctx.fillStyle = P.brick; ctx.fillRect(x, s.y + fh + 3, s.w, H - s.y);
        ctx.fillStyle = '#2a1e24'; for (let row = 0; row < 5; row++) { const yy = s.y + fh + 3 + row * 7; ctx.fillRect(x, yy, s.w, 1);
          for (let k = (row % 2) * 8; k < s.w; k += 16) ctx.fillRect(x + k, yy, 1, 7); }
      } else { ctx.fillStyle = '#2e3440'; ctx.fillRect(x, s.y + fh, s.w, Math.max(0, s.h - fh)); }
    }
  }
  R.draw = function (g, a, t) {
    fit(); t = t || 0;
    if (!g) { background(t * 20, t); rain1(1 / 60, 0); present(0, 0); return; }
    const cam = lerp(g.pcam, g.cam, a), dt = g.freeze > 0 ? 0 : 1 / 60;
    background(cam, t); rooftop(g, cam);
    const tr = R.calm.on ? 0 : g.trauma * g.trauma * 4, sx = r0(Math.sin(t * 61) * tr), sy = r0(Math.cos(t * 47) * tr);
    ctx.save(); ctx.translate(sx, sy);
    solid(g, cam, t);
    ctx.save(); ctx.translate(-r0(cam), 0);
    for (const f of g.foes) {
      if (f.dead && f.state !== 'reel') continue;
      const x = lerp(f.px, f.x, a), y = lerp(f.py, f.y, a), cx = x + f.w / 2, warn = f.state === 'wind' || f.state === 'aim';
      if (warn) { ctx.fillStyle = 'rgba(255,145,172,.8)'; const w = 4 + r0((1 - Math.max(0, f.t)) * 6); ctx.fillRect(r0(cx) - 1, r0(y) - 14 - w, 3, w); ctx.fillRect(r0(cx) - 1, r0(y) - 10, 3, 3); }
      const base = f.kind === 'bow' ? 'bow' : 'spear', hit = f.state === 'strike' || f.state === 'wind' && f.t < 0.15;
      ctx.globalAlpha = f.dead || f.state === 'reel' ? 0.6 : 1;
      spr(hit ? base + 'Hit' : base, cx, y + f.h, f.face, -1, '#3b3050', f.w, f.h); ctx.globalAlpha = 1;
      if (f.flash > 0 && !R.calm.on) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(r0(x), r0(y), f.w, f.h); }
      if (!f.dead && NT.weakened && NT.weakened(f)) window.NTHUD.text(ctx, 'STEAL', r0(cx) - 17, r0(y) - 28, '#ffd36b');
      if (!f.dead) { ctx.fillStyle = '#1a1a2a'; ctx.fillRect(r0(x), r0(y) - 20, f.w, 3); ctx.fillStyle = P.pink; ctx.fillRect(r0(x), r0(y) - 20, r0(f.w * f.hp / f.max), 3); }
    }
    const b = g.boss;
    if (b && !b.dead) {
      const x = lerp(b.px, b.x, a), y = lerp(b.py, b.y, a), wind = b.state && b.state.startsWith('wind');
      if (wind) { ctx.strokeStyle = '#ff91ac'; ctx.lineWidth = 1; ctx.strokeRect(r0(x) - 3.5, r0(y) - 24.5, b.w + 7, b.h + 28); }
      spr(wind || b.state === 'lunge' ? 'bossHit' : 'boss', x + b.w / 2, y + b.h, b.face, -1, '#8a6a3a', b.w, b.h);
      if (b.flash > 0 && !R.calm.on) { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(r0(x), r0(y), b.w, b.h); }
    }
    for (const s of g.shots) {
      if (!s.on) continue;
      if (s.kind === 'bell') { ctx.fillStyle = '#c4b9da'; ctx.fillRect(r0(s.x), r0(s.y), s.w, s.h); continue; }
      ctx.fillStyle = s.hostile ? P.pink : '#c8ccd8'; ctx.fillRect(r0(s.x), r0(s.y) + 1, s.w, 2);
      ctx.fillStyle = s.hostile ? '#ffd0e0' : P.cyan; ctx.fillRect(r0(s.x + (s.vx > 0 ? s.w - 2 : 0)), r0(s.y), 2, 4);
    }
    const p = g.p, px = lerp(p.px, p.x, a), py = lerp(p.py, p.y, a), cx = px + p.w / 2;
    const pose = p.atk > 0 ? 'slash' : !p.ground ? 'jump' : Math.abs(p.vx) > 20 ? 'run' : 'idle';
    if (!(p.inv > 0 && Math.floor(g.tick / 4) % 2)) {
      const sq = R.calm.on ? 1 : 1 + (p.squash || 0) * 0.3;
      if (p.dash > 0) { ctx.globalAlpha = .35; spr(pose, cx - p.face * 12, py + p.h, p.face, 1, '#f0f0f0', p.w, p.h); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(r0(cx), r0(py + p.h)); ctx.scale(1 / sq, sq); if (g.mode === 'dead') ctx.rotate(-p.face * 1.2); ctx.translate(-r0(cx), -r0(py + p.h));
      spr(pose, cx, py + p.h, p.face, 1, '#f0f0f0', p.w, p.h); ctx.restore();
    }
    if (p.atk > 0) {
      // Cyan arc trail: a crescent that sweeps over the swing; the third hit is a bigger pink-edged arc.
      const k = 1 - p.atk / 0.22, big = p.combo === 2, rad = big ? 30 : 24, ox = cx + p.face * 6, oy = py + p.h / 2 - (p.combo === 1 ? -2 : 4);
      const a0 = p.combo === 1 ? 0.9 : -1.4, a1 = a0 + (p.combo === 1 ? -2.0 : 2.2) * Math.min(1, k * 1.6);
      ctx.save(); ctx.translate(r0(ox), r0(oy)); ctx.scale(p.face, 1);
      ctx.globalAlpha = Math.max(0, 1 - k * 0.8); ctx.lineWidth = big ? 5 : 4; ctx.strokeStyle = p.weapon === 'spear' ? '#ffd36b' : big ? P.pink : P.cyan;
      ctx.beginPath(); ctx.arc(0, 0, rad, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#e8fdff'; ctx.beginPath(); ctx.arc(0, 0, rad, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
    for (const q of g.parts) if (q.on) { ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.color; ctx.fillRect(r0(q.x), r0(q.y), 2, 2); }
    for (const f of fx) if (f.on) {
      f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; f.t -= dt; if (f.t <= 0) { f.on = false; continue; }
      ctx.globalAlpha = Math.min(1, f.t * 4); ctx.fillStyle = f.c; ctx.fillRect(r0(f.x), r0(f.y), 2, 2);
    }
    ctx.globalAlpha = 1; ctx.restore(); ctx.restore();
    rain1(dt, cam);
    if (b && !b.dead) { const bw = 200, x0 = (W - bw) / 2; window.NTHUD.panel(ctx, x0 - 4, H - 18, bw + 8, 12, 'tr');
      const n = 12, lit = Math.ceil(n * b.hp / b.max); for (let i = 0; i < n; i++) { ctx.fillStyle = i < lit ? (b.phase === 2 ? P.pink : '#f0f0f0') : '#3a3a4a'; ctx.fillRect(x0 + i * (bw / n) + 1, H - 15, bw / n - 2, 6); } }
    window.NTHUD.draw(ctx, W, H, { hp: Math.max(0, p.hp), maxHp: p.maxHp, area: g.area, ammo: p.ammo,
      weapon: p.weapon ? (p.weapon === 'spear' ? 'SPEAR ' : 'BOW ') + Math.ceil(p.weaponT) + 'S' : '', credits: R.credits(), face: S.idle || null });
    present(0, 0);
  };
  function rain1(dt, cam) {
    ctx.fillStyle = 'rgba(160,190,230,.45)';
    for (const d of rain) {
      d.y += d.v * dt; d.x -= d.v * 0.25 * dt; if (d.y > H) { d.y -= H + 8; d.x = rn() * (W + 60); } if (d.x < -4) d.x += W + 60;
      const x = r0(d.x - (cam * 0.1) % (W + 60)); ctx.fillRect(x < -4 ? x + W + 60 : x, r0(d.y), 1, 5);
    }
  }
  function present() {
    const s = R.sctx; s.imageSmoothingEnabled = false; s.fillStyle = '#0d0b1f'; s.fillRect(0, 0, R.cv.width, R.cv.height);
    s.drawImage(R.buf, R.ox, R.oy, W * R.zoom, H * R.zoom);
  }
  requestAnimationFrame(R.tick);
})();
