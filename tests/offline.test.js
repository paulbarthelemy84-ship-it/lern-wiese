import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const liste = [...sw.matchAll(/'([^']+\.(?:js|css|html|json|svg|png|woff2))'/g)].map(m => m[1]);

test('jede Datei in der Offline-Liste existiert', () => {
  for (const f of liste) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f + ' fehlt');
});
test('alle App-Dateien stehen in der Offline-Liste', () => {
  const ordner = { 'js/': 'js', 'js/spiele/': 'js/spiele', 'bilder/': 'bilder', 'css/': 'css', 'fonts/': 'fonts' };
  for (const [prefix, dir] of Object.entries(ordner)) {
    for (const f of readdirSync(new URL('../' + dir, import.meta.url), { withFileTypes: true })) {
      if (f.isFile()) assert.ok(liste.includes(prefix + f.name), prefix + f.name + ' fehlt in sw.js');
    }
  }
  assert.ok(liste.includes('inhalte.js') && liste.includes('index.html'));
});
