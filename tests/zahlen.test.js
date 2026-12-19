import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zahlWort, zahlOptionen, wieVieleAufgaben, plusAufgaben, WUERFEL_PUNKTE } from '../js/zahlen.js';

test('zahlWort: eins bis zehn', () => {
  assert.deepEqual([1, 2, 3, 7, 10].map(zahlWort), ['eins', 'zwei', 'drei', 'sieben', 'zehn']);
});
test('zahlOptionen: 3 verschiedene im Bereich inkl. Ziel', () => {
  for (const ziel of [1, 2, 6, 10]) for (let i = 0; i < 30; i++) {
    const o = zahlOptionen(ziel);
    assert.equal(new Set(o).size, 3); assert.ok(o.includes(ziel));
    assert.ok(o.every(n => n >= 1 && n <= 10));
  }
  for (let i = 0; i < 30; i++) assert.ok(zahlOptionen(2, { max: 6 }).every(n => n <= 6));
});
test('wieVieleAufgaben: Bereiche, beide Arten, keine direkte Wiederholung', () => {
  const a = wieVieleAufgaben(40);
  assert.equal(a.length, 40);
  assert.ok(a.every(x => x.art === 'wuerfel' ? x.n >= 1 && x.n <= 6 : x.n >= 1 && x.n <= 10));
  assert.ok(a.some(x => x.art === 'wuerfel') && a.some(x => x.art === 'aepfel'));
  for (let i = 1; i < a.length; i++) assert.notEqual(a[i].n, a[i - 1].n);
});
test('plusAufgaben: Würfel-Summanden, Ergebnis ≤ 10, keine doppelt', () => {
  const p = plusAufgaben(10);
  assert.equal(p.length, 10);
  assert.ok(p.every(x => x.a >= 1 && x.a <= 6 && x.b >= 1 && x.b <= 6 && x.ergebnis === x.a + x.b && x.ergebnis <= 10));
  assert.equal(new Set(p.map(x => `${x.a}+${x.b}`)).size, 10);
});
test('WUERFEL_PUNKTE: n Punkte je Zahl, im Raster, ohne doppelte', () => {
  for (let n = 1; n <= 6; n++) {
    const p = WUERFEL_PUNKTE[n];
    assert.equal(p.length, n);
    assert.equal(new Set(p.map(String)).size, n);
    assert.ok(p.flat().every(k => k >= 0 && k <= 2));
  }
});
test('zahlOptionen: falsche Antworten nah am Ziel (±3) und nicht unter min', () => {
  for (const ziel of [2, 5, 10]) for (let i = 0; i < 50; i++) {
    const o = zahlOptionen(ziel, { min: 2 });
    assert.ok(o.every(n => Math.abs(n - ziel) <= 3 && n >= 2), `${ziel}: ${o}`);
    assert.equal(new Set(o).size, 3);
  }
});
test('wieVieleAufgaben: jede Zahl 1–10 etwa gleich oft', () => {
  const zaehler = Array(11).fill(0);
  for (const x of wieVieleAufgaben(4000)) zaehler[x.n]++;
  for (let n = 1; n <= 10; n++) assert.ok(zaehler[n] > 300, `${n}: ${zaehler[n]}`); // gleichmäßig wären ~400
});
