// Paare für das Mal-Memory: Aufgabe ↔ Ergebnis, ohne zwei Aufgaben mit gleichem Ergebnis.
import { aufgabenFuer } from '../aufgaben.js';

export function malPaare(reihen, n, rnd = Math.random) {
  const gesehen = new Set();
  const paare = [];
  for (const x of aufgabenFuer(reihen, Infinity, rnd)) {
    if (gesehen.has(x.ergebnis)) continue;
    gesehen.add(x.ergebnis);
    paare.push({
      ...x,
      id: x.text,
      a: `<b class="zahl aufg">${x.text}</b>`,
      b: `<b class="zahl erg">${x.ergebnis}</b>`,
    });
    if (paare.length === n) break;
  }
  return paare;
}

/** Wie viele Paare mit diesen Reihen höchstens möglich sind. */
export const malPaareMax = reihen => new Set(reihen.flatMap(r => Array.from({ length: 10 }, (_, i) => (i + 1) * r))).size;
