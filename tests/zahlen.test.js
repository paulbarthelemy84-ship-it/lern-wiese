import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zahlWort, zahlOptionen, wieVieleAufgaben, plusAufgaben, WUERFEL_PUNKTE, raketenFolge, zweierFolge, ZWEIER_MIN, zehnerFolge, nachbarAufgaben, verliebtAufgaben, VERLIEBT_BIS, zahlenhaus, zahlenhausDach } from '../js/zahlen.js';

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

test('zahlWort: null und bis zwanzig', () => {
  assert.equal(zahlWort(0), 'null');
  assert.equal(zahlWort(12), 'zwölf');
  assert.equal(zahlWort(17), 'siebzehn');
  assert.equal(zahlWort(20), 'zwanzig');
});
test('wieVieleAufgaben bis 20: Bereich, Verteilung, Würfel nur bis 6, keine Wiederholung', () => {
  const a = wieVieleAufgaben(4000, Math.random, 20);
  const zaehl = new Map();
  a.forEach((x, i) => {
    assert.ok(x.n >= 1 && x.n <= 20);
    if (x.art === 'wuerfel') assert.ok(x.n <= 6);
    if (i) assert.notEqual(x.n, a[i - 1].n);
    zaehl.set(x.n, (zaehl.get(x.n) || 0) + 1);
  });
  for (let n = 1; n <= 20; n++) assert.ok(zaehl.get(n) > 120, `n=${n}`);
});
test('wieVieleAufgaben Standard bleibt bis 10', () => {
  assert.equal(Math.max(...wieVieleAufgaben(500).map(x => x.n)), 10);
});
test('plusAufgaben bis 20: alle 36 Würfelpaare, Ergebnis bis 12', () => {
  const a = plusAufgaben(100, Math.random, 20);
  assert.equal(a.length, 36);
  assert.equal(Math.max(...a.map(x => x.ergebnis)), 12);
  assert.ok(a.every(x => x.a >= 1 && x.a <= 6 && x.b >= 1 && x.b <= 6 && x.ergebnis === x.a + x.b));
  assert.equal(new Set(a.map(x => `${x.a}+${x.b}`)).size, 36);
  assert.equal(Math.max(...plusAufgaben(100).map(x => x.ergebnis)), 10);
});
test('raketenFolge: von bis herunter auf null', () => {
  assert.deepEqual(raketenFolge(10), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
  assert.equal(raketenFolge(20).length, 21);
  assert.equal(raketenFolge(20)[0], 20);
});
test('zweierFolge: vorwärts bis höchstens bis, rückwärts bis mindestens 1', () => {
  assert.deepEqual(zweierFolge(1, 'vor', 10), [1, 3, 5, 7, 9]);
  const z = zweierFolge(2, 'vor', 20);
  assert.equal(z.length, 10);
  assert.equal(z.at(-1), 20);
  assert.deepEqual(zweierFolge(10, 'zurueck', 10), [10, 8, 6, 4, 2]);
  assert.deepEqual(zweierFolge(9, 'zurueck', 10), [9, 7, 5, 3, 1]);
  assert.deepEqual(zweierFolge(19, 'vor', 20), [19]);
  assert.deepEqual(zweierFolge(2, 'zurueck', 20), [2]);
  assert.equal(ZWEIER_MIN, 3);
});

test('zahlWort: Zehner bis hundert', () => {
  assert.equal(zahlWort(30), 'dreißig');
  assert.equal(zahlWort(50), 'fünfzig');
  assert.equal(zahlWort(100), 'hundert');
});
test('zehnerFolge: bis 10 → bis 50, bis 20 → bis 100', () => {
  assert.deepEqual(zehnerFolge(10), [10, 20, 30, 40, 50]);
  assert.deepEqual(zehnerFolge(20), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
});
test('nachbarAufgaben: Bereich, Ziel passt zur Richtung, Ränder kommen vor, keine Wiederholung', () => {
  const a = nachbarAufgaben(2000, Math.random, 20);
  const richtungen = new Set();
  let vorEins = false, nachNeunzehn = false;
  a.forEach((x, i) => {
    assert.ok(x.n >= 1 && x.n <= 19);
    assert.equal(x.ziel, x.richtung === 'vor' ? x.n - 1 : x.n + 1);
    assert.ok(x.ziel >= 0 && x.ziel <= 20);
    richtungen.add(x.richtung);
    if (x.n === 1 && x.richtung === 'vor') vorEins = true;
    if (x.n === 19 && x.richtung === 'nach') nachNeunzehn = true;
    if (i) assert.notEqual(x.n, a[i - 1].n);
  });
  assert.equal(richtungen.size, 2);
  assert.ok(vorEins && nachNeunzehn);
  assert.ok(nachbarAufgaben(500).every(x => x.ziel <= 10));
});
test('verliebtAufgaben: Partner ergänzt immer auf 10, keine Wiederholung', () => {
  assert.equal(VERLIEBT_BIS, 10);
  const a = verliebtAufgaben(1000, Math.random);
  a.forEach((x, i) => {
    assert.ok(x.n >= 1 && x.n <= 9);
    assert.equal(x.n + x.partner, 10);
    if (i) assert.notEqual(x.n, a[i - 1].n);
  });
  // auch bei Auswahl „bis 20“ bleibt es bei 10
  assert.ok(verliebtAufgaben(200, Math.random, 20).every(x => x.n + x.partner === 10));
});
test('zahlenhaus(3): alle 4 Stockwerke mit 0, Summen stimmen', () => {
  const h = zahlenhaus(3);
  assert.equal(h.dach, 3);
  assert.deepEqual(h.stockwerke.map(s => s.links), [0, 1, 2, 3]);
  for (const s of h.stockwerke) {
    assert.equal(s.links + s.rechts, 3);
    assert.ok(['links', 'rechts'].includes(s.luecke));
  }
});
test('zahlenhaus(20): höchstens 6 Stockwerke, aufsteigend, ohne doppelte', () => {
  for (let k = 0; k < 50; k++) {
    const h = zahlenhaus(20);
    const l = h.stockwerke.map(s => s.links);
    assert.equal(l.length, 6);
    assert.equal(new Set(l).size, 6);
    assert.deepEqual(l, [...l].sort((x, y) => x - y));
    assert.ok(h.stockwerke.every(s => s.links + s.rechts === 20 && s.links >= 0));
  }
});
test('zahlenhausDach: 3 bis bis', () => {
  const d = Array.from({ length: 1000 }, () => zahlenhausDach(Math.random, 10));
  assert.ok(d.every(x => Number.isInteger(x) && x >= 3 && x <= 10));
  assert.ok(d.includes(3) && d.includes(10));
  assert.equal(Math.max(...Array.from({ length: 1000 }, () => zahlenhausDach(Math.random, 20))), 20);
});
test('zahlOptionen mit min 0: 0 möglich, nie negativ', () => {
  const o = zahlOptionen(0, { min: 0, max: 20 });
  assert.ok(o.includes(0));
  assert.ok(o.every(x => x >= 0));
});
