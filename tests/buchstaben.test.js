import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BUCHSTABEN } from '../inhalte.js';
import { gewaehlte, memoryAuswahl, optionen, runde } from '../js/buchstaben.js';

test('elf Buchstaben in Vorschul-Reihenfolge mit Wort und Bild', () => {
  assert.deepEqual(BUCHSTABEN.map(x => x.b).join(''), 'TKMPUEDIALO');
  assert.equal(BUCHSTABEN.find(x => x.b === 'M').wort, 'Mama');
  assert.ok(BUCHSTABEN.every(x => x.wort[0] === x.b && x.striche.length >= 1));
});
test('gewaehlte: Reihenfolge der Liste, unbekannte fallen weg', () => {
  assert.deepEqual(gewaehlte(BUCHSTABEN, ['O', 'K', 'X']).map(x => x.b), ['K', 'O']);
});
test('memoryAuswahl: höchstens 6, mindestens 3 (aufgefüllt)', () => {
  assert.equal(memoryAuswahl(BUCHSTABEN, BUCHSTABEN.map(x => x.b)).length, 6);
  const zwei = memoryAuswahl(BUCHSTABEN, ['K', 'M']);
  assert.equal(zwei.length, 3);
  assert.ok(['K', 'M'].every(b => zwei.some(x => x.b === b)));
  assert.equal(new Set(zwei.map(x => x.b)).size, 3);
});
test('optionen: 3 verschiedene inkl. Ziel', () => {
  const k = BUCHSTABEN[1];
  for (let i = 0; i < 20; i++) { const o = optionen(k, BUCHSTABEN); assert.equal(new Set(o.map(x => x.b)).size, 3); assert.ok(o.includes(k)); }
});
test('runde: richtige Länge, keine direkte Wiederholung', () => {
  const r = runde(BUCHSTABEN.slice(0, 2), 8);
  assert.equal(r.length, 8);
  for (let i = 1; i < r.length; i++) assert.notEqual(r[i].b, r[i - 1].b);
  assert.deepEqual(runde([], 8), []);
  assert.equal(runde(BUCHSTABEN.slice(0, 1), 3).length, 3);
});
test('jedes Anlaut-Bild existiert', () => {
  for (const x of BUCHSTABEN) assert.ok(existsSync(new URL('../' + x.bild, import.meta.url)), x.bild);
});
