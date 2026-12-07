// UI, input and placeholder rendering for the separate neon practice room.
(function () {
  'use strict';
  const R = window.NeonRules, $ = id => document.getElementById(id);
  const canvas = $('game'), ctx = canvas.getContext('2d'), input = R.input();
  const held = new Set(), overlay = $('overlay');
  let game = null, paused = false, last = 0, accumulator = 0, audio = null, muted = false;
  let checkpoint = 0;
  try { checkpoint = localStorage.getItem('nighttail.neon.checkpoint.v1') === '1' ? 1 : 0; } catch (_) {}
  $('motion').checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('flash').checked = $('motion').checked;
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
    document.querySelectorAll('[data-key]').forEach(b => b.classList.remove('held'));
  }
  function panel(title, message, buttons) {
    $('title').textContent = title; $('message').textContent = message;
    for (const name of ['start', 'continue', 'retry', 'restart']) $(name).hidden = !buttons.includes(name);
    overlay.hidden = false;
  }
  function enter() { clearInputs(); paused = false; overlay.hidden = true; last = 0; accumulator = 0; }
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
  function updateHeld() { input.left = [...held].some(k => mapping[k] === 'left' || k === 'touch:left'); input.right = [...held].some(k => mapping[k] === 'right' || k === 'touch:right'); input.jumpHeld = [...held].some(k => mapping[k] === 'jump' || k === 'touch:jump'); }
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
  function rect(x,y,w,h,color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x),Math.round(y),w,h); }
  function draw(alpha) {
    ctx.imageSmoothingEnabled = false;
    rect(0,0,R.W,R.H,'#10102b'); rect(0,152,R.W,68,'#1b153b');
    for (let x=0;x<R.W;x+=48) { rect(x,85+(x%96?22:0),32,135,'#30204d'); rect(x+8,110+(x%96?22:0),4,30,'#22dde8'); }
    rect(0,R.FLOOR,R.W,50,'#30204d'); rect(0,R.FLOOR,R.W,3,'#22dde8');
    for (let x=0;x<R.W;x+=32) rect(x,R.FLOOR+15,24,2,'#665486');
    if (!game) return;
    const p=game.player, f=game.foe, x=p.px+(p.x-p.px)*alpha, y=p.py+(p.y-p.py)*alpha;
    if (f.kind === 'guard') {
      rect(f.x,f.y,f.w,f.h,f.flash && !$('flash').checked ? '#f5f4ec' : '#f02b96'); rect(f.x+3,f.y+5,14,5,'#10102b');
      if (f.state === 'windup') rect(f.face<0?f.x-28:f.x+f.w,f.y+5,28,2,'#ff8a30');
      if (f.state === 'strike') rect(f.face<0?f.x-28:f.x+f.w,f.y+5,28,9,'#ff8a30');
    } else {
      rect(f.x,f.y,f.w,f.h,f.flash && !$('flash').checked ? '#f5f4ec' : '#f02b96'); rect(f.x+7,f.y+6,12,6,'#10102b');
      if (f.state === 'charge') { for(let yy=0;yy<R.FLOOR;yy+=10) rect(f.beamX-2,yy,4,6,'#ff8a30'); }
      if (f.state === 'fire') rect(f.beamX-7,0,14,R.FLOOR,'#ff8a30');
    }
    if (!p.inv || $('flash').checked || Math.floor(p.inv/4)%2===0) {
      rect(x,y,p.w,p.h,'#22dde8'); rect(x+2,y+4,14,6,'#10102b'); rect(x+(p.face>0?12:2),y+6,4,2,'#f5f4ec');
      rect(x+(p.face>0?-6:18),y+13,6,5,'#f02b96');
    }
    const hit=R.attackBox(p);
    if (hit) rect(hit.x,hit.y,Math.min(hit.w,R.W),hit.h,p.attack.name==='laser'?'#22dde8':'#f5f4ec');
    if ($('debug').checked) {
      ctx.strokeStyle='#9befc1'; ctx.lineWidth=1; ctx.strokeRect(p.x,p.y,p.w,p.h); ctx.strokeRect(f.x,f.y,f.w,f.h);
      if(hit){ctx.strokeStyle='#ff8a30';ctx.strokeRect(hit.x,hit.y,hit.w,hit.h);}
      ctx.fillStyle='#f5f4ec';ctx.font='10px monospace';ctx.fillText((p.attack?p.attack.name:'idle')+' / '+R.phase(p)+' | '+f.state,8,15);
    }
  }
  function frame(time) {
    if (!last) last=time;
    const delta=Math.min((time-last)/1000,0.1); last=time;
    if (game && !paused && game.mode==='play' && !document.hidden) {
      accumulator+=delta; let steps=0;
      while(accumulator>=R.STEP && steps<5){R.step(game,input);accumulator-=R.STEP;steps++;}
      if(steps===5) accumulator=0;
      for(const event of game.events) sound(event); game.events.length=0;
      if(game.mode==='clear'){saveCheckpoint(1);clearInputs();panel('Guard defeated','Checkpoint reached. The laser drone is next.',['continue']);}
      if(game.mode==='win'){clearInputs();panel('Room cleared','Both opponents defeated. Practice again or return to the castle.',['restart']);}
      if(game.mode==='dead'){clearInputs();panel('Defeated','Retry from your latest checkpoint.',['retry','restart']);}
    }
    if(game){$('health').textContent='Health: '+game.player.hp+' / 5';$('stage').textContent=game.wave?'Laser drone':'Ground guard';}
    draw(accumulator/R.STEP); requestAnimationFrame(frame);
  }
  if(checkpoint) panel('Neon training room','Continue from your saved drone checkpoint, or start over.',['start','continue']);
  requestAnimationFrame(frame);
})();
