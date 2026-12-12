import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../nighttail/neon/index.html', import.meta.url), 'utf8');

test('start card discloses placeholder art and missing reference integration', () => {
  const message = html.match(/<p id="message">([^<]+)<\/p>/)?.[1];
  assert.ok(message, 'start card must have a readable message');
  assert.match(message, /code-drawn placeholder art/i);
  assert.match(message, /original reference images are not integrated/i);
});

test('persistent help labels placeholders without claiming a reference match', () => {
  const help = html.match(/<p class="help">([^<]+)<\/p>/)?.[1];
  assert.ok(help, 'help must remain readable outside the start card');
  assert.match(help, /art and poses are code-drawn placeholders/i);
  assert.match(help, /not verified against the original reference images/i);
  assert.doesNotMatch(html, /R01[–-]R19 neon palette|matching R01[–-]R19 palette/i);
});
