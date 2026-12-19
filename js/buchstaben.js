// Buchstaben-Spiele (Frosch): Auswahl und Runden – ohne Bildschirm, damit testbar.
import { mische } from './aufgaben.js';

/** Gewählte Buchstaben in der Reihenfolge der Liste. */
export const gewaehlte = (alle, auswahl) => alle.filter(x => auswahl.includes(x.b));

/** Für das Memory: bis zu 6 gewählte; sind es weniger als 3, wird mit anderen aufgefüllt. */
export function memoryAuswahl(alle, auswahl, rnd = Math.random) {
  const wahl = mische(gewaehlte(alle, auswahl), rnd).slice(0, 6);
  const rest = mische(alle.filter(x => !wahl.includes(x)), rnd);
  return [...wahl, ...rest.slice(0, Math.max(0, 3 - wahl.length))];
}

/** 3 verschiedene Antworten (Bilder oder Buchstaben), darunter das Ziel – falsche aus der ganzen Liste. */
export function optionen(ziel, alle, rnd = Math.random) {
  const andere = mische(alle.filter(x => x !== ziel), rnd).slice(0, 2);
  return mische([ziel, ...andere], rnd);
}

/** anzahl Aufgaben aus dem Pool, nie derselbe Buchstabe zweimal direkt hintereinander. */
export function runde(pool, anzahl, rnd = Math.random) {
  if (!pool.length) return [];
  const aus = [];
  while (aus.length < anzahl) {
    for (const x of mische(pool, rnd)) {
      if (aus.length === anzahl) break;
      if (pool.length > 1 && aus.at(-1) === x) continue; // keine direkte Wiederholung
      aus.push(x);
    }
  }
  return aus;
}
