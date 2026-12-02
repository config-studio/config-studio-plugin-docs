import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const require = createRequire(import.meta.url);
const cjsSdk = require('../dist/index.js');

test('escapeHtml escapes HTML meta-characters and handles nullish inputs', () => {
  assert.equal(cjsSdk.escapeHtml(`<script>"a"&'b'</script>`), '&lt;script&gt;&quot;a&quot;&amp;&#39;b&#39;&lt;/script&gt;');
  assert.equal(cjsSdk.escapeHtml(null), '');
  assert.equal(cjsSdk.escapeHtml(42), '42');
});

test('shellQuote safely single-quotes POSIX shell arguments', () => {
  assert.equal(cjsSdk.shellQuote('nginx.service'), `'nginx.service'`);
  assert.equal(cjsSdk.shellQuote(`a'b`), `'a'\\''b'`);
  assert.equal(cjsSdk.shellQuote('$(rm -rf /)'), `'$(rm -rf /)'`);
});

test('encodeUtf8Base64 and decodeUtf8Base64 preserve UTF-8 round-trip', () => {
  const sample = 'Привет, Config Studio 🚀 2026!';
  const encoded = cjsSdk.encodeUtf8Base64(sample);
  assert.equal(cjsSdk.decodeUtf8Base64(encoded), sample);
});

test('getCS and requireCS handle absent, window, and globalThis ConfigStudio mocks', () => {
  assert.equal(cjsSdk.getCS(), undefined);
  assert.throws(() => cjsSdk.requireCS(), /not available/);

  globalThis.window = { ConfigStudio: { getLanguage: () => 'ru' } };
  try {
    assert.equal(cjsSdk.getCS()?.getLanguage(), 'ru');
    assert.equal(cjsSdk.requireCS().getLanguage(), 'ru');
  } finally {
    delete globalThis.window;
  }

  globalThis.ConfigStudio = { getLanguage: () => 'en' };
  try {
    assert.equal(cjsSdk.getCS()?.getLanguage(), 'en');
  } finally {
    delete globalThis.ConfigStudio;
  }
});

test('ESM dist bundle and self-contained dist/index.d.ts exist and export symbols', async () => {
  const esmSdk = await import('../dist/index.mjs');
  assert.equal(typeof esmSdk.escapeHtml, 'function');
  assert.equal(typeof esmSdk.shellQuote, 'function');
  const dts = fs.readFileSync(path.resolve('dist/index.d.ts'), 'utf8');
  assert.match(dts, /export interface TargetsAPI/);
  assert.match(dts, /export declare function getCS\(\)/);
  assert.doesNotMatch(dts, /\.\.\/types\/config-studio/);
});
