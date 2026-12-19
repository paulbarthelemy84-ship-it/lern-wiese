import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORTLISTEN, SILBEN, MALREIHEN, KINDER, FACH_IDS } from '../inhalte.js';

test('jede Wortliste hat id, titel und mindestens 6 Wörter', () => {
  for (const l of WORTLISTEN) {
    assert.ok(l.id && l.titel, 'id/titel fehlt');
    assert.ok(l.woerter.length >= 6, l.id + ' hat zu wenige Wörter');
  }
});
test('Wortlisten-ids sind eindeutig', () => {
  const ids = WORTLISTEN.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
});
test('die drei Listen aus dem alten Memory sind da', () =>
  assert.deepEqual(WORTLISTEN.map(l => l.id), ['sicht', 'ie', 'cqxy']));
test('Standard-Reihen sind verfügbare Reihen', () =>
  assert.ok(MALREIHEN.standard.every(r => MALREIHEN.reihen.includes(r))));
test('Reihen sind ganze Zahlen 1–10', () =>
  assert.ok(MALREIHEN.reihen.every(r => Number.isInteger(r) && r >= 1 && r <= 10)));
test('Silbenliste ist übernommen', () => assert.equal(SILBEN.Computer, 'Com-pu-ter'));
test('zwei Kinder: axolotl und frosch, Fächer sind bekannt', () => {
  assert.deepEqual(KINDER.map(k => k.id), ['axolotl', 'frosch']);
  for (const k of KINDER) assert.ok(k.faecher.length && k.faecher.every(f => FACH_IDS.includes(f)), k.id);
});
test('1er- und 2er-Reihe sind wählbar', () => {
  assert.ok(MALREIHEN.reihen.includes(1) && MALREIHEN.reihen.includes(2));
});
