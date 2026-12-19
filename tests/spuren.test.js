import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUCHSTABEN } from '../inhalte.js';
import { abtasten, erstelleSpur } from '../js/spuren.js';

const I = [{ linie: [50, 12, 50, 90] }];
const O = BUCHSTABEN.find(x => x.b === 'O').striche[0];
const folge = (spur, pkte) => { let s; for (const p of pkte) s = spur.bewege(p); return s; };

test('abtasten: Linie von oben nach unten, Abstand ~2', () => {
  const p = abtasten(I);
  assert.deepEqual(p[0], [50, 12]); assert.deepEqual(p.at(-1), [50, 90]);
  assert.ok(p.length >= 38 && p.length <= 41, String(p.length));
});
test('O beginnt oben und läuft gegen den Uhrzeigersinn (zuerst nach links)', () => {
  const p = abtasten(O);
  assert.ok(Math.abs(p[0][0] - 50) < 1 && Math.abs(p[0][1] - 12) < 1);
  assert.ok(p[5][0] < 50);
});
test('Linie nachfahren → fertig', () => {
  const s = erstelleSpur(I);
  assert.equal(s.start([51, 13]), true);
  assert.equal(folge(s, abtasten(I).map(([x, y]) => [x + 3, y])), 'fertig');
});
test('am falschen Ende ansetzen geht nicht', () => assert.equal(erstelleSpur(I).start([50, 90]), false));
test('weit weg von der Linie → daneben', () => {
  const s = erstelleSpur(I); s.start([50, 12]);
  assert.equal(s.bewege([90, 50]), 'daneben');
});
test('O im Uhrzeigersinn bringt keinen Fortschritt', () => {
  const s = erstelleSpur(O); s.start([50, 12]);
  folge(s, abtasten(O).slice().reverse().slice(0, 60));
  assert.ok(s.fortschritt() < 0.1, String(s.fortschritt()));
});
test('Sprung nach vorn über das Fenster hinaus zählt nicht', () => {
  const s = erstelleSpur(I); s.start([50, 12]);
  s.bewege([50, 80]);
  assert.ok(s.fortschritt() < 0.1);
});
test('jeder Buchstabe lässt sich komplett nachfahren', () => {
  for (const x of BUCHSTABEN) for (const st of x.striche) {
    const s = erstelleSpur(st), p = abtasten(st);
    assert.ok(s.start(p[0]), x.b); assert.equal(folge(s, p), 'fertig', x.b);
  }
});
