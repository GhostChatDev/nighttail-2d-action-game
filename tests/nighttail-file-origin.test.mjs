// A page opened from file:// can't read image pixels in Chrome (getImageData throws).
// The sprite cut-out must then keep the art instead of losing it to fallback shapes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../nighttail/render.js', import.meta.url), 'utf8');
const start = src.indexOf('function keyOut(img)');
const end = src.indexOf('function load(src, done)');
const keyOutSrc = src.slice(start, end);

test('keyOut keeps the sprite when getImageData throws a SecurityError', () => {
  assert.ok(start > 0 && end > start, 'keyOut found in render.js');
  const document = {
    createElement: () => ({
      getContext: () => ({
        drawImage() {},
        getImageData() { const e = new Error('The canvas has been tainted'); e.name = 'SecurityError'; throw e; },
        putImageData() {},
      }),
    }),
  };
  const keyOut = new Function('document', keyOutSrc + '\nreturn keyOut;')(document);
  const img = { naturalWidth: 64, naturalHeight: 96 };
  const s = keyOut(img);
  assert.ok(s, 'a sprite is returned, not an error');
  assert.equal(s.c, img);
  assert.equal(s.sw, 64);
  assert.equal(s.sh, 96);
});
