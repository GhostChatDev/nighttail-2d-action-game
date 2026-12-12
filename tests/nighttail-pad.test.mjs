import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const Pad = createRequire(import.meta.url)('../nighttail/pad.js');

function rig() {
  const held = new Set(), inp = { left: false, right: false };
  const act = { down: k => held.add(k), up: k => held.delete(k), dir: d => { inp.left = d < 0; inp.right = d > 0; }, start() {} };
  return { held, inp, act, st: Pad.makeState() };
}
const pad = (pressed, ax = 0) => ({ axes: [ax], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) })) });

test('unplugging a controller releases held run and jump', () => {
  const r = rig();
  Pad.poll(pad([0], 0.9), r.st, r.act);
  assert.equal(r.inp.right, true); assert.ok(r.held.has('jump'));
  Pad.poll(null, r.st, r.act);
  assert.equal(r.inp.right, false); assert.equal(r.inp.left, false); assert.equal(r.held.size, 0);
});

test('controller Start/A has a button on every menu screen, none while playing', () => {
  assert.equal(Pad.menuButton('clear', false), 'nextBtn');
  assert.equal(Pad.menuButton('dead', false), 'retryBtn');
  assert.equal(Pad.menuButton('ending', false), 'againBtn');
  assert.equal(Pad.menuButton('title', false), 'startBtn');
  assert.equal(Pad.menuButton('pause', false), 'resumeBtn');
  assert.equal(Pad.menuButton('', true), null);
});

test('d-pad left and buttons press and release normally', () => {
  const r = rig();
  Pad.poll(pad([14, 2]), r.st, r.act); assert.equal(r.inp.left, true); assert.ok(r.held.has('slash'));
  Pad.poll(pad([]), r.st, r.act); assert.equal(r.inp.left, false); assert.equal(r.held.size, 0);
});
