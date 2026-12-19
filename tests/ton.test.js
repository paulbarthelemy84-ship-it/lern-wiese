import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stimmeWaehlen, sage, hatLaut, stopp } from '../js/ton.js';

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
