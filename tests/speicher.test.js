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

test('jedes Kind hat eigene Sterne und eigenen Namen', () => {
  const f = fake();
  erstelleSpeicher(f, 'axolotl').addSterne(3);
  erstelleSpeicher(f, 'frosch').setName('Max');
  assert.equal(erstelleSpeicher(f, 'frosch').sterne(), 0);
  assert.equal(erstelleSpeicher(f, 'axolotl').sterne(), 3);
  assert.equal(erstelleSpeicher(f, 'axolotl').name(), '');
  assert.equal(erstelleSpeicher(f, 'frosch').name(), 'Max');
});
test('alter Eintrag lernapp-v1 wandert ins Axolotl-Profil', () => {
  const f = fake();
  f.setItem('lernapp-v1', JSON.stringify({ sterne: 42, name: 'Lena', reihen: [5] }));
  const s = erstelleSpeicher(f, 'axolotl');
  assert.equal(s.sterne(), 42); assert.equal(s.name(), 'Lena'); assert.deepEqual(s.reihen(), [5]);
  assert.equal(erstelleSpeicher(f, 'frosch').sterne(), 0);
});
test('eigener Axolotl-Eintrag schlägt lernapp-v1', () => {
  const f = fake();
  f.setItem('lernapp-v1', JSON.stringify({ sterne: 42 }));
  erstelleSpeicher(f, 'axolotl').reset();
  assert.equal(erstelleSpeicher(f, 'axolotl').sterne(), 0);
});
test('Standard-Fächer je Kind', () => {
  assert.deepEqual(erstelleSpeicher(fake(), 'axolotl').faecher(), ['deutsch', 'mathe']);
  assert.deepEqual(erstelleSpeicher(fake(), 'frosch').faecher(), ['buchstaben', 'zahlen']);
});
test('Fächer bleiben erhalten, unbekannte fallen weg, Reihenfolge wie FACH_IDS', () => {
  const f = fake();
  erstelleSpeicher(f, 'frosch').setFaecher(['zahlen', 'quatsch', 'deutsch']);
  assert.deepEqual(erstelleSpeicher(f, 'frosch').faecher(), ['deutsch', 'zahlen']);
});
test('leere Fächer-Liste wird ignoriert', () => {
  const s = erstelleSpeicher(fake(), 'frosch');
  s.setFaecher([]);
  assert.deepEqual(s.faecher(), ['buchstaben', 'zahlen']);
});
test('gespeicherte unbekannte Fächer werden ignoriert', () => {
  const f = fake();
  f.setItem('lernapp-kind-frosch', JSON.stringify({ faecher: ['weg', 'zahlen'] }));
  assert.deepEqual(erstelleSpeicher(f, 'frosch').faecher(), ['zahlen']);
});
test('Buchstaben-Auswahl: Standard alle, pro Kind, unbekannte/leer ignoriert', () => {
  const f = fake();
  assert.equal(erstelleSpeicher(f, 'frosch').buchstaben().join(''), 'TKMPUEDIALO');
  erstelleSpeicher(f, 'frosch').setBuchstaben(['O', 'X', 'K']);
  assert.deepEqual(erstelleSpeicher(f, 'frosch').buchstaben(), ['K', 'O']);
  erstelleSpeicher(f, 'frosch').setBuchstaben([]);
  assert.deepEqual(erstelleSpeicher(f, 'frosch').buchstaben(), ['K', 'O']);
  assert.equal(erstelleSpeicher(f, 'axolotl').buchstaben().length, 11);
});

test('zahlenBis: Standard 10, 20 bleibt erhalten, ungültige Werte ignoriert', () => {
  const f = fake();
  assert.equal(erstelleSpeicher(f, 'frosch').zahlenBis(), 10);
  erstelleSpeicher(f, 'frosch').setZahlenBis(20);
  assert.equal(erstelleSpeicher(f, 'frosch').zahlenBis(), 20);
  const s = erstelleSpeicher(f, 'frosch');
  s.setZahlenBis(15);
  assert.equal(s.zahlenBis(), 20);
});
test('zahlenBis: kaputter gespeicherter Wert → 10', () => {
  for (const w of ['"20"', '15']) {
    const f = fake();
    f.setItem('lernapp-kind-frosch', `{"zahlenBis":${w}}`);
    assert.equal(erstelleSpeicher(f, 'frosch').zahlenBis(), 10);
  }
});
