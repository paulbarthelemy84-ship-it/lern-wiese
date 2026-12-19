import { test } from 'node:test';
import assert from 'node:assert/strict';
import { erstelleMemory } from '../js/spiele/memory-logik.js';

const P = [{ id: 'x', a: 'X', b: 'X' }, { id: 'y', a: 'Y', b: 'Y' }];
const fixeReihenfolge = () => 0.999; // mische lässt Reihenfolge unverändert
const mem = () => erstelleMemory(P, fixeReihenfolge);
const paar = (m, id) => m.karten.filter(k => k.paarId === id).map(k => k.kartenId);

test('doppelt so viele Karten wie Paare', () => assert.equal(mem().karten.length, 4));
test('Wörter-Memory: beide Karten eines Paars zeigen dasselbe', () => {
  const m = mem(); const [a, b] = paar(m, 'x');
  assert.equal(m.karten[a].html, m.karten[b].html);
});
test('erstes Tippen öffnet', () => assert.equal(mem().tippe(0), 'offen'));
test('zwei gleiche → treffer', () => {
  const m = mem(); const [a, b] = paar(m, 'x');
  m.tippe(a); assert.equal(m.tippe(b), 'treffer');
});
test('zwei verschiedene → daneben', () => {
  const m = mem(); m.tippe(paar(m, 'x')[0]);
  assert.equal(m.tippe(paar(m, 'y')[0]), 'daneben');
});
test('dieselbe Karte zweimal → ignoriert', () => {
  const m = mem(); m.tippe(0); assert.equal(m.tippe(0), 'ignoriert');
});
test('dritte Karte während zwei daneben offen → ignoriert bis schliesse', () => {
  const m = mem(); const [x1, x2] = paar(m, 'x'); const [y1] = paar(m, 'y');
  m.tippe(x1); m.tippe(y1);
  assert.equal(m.tippe(x2), 'ignoriert');
  m.schliesse();
  assert.equal(m.tippe(x2), 'offen');
});
test('gefundene Karte → ignoriert', () => {
  const m = mem(); const [a, b] = paar(m, 'x');
  m.tippe(a); m.tippe(b);
  assert.equal(m.tippe(a), 'ignoriert');
});
test('fertig nach allen Treffern', () => {
  const m = mem();
  for (const id of ['x', 'y']) { const [a, b] = paar(m, id); assert.equal(m.fertig(), false); m.tippe(a); m.tippe(b); }
  assert.equal(m.fertig(), true);
});
test('Mal-Memory: Seite a und b haben eigenen Inhalt', () => {
  const m = erstelleMemory([{ id: '4 · 5', a: 'A', b: 'B' }], fixeReihenfolge);
  assert.deepEqual(m.karten.map(k => k.html).sort(), ['A', 'B']);
});

import { malPaare } from '../js/spiele/mal-memory-paare.js';
test('Mal-Memory: keine doppelten Ergebnisse bei 10er + 5er', () => {
  for (let i = 0; i < 100; i++) {
    const p = malPaare([10, 5], 10);
    assert.equal(p.length, 10);
    assert.equal(new Set(p.map(x => x.ergebnis)).size, 10);
  }
});
test('Mal-Memory: Aufgabenkarte mit Malpunkt, Ergebniskarte mit Zahl', () => {
  const [p] = malPaare([5], 1);
  assert.match(p.a, new RegExp(`${p.text.replace(/\s/g, '\\s')}`));
  assert.ok(p.a.includes('·') && !p.a.includes('×'));
  assert.match(p.b, new RegExp(`>${p.ergebnis}<`));
});
test('Karten kennen ihre Seite', () => {
  const m = erstelleMemory([{ id: 1, a: 'A', b: 'B' }]);
  assert.deepEqual(m.karten.map(k => k.seite).sort(), ['a', 'b']);
  assert.equal(m.karten.find(k => k.seite === 'a').html, 'A');
});
