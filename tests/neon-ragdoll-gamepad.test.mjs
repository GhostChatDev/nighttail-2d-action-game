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
  const calls = [];
  const ctx = {
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    arc(x, y, radius) { calls.push({ type: 'arc', radius }); },
    fillRect(x, y, w, h) { calls.push({ type: 'rect', w, h }); },
    strokeRect() {}, fillText() {}, drawImage() {}
  };
  win.NeonRender.draw(ctx, g, 1, { motion: false, flash: false, debug: false }, [], []);
  assert.ok(calls.some(c => c.type === 'rect'), 'draw rendered ragdoll limbs and stage');
});

test('gamepad layout, virtual thumbstick, and root Nighttail Neon launcher button exist', () => {
  const neonHtml = readFileSync(new URL('../nighttail/neon/index.html', import.meta.url), 'utf8');
  const neonPlay = readFileSync(new URL('../nighttail/neon/play.js', import.meta.url), 'utf8');
  const rootHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(neonHtml.includes('id="stickZone"'));
  assert.ok(neonHtml.includes('id="stickKnob"'));
  assert.ok(neonHtml.includes('class="cluster"'));
  assert.ok(neonPlay.includes('pollGamepad'));
  assert.ok(neonPlay.includes('navigator.getGamepads'));
  assert.ok(neonPlay.includes('!overlay.hidden'), 'gamepad A/Start activates visible overlay buttons');
  assert.ok(neonPlay.includes('primary.click()'), 'gamepad triggers primary overlay button click');
  assert.ok(rootHtml.includes('NIGHTTAIL · NEON'));
});
