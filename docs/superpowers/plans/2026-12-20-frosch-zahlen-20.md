# Frosch Zahlen bis 20, Raketenstart, 2er-Hüpfer, Ton testen – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Zahlen-Spiele des Frosch-Kindes wahlweise bis 10 oder 20, neue Spiele Raketenstart (Countdown) und 2er-Hüpfer, Knopf „Ton testen“ im Elternbereich.

**Architecture:** Reine Logik (Zahlwörter, Folgen, Aufgaben) in `js/zahlen.js` mit Node-Tests. Der Zahlen-Hüpfer wird zum Baustein `folgeHuepfer` (js/spiele/folge-huepfer.js), den Zahlen-Hüpfer, Raketenstart und 2er-Hüpfer nutzen. Die Auswahl 10/20 liegt im Speicher pro Kind und kommt als `ctx.bis` in jedes Spiel.

**Tech Stack:** Vanilla JS ES-Module, node --test, Service Worker.

**Spec:** docs/superpowers/specs/2026-12-20-frosch-zahlen-20-design.md

## Global Constraints
- Keine Abhängigkeiten; Kommentare/Texte deutsch, Österreich-Schulkonventionen.
- Frosch kann nicht lesen: jede Anweisung wird gesprochen (`sage`), Knöpfe zeigen Ziffern/Symbole, kein Lesetext nötig.
- Ohne Sprachausgabe muss alles spielbar bleiben.
- Jede neue Datei in js/ oder bilder/ steht in `sw.js` `DATEIEN`; `VERSION` → `'lernapp-7'`.
- Kein Inline-`//`-Kommentar hinter Code, der in der nächsten Zeile weitergeht; nach jeder Task `node --check` auf geänderte js-Dateien.
- Handy 375×812: 20 bzw. 21 Steine ohne waagrechtes Scrollen.

## Review Focus
1. Wechsel 10 → 20 während ein Spiel offen ist (anderer Tab/zurück): Spiel nutzt den Wert beim Start, nach Zurück den neuen – kein Mischzustand.
2. Alter Speicher ohne `zahlenBis` oder kaputter Wert (z. B. 15, "20") → 10 bzw. gültige Zahl. Test in Task 1.
3. 2er-Hüpfer „selbst aussuchen“ mit Start am Rand (vorwärts 19/20, rückwärts 1/2) → freundliche Ansage, kein Absturz, Runde bleibt offen. Test über `zweierFolge` in Task 1.
4. Schnelles Tippen während „Null – Start!“/Raketenflug → keine doppelte Rundenende-Anzeige, Timer beim Verlassen gelöscht.
5. Ton testen ohne Aufnahmen / ohne Sprachausgabe → kein Fehler, Hinweistext trotzdem sichtbar.

---

### Task 1: Logik – Zahlwörter bis 20, Folgen, Aufgaben mit `bis`, Speicher

**Files:**
- Modify: `js/zahlen.js`, `js/speicher.js`
- Test: `tests/zahlen.test.js`, `tests/speicher.test.js`

**Interfaces:**
- Produces:
  - `zahlWort(n)` für 0–20 ('null' … 'zwanzig'; 'elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn','zwanzig').
  - `wieVieleAufgaben(anzahl, rnd = Math.random, bis = 10)` – n gleich verteilt 1..bis, Würfel nur bei n ≤ 6 (50 %), nie gleiches n direkt hintereinander.
  - `plusAufgaben(anzahl, rnd = Math.random, bis = 10)` – bis 10: a+b ≤ 10 wie bisher; bis 20: alle 36 Paare (a,b ∈ 1–6).
  - `raketenFolge(bis)` → `[bis, bis-1, …, 0]`.
  - `zweierFolge(start, richtung, bis)` → vorwärts `[start, start+2, …]` solange ≤ bis; rückwärts `[start, start-2, …]` solange ≥ 1. `richtung` ∈ `'vor' | 'zurueck'`.
  - `ZWEIER_MIN = 3` – kürzeste erlaubte Folge bei selbst gewähltem Start.
  - Speicher: `zahlenBis()` → 10 | 20 (Standard 10, alles andere → 10), `setZahlenBis(n)` (nimmt nur 10 oder 20 an).

- [ ] **Step 1: Failing tests in tests/zahlen.test.js**
  - `zahlWort bis zwanzig`: `zahlWort(0)==='null'`, `zahlWort(12)==='zwölf'`, `zahlWort(20)==='zwanzig'`.
  - `wieViele bis 20`: 4000 Aufgaben mit `bis=20` → alle n in 1..20, jedes n > 120-mal, jede `wuerfel`-Aufgabe hat n ≤ 6, nie zweimal dasselbe n hintereinander.
  - `wieViele Standard bleibt bis 10`: `wieVieleAufgaben(500)` max n === 10.
  - `plus bis 20`: `plusAufgaben(100, Math.random, 20)` hat Länge 36, max ergebnis 12, alle a,b in 1–6, keine doppelten Paare; `plusAufgaben(100)` max ergebnis 10.
  - `raketenFolge`: `raketenFolge(10)` deepEqual `[10,9,8,7,6,5,4,3,2,1,0]`; `raketenFolge(20).length === 21`.
  - `zweierFolge`: `zweierFolge(1,'vor',10)` → `[1,3,5,7,9]`; `zweierFolge(2,'vor',20)` endet bei 20, Länge 10; `zweierFolge(10,'zurueck',10)` → `[10,8,6,4,2]`; `zweierFolge(9,'zurueck',10)` → `[9,7,5,3,1]`; `zweierFolge(19,'vor',20)` → `[19]`; `zweierFolge(2,'zurueck',20)` → `[2]`.
- [ ] **Step 2: Failing tests in tests/speicher.test.js** (Stil der vorhandenen Tests mit Fake-Store)
  - `zahlenBis Standard 10`; `setZahlenBis(20)` → `zahlenBis()===20` und nach neuem `erstelleSpeicher` mit selbem Store weiterhin 20; `setZahlenBis(15)` ändert nichts; gespeichertes `zahlenBis: "20"` oder `15` → 10.
- [ ] **Step 3: Run** `npm test` → Expected: die neuen Tests FAIL (Funktionen fehlen / falsche Werte), Rest grün.
- [ ] **Step 4: Implementieren** in js/zahlen.js und js/speicher.js (Feld `zahlenBis` in `standard()` und beim Laden nur übernehmen, wenn `=== 10 || === 20`).
- [ ] **Step 5: Run** `npm test` → Expected: alle grün.
- [ ] **Step 6: Commit** `git commit -m "Zahlen bis 20: Logik und Speicher"`

### Task 2: Auswahl 10/20 im Zahlen-Bereich, `ctx.bis`, bestehende Spiele

**Files:**
- Modify: `js/app.js`, `js/spiele/wie-viele.js`, `js/spiele/plus-wuerfel.js`, `css/app.css`

**Interfaces:**
- Consumes: `speicher.zahlenBis()/setZahlenBis()`, `wieVieleAufgaben(..., bis)`, `plusAufgaben(..., bis)`.
- Produces: `ctx.bis` (10 | 20) im Spiel-ctx (in `spiel()` von app.js: `bis: speicher.zahlenBis()`).

- [ ] **Step 1:** In `fach()` von app.js für `fachId === 'zahlen'` vor den Kacheln `zahlenAuswahl()` einfügen: Box im Stil `.reihen`, zwei `.haken`-Knöpfe „10“ und „20“ mit `aria-pressed`, `aria-label` „bis 10“/„bis 20“; Antippen → `speicher.setZahlenBis(n)`, Knöpfe aktualisieren, `ton.sage(['bis ' + zahlWort(n)])`. Kein Lesetext nötig (die Überschrift darf „Bis wohin?“ sein).
- [ ] **Step 2:** wie-viele.js: `wieVieleAufgaben(8, Math.random, ctx.bis)`, Optionen `max: würfel ? 6 : ctx.bis`. plus-wuerfel.js: `plusAufgaben(8, Math.random, ctx.bis)`, Optionen `{ min: 2, max: ctx.bis === 20 ? 12 : 10 }`.
- [ ] **Step 3:** CSS: `.aepfel-feld` mit 20 Äpfeln (4 Reihen à 5) passt im Kopf ohne Scrollen – Apfelgröße bei mehr als 10 Äpfeln kleiner (z. B. `.aepfel-feld.viele img { width: 38px }`, Klasse setzen wenn n > 10).
- [ ] **Step 4:** `node --check` auf geänderte Dateien, `npm test` → alle grün.
- [ ] **Step 5: Browser (375×812, Frosch):** Zahlen-Bereich zeigt 10/20, Auswahl bleibt nach Neuladen; bei 20: Wie viele zeigt Mengen > 10, 20 Äpfel ohne Scrollen; Plus zeigt Ergebnisse 11/12 möglich; bei 10 alles wie bisher. Konsole leer.
- [ ] **Step 6: Commit** `git commit -m "Auswahl bis 10 / bis 20 für die Zahlen-Spiele"`

### Task 3: Baustein `folgeHuepfer`, Zahlen-Hüpfer bis 20

**Files:**
- Create: `js/spiele/folge-huepfer.js`
- Modify: `js/spiele/zahlen-huepfer.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Produces: `folgeHuepfer(container, ctx, { folge, steine, ansage, vorher?, beimRichtig?, beimEnde?, kopfInhalt? })` → `{ aufraeumen() }`
  - `folge`: Zahlen in Tipp-Reihenfolge; `steine`: alle Zahlen auf dem Teich (gemischt, mit Leerplätzen aufgefüllt auf volle Reihen; 3 Spalten bis 12 Plätze, sonst Klasse `.teich.vier` mit 4 Spalten).
  - `vorher(stein)`: optional – wenn gesetzt, ist der erste Tipp die Startwahl: Rückgabe `true` = Stein gilt als erster richtiger, sonst ignoriert (für „selbst aussuchen“). Kann `folge` erst dann festlegen → `folge` darf eine Funktion `start => Zahl[]` sein.
  - Pro richtigem Tipp: Stein grün, Biene fliegt hin, `belohnung.richtig`, `sage([zahlWort(z)])` (oder `beimRichtig(z, index)` falls gesetzt). Falsch: `belohnung.falsch` (Wackeln).
  - Ende: `beimEnde()` (Promise, optional) abwarten, dann nach 1,4 s `rundeFertig` mit `nochmal` (neue Runde, gleiche Optionen) und `ctx.zurueck`. Eingaben nach dem letzten Stein gesperrt; alle Timer in `aufraeumen` gelöscht.
- Consumes: `ctx.bis`.

- [ ] **Step 1:** folge-huepfer.js aus dem bisherigen Code von zahlen-huepfer.js herauslösen (gleiche Klassen `.teich`, `.stein`, `.hupf-biene`).
- [ ] **Step 2:** zahlen-huepfer.js: `folge = 1..ctx.bis`, `steine = folge`, Ansage unverändert.
- [ ] **Step 3:** CSS `.teich.vier { grid-template-columns: repeat(4, 1fr); }` + kleinere Schrift, sodass 24 Plätze auf 375 px ohne Scrollen passen.
- [ ] **Step 4:** sw.js: `js/spiele/folge-huepfer.js` eintragen. `npm test` (offline-Test!) + `node --check` → grün.
- [ ] **Step 5: Browser:** Zahlen-Hüpfer bei 10 wie bisher (12 Plätze, ganze Runde); bei 20 ganze Runde 1–20, alles sichtbar; Zurück während der Runde → keine späte Rundenende-Anzeige.
- [ ] **Step 6: Commit** `git commit -m "Folge-Hüpfer als Baustein, Zahlen-Hüpfer bis 20"`

### Task 4: Raketenstart

**Files:**
- Create: `js/spiele/raketenstart.js`, `bilder/rakete.svg`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: `folgeHuepfer`, `raketenFolge(ctx.bis)`, `zahlWort`.
- Produces: Spiel `{ id: 'raketenstart', fach: 'zahlen', thema: 'Raketenstart', titel: 'Raketenstart', icon: 'bilder/rakete.svg' }`.

- [ ] **Step 1:** rakete.svg (einfache, kindliche Rakete mit Fenster und Flamme, Farben passend zur „Sonnigen Wiese“).
- [ ] **Step 2:** raketenstart.js: Ansage `['Zähle runter bis null. Fang bei ' + zahlWort(bis) + ' an.']`; Kopf zeigt `<img class="rakete" src="bilder/rakete.svg" alt="Rakete">`; `steine = folge = raketenFolge(ctx.bis)`; `beimRichtig`: Rakete wackelt (Klasse kurz neu setzen); bei 0 `sage(['Null – Start!'])` statt „null“; `beimEnde`: Klasse `.rakete.fliegt` (CSS: nach oben aus dem Bild, ~1,2 s) und auf das Animationsende warten (mit Zeitlimit 1,5 s).
- [ ] **Step 3:** alle.js importieren, sw.js beide Dateien, `npm test` + `node --check` → grün.
- [ ] **Step 4: Browser:** Kachel „Raketenstart“ im Zahlen-Bereich; bei 10 Steine 0–10, ganze Runde, Rakete fliegt, dann ↻/←; bei 20 Steine 0–20 passen; schnelle Tipps nach 0 → nur ein Rundenende.
- [ ] **Step 5: Commit** `git commit -m "Raketenstart: Countdown bis null"`

### Task 5: 2er-Hüpfer

**Files:**
- Create: `js/spiele/zweier-huepfer.js`, `bilder/zweier.svg`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: `folgeHuepfer` (mit `vorher` und `folge` als Funktion), `zweierFolge`, `ZWEIER_MIN`, `zahlWort`.
- Produces: Spiel `{ id: 'zweier-huepfer', fach: 'zahlen', thema: '2er-Hüpfer', titel: '2er-Hüpfer', icon: 'bilder/zweier.svg' }`.

- [ ] **Step 1:** Wahl-Bildschirm 1 (gesprochen „Vorwärts oder rückwärts?“): zwei große Knöpfe ⬆ / ⬇ (`aria-label` Vorwärts/Rückwärts); Antippen sagt das Wort und geht weiter.
- [ ] **Step 2:** Wahl-Bildschirm 2 (gesprochen „Wo fängst du an?“): vorwärts Knöpfe „1“, „2“, „👆“; rückwärts „bis“, „bis−1“ (also 10/9 bzw. 20/19), „👆“.
- [ ] **Step 3:** Teich mit Steinen 1..bis. Fester Start: erster Stein schon grün, Biene dort, Ansage z. B. „Zähle in Zweierschritten weiter. Du bist bei eins.“ 👆: Ansage „Tippe die Zahl, bei der du anfängst.“; `vorher(z)`: wenn `zweierFolge(z, richtung, bis).length < ZWEIER_MIN` → `sage(['Such dir eine kleinere Zahl.'])` (rückwärts „größere“), Stein bleibt neutral; sonst Start gesetzt, Ansage „Jetzt in Zweierschritten weiter.“
- [ ] **Step 4:** „Nochmal“ am Rundenende startet wieder bei Bildschirm 1.
- [ ] **Step 5:** zweier.svg (Stein mit „2“ und Pfeil), alle.js, sw.js; `npm test` + `node --check` → grün.
- [ ] **Step 6: Browser:** vorwärts ab 1 bei 10 → 1,3,5,7,9; rückwärts ab 20 bei 20 → 20…2; 👆 mit 19 vorwärts → Ansage, kein Wackeln, dann 5 → 5,7,9…; falscher Stein wackelt; ohne Sprachausgabe spielbar.
- [ ] **Step 7: Commit** `git commit -m "2er-Hüpfer vorwärts und rückwärts"`

### Task 6: Ton testen im Elternbereich

**Files:**
- Modify: `index.html`, `js/app.js`, `css/app.css`

**Interfaces:**
- Consumes: `ton.sage`, `ton.hatLaut`, `BUCHSTABEN`.

- [ ] **Step 1:** index.html im `#eltern`-Dialog (über „Speichern/Schließen“) Abschnitt „Ton“: Knopf `#eltern-ton` „🔊 Ton testen“ und Hinweis: „Während es spricht, die Lauter- oder Leiser-Taste am Handy drücken – das stellt die Medien-Lautstärke ein.“
- [ ] **Step 2:** app.js: Klick → `ton.sage(['Hallo! So laut bin ich gerade. Drücke jetzt die Tasten am Handy, bis es angenehm ist. Eins, zwei, drei, vier, fünf.', ...(erste vorhandene Aufnahme ? [{ laut }] : [])])`. Schließen des Dialogs → `ton.stopp()`.
- [ ] **Step 3:** `node --check`, `npm test` → grün.
- [ ] **Step 4: Browser:** Zahnrad 1 s halten → Abschnitt sichtbar, Klick ohne Aufnahmen/Sprachausgabe wirft keinen Fehler; Schließen beendet die Ansage.
- [ ] **Step 5: Commit** `git commit -m "Ton testen im Elternbereich"`

### Abschluss
- [ ] `sw.js` VERSION `'lernapp-7'`, `npm test` grün, Konsole leer bei einem Durchgang durch alle Zahlen-Spiele (10 und 20).
