// The castle floors must use the floor-tile picture, not only code-drawn rectangles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('floor tile picture is embedded as a real JPEG', () => {
  const src = readFileSync('nighttail/floor-tile.js', 'utf8');
  const m = src.match(/NT_FLOOR_TILE = 'data:image\/jpeg;base64,([A-Za-z0-9+/=]+)'/);
  assert.ok(m, 'floor-tile.js must define NT_FLOOR_TILE as a JPEG data URL');
  const buf = Buffer.from(m[1], 'base64');
  assert.ok(buf.length > 5000, 'tile is too small to be a picture');
  assert.equal(buf[0], 0xff); assert.equal(buf[1], 0xd8);
});

test('index.html loads the tile before render.js, and solids paint with it', () => {
  const html = readFileSync('nighttail/index.html', 'utf8');
  assert.ok(html.indexOf('floor-tile.js') > -1 && html.indexOf('floor-tile.js') < html.indexOf('render.js'));
  const src = readFileSync('nighttail/render.js', 'utf8');
  assert.match(src, /load\(window\.NT_FLOOR_TILE/);
  assert.match(src, /createPattern\(img, 'repeat'\)/);
  const solid = src.slice(src.indexOf('function solid('), src.indexOf('R.draw ='));
  assert.match(solid, /R\.floor/, 'solid() must draw with the floor pattern');
});
