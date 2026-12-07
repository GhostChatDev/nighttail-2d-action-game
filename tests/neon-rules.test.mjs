import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../nighttail/neon/rules.js');
const advance = (g, i, count) => { for (let n = 0; n < count; n++) R.step(g, i); };
const waitAttack = (g, i) => { let n = 0; while (g.player.attack && n++ < 100) R.step(g, i); assert.ok(n < 100); };

test('movement clamps to room and supports double jump', () => {
  const g = R.create(), i = R.input(); i.left = true; advance(g, i, 100); assert.equal(g.player.x, 0);
  i.left = false; i.jumpHeld = true; R.press(i, 'jump'); R.step(g, i); assert.equal(g.player.jumps, 1);
  R.press(i, 'jump'); R.step(g, i); assert.equal(g.player.jumps, 2); const vy = g.player.vy;
  R.press(i, 'jump'); R.step(g, i); assert.ok(g.player.vy > vy);
  advance(g, i, 120); assert.equal(g.player.y, R.FLOOR - g.player.h); assert.equal(g.player.ground, true);
});

test('combos cycle with buffered input and defined attack windows', () => {
  const g = R.create(), i = R.input();
  for (const name of ['combo1', 'combo2', 'combo3']) {
    R.press(i, 'attack'); R.step(g, i); assert.equal(g.player.attack.name, name);
    const move = R.MOVES[name]; assert.equal(R.phase(g.player), 'startup');
    while (g.player.attack.frame < move.startup) R.step(g, i);
    assert.equal(R.phase(g.player), 'active'); assert.ok(R.attackBox(g.player));
    while (g.player.attack.frame < move.startup + move.active) R.step(g, i);
    assert.equal(R.phase(g.player), 'recovery'); assert.equal(R.attackBox(g.player), null);
    if (name !== 'combo3') {
      while (g.player.attack && g.player.attack.frame < move.startup + move.active + move.recovery - 3) R.step(g, i);
      R.press(i, 'attack'); waitAttack(g, i); R.step(g, i);
      assert.equal(g.player.attack.name, name === 'combo1' ? 'combo2' : 'combo3');
      waitAttack(g, i);
      if (name === 'combo1') { R.press(i, 'attack'); R.step(g, i); assert.equal(g.player.attack.name, 'combo3'); waitAttack(g, i); break; }
    } else waitAttack(g, i);
  }
});

test('air, dash, heavy and laser attacks use their own timings', () => {
  for (const name of ['air', 'dash', 'heavy', 'laser']) {
    const g = R.create(), i = R.input();
    if (name === 'air') { i.jumpHeld = true; R.press(i, 'jump'); R.step(g, i); }
    if (name === 'dash') R.press(i, 'dash');
    R.press(i, name === 'air' || name === 'dash' ? 'attack' : name); R.step(g, i);
    assert.equal(g.player.attack.name, name);
    assert.ok(R.MOVES[name].startup > 0 && R.MOVES[name].active > 0 && R.MOVES[name].recovery > 0);
  }
});

test('laser hits only in active window and only once per attack', () => {
  const g = R.create(), i = R.input(); const hp = g.foe.hp;
  R.press(i, 'laser'); R.step(g, i); advance(g, i, R.MOVES.laser.startup - 1); assert.equal(g.foe.hp, hp);
  advance(g, i, 20); assert.equal(g.foe.hp, hp - 1);
});

test('enemy windups, damage and invulnerability are fair', () => {
  const g = R.create(), i = R.input(); g.player.x = 270; g.player.px = 270;
  R.step(g, i); assert.equal(g.foe.state, 'windup'); const hp = g.player.hp;
  advance(g, i, 29); assert.equal(g.player.hp, hp); advance(g, i, 5); assert.equal(g.player.hp, hp - 1);
  assert.equal(R.damagePlayer(g), false); assert.equal(g.player.hp, hp - 1);
  const d = R.create(1), di = R.input(); advance(d, di, 60); assert.equal(d.foe.state, 'charge');
  advance(d, di, 35); assert.equal(d.foe.state, 'charge'); R.step(d, di); assert.equal(d.foe.state, 'fire');
  advance(d, di, 16); assert.equal(d.foe.state, 'recover');
});

test('checkpoint advances and retry restores the selected wave', () => {
  const g = R.create(), i = R.input(); g.foe.hp = 1; g.player.x = 250; g.player.px = 250;
  R.press(i, 'attack'); advance(g, i, 20); assert.equal(g.mode, 'clear'); R.next(g);
  assert.equal(g.wave, 1); assert.equal(g.checkpoint, 1); assert.equal(g.foe.kind, 'drone');
  g.player.hp = 1; assert.equal(R.damagePlayer(g), true); assert.equal(g.mode, 'dead');
  R.retry(g); assert.equal(g.mode, 'play'); assert.equal(g.wave, 1); assert.equal(g.player.hp, 5);
});
