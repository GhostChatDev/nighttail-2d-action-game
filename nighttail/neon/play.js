// UI, input, pooled VFX, and pixel-art pose rendering for the separate neon Milestone 1 slice.
(function () {
  'use strict';
  const R = window.NeonRules, $ = id => document.getElementById(id);
  const canvas = $('game'), ctx = canvas.getContext('2d'), input = R.input();
  const held = new Set(), overlay = $('overlay');
  let game = null, paused = false, last = 0, accumulator = 0, audio = null, muted = false;
  let checkpoint = 0, endWait = 0, overlayLock = 0;
  try { checkpoint = localStorage.getItem('nighttail.neon.checkpoint.v1') === '1' ? 1 : 0; } catch (_) {}
  $('motion').checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('flash').checked = $('motion').checked;

  // Pooled particles and trails (no allocations inside the loop)
  const DUST_POOL = Array.from({ length: 24 }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 14, color: '#22dde8', size: 3 }));
  const TRAIL_POOL = Array.from({ length: 12 }, () => ({ active: false, x: 0, y: 0, face: 1, life: 0, color: '#22dde8' }));

  function spawnDust(x, y, count, color, speed) {
    if ($('motion').checked) return;
    let spawned = 0;
    for (let i = 0; i < DUST_POOL.length && spawned < count; i++) {
      const d = DUST_POOL[i];
      if (!d.active) {
        d.active = true; d.x = x; d.y = y;
        const angle = -Math.PI * (0.15 + 0.7 * (spawned / Math.max(1, count - 1)));
        d.vx = Math.cos(angle) * speed * (spawned % 2 ? 1 : -1);
        d.vy = Math.sin(angle) * speed * 0.65;
        d.life = 14; d.max = 14; d.color = color; d.size = spawned % 2 ? 3 : 2;
        spawned++;
      }
    }
  }

  function spawnTrail(p, color) {
    if ($('motion').checked) return;
    for (let i = 0; i < TRAIL_POOL.length; i++) {
      const t = TRAIL_POOL[i];
      if (!t.active) {
        t.active = true; t.x = p.x; t.y = p.y; t.face = p.face; t.life = 8; t.color = color || '#22dde8';
        return;
      }
    }
  }

  function stepEffects() {
    for (let i = 0; i < DUST_POOL.length; i++) {
      const d = DUST_POOL[i];
      if (d.active) {
        d.x += d.vx * R.STEP; d.y += d.vy * R.STEP; d.vy += 260 * R.STEP;
        if (--d.life <= 0) d.active = false;
      }
    }
    for (let i = 0; i < TRAIL_POOL.length; i++) {
      const t = TRAIL_POOL[i];
      if (t.active && --t.life <= 0) t.active = false;
    }
  }

  function sound(name) {
    if (muted || !audio || audio.state !== 'running') return;
    const frequencies = { attack: 260, laser: 520, hit: 140, hurt: 95, jump: 340, dash: 200, land: 120, enemy: 180, down: 110, checkpoint: 600 };
    if (!frequencies[name]) return;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'square'; osc.frequency.value = frequencies[name]; gain.gain.setValueAtTime(0.035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.07); osc.connect(gain); gain.connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + 0.07);
  }
  function unlock() {
    try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (_) {}
  }
  function saveCheckpoint(value) { checkpoint = value; try { localStorage.setItem('nighttail.neon.checkpoint.v1', String(value)); } catch (_) {} }
  function clearInputs() {
    held.clear(); input.left = false; input.right = false; input.jumpHeld = false; input.buffer = {};
    stick.active = false; stick.id = null; stick.x = 0; stick.y = 0; stick.jumped = false;
    if (typeof stickKnob !== 'undefined' && stickKnob) stickKnob.style.transform = 'translate3d(0,0,0)';
    if (typeof stickBase !== 'undefined' && stickBase) stickBase.classList.remove('active');
    document.querySelectorAll('[data-key]').forEach(b => b.classList.remove('held'));
  }
  function panel(title, message, buttons, lockFrames) {
    $('title').textContent = title; $('message').textContent = message;
    for (const name of ['start', 'continue', 'retry', 'restart']) $(name).hidden = !buttons.includes(name);
    overlay.hidden = false;
    overlayLock = lockFrames || 0;
  }
  function enter() { clearInputs(); paused = false; endWait = 0; overlayLock = 0; overlay.hidden = true; last = 0; accumulator = 0; }
  $('start').addEventListener('click', () => { unlock(); game = R.create(0); saveCheckpoint(0); enter(); });
  $('continue').addEventListener('click', () => {
    unlock();
    if (!game) game = R.create(checkpoint);
    else if (game.mode === 'clear') { R.next(game); saveCheckpoint(1); }
    enter();
  });
  $('retry').addEventListener('click', () => { unlock(); if (game) R.retry(game); else game = R.create(checkpoint); enter(); });
  $('restart').addEventListener('click', () => { unlock(); game = R.create(0); saveCheckpoint(0); enter(); });
  function pause() {
    if (!game || game.mode !== 'play') return;
    if (paused) { enter(); return; }
    paused = true; clearInputs(); panel('Paused', 'Take your time. Continue when ready.', ['continue', 'restart']);
  }
  $('pause').addEventListener('click', pause);
  $('mute').addEventListener('click', () => { muted = !muted; $('mute').textContent = muted ? 'Unmute' : 'Mute'; $('mute').setAttribute('aria-pressed', String(muted)); if (!muted) unlock(); });
  const mapping = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'attack', KeyK: 'heavy', KeyL: 'laser' };
  const stick = { active: false, id: null, x: 0, y: 0, jumped: false };
  const stickZone = $('stickZone'), stickBase = $('stickBase'), stickKnob = $('stickKnob');
  const padPrev = {};

  function stickSet(dx, dy) {
    const r = Math.max(36, ((stickZone && stickZone.clientWidth) || 110) * 0.36);
    const len = Math.hypot(dx, dy) || 1, cl = Math.min(len, r);
    const nx = (dx / len) * (cl / r), ny = (dy / len) * (cl / r);
    stick.x = Math.abs(nx) > 0.22 ? nx : 0;
    stick.y = Math.abs(ny) > 0.22 ? ny : 0;
    if (stickKnob) stickKnob.style.transform = `translate3d(${((dx / len) * cl).toFixed(1)}px,${((dy / len) * cl).toFixed(1)}px,0)`;
    if (stick.y < -0.58 && !stick.jumped && game && !paused && game.mode === 'play') {
      stick.jumped = true; R.press(input, 'jump');
    } else if (stick.y > -0.35) {
      stick.jumped = false;
    }
    updateHeld();
  }
  function stickClear() {
    stick.active = false; stick.id = null; stick.x = 0; stick.y = 0; stick.jumped = false;
    if (stickKnob) stickKnob.style.transform = 'translate3d(0,0,0)';
    if (stickBase) stickBase.classList.remove('active');
    updateHeld();
  }
  if (stickZone) {
    const moveStick = e => {
      const rect = stickZone.getBoundingClientRect();
      stickSet(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
    };
    stickZone.addEventListener('pointerdown', e => {
      e.preventDefault(); unlock();
      stick.active = true; stick.id = e.pointerId;
      if (stickBase) stickBase.classList.add('active');
      try { stickZone.setPointerCapture(e.pointerId); } catch (_) {}
      moveStick(e);
    });
    stickZone.addEventListener('pointermove', e => { if (stick.active && e.pointerId === stick.id) { e.preventDefault(); moveStick(e); } });
    const endStick = e => { if (e.pointerId === stick.id) stickClear(); };
    stickZone.addEventListener('pointerup', endStick);
    stickZone.addEventListener('pointercancel', endStick);
    stickZone.addEventListener('lostpointercapture', stickClear);
  }
  if ($('fullscreen')) {
    $('fullscreen').addEventListener('click', () => {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().then(() => {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
        }).catch(() => {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
  }
  function pollGamepad() {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (let i = 0; i < list.length; i++) if (list[i] && list[i].connected) { gp = list[i]; break; }
    if (!gp) {
      held.delete('pad:left'); held.delete('pad:right'); held.delete('pad:jump');
      return;
    }
    if ($('pad-status')) $('pad-status').textContent = 'Gamepad: ' + (gp.id.split('(')[0].trim().slice(0, 18) || 'Connected');
    const b = idx => Boolean(gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.45));
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const left = ax < -0.28 || b(14), right = ax > 0.28 || b(15), jump = b(0) || ay < -0.62;
    if (left) held.add('pad:left'); else held.delete('pad:left');
    if (right) held.add('pad:right'); else held.delete('pad:right');
    if (jump) held.add('pad:jump'); else held.delete('pad:jump');
    if (overlayLock > 0) overlayLock--;
    const trig = { a: b(0), b: b(1), jump, attack: b(2), dash: b(1) || b(4) || b(5), laser: b(3), heavy: b(6) || b(7), pause: b(9), select: b(8) };
    if (!overlay.hidden) {
      if (overlayLock <= 0) {
        if ((trig.a && !padPrev.a) || (trig.pause && !padPrev.pause)) {
          const primary = ['continue', 'retry', 'start', 'restart'].map($).find(el => el && !el.hidden);
          if (primary) primary.click();
        } else if (trig.b && !padPrev.b && paused) {
          enter();
        } else if (trig.select && !padPrev.select) {
          const secondary = ['retry', 'restart', 'start'].map($).find(el => el && !el.hidden);
          if (secondary) secondary.click();
        }
      }
    } else if (trig.pause && !padPrev.pause) {
      pause();
    } else if (game && !paused && game.mode === 'play') {
      for (const k of ['jump', 'attack', 'dash', 'laser', 'heavy']) {
        if (trig[k] && !padPrev[k]) R.press(input, k);
      }
    }
    Object.assign(padPrev, trig);
    updateHeld();
  }
  function updateHeld() {
    input.left = stick.x < -0.22 || [...held].some(k => mapping[k] === 'left' || k === 'touch:left' || k === 'pad:left');
    input.right = stick.x > 0.22 || [...held].some(k => mapping[k] === 'right' || k === 'touch:right' || k === 'pad:right');
    input.jumpHeld = stick.y < -0.5 || [...held].some(k => mapping[k] === 'jump' || k === 'touch:jump' || k === 'pad:jump');
  }
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) pause(); return; }
    const action = mapping[e.code]; if (!action) return; e.preventDefault();
    if (!held.has(e.code) && game && !paused && game.mode === 'play') { held.add(e.code); if (!['left', 'right'].includes(action)) R.press(input, action); updateHeld(); unlock(); }
  });
  addEventListener('keyup', e => { held.delete(e.code); updateHeld(); });
  document.querySelectorAll('[data-key]').forEach(button => {
    const action = button.dataset.key, token = 'touch:' + action;
    button.addEventListener('pointerdown', e => {
      e.preventDefault(); if (!game || paused || game.mode !== 'play') return;
      unlock(); button.setPointerCapture(e.pointerId); held.add(token); button.classList.add('held');
      if (!['left', 'right'].includes(action)) R.press(input, action); updateHeld();
    });
    function release() { held.delete(token); button.classList.remove('held'); updateHeld(); }
    button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
  });
  addEventListener('blur', () => { clearInputs(); if (game && !paused && game.mode === 'play') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && game && !paused && game.mode === 'play') pause(); last = 0; });

  function rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function frame(time) {
    if (!last) last=time;
    const delta=Math.min((time-last)/1000,0.1); last=time;
    pollGamepad();
    if (game && !paused && !document.hidden) {
      const prevMode=game.mode;
      accumulator+=delta; let steps=0;
      while(accumulator>=R.STEP && steps<5){
        R.step(game,input); stepEffects(); accumulator-=R.STEP; steps++;
        const p=game.player;
        if(game.mode==='play' && p.dash && game.tick%2===0) spawnTrail(p);
        for(const event of game.events) {
          sound(event);
          if(event==='land') spawnDust(p.x+9,p.y+30,6,'#f5f4ec',70);
          if(event==='hit') spawnDust(game.foe.x,game.foe.y+12,8,'#22dde8',90);
          if(event==='dash') spawnDust(p.x+9,p.y+30,4,'#f02b96',55);
        }
        game.events.length=0;
      }
      if(steps===5) accumulator=0;
      if(prevMode==='play' && game.mode!=='play'){
        if(game.mode==='clear') saveCheckpoint(1);
        clearInputs();
        endWait = 28;
      }
      if(game.mode!=='play' && overlay.hidden){
        if(endWait > 0) endWait--;
        if(endWait <= 0){
          if(game.mode==='clear') panel('Guard defeated','Checkpoint reached. The laser drone is next. Jump or use the ledges to line up your laser.',['continue'], 18);
          else if(game.mode==='win') panel('Room cleared','Both opponents defeated. Practice again or return to the castle.',['restart'], 18);
          else if(game.mode==='dead') panel('Defeated','Retry from your latest checkpoint.',['retry','restart'], 18);
        }
      }
    }
    if(game){
      $('health').textContent='Health: '+game.player.hp+' / 5';
      $('stage').textContent=game.wave?'Laser drone':'Ground guard';
      $('foe-hp').textContent='Foe: '+game.foe.hp+' / '+game.foe.maxHp;
    }
    window.NeonRender.draw(ctx,game,paused?1:accumulator/R.STEP,{motion:$('motion').checked,flash:$('flash').checked,debug:$('debug').checked},DUST_POOL,TRAIL_POOL);
    requestAnimationFrame(frame);
  }
  if(checkpoint) panel('Neon training room','Continue from your saved drone checkpoint, or start over.',['start','continue']);
  window.NeonPlay = { stick, stickSet, stickClear, pollGamepad, input, getGame: () => game, getEndWait: () => endWait, getOverlayLock: () => overlayLock };
  requestAnimationFrame(frame);
})();
