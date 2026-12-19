// Zahlen-Spiele (Frosch): Zahlwörter, Antworten, Aufgaben, Würfelpunkte – ohne Bildschirm, damit testbar.
import { mische } from './aufgaben.js';

const WOERTER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];

/** Zahl als gesprochenes Wort („drei“) – sicherer für die Sprachausgabe als die Ziffer. */
export const zahlWort = n => WOERTER[n] ?? String(n);

/** 3 verschiedene Zahlen von 1 bis max, darunter das Ziel, gemischt. */
export function zahlOptionen(ziel, max = 10, rnd = Math.random) {
  const andere = mische(Array.from({ length: max }, (_, i) => i + 1).filter(n => n !== ziel), rnd).slice(0, 2);
  return mische([ziel, ...andere], rnd);
}

/** Aufgaben für „Wie viele?“: Würfel 1–6 oder Äpfel 1–10, nie dieselbe Zahl direkt hintereinander. */
export function wieVieleAufgaben(anzahl, rnd = Math.random) {
  const aus = [];
  while (aus.length < anzahl) {
    const art = rnd() < 0.5 ? 'wuerfel' : 'aepfel';
    const n = 1 + Math.floor(rnd() * (art === 'wuerfel' ? 6 : 10));
    if (aus.at(-1)?.n === n) continue;
    aus.push({ art, n });
  }
  return aus;
}

/** Plus-Aufgaben mit zwei Würfeln (je 1–6), Ergebnis höchstens 10, keine doppelt. */
export function plusAufgaben(anzahl, rnd = Math.random) {
  const alle = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b <= 10) alle.push({ a, b, ergebnis: a + b });
  return mische(alle, rnd).slice(0, anzahl);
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
