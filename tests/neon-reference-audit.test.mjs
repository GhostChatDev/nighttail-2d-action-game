import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const refDir = new URL('../nighttail/docs/references/', import.meta.url);
const renderCode = readFileSync(new URL('../nighttail/neon/render.js', import.meta.url), 'utf8');
const sourcesDoc = readFileSync(new URL('../nighttail/neon/ASSET-SOURCES.md', import.meta.url), 'utf8');

test('all 20 uploaded reference images exist in nighttail/docs/references/ and are audited', () => {
  const expected = [
    '0.png', '1.jpg', '2.jpg', '3.jpg', '4.png', '5.png', '6.jpg', '8.png', '9.png', '10.png',
    '11.png', '13.png', '15.png', '16.png', '16-2.png', '17.png', '18.png', '21.png', '22.png', '23.png'
  ];
  const files = readdirSync(refDir).filter(f => /\.(png|jpg)$/i.test(f));
  assert.equal(files.length, 20, 'exactly 20 reference image files must be present');
  for (const name of expected) {
    assert.ok(existsSync(new URL(name, refDir)), `missing uploaded reference ${name}`);
    assert.match(sourcesDoc, new RegExp(name.replace('.', '\\.')), `ASSET-SOURCES.md must document ${name}`);
  }
});

test('render.js loads uploaded reference sheets and keys out corner/checkerboard background pixels', () => {
  for (const name of ['2.jpg', '4.png', '8.png', '13.png']) {
    assert.match(renderCode, new RegExp(`\\.\\./docs/references/${name.replace('.', '\\.')}`));
  }
  assert.match(renderCode, /getImageData\(0,\s*0,\s*w,\s*h\)/);
  assert.match(renderCode, /putImageData\(px,\s*0,\s*0\)/);
});
