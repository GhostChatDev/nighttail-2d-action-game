import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('all three stories have eight lightweight transparent combat frames', () => {
  for (let s = 0; s < 3; s++) for (let f = 0; f < 8; f++) {
    const file = `nighttail/art/combat/story${s}-${String(f).padStart(2, '0')}.png`;
    const b = fs.readFileSync(file);
    assert.ok(b.length > 1000 && b.length < 60000, file);
    assert.equal(b[25], 6, `${file}: RGBA transparency (PNG IHDR colour type)`);
  }
});
test('browser exposes combat frames and uses run, jump and six slash phases', () => {
  const r = fs.readFileSync('nighttail/render.js', 'utf8');
  assert.match(r, /art\/combat\/story/);
  assert.match(r, /window\.NTR = \{ ctx, cv, combat,/);
  assert.match(r, /const img = R\.combat\[g\.story\] && R\.combat\[g\.story\]\[frame\]/);
  assert.match(r, /if \(!img\) return false/);
  assert.match(r, /String\(f\)\.padStart\(2, '0'\)/);
  assert.match(r, /\[0, 1, 6, 7\]\[\(g\.tick \/ 4 \| 0\) % 4\]/);
  assert.match(r, /!p\.ground \? 2 : 0/);
  assert.equal(r.indexOf('function hero('), r.lastIndexOf('function hero('), 'one active hero renderer');
  assert.ok(r.includes('R.combat[g.story][frame]'), 'reads the active story frame');
  assert.match(r, /p\.atk > 0\.24 \? 7/);
  assert.doesNotMatch(r, /THREE|WebGLRenderer|requestAnimationFrame.*hero/);
});
