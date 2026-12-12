import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const R = createRequire(import.meta.url)('../nighttail/neon/rules.js');
const tick = (g, i, n = 1) => { for (let k = 0; k < n; k++) R.step(g, i); };
const finish = (g, i) => {
  for (let k = 0; k < 120 && g.player.attack && g.mode === 'play'; k++) R.step(g, i);
  if (g.mode === 'play') assert.equal(g.player.attack, null);
  else assert.ok(['clear', 'win', 'dead'].includes(g.mode));
};

test('all attacks expose exact startup, active and recovery hitbox windows', () => {
  const p = R.create().player;
  for (const [name, m] of Object.entries(R.MOVES)) {
    p.attack = { name, frame: 0, dir: 1 };
    for (let f = 0; f < m.startup + m.active + m.recovery; f++) {
      p.attack.frame = f;
      const active = f >= m.startup && f < m.startup + m.active;
      assert.equal(Boolean(R.attackBox(p)), active, `${name} frame ${f}`);
      assert.equal(R.phase(p), f < m.startup ? 'startup' : active ? 'active' : 'recovery');
    }
  }
});

test('three ground strikes execute in order; recovery is not cancelled', () => {
  const g = R.create(), i = R.input();
  for (const name of ['combo1', 'combo2', 'combo3']) {
    R.press(i, 'attack'); tick(g, i);
    assert.equal(g.player.attack.name, name);
    const m = R.MOVES[name];
    while (g.player.attack.frame < m.startup + m.active + m.recovery - 3) tick(g, i);
    if (name !== 'combo3') {
      R.press(i, 'attack'); tick(g, i);
      assert.equal(g.player.attack.name, name);
      // Remove this probe input, then issue a fresh buffered strike next iteration.
      i.buffer = {};
    }
    finish(g, i);
  }
});

test('late recovery buffers an attack while early input expires', () => {
  const g = R.create(), i = R.input();
  R.press(i, 'heavy'); tick(g, i); R.press(i, 'attack'); finish(g, i);
  tick(g, i); assert.equal(g.player.attack, null);
  R.press(i, 'attack'); tick(g, i);
  while (g.player.attack.frame < 18) tick(g, i);
  R.press(i, 'attack'); tick(g, i, 3);
  assert.equal(g.player.attack.name, 'combo2');
});

test('one-way ledge collision, coyote jump and pre-landing buffered jump', () => {
  const g = R.create(), i = R.input(), p = g.player;
  p.x = 130; p.y = 130; p.py = 130; p.ground = false; p.vy = 200;
  tick(g, i, 4); assert.equal(p.y, R.PLATFORMS[0].y - p.h); assert.ok(p.ground);
  p.x = 190; tick(g, i); assert.equal(p.ground, false);
  R.press(i, 'jump'); i.jumpHeld = true; tick(g, i); assert.ok(p.vy < 0); assert.equal(p.jumps, 1);
  p.x = 60; p.y = 188; p.py = 188; p.vy = 200; p.ground = false; p.coyote = 0; p.jumps = 2;
  R.press(i, 'jump'); tick(g, i); assert.ok(p.ground);
  tick(g, i); assert.ok(p.vy < 0); assert.equal(p.jumps, 1);
});

test('air dash is available once until landing; dash protects from damage', () => {
  const g = R.create(), i = R.input(), p = g.player;
  i.jumpHeld = true; R.press(i, 'jump'); tick(g, i);
  p.y = 20; p.py = 20; // Enough altitude to remain airborne through the cooldown.
  R.press(i, 'dash'); tick(g, i); assert.ok(p.airDash); assert.ok(p.dash);
  assert.equal(R.damagePlayer(g), false);
  tick(g, i, 29); R.press(i, 'dash'); tick(g, i); assert.equal(p.dash, 0);
  tick(g, i, 100); assert.ok(p.ground); assert.equal(p.airDash, false);
});

test('laser hits left and right once, misses targets outside its vertical band', () => {
  for (const face of [-1, 1]) {
    const g = R.create(), i = R.input();
    g.player.x = 240; g.player.face = face;
    g.foe.x = face > 0 ? 330 : 140;
    R.press(i, 'laser'); tick(g, i, 30); assert.equal(g.foe.hp, 5);
  }
  const g = R.create(), i = R.input(); g.foe.y = 60;
  R.press(i, 'laser'); tick(g, i, 30); assert.equal(g.foe.hp, 6);
});

test('drone locks warning column, then damages once through invulnerability', () => {
  const g = R.create(1), i = R.input(); tick(g, i, 60);
  assert.equal(g.foe.state, 'charge'); const aim = g.foe.beamX;
  g.player.x += 30; tick(g, i, 20); assert.equal(g.foe.beamX, aim);
  g.player.x = aim - 9; g.player.vx = 0; tick(g, i, 16);
  assert.equal(g.player.hp, 5); tick(g, i, 2); assert.equal(g.player.hp, 4);
  tick(g, i, 10); assert.equal(g.player.hp, 4);
});

test('fresh room can reach both clears and retry preserves checkpoint/deaths', () => {
  const g = R.create(), i = R.input();
  // Actual damage rules, not forced HP/clear flags. Lasers teach range before approach.
  for (let k = 0; k < 6; k++) { R.press(i, 'laser'); tick(g, i); finish(g, i); }
  assert.equal(g.mode, 'clear'); R.next(g); assert.equal(g.checkpoint, 1);
  for (let k = 0; k < 5; k++) {
    R.press(i, 'laser'); tick(g, i, 5);
    i.jumpHeld = true; R.press(i, 'jump'); tick(g, i); finish(g, i);
    tick(g, i, 50);
  }
  assert.equal(g.mode, 'win');
  const retry = R.create(1); retry.player.hp = 1; R.damagePlayer(retry);
  assert.equal(retry.mode, 'dead'); R.retry(retry);
  assert.equal(retry.deaths, 1); assert.equal(retry.wave, 1); assert.equal(retry.player.hp, 5);
});

test('neon checkpoint round-trips using its own storage code without touching other saves', () => {
  const code = readFileSync(new URL('../nighttail/neon/play.js', import.meta.url), 'utf8');
  const saveBody = code.match(/function saveCheckpoint\(value\) \{([^\n]+)\}/)[1];
  const store = new Map([['castle-save', 'untouched']]); let checkpoint = 0;
  const localStorage = { setItem: (k, v) => store.set(k, v) };
  const save = new Function('localStorage', 'value', `let checkpoint; ${saveBody}; return checkpoint;`);
  checkpoint = save(localStorage, 1); assert.equal(checkpoint, 1);
  const restored = store.get('nighttail.neon.checkpoint.v1') === '1' ? 1 : 0;
  assert.equal(R.create(restored).foe.kind, 'drone'); assert.equal(store.get('castle-save'), 'untouched');
});


