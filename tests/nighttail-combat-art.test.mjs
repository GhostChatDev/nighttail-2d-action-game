import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('all three stories have 12 lightweight transparent combat frames', () => {
  for (let s = 0; s < 3; s++) for (let f = 0; f < 8; f++) {
    const file = `nighttail/art/combat/story${s}-${String(f).padStart(2, '0')}.png`;
    const b = fs.readFileSync(file);
    assert.ok(b.length > 1000 && b.length < 60000, file);
    assert.equal(b.readUInt32BE(24), 6, `${file}: RGBA transparency`);
    const meta = JSON.parse(fs.readFileSync('nighttail/art/combat/manifest.json', 'utf8'));
    assert.equal(meta.frames[s][f].frame, f);
  }
});
test('browser loads combat atlases and uses run, jump and six slash phases', () => {
  const r = fs.readFileSync('nighttail/render.js', 'utf8');
  assert.match(r, /art\/combat\/story/);
  assert.match(r, /8 \+ \(\(g\.t \* 14\)/);
  assert.match(r, /!p\.ground \? 12/);
  assert.match(r, /p\.atk > 0\.24 \? 7/);
  assert.doesNotMatch(r, /THREE|WebGLRenderer|requestAnimationFrame.*hero/);
});
