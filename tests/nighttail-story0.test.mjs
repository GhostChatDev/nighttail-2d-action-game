// Story 0 (Dawn Caravan prologue): a simple bot clears three areas, beats the boss and reaches the ending.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

test('Story 0 is the Dawn Caravan prologue with three areas', () => {
  const g = NT.create('pale', 5, 0);
  assert.equal(g.story, 0);
  assert.deepEqual(g.areas.map(a => a.name), ['Prism Hollow', 'Scrap Canopy', 'Dawn Engine']);
  assert.equal(NT.STORIES[0].boss, 'THE CLOSED SUN');
});

for (const moon of ['pale', 'blood']) {
  test(`Story 0, ${moon} moon: three areas, boss and ending`, () => {
    const g = NT.create(moon, 42, 0), inp = NT.makeInput(), seen = new Set();
    let steps = 0, retries = 0;
    while (g.mode !== 'ending' && steps < 60 * 60 * 6) {
      steps++;
      if (g.mode === 'clear') { NT.nextArea(g); continue; }
      if (g.mode === 'dead') { retries++; assert.ok(retries < 25, 'too many deaths in ' + g.areas[g.area].name); NT.retry(g); continue; }
      bot(g, inp); NT.step(g, inp);
      for (const e of g.events) seen.add(e); g.events.length = 0;
    }
    assert.equal(g.mode, 'ending', `stuck in ${g.areas[g.area].name} at x=${g.p.x.toFixed(0)}`);
    assert.ok(g.boss.dead);
    for (const e of ['slash', 'hit', 'boss', 'bossdown']) assert.ok(seen.has(e), 'never saw ' + e);
  });
}

test('3-hit combo cycles cut, rising cut, finisher', () => {
  const g = NT.create('pale', 1, 0), inp = NT.makeInput(), seen = [];
  for (let i = 0; i < 20; i++) NT.step(g, inp);
  for (let k = 0; k < 3; k++) { NT.press(inp, 'slash'); NT.step(g, inp); seen.push(g.p.combo); for (let i = 0; i < 14; i++) NT.step(g, inp); }
  assert.deepEqual(seen, [0, 1, 2]);
});

test('title offers Story 0 with its own ending', () => {
  const html = readFileSync(new URL('../nighttail/index.html', import.meta.url), 'utf8');
  assert.match(html, /data-story="0"/); assert.match(html, /data-for-story="0"/); assert.match(html, /data-end-story="0"/);
});
