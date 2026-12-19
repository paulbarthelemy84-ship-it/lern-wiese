import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aufgabenFuer, antwortOptionen, huepferFolge, darstellung, aufgabe } from '../js/aufgaben.js';

test('eine Reihe ergibt alle 10 Aufgaben genau einmal', () => {
  const a = aufgabenFuer([5]);
  assert.equal(a.length, 10);
  assert.deepEqual(a.map(x => x.a).sort((x, y) => x - y), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(a.every(x => x.r === 5 && x.ergebnis === x.a * 5));
});
test('Aufgabentext mit Malpunkt, nie ×', () => {
  for (const x of aufgabenFuer([10, 5])) {
    assert.equal(x.text, `${x.a} · ${x.r}`);
    assert.ok(!/[×x]/.test(x.text));
  }
});
test('mehrere Reihen: anzahl Aufgaben ohne Doppelte', () => {
  for (let i = 0; i < 50; i++) {
    const a = aufgabenFuer([10, 5], 10);
    assert.equal(a.length, 10);
    assert.equal(new Set(a.map(x => x.text)).size, 10);
  }
});
test('keine Reihe → keine Aufgaben', () => assert.deepEqual(aufgabenFuer([]), []));
test('Antwortoptionen: 3 verschiedene, positiv, mit Lösung', () => {
  for (let i = 0; i < 200; i++) {
    const o = antwortOptionen({ a: 1, r: 5, ergebnis: 5 });
    assert.equal(o.length, 3);
    assert.equal(new Set(o).size, 3);
    assert.ok(o.includes(5));
    assert.ok(o.every(n => n > 0));
  }
});
test('Antwortoptionen auch bei 1 · 10 und 10 · 10', () => {
  for (const ergebnis of [10, 100]) {
    const o = antwortOptionen({ a: ergebnis / 10, r: 10, ergebnis });
    assert.equal(new Set(o).size, 3);
    assert.ok(o.includes(ergebnis) && o.every(n => n > 0));
  }
});
test('Hüpfer-Folge', () => assert.deepEqual(huepferFolge(5), [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]));
test('Darstellung: 10er als Packung', () => {
  assert.equal(darstellung(10), 'packung');
  assert.equal(darstellung(5), 'einzeln');
});
test('1er- und 2er-Reihe: immer 3 verschiedene positive Antworten mit dem Ergebnis', () => {
  for (const r of [1, 2]) for (let a = 1; a <= 10; a++) {
    const o = antwortOptionen(aufgabe(a, r));
    assert.equal(new Set(o).size, 3, `${a} · ${r}`);
    assert.ok(o.includes(a * r) && o.every(n => n > 0), `${a} · ${r}`);
  }
});
