// The castle floors must use the floor-tile picture, not only code-drawn rectangles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

test('floor tile picture exists and is a PNG', () => {
  const buf = readFileSync('nighttail/art/floor.png');
  assert.ok(statSync('nighttail/art/floor.png').size > 5000, 'floor.png is too small to be a tile');
  assert.equal(buf.subarray(1, 4).toString(), 'PNG');
});

test('render.js loads floor.png and paints solids with it', () => {
  const src = readFileSync('nighttail/render.js', 'utf8');
  assert.match(src, /load\('art\/floor\.png'/);
  assert.match(src, /createPattern\(img, 'repeat'\)/);
  const solid = src.slice(src.indexOf('function solid('), src.indexOf('R.draw ='));
  assert.match(solid, /R\.floor/, 'solid() must draw with the floor pattern');
});
