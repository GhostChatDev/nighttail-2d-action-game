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
  assert.ok(rootHtml.includes('NIGHTTAIL · NEON'));
});
