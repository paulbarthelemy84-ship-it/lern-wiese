import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sackSVG, sackURL } from '../js/bilder.js';

const aepfel = svg => (svg.match(/class="a"/g) || []).length;

test('5er-Sack zeigt genau 5 Äpfel', () => assert.equal(aepfel(sackSVG(5)), 5));
test('10er-Sack zeigt genau 10 Äpfel', () => assert.equal(aepfel(sackSVG(10)), 10));
test('jede Reihe 1–10 ergibt die passende Anzahl', () => {
  for (let r = 1; r <= 10; r++) assert.equal(aepfel(sackSVG(r)), r);
});
test('Sack trägt die Zahl als Beschriftung', () => assert.match(sackSVG(5), />5</));
test('sackURL ist eine SVG-Daten-Adresse', () => assert.match(sackURL(5), /^data:image\/svg\+xml,/));
