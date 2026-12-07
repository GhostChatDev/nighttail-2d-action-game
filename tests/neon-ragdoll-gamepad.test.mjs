import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const R = createRequire(import.meta.url)('../nighttail/neon/rules.js');

test('ANIM_PACK, secondary scarf/tail chains, and 6-limb articulated defeat ragdoll step and render cleanly', () => {
  const g = R.create(), i = R.input();
  R.step(g, i);
  assert.equal(g.player.headband.length, 4);
  assert.equal(g.player.tail.length, 4);
  g.foe.hp = 1; g.player.x = 280; g.player.px = 280;
  R.press(i, 'heavy');
  for (let k = 0; k < 25; k++) R.step(g, i);
  assert.equal(g.mode, 'clear');
  assert.ok(g.foe.ragdoll && g.foe.ragdoll.active);
  assert.equal(g.foe.ragdoll.parts.length, 6);
  const y0 = g.foe.ragdoll.parts[0].y;
  R.step(g, i);
  assert.notEqual(g.foe.ragdoll.parts[0].y, y0, 'ragdoll limbs continue stepping with gravity and floor bounce after clear');

  const renderCode = readFileSync(new URL('../nighttail/neon/render.js', import.meta.url), 'utf8');
  const win = { NeonRules: R };
  new Function('window', renderCode)(win);
  assert.ok(win.NeonRender && win.NeonRender.ANIM_PACK);
  for (const state of ['idle', 'turn', 'runStart', 'runLoop', 'runStop', 'jump', 'fall', 'land', 'dash', 'airDash', 'combo1', 'combo2', 'combo3', 'air', 'heavy', 'laser', 'hurt', 'defeat']) {
    assert.ok(win.NeonRender.ANIM_PACK[state], 'ANIM_PACK missing state: ' + state);
  }
  const calls = [], rotatedRects = [];
  let inRot = false;
  const ctx = {
    save() {}, restore() { inRot = false; }, translate() {}, scale() {},
    rotate(angle) { inRot = true; calls.push({ type: 'rotate', angle }); },
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    arc(x, y, radius) { calls.push({ type: 'arc', radius }); },
    fillRect(x, y, w, h) {
      calls.push({ type: 'rect', w, h });
      if (inRot) rotatedRects.push({ x, y, w, h });
    },
    strokeRect() {}, fillText() {}, drawImage() {}
  };
  win.NeonRender.draw(ctx, g, 1, { motion: false, flash: false, debug: false }, [], []);
  assert.equal(calls.filter(c => c.type === 'rotate').length, 6, 'drawRagdoll rotated all 6 articulated limbs');
  assert.equal(rotatedRects.length, 12, 'drawRagdoll drew primary and highlight rects for all 6 limbs');
});

test('gamepad layout, virtual thumbstick deadzone/jump edges, overlay lockout, and root launcher work at runtime', () => {
  const neonHtml = readFileSync(new URL('../nighttail/neon/index.html', import.meta.url), 'utf8');
  const neonPlay = readFileSync(new URL('../nighttail/neon/play.js', import.meta.url), 'utf8');
  const rootHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(neonHtml.includes('id="stickZone"') && neonHtml.includes('id="stickKnob"') && neonHtml.includes('class="cluster"'));
  assert.match(rootHtml, /label:'NIGHTTAIL · NEON',kind:'gold',run:\(\)=>\{location\.href='nighttail\/neon\/'\}/);

  const els = {};
  const makeEl = id => ({
    id, hidden: id === 'continue' || id === 'retry' || id === 'restart', textContent: '', checked: false, clientWidth: 110,
    style: { transform: '' }, dataset: {},
    classList: { add() {}, remove() {} },
    setAttribute() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 110, height: 110 }),
    addEventListener(ev, fn) { this['on' + ev] = fn; },
    click() { if (this.onclick) this.onclick(); }
  });
  for (const id of ['game', 'overlay', 'motion', 'flash', 'debug', 'title', 'message', 'start', 'continue', 'retry', 'restart', 'pause', 'mute', 'stickZone', 'stickBase', 'stickKnob', 'fullscreen', 'pad-status', 'health', 'stage', 'foe-hp']) {
    els[id] = makeEl(id);
  }
  els.game.getContext = () => ({
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, arc() {},
    fillRect() {}, strokeRect() {}, fillText() {}, drawImage() {}
  });
  let padState = null, rafCb = null;
  const win = {
    NeonRules: R,
    NeonRender: { draw() {} },
    matchMedia: () => ({ matches: false }),
    localStorage: { getItem: () => null, setItem() {} },
    navigator: { getGamepads: () => (padState ? [padState] : []) },
    document: {
      hidden: false, documentElement: {},
      getElementById: id => els[id] || (els[id] = makeEl(id)),
      querySelectorAll: () => [],
      addEventListener() {}
    },
    addEventListener() {},
    requestAnimationFrame: fn => { rafCb = fn; }
  };
  new Function('window', 'document', 'navigator', 'localStorage', 'matchMedia', 'addEventListener', 'requestAnimationFrame', neonPlay)(
    win, win.document, win.navigator, win.localStorage, win.matchMedia, win.addEventListener, win.requestAnimationFrame
  );
  const P = win.NeonPlay;
  assert.ok(P, 'NeonPlay runtime helpers exposed');

  // Gamepad A on title overlay clicks Start and begins play
  const btn = p => ({ pressed: Boolean(p), value: p ? 1 : 0 });
  padState = { connected: true, id: 'Xbox Wireless Controller', axes: [0, 0], buttons: Array.from({ length: 16 }, (_, idx) => btn(idx === 0)) };
  P.pollGamepad();
  assert.equal(els.overlay.hidden, true, 'gamepad A pressed on title overlay starts the room');
  assert.equal(P.getGame().mode, 'play');

  // Virtual thumbstick deadzone (< 0.22) vs active horizontal deflection and upward jump edge
  P.stickSet(4, 0);
  assert.equal(P.stick.x, 0, 'small thumbstick movement stays inside deadzone');
  assert.equal(P.input.right, false);
  P.stickSet(35, 0);
  assert.ok(P.stick.x > 0.5, 'thumbstick deflection outside deadzone registers');
  assert.equal(P.input.right, true);
  P.stickSet(0, -35);
  assert.equal(P.stick.jumped, true, 'upward thumbstick deflection triggers jump edge');
  assert.ok(P.input.buffer.jump > 0, 'upward stick buffered jump input');
  P.stickClear();
  assert.equal(P.input.right, false);

  // Defeat/clear ragdoll visibility window: overlay waits 28 frames before opening, and locks gamepad mashing for 18 frames
  const g = P.getGame();
  g.foe.hp = 1; g.player.x = 280; g.player.px = 280;
  padState.buttons[0] = btn(false);
  let t = 16;
  rafCb(t); // initializes last = 16
  R.press(P.input, 'heavy');
  for (let k = 0; k < 25 && g.mode === 'play'; k++) { t += 17; rafCb(t); }
  assert.equal(g.mode, 'clear');
  assert.equal(els.overlay.hidden, true, 'overlay stays hidden right after defeat so ragdoll knockdown is visible');
  assert.ok(P.getEndWait() > 0);
  while (els.overlay.hidden) { t += 17; rafCb(t); }
  assert.equal(els.overlay.hidden, false, 'overlay opens after ragdoll settles');
  assert.equal(P.getOverlayLock(), 18, 'overlay lockout prevents accidental button-mash dismissal');

  // Mashing A or B during overlayLock does NOT dismiss the overlay
  padState.buttons[0] = btn(false); P.pollGamepad();
  padState.buttons[0] = btn(true); P.pollGamepad();
  assert.equal(els.overlay.hidden, false, 'A press during lockout does not dismiss Guard defeated panel');
});
