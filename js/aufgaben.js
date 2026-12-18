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

// ---------- Körbe füllen ----------
/** Hat sie genau a Säcke zu r gelegt? summe = Äpfel insgesamt. */
export const bewerteKoerbe = (saecke, { a, r }) => ({ richtig: saecke === a, summe: saecke * r });

// ---------- Hände ----------
/** Das Hände-Spiel gibt es nur für die 5er- und 10er-Reihe. */
export const handReihen = reihen => reihen.filter(r => r === 5 || r === 10);
/** 5er: a Hände; 10er: a Kinder mit je 2 Händen. */
export const haendeGruppen = ({ a, r }) => ({ gruppen: a, haendeProGruppe: r / 5 });

// ---------- Punktefeld (10 × 10) ----------
/** 100 Punkte, Zeile für Zeile; markiert sind a Zeilen zu je r Punkten. */
export const punkteMarkiert = (a, r) => Array.from({ length: 100 }, (_, i) => Math.floor(i / 10) < a && i % 10 < r);
/** Angetippter Punkt (Zeile, Spalte ab 0) → Aufgabe „Zeilen · Spalten“. */
export const aufgabeAusEcke = (zeile, spalte) => aufgabe(zeile + 1, spalte + 1);
/** 3 Aufgaben derselben Reihe zur Auswahl (richtige + Nachbarn), gemischt. */
export function aufgabenOptionen({ a, r }, rnd = Math.random) {
  const nachbarn = [a - 1, a + 1, a - 2, a + 2].filter(n => n >= 1 && n <= 10);
  return mische([aufgabe(a, r), ...mische(nachbarn, rnd).slice(0, 2).map(n => aufgabe(n, r))], rnd);
}
