import { test } from 'node:test';
import assert from 'node:assert/strict';
import { perl, bogen, karteHTML } from '../js/fibel.js';

const S = { Wiese: 'Wie-se', quaken: 'qua-ken' };

test('perl markiert ie als Einheit', () => assert.equal(perl('nie'), 'n<mark>ie</mark>'));
test('perl markiert u nach q nicht', () => assert.equal(perl('qua'), 'qu<mark>a</mark>'));
test('bogen trennt nach Silbenliste', () =>
  assert.equal(bogen('Wiese', S), '<span class="syl">W<mark>ie</mark></span><span class="syl">s<mark>e</mark></span>'));
test('Artikel die ergibt rot, Artikel ohne Bogen', () => {
  const h = karteHTML(['die Wiese', 'rot'], S);
  assert.match(h, /class="rot /);
  assert.ok(!h.includes('<span class="syl">d'));
});
test('Fragewort bekommt ?', () => assert.match(karteHTML(['wer', '', 1], S), /class="q"/));
test('sie-Farbe wird rot', () => assert.match(karteHTML(['sie fliegt', 'sie'], S), /class="rot /));
test('lange Wörter bekommen lang', () => assert.match(karteHTML(['der Computer', 'blau'], {}), / lang"/));
