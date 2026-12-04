// Plays Nighttail start to finish with a simple bot: every area must clear, the boss must fall, the ending must show.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
const NT = createRequire(import.meta.url)('../nighttail/game.js');

function bot(g, inp) {
  const p = g.p, ahead = p.x + 8 + 40;
  inp.left = false; inp.right = true; inp.jumpHeld = false;
  const groundAhead = g.solids.some(s => s.y >= NT.GROUND - 1 && ahead > s.x && ahead < s.x + s.w);
  const wall = g.solids.some(s => s.y < NT.GROUND && s.y > 100 && s.x > p.x + 10 && s.x < p.x + 50 && s.y < p.y + p.h);
  const foe = g.foes.find(f => !f.dead && Math.abs(f.x - p.x) < 60 && Math.abs(f.y - p.y) < 24);
  if (foe && NT.weakened(foe) && Math.abs(foe.x - p.x) < 36) NT.press(inp, 'steal');
  if (foe) { inp.right = foe.x > p.x + 20; inp.left = foe.x < p.x - 30; NT.press(inp, 'slash'); }
  if (g.foes.some(f => !f.dead && f.x > p.x && f.x - p.x < 200 && f.kind === 'bow') && g.tick % 20 === 0) NT.press(inp, 'dart');
  if (g.boss && !g.boss.dead) {
    const b = g.boss, d = b.x - p.x;
    inp.right = d > 34; inp.left = d < 22; NT.press(inp, 'slash');
    if (b.state === 'windL' && b.t < 0.12) NT.press(inp, 'dash');
    const bell = g.shots.find(s => s.on && s.hostile && s.kind === 'bell' && Math.abs(s.x - p.x) < 24);
    if (bell) { inp.left = true; inp.right = false; }
    const wave = g.shots.find(s => s.on && s.hostile && s.kind === 'wave' && Math.abs(s.x - p.x) < 60);
    if (wave && p.ground) { NT.press(inp, 'jump'); inp.jumpHeld = true; }
  }
  if (p.ground && (!groundAhead || wall)) { NT.press(inp, 'jump'); inp.jumpHeld = true; }
  if (!p.ground) inp.jumpHeld = true;
  if (!p.ground && p.vy > 0 && !groundAhead && p.jumps < 2) NT.press(inp, 'jump');
}

for (const moon of ['pale', 'blood']) {
  test(`${moon} moon: intro areas, boss and ending`, () => {
    const g = NT.create(moon, 42), inp = NT.makeInput(), seen = new Set();
    let steps = 0, retries = 0;
    while (g.mode !== 'ending' && steps < 60 * 60 * 6) {
      steps++;
      if (g.mode === 'clear') { NT.nextArea(g); continue; }
      if (g.mode === 'dead') { retries++; assert.ok(retries < 25, 'too many deaths in ' + NT.AREAS[g.area].name); NT.retry(g); continue; }
      bot(g, inp); NT.step(g, inp);
      for (const e of g.events) seen.add(e); g.events.length = 0;
    }
    assert.equal(g.mode, 'ending', `stuck in ${NT.AREAS[g.area].name} at x=${g.p.x.toFixed(0)}`);
    assert.ok(g.boss.dead);
    for (const e of ['jump', 'slash', 'hit', 'boss', 'bossdown']) assert.ok(seen.has(e), 'never saw ' + e);
    console.log(moon, 'finished in', (steps / 60).toFixed(0), 's, retries', retries, 'stats', JSON.stringify(g.stats));
  });
}

test('weapon steal from a weakened guard', () => {
  const g = NT.create('pale', 1), inp = NT.makeInput();
  const f = g.foes[0]; f.hp = 1; f.x = g.p.x + 24; f.y = g.p.y - 2;
  NT.step(g, inp); NT.press(inp, 'steal'); NT.step(g, inp);
  assert.equal(g.p.weapon, 'spear'); assert.ok(f.dead); assert.equal(g.stats.steals, 1);
});

test('dash and double jump', () => {
  const g = NT.create('pale', 1), inp = NT.makeInput();
  for (let i = 0; i < 30; i++) NT.step(g, inp);
  NT.press(inp, 'dash'); NT.step(g, inp); NT.step(g, inp); assert.ok(g.p.vx > 250);
  for (let i = 0; i < 30; i++) NT.step(g, inp);
  inp.jumpHeld = true; NT.press(inp, 'jump'); NT.step(g, inp); for (let i = 0; i < 10; i++) NT.step(g, inp);
  NT.press(inp, 'jump'); NT.step(g, inp); assert.equal(g.p.jumps, 2); assert.ok(g.p.vy < 0);
});
