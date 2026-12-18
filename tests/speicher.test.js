import { test } from 'node:test';
import assert from 'node:assert/strict';
import { erstelleSpeicher } from '../js/speicher.js';

const fake = () => {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test('Standardwerte bei leerem Speicher', () => {
  const s = erstelleSpeicher(fake());
  assert.equal(s.sterne(), 0);
  assert.equal(s.name(), '');
  assert.deepEqual(s.reihen(), [10, 5]);
});
test('addSterne summiert und bleibt erhalten', () => {
  const f = fake();
  erstelleSpeicher(f).addSterne(3);
  assert.equal(erstelleSpeicher(f).addSterne(2), 5);
  assert.equal(erstelleSpeicher(f).sterne(), 5);
});
test('Name bleibt erhalten', () => {
  const f = fake();
  erstelleSpeicher(f).setName('Lena');
  assert.equal(erstelleSpeicher(f).name(), 'Lena');
});
test('kaputtes JSON → Standard', () => {
  const f = fake();
  f.setItem('lernapp-v1', '{kaputt');
  assert.equal(erstelleSpeicher(f).sterne(), 0);
});
test('werfender Store → läuft trotzdem', () => {
  const s = erstelleSpeicher({ getItem() { throw 1; }, setItem() { throw 1; } });
  assert.equal(s.addSterne(2), 2);
});
test('fehlender Store → läuft trotzdem', () => {
  assert.equal(erstelleSpeicher(undefined).addSterne(1), 1);
});
test('gesperrter Speicher (Zugriff auf localStorage wirft) → läuft trotzdem', () => {
  const alt = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  try {
    assert.equal(erstelleSpeicher().addSterne(1), 1);
  } finally {
    if (alt) Object.defineProperty(globalThis, 'localStorage', alt); else delete globalThis.localStorage;
  }
});
test('unbekannte Reihe wird verworfen', () => {
  const s = erstelleSpeicher(fake());
  s.setReihen([5, 7]);
  assert.deepEqual(s.reihen(), [5]);
});
test('leere Reihen-Auswahl bleibt leer', () => {
  const f = fake();
  erstelleSpeicher(f).setReihen([]);
  assert.deepEqual(erstelleSpeicher(f).reihen(), []);
});
test('reset setzt Sterne auf 0, Name bleibt', () => {
  const f = fake();
  const s = erstelleSpeicher(f);
  s.setName('Lena'); s.addSterne(4); s.reset();
  assert.equal(s.sterne(), 0);
  assert.equal(erstelleSpeicher(f).name(), 'Lena');
});
