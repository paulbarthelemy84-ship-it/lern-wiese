# Frosch – Buchstaben (Schritt 1): Bauplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Das Fach „Buchstaben“ des Frosch-Kindes bekommt vier Spiele (Memory, Welches Bild?, Welcher Buchstabe?, Nachspuren) mit Ton, und der Eltern-Bereich bekommt Buchstaben-Auswahl und Laut-Aufnahmen.

**Architecture:** Buchstaben-Daten (Wort, Bild, Striche) in `inhalte.js`. Reine, getestete Logik in `js/buchstaben.js` (Auswahl, Runden, Optionen) und `js/spuren.js` (Strich-Abtastung und -Prüfung). `js/ton.js` kapselt Sprachausgabe (`speechSynthesis`), Laut-Aufnahmen (MediaRecorder + IndexedDB) und Abspielen. Die vier Spiele sind neue Dateien in `js/spiele/` und nutzen `memorySpiel` und `antwortSpiel` mit kleinen Erweiterungen.

**Tech Stack:** Vanilla-JS-Module ohne Abhängigkeiten, PWA, `node --test` (`npm test`), Browser-Vorschau `lernapp` (Port 8080).

**Spec:** `docs/superpowers/specs/2026-12-19-frosch-buchstaben-zahlen-design.md` (Abschnitt Buchstaben; Zahlen sind ein eigener Plan).

## Global Constraints

- Buchstaben und Wörter genau: T Teddy, K Katze, M Mama, P Papa, U Ufo, E Elefant, D Delfin, I Insel, A Ani, L Leo, O Oma (Bild: Oma und Opa).
- Nur Großbuchstaben. Laute nur aus Aufnahmen; die App spricht nie einen Buchstaben-Namen als Laut (kein `sprich('K')`).
- Fehlt eine Aufnahme: Memory-Buchstabenkarte still; „Welches Bild?“ sagt nur „Welches Bild fängt mit diesem Buchstaben an?“; „Welcher Buchstabe?“ nimmt nur Buchstaben mit Aufnahme, ohne jede Aufnahme ist die Kachel gesperrt mit Hinweis „Zuerst Laute aufnehmen“.
- Aufnahmen gelten für das Gerät (alle Kinder); Buchstaben-Auswahl gilt pro Kind (Standard: alle).
- Kein Ton verfügbar (keine Stimme, kein Mikrofon, keine Erlaubnis) → alles läuft still weiter, kein Absturz.
- Jede neue Datei in `js/`, `js/spiele/`, `bilder/` steht in `sw.js` → `DATEIEN` (der Offline-Test erzwingt das); `VERSION` am Ende auf `'lernapp-5'`.
- Spiele der Tochter bleiben im Verhalten unverändert.

## Review Focus

1. Gerät ohne deutsche Stimme oder ohne `speechSynthesis` → Spiele laufen still, keine Fehler in der Konsole.
2. Mikrofon-Erlaubnis verweigert → im Laute-Dialog ein Hinweis „Mikrofon nicht erlaubt“, sonst nichts kaputt.
3. Weniger als 3 Buchstaben gewählt → Memory hat 3 Paare (aufgefüllt), Antwort-Spiele haben trotzdem 3 Optionen.
4. Spiel verlassen, während gesprochen oder ein Laut gespielt wird → Ton verstummt sofort.
5. Stift mitten im Strich abheben, am falschen Ende des Strichs ansetzen, O im Uhrzeigersinn → Strich beginnt neu, kein Sprung im Fortschritt.

---

### Task 1: Buchstaben-Daten, Auswahl pro Kind, Runden-Logik

**Files:**
- Modify: `inhalte.js` (Export `BUCHSTABEN`), `js/speicher.js`
- Create: `js/buchstaben.js`
- Test: `tests/buchstaben.test.js` (neu), `tests/speicher.test.js`, `tests/inhalte.test.js`

**Interfaces:**
- Produces:
  - `BUCHSTABEN: Array<{ b: string, wort: string, bild: string, striche: Strich[] }>` in der Reihenfolge T K M P U E D I A L O; `bild` = `'bilder/anlaut-<wort klein>.svg'` (O: `'bilder/anlaut-oma.svg'`).
  - `Strich = Teil[]`, `Teil = { linie: [x1, y1, x2, y2] } | { bogen: [cx, cy, rx, ry, startGrad, endGrad] }` im Feld 0–100 (y nach unten; Grad: 0 = rechts, 90 = unten; Bogen läuft von start nach end, auch über ±360 hinaus).
  - `speicher.buchstaben(): string[]`, `speicher.setBuchstaben(liste: string[]): void` (unbekannte fallen weg, Reihenfolge wie `BUCHSTABEN`, leere Liste wird ignoriert; Standard = alle).
  - In `js/buchstaben.js`:
    - `gewaehlte(alle, auswahl: string[]) → Buchstabe[]`
    - `memoryAuswahl(alle, auswahl, rnd = Math.random) → Buchstabe[]` – 3 bis 6 Stück: gemischt aus den gewählten (max. 6), unter 3 mit nicht gewählten auffüllen.
    - `optionen(ziel, alle, rnd = Math.random) → Buchstabe[]` – 3 verschiedene inkl. `ziel`, gemischt.
    - `runde(pool: Buchstabe[], anzahl, rnd = Math.random) → Buchstabe[]` – `anzahl` Ziele aus `pool`, nie zweimal direkt hintereinander (bei `pool.length === 1` erlaubt), leerer Pool → `[]`.

Striche (Grundlage; A, L, O aus dem Heft, übrige nach Druckschrift „Senkrechte zuerst“):

| B | Striche |
|---|---------|
| T | ① linie 50,12→50,90 ② linie 22,12→78,12 |
| K | ① linie 30,12→30,90 ② linie 72,12→32,54 ③ linie 44,44→74,90 |
| M | ① linie 20,12→20,90 ② linie 20,12→50,62 + linie 50,62→80,12 ③ linie 80,12→80,90 |
| P | ① linie 30,12→30,90 ② linie 30,12→50,12 + bogen 50,32,20,20,−90,90 + linie 50,52→30,52 |
| U | ① linie 25,12→25,62 + bogen 50,62,25,28,180,0 + linie 75,62→75,12 |
| E | ① linie 30,12→30,90 ② linie 30,12→72,12 ③ linie 30,51→64,51 ④ linie 30,90→72,90 |
| D | ① linie 30,12→30,90 ② linie 30,12→42,12 + bogen 42,51,32,39,−90,90 + linie 42,90→30,90 |
| I | ① linie 50,12→50,90 |
| A | ① linie 50,12→20,90 ② linie 50,12→80,90 ③ linie 32,62→68,62 |
| L | ① linie 30,12→30,90 + linie 30,90→74,90 |
| O | ① bogen 50,51,32,39,−90,−450 (oben beginnend, gegen den Uhrzeigersinn) |

- [ ] **Step 1: Failing tests**

`tests/buchstaben.test.js`:
```js
test('elf Buchstaben in Vorschul-Reihenfolge mit Wort und Bild', () => {
  assert.deepEqual(BUCHSTABEN.map(x => x.b).join(''), 'TKMPUEDIALO');
  assert.equal(BUCHSTABEN.find(x => x.b === 'M').wort, 'Mama');
  assert.ok(BUCHSTABEN.every(x => x.wort[0] === x.b && x.striche.length >= 1));
});
test('memoryAuswahl: höchstens 6, mindestens 3 (aufgefüllt)', () => {
  assert.equal(memoryAuswahl(BUCHSTABEN, BUCHSTABEN.map(x => x.b)).length, 6);
  const zwei = memoryAuswahl(BUCHSTABEN, ['K', 'M']);
  assert.equal(zwei.length, 3);
  assert.ok(['K', 'M'].every(b => zwei.some(x => x.b === b)));
});
test('optionen: 3 verschiedene inkl. Ziel', () => {
  const k = BUCHSTABEN[1];
  for (let i = 0; i < 20; i++) { const o = optionen(k, BUCHSTABEN); assert.equal(new Set(o.map(x => x.b)).size, 3); assert.ok(o.includes(k)); }
});
test('runde: richtige Länge, keine direkte Wiederholung', () => {
  const r = runde(BUCHSTABEN.slice(0, 2), 8);
  assert.equal(r.length, 8);
  for (let i = 1; i < r.length; i++) assert.notEqual(r[i].b, r[i - 1].b);
  assert.deepEqual(runde([], 8), []);
  assert.equal(runde(BUCHSTABEN.slice(0, 1), 3).length, 3);
});
```
`tests/speicher.test.js`:
```js
test('Buchstaben-Auswahl: Standard alle, pro Kind, unbekannte/leer ignoriert', () => {
  const f = fake();
  assert.equal(erstelleSpeicher(f, 'frosch').buchstaben().join(''), 'TKMPUEDIALO');
  erstelleSpeicher(f, 'frosch').setBuchstaben(['O', 'X', 'K']);
  assert.deepEqual(erstelleSpeicher(f, 'frosch').buchstaben(), ['K', 'O']);
  erstelleSpeicher(f, 'frosch').setBuchstaben([]);
  assert.deepEqual(erstelleSpeicher(f, 'frosch').buchstaben(), ['K', 'O']);
  assert.equal(erstelleSpeicher(f, 'axolotl').buchstaben().length, 11);
});
```
- [ ] **Step 2: `npm test` → neue Tests rot** (fehlende Exporte).
- [ ] **Step 3: Umsetzen** – `BUCHSTABEN` mit Erklär-Kommentar („neuen Buchstaben ergänzen: …“) in `inhalte.js`; Speicherfeld `buchstaben`; `js/buchstaben.js` mit `mische` aus `js/aufgaben.js`. `js/buchstaben.js` in `sw.js` eintragen.
- [ ] **Step 4: `npm test` → grün.**
- [ ] **Step 5: Commit** „Buchstaben-Daten, Auswahl pro Kind, Runden-Logik“.

---

### Task 2: Anlaut-Bilder und Spiel-Icons

**Files:**
- Create: `bilder/anlaut-teddy.svg`, `anlaut-katze.svg`, `anlaut-mama.svg`, `anlaut-papa.svg`, `anlaut-ufo.svg`, `anlaut-elefant.svg`, `anlaut-delfin.svg`, `anlaut-insel.svg`, `anlaut-ani.svg`, `anlaut-leo.svg`, `anlaut-oma.svg` (Oma und Opa nebeneinander), `bilder/welches-bild.svg`, `bilder/welcher-buchstabe.svg`, `bilder/spuren.svg`
- Modify: `sw.js`
- Test: `tests/offline.test.js` (vorhanden), `tests/buchstaben.test.js`

- [ ] **Step 1: Failing test** in `tests/buchstaben.test.js`: `test('jedes Anlaut-Bild existiert', () => { for (const x of BUCHSTABEN) assert.ok(existsSync(new URL('../' + x.bild, import.meta.url)), x.bild); })`.
- [ ] **Step 2: `npm test` → rot.**
- [ ] **Step 3: Bilder zeichnen** – viewBox `0 0 100 100`, flach, kräftige Farben, freundliche Gesichter, im Stil von `bilder/summi.svg`/`frosch.svg`; Motive wie die Vorschul-Karten: Teddy mit gelbem Pulli, orange Katze, Mama (Frau, braune Haare, blaues Kleid), Papa (Mann, rotes Hemd), Ufo (grau mit blauer Kuppel), Elefant (grau-blau), Delfin (blau), Insel (Sand, Palme, Wasser). Ani (Mädchen, Zöpfe, Masche), Leo (Bub, Arme ausgebreitet), Oma und Opa (graue Haare, Opa mit Brille) – Farben frei. Icons: Bild mit Fragezeichen; drei Buchstaben-Kärtchen; Stift über gestricheltem „A“. Alle Dateien in `sw.js`.
- [ ] **Step 4: `npm test` → grün;** Sichtprüfung: alle elf Bilder in einer Testseite im Browser nebeneinander ansehen, Screenshot.
- [ ] **Step 5: Commit** „Anlaut-Bilder und Spiel-Icons“.

---

### Task 3: Ton – Sprachausgabe, Aufnahmen, Eltern-Bereich

**Files:**
- Create: `js/ton.js`
- Modify: `index.html` (Dialog `#laute`, Bereich im `#eltern`), `js/app.js`, `css/app.css`, `sw.js`
- Test: `tests/ton.test.js` (neu)

**Interfaces:**
- Produces (`js/ton.js`):
  - `stimmeWaehlen(stimmen: {lang: string}[]) → Stimme | null` – bevorzugt `de-AT`, dann `de-DE`, dann irgendein `de*`, sonst `null`.
  - `sage(teile: Array<string | { laut: string }>) → Promise<void>` – spricht/spielt der Reihe nach; `{ laut: 'K' }` spielt die Aufnahme, fehlt sie, wird der Teil übersprungen. Ohne Sprachausgabe werden Text-Teile übersprungen. Bricht ein vorheriges `sage` ab.
  - `stopp(): void` – Sprache und Abspielen sofort beenden.
  - `hatLaut(b: string) → boolean` (synchron, aus Zwischenspeicher).
  - `ladeLaute() → Promise<void>` – IndexedDB `lernapp-ton`, Store `laute`, Schlüssel = Buchstabe, Wert = Blob; füllt den Zwischenspeicher; Fehler → leerer Zwischenspeicher.
  - `nimmAuf() → Promise<{ stopp(): Promise<Blob> }>` – MediaRecorder; stoppt nach 3 s selbst; wirft bei verweigertem Mikrofon.
  - `speichereLaut(b, blob) → Promise<void>`, `loescheLaut(b) → Promise<void>`.
- Consumes: `BUCHSTABEN` (Task 1), `speicher.buchstaben/setBuchstaben` (Task 1).

- [ ] **Step 1: Failing test** `tests/ton.test.js`:
```js
test('stimmeWaehlen bevorzugt de-AT, dann de-DE, dann de', () => {
  assert.equal(stimmeWaehlen([{ lang: 'en-US' }, { lang: 'de-DE' }, { lang: 'de-AT' }]).lang, 'de-AT');
  assert.equal(stimmeWaehlen([{ lang: 'en-US' }, { lang: 'de-DE' }]).lang, 'de-DE');
  assert.equal(stimmeWaehlen([{ lang: 'de_CH' }]).lang, 'de_CH');
  assert.equal(stimmeWaehlen([{ lang: 'en-US' }]), null);
  assert.equal(stimmeWaehlen([]), null);
});
test('ton.js lässt sich ohne Browser laden und sage() läuft still', async () => {
  await sage(['Hallo', { laut: 'K' }]);
  assert.equal(hatLaut('K'), false);
});
```
- [ ] **Step 2: `npm test` → rot.**
- [ ] **Step 3: `js/ton.js` umsetzen.** Alle Browser-Zugriffe (`speechSynthesis`, `indexedDB`, `MediaRecorder`, `Audio`, `URL.createObjectURL`) über `globalThis?.` prüfen. Sprache mit `rate = 0.9`; `sage` wartet je Teil auf `onend` (Sicherheits-Zeitlimit 6 s). In `sw.js` eintragen.
- [ ] **Step 4: `npm test` → grün.**
- [ ] **Step 5: Eltern-Bereich erweitern.**
  - In `#eltern` nach den Fächern: Bereich `#eltern-buchstaben` (nur sichtbar, wenn der Fach-Entwurf `buchstaben` enthält) mit Überschrift „Buchstaben“, je Buchstabe ein `.haken` (Entwurf, gespeichert mit „Speichern“, letzter bleibt wie bei Fächern) und Knopf „Laute aufnehmen“.
  - Neuer `<dialog id="laute">`: Zeile je Buchstabe: großer Buchstabe, kleines Anlaut-Bild, Knopf 🎤 (während Aufnahme ⏹, rot), ▶ (gesperrt ohne Aufnahme), 🗑 (mit `confirm`). Darunter „Fertig“. Mikrofon verweigert → Zeile `#laute-hinweis` „Mikrofon nicht erlaubt – bitte in den Browser-Einstellungen freigeben.“ (Review-Focus 2).
  - `app.js`: vor dem ersten `zeige()` `await ladeLaute()`; in `zeige()` beim Aufräumen `stopp()` (Review-Focus 4); nach Schließen von `#laute` `zeige()`.
- [ ] **Step 6: Im Browser prüfen:** Häkchen speichern pro Kind; Laut für K aufnehmen, abspielen, löschen; nach Neuladen ist die Aufnahme noch da; Mikrofon in den Seiten-Einstellungen sperren → Hinweis. Konsole fehlerfrei.
- [ ] **Step 7: Commit** „Ton: Sprachausgabe, Laut-Aufnahmen, Buchstaben im Eltern-Bereich“.

---

### Task 4: Spiel-Bausteine erweitern und sperrbare Kacheln

**Files:**
- Modify: `js/spiele/memory-logik.js`, `js/spiele/memory.js`, `js/spiele/antwort-spiel.js`, `js/spiele/registry.js` (Kommentar), `js/app.js`, `css/app.css`
- Test: `tests/memory.test.js`

**Interfaces:**
- Produces:
  - `erstelleMemory` liefert Karten `{ kartenId, paarId, html, seite: 'a' | 'b' }`.
  - `memorySpiel(container, ctx, { …bisher, ohneLeiste?: boolean, anzahl?: number, beimAufdecken?: (karte) => void })` – `ohneLeiste`: keine Leisten (Auswahl, Neues Spiel, Versuche, Drucken), keine Druck-Vorbereitung; Runde mit `paareFuer(anzahl)`; `beimAufdecken` nach jedem Aufdecken.
  - `antwortSpiel`: Option `{ wert, label, html? }` – mit `html` wird der Knopf per `innerHTML` gefüllt und `aria-label = label`; zusätzlich Rückruf `beimRichtig?(x)` in den Optionen von `antwortSpiel`, nach `geloest`.
  - Spiel-Feld `gesperrt?(ctx: { speicher }) → string` (leer = frei, sonst Hinweis). `app.js` `fach()`: bei Einzelspiel-Thema mit Hinweis → Kachel `gesperrt` mit `hinweis`, Tippen wackelt; `spiel()`: gesperrtes Spiel → zurück zum Fach.
  - CSS: `.antwort.bild img` (Bild-Antworten 90×90), `.abc` (großer Buchstabe, Andika, `--buchstaben-text`), `.hoeren` (🔊-Knopf rund oben rechts in der Spielfläche).

- [ ] **Step 1: Failing test** in `tests/memory.test.js`: `test('Karten kennen ihre Seite', () => { const m = erstelleMemory([{ id: 1, a: 'A', b: 'B' }]); assert.deepEqual(m.karten.map(k => k.seite).sort(), ['a', 'b']); assert.equal(m.karten.find(k => k.seite === 'a').html, 'A'); })`.
- [ ] **Step 2: `npm test` → rot.**
- [ ] **Step 3: Umsetzen** wie in Interfaces; bestehendes Verhalten (Wörter-/Mal-Memory, Mengen, Hände, Punktefeld) unverändert.
- [ ] **Step 4: `npm test` → grün;** im Browser bei der Tochter Wörter-Memory, Mal-Memory und Mengen kurz anspielen (unverändert).
- [ ] **Step 5: Commit** „Memory/Antwort-Spiel: Frosch-Optionen, sperrbare Kacheln“.

---

### Task 5: Buchstaben-Memory, Welches Bild?, Welcher Buchstabe?

**Files:**
- Create: `js/spiele/abc-memory.js`, `js/spiele/welches-bild.js`, `js/spiele/welcher-buchstabe.js`
- Modify: `js/spiele/alle.js`, `js/app.js` (`BUCHSTABEN` in `ctx.inhalte`), `sw.js`

**Interfaces:**
- Consumes: `BUCHSTABEN`, `memoryAuswahl`, `optionen`, `runde`, `gewaehlte` (Task 1); `sage`, `hatLaut` (Task 3); `memorySpiel`-/`antwortSpiel`-Optionen, `gesperrt` (Task 4).
- Registrierung je Spiel: `fach: 'buchstaben'`, `thema` = `titel` (jedes Spiel eine eigene Kachel, öffnet direkt).

| id | titel | icon | Verhalten |
|----|-------|------|-----------|
| `abc-memory` | Buchstaben-Memory | `bilder/karten.svg` | `memorySpiel` mit `ohneLeiste`, `anzahl` = Länge von `memoryAuswahl`; Paar `a` = `<b class="abc">K</b>`, `b` = `<img src=bild alt=wort>`. Start: `sage(['Finde die Paare!'])`. Aufdecken: Seite a → `sage([{ laut }])`, Seite b → `sage([wort])`. |
| `welches-bild` | Welches Bild? | `bilder/welches-bild.svg` | `antwortSpiel`, 8 Aufgaben aus `runde(gewaehlte)`. Oben `.hoeren` + großer Buchstabe. Optionen = `optionen()` als Bild-Knöpfe. Ansage mit Aufnahme: `['Welches Bild fängt so an?', { laut }]`, ohne: `['Welches Bild fängt mit diesem Buchstaben an?']`. Richtig → `sage([wort])`. |
| `welcher-buchstabe` | Welcher Buchstabe? | `bilder/welcher-buchstabe.svg` | Pool = gewählte mit `hatLaut`. `gesperrt` → `'Zuerst Laute aufnehmen'`, wenn Pool leer. 8 Aufgaben; oben nur `.hoeren` (kein Buchstabe, kein Bild); Optionen = 3 Buchstaben (`.abc`). Ansage `['Welcher Buchstabe klingt so?', { laut }]`. Richtig → `sage([{ laut }, wort])` und das Bild erscheint kurz. |

- [ ] **Step 1:** Drei Spiel-Dateien anlegen, in `alle.js` importieren, in `sw.js` eintragen.
- [ ] **Step 2: `npm test` → grün** (Offline-Liste).
- [ ] **Step 3: Im Browser als Frosch prüfen** (ohne und mit einer Aufnahme für K):
  - Fach Buchstaben zeigt 4 Kacheln (Nachspuren folgt in Task 6 – bis dahin 3); „Welcher Buchstabe?“ ohne Aufnahme gesperrt mit Hinweis, mit Aufnahme K spielbar (nur K-Aufgaben, Optionen trotzdem 3).
  - Memory ohne Leiste, 6 Paare; bei Auswahl nur K und M → 3 Paare (Review-Focus 3).
  - Welches Bild ohne Aufnahme sagt nicht das Wort vor; Bild-Knöpfe am Handy (375 px) gut tippbar.
  - Mitten in einer Ansage „Zurück“ → Ton stoppt (Review-Focus 4). `speechSynthesis` per Konsole auf `undefined` stellen, neu laden → Spiele laufen still (Review-Focus 1).
  - Screenshots von allen drei Spielen.
- [ ] **Step 4: Commit** „Buchstaben-Spiele: Memory, Welches Bild?, Welcher Buchstabe?“.

---

### Task 6: Nachspuren

**Files:**
- Create: `js/spuren.js`, `js/spiele/spuren.js`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js` (`VERSION = 'lernapp-5'`)
- Test: `tests/spuren.test.js` (neu)

**Interfaces:**
- Produces (`js/spuren.js`):
  - `abtasten(strich: Strich, schritt = 2) → [x, y][]` – Punkte entlang aller Teile in Zeichenrichtung, Abstand ≈ `schritt`.
  - `erstelleSpur(strich, { toleranz = 14 } = {}) → { punkte, start(p: [x,y]) → boolean, bewege(p) → 'weiter' | 'daneben' | 'fertig', fortschritt() → number /* 0..1 */ }`
    - `start`: nur gültig, wenn `p` höchstens `toleranz` vom ersten Punkt entfernt ist; setzt Fortschritt auf 0.
    - `bewege`: sucht im Fenster der nächsten 12 Punkte ab dem aktuellen den nächsten Punkt mit Abstand ≤ `toleranz` und rückt dorthin vor (nie zurück); ist `p` weiter als `1.6 · toleranz` von **allen** Punkten entfernt → `'daneben'`; Fortschritt bei den letzten 3 Punkten → `'fertig'`.
- Consumes: `BUCHSTABEN`, `gewaehlte`, `runde` (Task 1); `sage`, `hatLaut` (Task 3).

- [ ] **Step 1: Failing tests** `tests/spuren.test.js`:
```js
const I = [{ linie: [50, 12, 50, 90] }];
const O = BUCHSTABEN.find(x => x.b === 'O').striche[0];
const folge = (spur, pkte) => { let s; for (const p of pkte) s = spur.bewege(p); return s; };

test('abtasten: Linie von oben nach unten, Abstand ~2', () => {
  const p = abtasten(I);
  assert.deepEqual(p[0], [50, 12]); assert.deepEqual(p.at(-1), [50, 90]);
  assert.ok(p.length >= 38 && p.length <= 41);
});
test('O beginnt oben und läuft gegen den Uhrzeigersinn (zuerst nach links)', () => {
  const p = abtasten(O);
  assert.ok(Math.abs(p[0][0] - 50) < 1 && Math.abs(p[0][1] - 12) < 1);
  assert.ok(p[5][0] < 50);
});
test('Linie nachfahren → fertig', () => {
  const s = erstelleSpur(I);
  assert.equal(s.start([51, 13]), true);
  assert.equal(folge(s, abtasten(I).map(([x, y]) => [x + 3, y])), 'fertig');
});
test('am falschen Ende ansetzen geht nicht', () => assert.equal(erstelleSpur(I).start([50, 90]), false));
test('weit weg von der Linie → daneben', () => {
  const s = erstelleSpur(I); s.start([50, 12]);
  assert.equal(s.bewege([90, 50]), 'daneben');
});
test('O im Uhrzeigersinn bringt keinen Fortschritt', () => {
  const s = erstelleSpur(O); s.start([50, 12]);
  folge(s, abtasten(O).slice().reverse().slice(0, 60));
  assert.ok(s.fortschritt() < 0.1);
});
test('Sprung nach vorn über das Fenster hinaus zählt nicht', () => {
  const s = erstelleSpur(I); s.start([50, 12]);
  s.bewege([50, 80]);
  assert.ok(s.fortschritt() < 0.1);
});
test('jeder Buchstabe lässt sich komplett nachfahren', () => {
  for (const x of BUCHSTABEN) for (const st of x.striche) {
    const s = erstelleSpur(st), p = abtasten(st);
    assert.ok(s.start(p[0]), x.b); assert.equal(folge(s, p), 'fertig', x.b);
  }
});
```
- [ ] **Step 2: `npm test` → rot.**
- [ ] **Step 3: `js/spuren.js` umsetzen** (Bogen-Abtastung über den Winkel mit Schrittweite aus Bogenlänge).
- [ ] **Step 4: `npm test` → grün.**
- [ ] **Step 5: Spiel `js/spiele/spuren.js`** (`id: 'spuren'`, `titel: 'Nachspuren'`, `icon: 'bilder/spuren.svg'`, `fach: 'buchstaben'`, `thema: 'Nachspuren'`):
  - Runde = 3 Buchstaben aus `runde(gewaehlte, 3)`. SVG `viewBox="0 0 100 100"`, so groß wie möglich (Breite 100 %, max. 70vh), `touch-action: none`.
  - Alle Striche blassgrau (Breite 12, runde Enden); aktueller Strich etwas dunkler; Startpunkt als grüner Kreis mit Zahl ①②③④, kleiner Pfeil in Zeichenrichtung (aus den ersten Punkten); erledigte Striche grün; Fortschritt als grüne Linie.
  - Pointer-Ereignisse (`pointerdown/move/up/cancel`), Umrechnung mit `getScreenCTM().inverse()`. Nur ein Zeiger gleichzeitig (weitere ignorieren). Abheben vor `'fertig'` oder `'daneben'` → Strich zurücksetzen, `belohnung.falsch(svg)` (Review-Focus 5).
  - Start einer Aufgabe: `sage(['Fahr den Buchstaben nach. Fang beim grünen Punkt an.'])`. Alle Striche fertig → `belohnung.richtig(svg)`, Anlaut-Bild groß einblenden, `sage(hatLaut ? [{ laut }, wort] : [wort])`, nach 2,5 s nächster Buchstabe; nach 3 → `rundeFertig`.
  - `.hoeren` wiederholt die Ansage.
- [ ] **Step 6: Im Browser prüfen** (Handy-Ansicht 375 px): alle 11 Buchstaben mit der Maus nachfahren (Auswahl je einzeln), O gegen den Uhrzeigersinn klappt, im Uhrzeigersinn nicht; Abheben mittendrin setzt zurück; Screenshot von K mittendrin und fertig. Konsole fehlerfrei.
- [ ] **Step 7: `VERSION = 'lernapp-5'`, `npm test` grün, Commit** „Nachspuren mit Startpunkten und Richtung“.
