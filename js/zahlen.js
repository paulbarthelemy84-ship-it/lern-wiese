// Zahlen-Spiele (Frosch): Zahlwörter, Antworten, Aufgaben, Würfelpunkte – ohne Bildschirm, damit testbar.
import { mische } from './aufgaben.js';

const WOERTER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];

/** Zahl als gesprochenes Wort („drei“) – sicherer für die Sprachausgabe als die Ziffer. */
const ZEHNER = { 30: 'dreißig', 40: 'vierzig', 50: 'fünfzig', 60: 'sechzig', 70: 'siebzig', 80: 'achtzig', 90: 'neunzig', 100: 'hundert' };

export const zahlWort = n => WOERTER[n] ?? ZEHNER[n] ?? String(n);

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

/** 10er-Hüpfer: bei „bis 10“ 10–50, bei „bis 20“ 10–100. */
export const zehnerFolge = bis => Array.from({ length: bis === 20 ? 10 : 5 }, (_, i) => (i + 1) * 10);

/** Zufallszahlen von–bis, nie dieselbe direkt hintereinander. */
function ohneWiederholung(anzahl, von, bis, rnd) {
  const aus = [];
  while (aus.length < anzahl) {
    const n = von + Math.floor(rnd() * (bis - von + 1));
    if (aus.at(-1) === n && bis > von) continue;
    aus.push(n);
  }
  return aus;
}

/** Nachbarzahlen: Zahl 1 bis bis−1, gefragt ist der Vorgänger oder der Nachfolger. */
export function nachbarAufgaben(anzahl, rnd = Math.random, bis = 10) {
  return ohneWiederholung(anzahl, 1, bis - 1, rnd).map(n => {
    const richtung = rnd() < 0.5 ? 'vor' : 'nach';
    return { n, richtung, ziel: richtung === 'vor' ? n - 1 : n + 1 };
  });
}

/** Verliebte Zahlen gehen immer bis 10, unabhängig von der Auswahl 10/20. */
export const VERLIEBT_BIS = 10;

/** Verliebte Zahlen: n und partner ergeben zusammen 10. */
export function verliebtAufgaben(anzahl, rnd = Math.random) {
  return ohneWiederholung(anzahl, 1, VERLIEBT_BIS - 1, rnd).map(n => ({ n, partner: VERLIEBT_BIS - n }));
}

/** Zahlenhaus mit 0: alle Zerlegungen von dach (höchstens maxStock, zufällig gewählt), aufsteigend nach links. */
export function zahlenhaus(dach, rnd = Math.random, maxStock = 6) {
  const alle = Array.from({ length: dach + 1 }, (_, i) => i);
  const links = mische(alle, rnd).slice(0, maxStock).sort((a, b) => a - b);
  return { dach, stockwerke: links.map(l => ({ links: l, rechts: dach - l, luecke: rnd() < 0.5 ? 'links' : 'rechts' })) };
}

/** Dachzahl fürs Zahlenhaus: 3 bis bis. */
export const zahlenhausDach = (rnd = Math.random, bis = 10) => 3 + Math.floor(rnd() * (bis - 2));

/** Punkte im 3×3-Raster [spalte, zeile], klassische Würfel-Anordnung. */
export const WUERFEL_PUNKTE = {
  1: [[1, 1]],
  2: [[2, 0], [0, 2]],
  3: [[2, 0], [1, 1], [0, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
