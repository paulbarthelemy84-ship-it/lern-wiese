// Malreihen-Aufgaben. Schreibweise immer mit Malpunkt: 3 · 5

export function mische(liste, rnd = Math.random) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const aufgabe = (a, r) => ({ a, r, ergebnis: a * r, text: `${a} · ${r}` });

/** Aufgaben a · r (a = 1..10) aus den gewählten Reihen, gemischt, ohne Wiederholung. */
export function aufgabenFuer(reihen, anzahl = 10, rnd = Math.random) {
  const alle = reihen.flatMap(r => Array.from({ length: 10 }, (_, i) => aufgabe(i + 1, r)));
  return mische(alle, rnd).slice(0, anzahl);
}

/** 3 verschiedene Antworten > 0, darunter das Ergebnis; Fehler liegen nahe dran (±r, ±1). */
export function antwortOptionen({ r, ergebnis }, rnd = Math.random) {
  const kandidaten = [...new Set([ergebnis - r, ergebnis + r, ergebnis - 1, ergebnis + 1, ergebnis + 2 * r])]
    .filter(n => n > 0 && n !== ergebnis);
  return mische([ergebnis, ...mische(kandidaten, rnd).slice(0, 2)], rnd);
}

export const huepferFolge = r => Array.from({ length: 10 }, (_, i) => (i + 1) * r);

/** 10er-Reihe wird mit Zehner-Packungen gezeigt, alle anderen einzeln. */
export const darstellung = r => (r === 10 ? 'packung' : 'einzeln');
