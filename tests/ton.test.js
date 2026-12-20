import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stimmeWaehlen, stimmeFuer, mitZeitlimit, sage, hatLaut, stopp, tonTestTeile } from '../js/ton.js';

test('stimmeWaehlen bevorzugt de-AT, dann de-DE, dann de', () => {
  assert.equal(stimmeWaehlen([{ lang: 'en-US' }, { lang: 'de-DE' }, { lang: 'de-AT' }]).lang, 'de-AT');
  assert.equal(stimmeWaehlen([{ lang: 'en-US' }, { lang: 'de-DE' }]).lang, 'de-DE');
  assert.equal(stimmeWaehlen([{ lang: 'de_CH' }]).lang, 'de_CH');
  assert.equal(stimmeWaehlen([{ lang: 'en-US' }]), null);
  assert.equal(stimmeWaehlen([]), null);
});
test('ton.js lässt sich ohne Browser laden und sage() läuft still', async () => {
  await sage(['Hallo', { laut: 'K' }]);
  assert.equal(hatLaut('K'), false);
  stopp();
});
test('stimmeFuer: nur Englisch → still, leere Liste → de-DE versuchen, Deutsch → diese Stimme', () => {
  assert.equal(stimmeFuer([{ lang: 'en-US' }, { lang: 'en-GB' }]), null);
  assert.deepEqual(stimmeFuer([]), { voice: null, lang: 'de-DE' });
  const at = { lang: 'de-AT' };
  assert.deepEqual(stimmeFuer([{ lang: 'en-US' }, at]), { voice: at, lang: 'de-AT' });
});
test('mitZeitlimit: hängendes Laden blockiert nicht', async () => {
  const start = Date.now();
  await mitZeitlimit(new Promise(() => {}), 50);
  assert.ok(Date.now() - start < 1000);
  assert.equal(await mitZeitlimit(Promise.resolve(7), 1000), 7);
});

test('Ton testen: jeder gesprochene Teil kurz genug für das 6-s-Zeitlimit, Aufnahme am Ende', () => {
  const teile = tonTestTeile('M');
  const texte = teile.filter(t => typeof t === 'string');
  assert.ok(texte.length >= 3);
  for (const t of texte) assert.ok(t.split(/\s+/).length <= 10, t);
  assert.deepEqual(teile.at(-1), { laut: 'M' });
  assert.ok(tonTestTeile(null).every(t => typeof t === 'string'));
});
