// Zahlen-Spiele (Frosch): Zahlwörter, Antworten, Aufgaben, Würfelpunkte – ohne Bildschirm, damit testbar.
import { mische } from './aufgaben.js';

const WOERTER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];

/** Zahl als gesprochenes Wort („drei“) – sicherer für die Sprachausgabe als die Ziffer. */
export const zahlWort = n => WOERTER[n] ?? String(n);

/**
 * 3 verschiedene Zahlen von min bis max, darunter das Ziel, gemischt. Die falschen liegen nah am Ziel
 * (höchstens 3 daneben), damit er wirklich zählt/rechnet statt grob zu schätzen.
 */
export function zahlOptionen(ziel, { min = 1, max = 10 } = {}, rnd = Math.random) {
  const nah = [];
  for (let n = Math.max(min, ziel - 3); n <= Math.min(max, ziel + 3); n++) if (n !== ziel) nah.push(n);
  const andere = mische(nah, rnd).slice(0, 2);
  return mische([ziel, ...andere], rnd);
}

/** Aufgaben für „Wie viele?“: Zahl 1–bis gleich verteilt; bis 6 halb Würfel, halb Äpfel, nie dieselbe Zahl direkt hintereinander. */
export function wieVieleAufgaben(anzahl, rnd = Math.random, bis = 10) {
  const aus = [];
  while (aus.length < anzahl) {
    const n = 1 + Math.floor(rnd() * bis);          // jede Zahl gleich oft
    const art = n <= 6 && rnd() < 0.5 ? 'wuerfel' : 'aepfel';
    if (aus.at(-1)?.n === n) continue;
    aus.push({ art, n });
  }
  return aus;
}

/** Plus-Aufgaben mit zwei Würfeln (je 1–6), keine doppelt. bis 10: Ergebnis höchstens 10; bis 20: alle Paare (bis 12). */
export function plusAufgaben(anzahl, rnd = Math.random, bis = 10) {
  const alle = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b <= bis) alle.push({ a, b, ergebnis: a + b });
  return mische(alle, rnd).slice(0, anzahl);
}

/** Countdown für den Raketenstart: bis, bis−1, …, 0. */
export const raketenFolge = bis => Array.from({ length: bis + 1 }, (_, i) => bis - i);

/** Kürzeste Folge, die ein selbst ausgesuchter Start beim 2er-Hüpfer ergeben muss. */
export const ZWEIER_MIN = 3;

/** In 2er-Schritten ab start: 'vor' bis höchstens bis, 'zurueck' bis mindestens 1. */
export function zweierFolge(start, richtung, bis) {
  const aus = [];
  const schritt = richtung === 'zurueck' ? -2 : 2;
  for (let n = start; n >= 1 && n <= bis; n += schritt) aus.push(n);
  return aus;
}

/** Punkte im 3×3-Raster [spalte, zeile], klassische Würfel-Anordnung. */
export const WUERFEL_PUNKTE = {
  1: [[1, 1]],
  2: [[2, 0], [0, 2]],
  3: [[2, 0], [1, 1], [0, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
