import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const R = createRequire(import.meta.url)('../nighttail/neon/rules.js');

test('render.js flood-fill keys checkerboard backgrounds while preserving white interior armor and cropping sheets', () => {
  const renderCode = readFileSync(new URL('../nighttail/neon/render.js', import.meta.url), 'utf8');
  const loaded = [];
  const w = 40, h = 40;
  const makeBuffer = () => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const checker = ((x + y) % 2 === 0) ? 245 : 210;
      d[i] = checker; d[i + 1] = checker; d[i + 2] = checker; d[i + 3] = 255;
    }
    for (const [qx, qy] of [[0, 0], [20, 0], [0, 20], [20, 20]]) {
      for (let y = qy + 9; y < qy + 15; y++) for (let x = qx + 9; x < qx + 15; x++) {
        const i = (y * w + x) * 4;
        const border = y === qy + 9 || y === qy + 14 || x === qx + 9 || x === qx + 14;
        d[i] = border ? 34 : 245;
        d[i + 1] = border ? 221 : 244;
        d[i + 2] = border ? 232 : 236;
        d[i + 3] = 255;
      }
    }
    return d;
  };
  let lastImgData = null;
  const sandbox = {
    window: { NeonRules: R },
    document: {
      createElement: () => ({
        width: 0, height: 0,
        getContext: () => ({
          drawImage: () => {},
          getImageData: () => { lastImgData = { data: makeBuffer() }; return lastImgData; },
          putImageData: (px) => { lastImgData = px; }
        })
      })
    },
    Image: class {
      set src(v) {
        loaded.push(v);
        this.naturalWidth = w;
        this.naturalHeight = h;
        if (this.onload) this.onload();
      }
    }
  };
  new Function('window', 'document', 'Image', renderCode)(sandbox.window, sandbox.document, sandbox.Image);
  assert.deepEqual(loaded, [
    '../docs/references/2.jpg',
    '../docs/references/4.png',
    '../docs/references/8.png',
    '../docs/references/13.png'
  ]);
  const sheets = sandbox.window.NeonRender.sheets;
  assert.equal(sheets.hero.frames.length, 4);
  assert.equal(sheets.guard.frames.length, 4);
  assert.equal(sheets.drone.frames.length, 4);
  assert.equal(lastImgData.data[3], 0);
  const interiorIdx = (11 * w + 11) * 4 + 3;
  assert.equal(lastImgData.data[interiorIdx], 255);
});


