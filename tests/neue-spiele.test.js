import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bewerteKoerbe, handReihen, haendeGruppen, punkteMarkiert, aufgabeAusEcke, aufgabenOptionen } from '../js/aufgaben.js';

const A = (a, r) => ({ a, r, ergebnis: a * r, text: `${a} · ${r}` });

test('Körbe: richtige Anzahl Säcke ist richtig', () =>
  assert.deepEqual(bewerteKoerbe(4, A(4, 5)), { richtig: true, summe: 20 }));
test('Körbe: zu wenige Säcke ist falsch, Summe stimmt', () =>
  assert.deepEqual(bewerteKoerbe(3, A(4, 5)), { richtig: false, summe: 15 }));
test('Hände nur für 5er und 10er', () => {
  assert.deepEqual(handReihen([10, 5, 2]), [10, 5]);
  assert.deepEqual(handReihen([2]), []);
});
test('Hände: 5er = eine Hand pro Gruppe, 10er = zwei Hände', () => {
  assert.deepEqual(haendeGruppen(A(3, 5)), { gruppen: 3, haendeProGruppe: 1 });
  assert.deepEqual(haendeGruppen(A(3, 10)), { gruppen: 3, haendeProGruppe: 2 });
});
test('Punktefeld: a Zeilen × r Spalten markiert', () => {
  const p = punkteMarkiert(3, 5);
  assert.equal(p.length, 100);
  assert.equal(p.filter(Boolean).length, 15);
  assert.ok(p[0] && p[4] && p[24] && !p[5] && !p[30]);
});
test('Punktefeld: Ecke (Zeile 4, Spalte 5) → 4 · 5', () => {
  const x = aufgabeAusEcke(3, 4);
  assert.equal(x.text, '4 · 5');
  assert.equal(x.ergebnis, 20);
});
test('Aufgaben-Optionen: 3 verschiedene, enthält richtige, alle mit Malpunkt', () => {
  for (const x of [A(1, 5), A(10, 10), A(4, 5), A(1, 10)]) {
    for (let i = 0; i < 50; i++) {
      const o = aufgabenOptionen(x);
      assert.equal(new Set(o.map(y => y.text)).size, 3);
      assert.ok(o.some(y => y.text === x.text));
      assert.ok(o.every(y => y.a >= 1 && y.a <= 10 && y.r >= 1 && y.r <= 10 && y.text.includes('·')));
      assert.equal(o.filter(y => y.ergebnis === x.ergebnis).length, 1, 'nur eine Option mit dem richtigen Ergebnis');
    }
  }
});
