// Nighttail: drawing, input, sound and screens. Rules live in game.js (window.NT).
(function () {
  'use strict';
  const NT = window.NT, W = NT.VIEW_W, H = NT.VIEW_H, GROUND = NT.GROUND;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const screens = ['title', 'pause', 'clear', 'dead', 'ending'];
  const show = name => screens.forEach(s => $(s).classList.toggle('on', s === name));
  let g = null, moon = 'pale', running = false, acc = 0, last = 0, shown = '';
  const inp = NT.makeInput(), calm = { on: matchMedia('(prefers-reduced-motion: reduce)').matches };
  $('calmChk').checked = calm.on;
  let best = 0; try { best = +localStorage.getItem('nighttail.best') || 0; } catch (e) { best = 0; }

  // ---- Art: sprites on magenta, keyed from the corner pixel, cropped to what is left ----
  const ART = { idle: 'rook-idle', run: 'rook-run', jump: 'rook-jump', attack: 'rook-attack', spear: 'guard-spear', bow: 'guard-bow', boss: 'boss' };
  const sprites = {}; let bg = null, pending = 0, failed = 0;
  function keyOut(img) {
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    let px;
    // Opened straight from a file (file://), Chrome blocks reading pixels: keep the art, uncut.
    try { px = x.getImageData(0, 0, w, h); } catch (e) { return { c: img, sx: 0, sy: 0, sw: w, sh: h, uncut: true }; }
    const d = px.data, kr = d[0], kg = d[1], kb = d[2];
    const far = i => Math.abs(d[i] - kr) + Math.abs(d[i + 1] - kg) + Math.abs(d[i + 2] - kb);
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      if (far(i) < 90) { d[i + 3] = 0; continue; }
      const m = Math.min(d[i], d[i + 2]) - d[i + 1];
      if (m > 40 && far(i) < 250) { d[i] -= m; d[i + 2] -= m; }
      const X = p % w, Y = (p - X) / w; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    x.putImageData(px, 0, 0);
    return x1 > x0 ? { c, sx: x0, sy: y0, sw: x1 - x0 + 1, sh: y1 - y0 + 1 } : null;
  }
  // Edge flood-fill key-out: only removes background connected to the border,
  // so a subject that shares the background colour inside is preserved.
  function keyOutEdges(img) {
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    let px;
    try { px = x.getImageData(0, 0, w, h); } catch (e) { return { c: img, sx: 0, sy: 0, sw: w, sh: h, uncut: true }; }
    const d = px.data, kr = d[0], kg = d[1], kb = d[2];
    const near = i => Math.abs(d[i] - kr) + Math.abs(d[i + 1] - kg) + Math.abs(d[i + 2] - kb) < 90;
    const seen = new Uint8Array(w * h), stack = [];
    const push = (X, Y) => { const p = Y * w + X; if (!seen[p] && near(p * 4)) { seen[p] = 1; stack.push(p); } };
    for (let X = 0; X < w; X++) { push(X, 0); push(X, h - 1); }
    for (let Y = 0; Y < h; Y++) { push(0, Y); push(w - 1, Y); }
    while (stack.length) {
      const p = stack.pop(); d[p * 4 + 3] = 0;
      const X = p % w, Y = (p - X) / w;
      if (X > 0) push(X - 1, Y); if (X < w - 1) push(X + 1, Y);
      if (Y > 0) push(X, Y - 1); if (Y < h - 1) push(X, Y + 1);
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let p = 0; p < w * h; p++) {
      if (d[p * 4 + 3] === 0) continue;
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
  for (const k in ART) load('art/' + ART[k] + '.jpg', img => { sprites[k] = keyOut(img); });
  load('art/bg-castle.jpg', img => { bg = img; });
  // Story 2 art: one hero pose serves idle/run/jump/attack; enforcer = 'spear', drone = 'bow'.
  const ART2 = { hero: 'hero-idle', spear: 'enforcer', bow: 'drone', boss: 'boss' };
  const sprites2 = {}; let bg2 = null;
  for (const k in ART2) load('art/s2/' + ART2[k] + '.jpg', img => {
    const s = keyOutEdges(img);
    if (k === 'hero') sprites2.idle = sprites2.run = sprites2.jump = sprites2.attack = s; else sprites2[k] = s;
  });
  load('art/s2/bg-city.jpg', img => { bg2 = img; });
  // Eight real Blender-rendered poses per story; static transparent PNGs, no live 3D.
  const combat = [[], [], []];
  const CF = window.NT_COMBAT || [];
  for (let s = 0; s < 3; s++) for (let f = 0; f < 8; f++) {
    if (CF[s] && CF[s][f]) load('data:image/png;base64,' + CF[s][f], img => { combat[s][f] = img; });
  }
  function validDiff(value) { return Object.prototype.hasOwnProperty.call(NT.DIFFS, value); }
  let floor = null; // stone floor tile, cut from the reference picture's own floor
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

  // ---- Input ----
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

  // ---- Screens ----
  document.querySelectorAll('.moon').forEach(b => b.addEventListener('click', () => {
    moon = b.dataset.moon; document.querySelectorAll('.moon').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  let story = 0, diff = 'nightmare';
  try {
    story = [0, 1, 2].includes(+localStorage.getItem('nighttail.story')) ? +localStorage.getItem('nighttail.story') : 0;
    diff = validDiff(localStorage.getItem('nighttail.diff')) ? localStorage.getItem('nighttail.diff') : 'nightmare';
  } catch (_) {}
  const DIFF_TEXT = { normal: 'Normal: five hearts, no spikes, the standard fight.', hard: 'Hard: three hearts, spikes in every area, sharper guards, the boss is 2.5 times tougher.', nightmare: 'Nightmare: one hit kills, spikes multiply every area, guards see you from afar, the boss is five times tougher.' };
  document.querySelectorAll('.diff').forEach(b => b.addEventListener('click', () => {
    diff = NT.DIFFS[b.dataset.diff] ? b.dataset.diff : 'normal';
    try { localStorage.setItem('nighttail.diff', diff); } catch (_) {}
    document.querySelectorAll('.diff').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('diffText').textContent = DIFF_TEXT[diff];
  }));
  document.querySelectorAll('.story').forEach(b => b.addEventListener('click', () => {
    const n = Number(b.dataset.story); story = n === 2 ? 2 : n === 0 ? 0 : 1;
    try { localStorage.setItem('nighttail.story', String(story)); } catch (_) {}
    document.querySelectorAll('.story').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('[data-for-story]').forEach(el => { el.hidden = Number(el.dataset.forStory) !== story; });
  }));
  document.querySelectorAll('.story').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.story === story)));
  document.querySelectorAll('[data-for-story]').forEach(el => { el.hidden = Number(el.dataset.forStory) !== story; });
  document.querySelectorAll('.diff').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.diff === diff)));
  $('diffText').textContent = DIFF_TEXT[diff];
  function setScreen(name) { shown = name; show(name); running = name === ''; if (running) { last = 0; acc = 0; } }
  function start() {
    unlockAudio(); g = NT.create(moon, (Date.now() & 0xffff) + 1, story, diff);
    $('deadTitle').textContent = story === 2 ? 'Vela falls' : 'Rook falls';
    document.querySelectorAll('[data-end-story]').forEach(el => { el.hidden = Number(el.dataset.endStory) !== story; });
    setScreen('');
  }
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
  window.NTR = { ctx, cv, combat, get sprites() { return g && g.story === 2 ? sprites2 : sprites; }, get bg() { return g && g.story === 2 ? bg2 : bg; }, get floor() { return floor; }, calm, W, H, GROUND };
  window.NTR.hooks = { setScreen, beep, get best() { return best; }, set best(v) { best = v; try { localStorage.setItem('nighttail.best', String(v)); } catch (_) { } } };
  window.NTR.state = () => ({ g, running, shown });
  window.NTR.tick = function (now) {
    requestAnimationFrame(window.NTR.tick);
    if (running && g) {
      if (!last) last = now; acc += Math.min(0.25, (now - last) / 1000); last = now;
      let n = 0; while (acc >= NT.STEP && n < 5) { NT.step(g, inp); acc -= NT.STEP; n++; } if (n === 5) acc = 0;
      afterStep();
    }
    window.NTR.draw(g, running ? acc / NT.STEP : 1);
  };
  function afterStep() {
    for (const e of g.events) beep(e); g.events.length = 0;
    const A = g.areas[g.area];
    $('hp').textContent = '♥ ' + g.p.hp + '/' + g.p.maxHp; $('area').textContent = (g.moon === 'blood' ? 'Blood · ' : 'Pale · ') + A.name;
    $('ammo').textContent = g.p.weapon ? (g.p.weapon === 'spear' ? 'Spear ' : 'Bow ') + Math.ceil(g.p.weaponT) + 's' : 'Darts ' + g.p.ammo;
    if (g.mode === 'clear') { $('clearTitle').textContent = A.name + ' clear'; $('clearText').textContent = 'Area ' + (g.area + 1) + ' of 3. Voices freed so far: ' + g.stats.freed + '. Next: ' + g.areas[g.area + 1].name + '.'; setScreen('clear'); }
    else if (g.mode === 'dead') setScreen('dead');
    else if (g.mode === 'ending') {
      const t = g.stats.time; if (!best || t < best) window.NTR.hooks.best = t;
      $('endStats').textContent = 'Time ' + t.toFixed(1) + 's · best ' + window.NTR.hooks.best.toFixed(1) + 's · guards beaten ' + g.stats.kills + ' · voices freed ' + g.stats.freed + ' · falls ' + g.stats.deaths + ' · ' + (g.moon === 'blood' ? 'Blood Moon' : 'Pale Moon');
      setScreen('ending');
    }
  }
})();

// ---- Drawing ----
(function () {
  'use strict';
  const R = window.NTR, NT = window.NT, ctx = R.ctx, W = R.W, H = R.H, GROUND = R.GROUND;
  const lerp = (a, b, t) => a + (b - a) * t;
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), box = R.cv.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width * dpr)), h = Math.max(1, Math.round(box.height * dpr));
    if (R.cv.width !== w || R.cv.height !== h) { R.cv.width = w; R.cv.height = h; }
  }
  addEventListener('resize', fit);
  // Frame order: idle, run, airborne, then six attack phases.
  function hero(p, g) {
    const frame = p.atk > 0
      ? (p.atk > 0.24 ? 7 : 8 - Math.max(1, Math.min(6, Math.ceil((0.24 - p.atk) / 0.04))))
      : Math.abs(p.vx) > 20 ? [0, 1, 6, 7][(g.tick / 4 | 0) % 4] : !p.ground ? 2 : 0;
    const img = R.combat[g.story] && R.combat[g.story][frame];
    if (!img) return false;
    const x = p.x + p.w / 2, y = p.y + p.h;
    ctx.save(); ctx.translate(x, y); if (p.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -30, -62, 60, 60);
    if (p.atk > 0) {
      const progress = 1 - p.atk / 0.34;
      ctx.strokeStyle = p.combo === 2 ? '#ff5a7a' : '#6ff2ff';
      ctx.lineWidth = p.combo === 2 ? 4 : 3;
      ctx.beginPath(); ctx.arc(8, -30, 29, -1.5 + progress * 1.5, -0.2 + progress * 3.6); ctx.stroke();
    }
    ctx.restore(); return true;
  }
  function sprite(name, x, y, w, h, face, fallback) {
    const s = R.sprites[name];
    if (!s) { ctx.fillStyle = fallback; ctx.fillRect(x, y, w, h); return; }
    const dh = h * 1.5, dw = dh * s.sw / s.sh, cx = x + w / 2, by = y + h;
    ctx.save(); ctx.translate(cx, by); if (face < 0) ctx.scale(-1, 1);
    ctx.drawImage(s.c, s.sx, s.sy, s.sw, s.sh, -dw / 2, -dh, dw, dh); ctx.restore();
  }
  function background(cam) {
    const g1 = ctx.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, '#14102a'); g1.addColorStop(1, '#2b1f4a');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const bg = R.bg;
    if (bg) { const bw = H * bg.naturalWidth / bg.naturalHeight, off = -((cam * 0.25) % bw); for (let x = off; x < W; x += bw) ctx.drawImage(bg, x, 0, bw, H); }
    else { ctx.fillStyle = '#e8e4ff'; ctx.beginPath(); ctx.arc(W * 0.75, 50, 26, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(20,16,42,.55)';
    for (let i = 0; i < 9; i++) { const x = ((i * 160 - cam * 0.5) % 1440 + 1440) % 1440 - 120; ctx.fillRect(x, 110, 34, GROUND - 110); ctx.beginPath(); ctx.moveTo(x - 6, 110); ctx.lineTo(x + 17, 74); ctx.lineTo(x + 40, 110); ctx.fill(); }
  }
  function solid(s) {
    if (R.floor) { ctx.save(); ctx.translate(s.x, s.y); ctx.fillStyle = R.floor; ctx.fillRect(0, 0, s.w, s.h); ctx.restore(); ctx.fillStyle = 'rgba(95,227,232,.35)'; ctx.fillRect(s.x, s.y, s.w, 2); return; }
    ctx.fillStyle = '#2a2440'; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#4a4070'; ctx.fillRect(s.x, s.y, s.w, 3);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
    for (let x = s.x; x < s.x + s.w; x += 24) { ctx.beginPath(); ctx.moveTo(x + .5, s.y + 3); ctx.lineTo(x + .5, s.y + Math.min(s.h, 40)); ctx.stroke(); }
  }
  R.draw = function (g, a) {
    fit();
    const sc = R.cv.height / H, ox = (R.cv.width - W * sc) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b0918'; ctx.fillRect(0, 0, R.cv.width, R.cv.height);
    ctx.setTransform(sc, 0, 0, sc, ox, 0);
    if (!g) { background(0); return; }
    const cam = lerp(g.pcam, g.cam, a);
    let sx = 0, sy = 0;
    if (!R.calm.on && g.trauma > 0) { const t = g.trauma * g.trauma, k = g.tick; sx = Math.sin(k * 1.7) * 8 * t; sy = Math.cos(k * 2.3) * 6 * t; }
    background(cam);
    ctx.save(); ctx.translate(Math.round(-cam + sx), Math.round(sy));
    for (const s of g.solids) if (s.x + s.w > cam - 10 && s.x < cam + W + 10) solid(s);
    const A = g.areas[g.area];
    if (g.traps) { ctx.fillStyle = '#ff91ac'; for (const t of g.traps) { if (t.x + t.w < cam - 10 || t.x > cam + W + 10) continue; ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.moveTo(t.x + k * 5.5, t.y + t.h); ctx.lineTo(t.x + k * 5.5 + 2.75, t.y); ctx.lineTo(t.x + k * 5.5 + 5.5, t.y + t.h); } ctx.fill(); } }
    if (A.exit) { ctx.fillStyle = 'rgba(95,227,232,.25)'; ctx.fillRect(A.exit, GROUND - 60, 30, 60); ctx.strokeStyle = '#5fe3e8'; ctx.strokeRect(A.exit + .5, GROUND - 59.5, 29, 59); }
    for (const f of g.foes) {
      if (f.dead && f.state !== 'reel') continue;
      const x = lerp(f.px, f.x, a), y = lerp(f.py, f.y, a);
      if (f.state === 'wind' || f.state === 'aim') { ctx.strokeStyle = '#ff5a7a'; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y - 3, f.w + 6, f.h + 6); }
      ctx.globalAlpha = f.dead ? 0.5 : 1; sprite(f.kind, x, y, f.w, f.h, f.face, '#3a3550'); ctx.globalAlpha = 1;
      if (f.flash > 0 && !R.calm.on) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x, y, f.w, f.h); }
      if (!f.dead && NT.weakened && NT.weakened(f)) { ctx.fillStyle = '#ffd36b'; ctx.font = 'bold 10px system-ui'; ctx.fillText('STEAL', x - 4, y - 8); }
      if (!f.dead) { ctx.fillStyle = '#000a'; ctx.fillRect(x, y - 5, f.w, 3); ctx.fillStyle = '#ff5a7a'; ctx.fillRect(x, y - 5, f.w * f.hp / f.max, 3); }
    }
    const b = g.boss;
    if (b && !b.dead) {
      const x = lerp(b.px, b.x, a), y = lerp(b.py, b.y, a);
      if (b.state && b.state.startsWith('wind')) { ctx.strokeStyle = '#ff5a7a'; ctx.lineWidth = 3; ctx.strokeRect(x - 4, y - 4, b.w + 8, b.h + 8); }
      sprite('boss', x, y, b.w, b.h, b.face, '#8a6a3a');
      if (b.flash > 0 && !R.calm.on) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x, y, b.w, b.h); }
    }
    for (const s of g.shots) {
      if (!s.on) continue;
      ctx.fillStyle = s.hostile ? (s.kind === 'bell' ? '#c4b9da' : '#ff5a7a') : '#5fe3e8';
      if (s.kind === 'bell') { ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, 0, 7); ctx.fill(); } else ctx.fillRect(s.x, s.y, s.w, s.h);
    }
    const p = g.p, px = lerp(p.px, p.x, a), py = lerp(p.py, p.y, a);
    const pose = p.atk > 0 ? 'attack' : !p.ground ? 'jump' : Math.abs(p.vx) > 20 ? 'run' : 'idle';
    if (!(p.inv > 0 && Math.floor(g.tick / 4) % 2)) {
      if (p.dash > 0) { ctx.globalAlpha = .3; sprite(pose, px - p.face * 14, py, p.w, p.h, p.face, '#3a6ad0'); ctx.globalAlpha = 1; }
      const sq = 1 + (p.squash || 0) * 0.3, tilt = g.mode === 'dead' ? -p.face * 1.3 : p.hurtT > 0 ? -p.face * 0.35 : p.dash > 0 ? p.face * 0.25 : p.atk > 0 && p.combo === 2 ? p.face * 0.3 : 0;
      ctx.save(); ctx.translate(px + p.w / 2, py + p.h); ctx.rotate(tilt); ctx.scale(1 / sq, p.dash > 0 ? sq * 0.84 : sq); ctx.translate(-(px + p.w / 2), -(py + p.h));
      const drawn = hero(Object.assign({}, p, { x: px, y: py }), g);
      if (!drawn) sprite(pose, px, py, p.w, p.h, p.face, '#3a6ad0'); ctx.restore();
      if (p.atk > 0 && !R.calm.on) {
        for (let i = 2; i >= 1; i--) {
          ctx.globalAlpha = i === 1 ? 0.24 : 0.1;
          hero(Object.assign({}, p, { x: px - p.face * i * 7, y: py, atk: Math.min(0.34, p.atk + i * 0.035) }), g);
        }
        ctx.globalAlpha = 1;
      }
    }
    if (p.atk > 0) { const box = NT.swordBox ? NT.swordBox(p) : null; if (box) { const cx = box.x + box.w / 2, cy = box.y + box.h / 2, k = Math.min(1, p.atk / 0.22), sw = (1 - k) * 2.6; ctx.fillStyle = p.combo === 2 ? 'rgba(255,90,122,.28)' : 'rgba(111,242,255,.22)'; ctx.beginPath(); ctx.ellipse(cx, cy, box.w / 2 + 4, box.h / 2 + 4, p.combo === 1 ? -0.5 * p.face : 0, -1.3 + (p.face < 0 ? Math.PI : 0), -1.3 + sw + (p.face < 0 ? Math.PI : 0)); ctx.lineTo(cx, cy); ctx.fill(); } }
    if (p.atk > 0) { const box = NT.swordBox ? NT.swordBox(p) : null; if (box) { const cx = box.x + box.w / 2, cy = box.y + box.h / 2; ctx.strokeStyle = p.weapon === 'spear' ? '#ffd36b' : p.combo === 2 ? '#ff5a7a' : '#5fe3e8'; ctx.lineWidth = p.combo === 2 ? 3 : 2; ctx.beginPath(); ctx.ellipse(cx, cy, box.w / 2, box.h / 2, p.combo === 1 ? -0.4 * p.face : 0, -1.4, 1.4); ctx.stroke(); } }
    for (const q of g.parts) if (q.on) {
      const k = Math.max(0, q.life / q.max); ctx.globalAlpha = k; ctx.fillStyle = q.color;
      if (q.size >= 3) { const s = q.size * (0.6 + k * 0.8); ctx.fillRect(q.x - s, q.y - 0.8, s * 2, 1.6); ctx.fillRect(q.x - 0.8, q.y - s, 1.6, s * 2); }
      else ctx.fillRect(q.x, q.y, q.size, q.size);
    }
    ctx.globalAlpha = 1; ctx.restore();
    if (b && !b.dead) { ctx.fillStyle = '#14102acc'; ctx.fillRect(W / 2 - 124, H - 22, 248, 12); ctx.strokeStyle = '#5fe3e8'; ctx.lineWidth = 1.5; ctx.strokeRect(W / 2 - 124, H - 22, 248, 12); const segs = 12, lit = Math.ceil(segs * b.hp / b.max); for (let i = 0; i < segs; i++) { ctx.fillStyle = i < lit ? (b.phase === 2 ? '#ff5a7a' : '#5fe3e8') : '#2a2040'; ctx.fillRect(W / 2 - 121 + i * 20, H - 19, 18, 6); } ctx.fillStyle = '#e8e4ff'; ctx.font = 'bold 10px system-ui'; ctx.fillText(NT.STORIES[g.story].boss, W / 2 - 124, H - 26); }
  };
  requestAnimationFrame(R.tick);
})();
