// Difficulty: Normal is the rules default; the title selects Nightmare for a fresh run.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const NT = createRequire(import.meta.url)('../nighttail/game.js');

test('normal stays the rules default; unknown values fall back to normal', () => {
  assert.equal(NT.create('pale', 3, 1).diff, 'normal');
  assert.equal(NT.create('pale', 3, 1, 'bogus').diff, 'normal');
  assert.equal(NT.create('pale', 3, 1, 'constructor').diff, 'normal');
  assert.equal(NT.create('pale', 3, 1, 'toString').diff, 'normal');
  assert.equal(NT.create('pale', 3, 1, 'constructor').p.hp, 5);
  assert.equal(NT.create('pale', 3, 1, 'constructor').foes[0].hp, 4);
  assert.equal(NT.create('pale', 3, 1).traps.length, 0);
});

for (const story of [0, 1, 2]) {
  test(`story ${story} nightmare: one heart, spikes in every area, tougher foes`, () => {
    const n = NT.create('pale', 3, story), m = NT.create('pale', 3, story, 'nightmare');
    assert.equal(m.p.hp, 1);
    assert.ok(m.foes[0].hp >= n.foes[0].hp * 3);
    for (let a = 0; a < 3; a++) { assert.ok(m.traps.length >= 4, 'few traps in area ' + a); NT.nextArea(m); }
  });
}

test('a spike hurts and on nightmare one hit ends the run', () => {
  const g = NT.create('pale', 3, 1, 'nightmare'), inp = NT.makeInput(), t = g.traps[0];
  for (let i = 0; i < 5; i++) NT.step(g, inp);
  g.p.x = t.x + 2; g.p.y = 230 - g.p.h; NT.step(g, inp);
  assert.equal(g.mode, 'dead');
});

test('nightmare boss has five times the health', () => {
  const g = NT.create('pale', 3, 1, 'nightmare'); NT.nextArea(g); NT.nextArea(g); g.boss = {}; NT.retry(g);
  const h = NT.create('pale', 3, 1); NT.nextArea(h); NT.nextArea(h); h.boss = {}; NT.retry(h);
  assert.equal(g.boss.max, h.boss.max * 5);
});

test('title offers difficulty with Nightmare pressed by default', () => {
  const html = readFileSync(new URL('../nighttail/index.html', import.meta.url), 'utf8');
  assert.match(html, /data-diff="nightmare" aria-pressed="true"/);
  assert.match(html, /data-diff="normal"/); assert.match(html, /data-diff="hard"/);
  const render = readFileSync(new URL('../nighttail/render.js', import.meta.url), 'utf8');
  assert.match(render, /diff = 'nightmare'/);
});
