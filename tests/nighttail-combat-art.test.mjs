import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('all three stories ship eight lightweight transparent combat frames', () => {
  const source = fs.readFileSync('nighttail/combat-data.js', 'utf8');
  const match = source.match(/window\.NT_COMBAT = (\[[\s\S]*\]);/);
  assert.ok(match, 'embedded frame array exists');
  const frames = Function(`"use strict"; return ${match[1]};`)();
  assert.equal(frames.length, 3);
  for (let s = 0; s < 3; s++) {
    assert.equal(frames[s].length, 8);
    for (let f = 0; f < 8; f++) {
      const b = Buffer.from(frames[s][f], 'base64');
      assert.equal(b.subarray(1, 4).toString(), 'PNG', `story ${s} frame ${f}`);
      assert.ok(b.length > 1000 && b.length < 60000, `story ${s} frame ${f}: lightweight`);
      assert.equal(b[25], 6, `story ${s} frame ${f}: RGBA transparency`);
    }
  }
});
test('browser exposes combat frames and uses run, jump and six slash phases', () => {
  const r = fs.readFileSync('nighttail/render.js', 'utf8');
  const html = fs.readFileSync('nighttail/index.html', 'utf8');
  assert.match(html, /combat-data\.js/);
  assert.match(r, /data:image\/png;base64,' \+ CF\[s\]\[f\]/);
  assert.match(r, /window\.NTR = \{ ctx, cv, combat/);
  assert.match(r, /const img = R\.combat\[g\.story\] && R\.combat\[g\.story\]\[frame\]/);
  assert.match(r, /if \(!img\) return false/);
  assert.match(r, /\[0, 1, 6, 7\]\[\(g\.tick \/ 4 \| 0\) % 4\]/);
  assert.match(r, /!p\.ground \? 2 : 0/);
  assert.equal(r.indexOf('function hero('), r.lastIndexOf('function hero('), 'one active hero renderer');
  assert.ok(r.includes('R.combat[g.story][frame]'), 'reads the active story frame');
  assert.match(r, /p\.atk > 0\.24 \? 7/);
  assert.doesNotMatch(r, /THREE|WebGLRenderer|requestAnimationFrame.*hero/);
});
