# Frosch Zahlen: 10er-Hüpfer, Nachbarzahlen, Verliebte Zahlen, Zahlenhaus – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vier neue Zahlen-Spiele für das Frosch-Kind, alle über die Auswahl 10/20 begrenzt.

**Architecture:** Reine Logik in `js/zahlen.js` mit Node-Tests. 10er-Hüpfer nutzt `folgeHuepfer` (js/spiele/folge-huepfer.js); die anderen drei nutzen `antwortSpiel` (js/spiele/antwort-spiel.js) mit `froschKopf`/`froschCtx`. Grenze kommt als `ctx.bis` (10 | 20).

**Tech Stack:** Vanilla JS ES-Module, node --test, Service Worker.

**Spec:** docs/superpowers/specs/2026-12-20-frosch-zahlen-mehr-design.md

## Global Constraints
- Keine Abhängigkeiten; Texte deutsch.
- Frosch kann nicht lesen: jede Aufgabe wird gesprochen (`sage`), 🔊 wiederholt sie; ohne Sprachausgabe spielbar.
- Jede neue Datei in js/ oder bilder/ in `sw.js` `DATEIEN`; `VERSION` → `'lernapp-8'`.
- Kein `//`-Kommentar hinter Code, der in der nächsten Zeile weitergeht; `node --check` auf jede geänderte js-Datei.
- 375×812: kein Scrollen während einer Aufgabe.
- Eine spätere `sage()` bricht eine frühere ab – Bestätigungen nicht durch die nächste Ansage abschneiden lassen (`beimRichtig` gibt das Promise von `sage` zurück, `antwortSpiel` wartet darauf).

## Review Focus
1. Grenzen bei beiden Einstellungen: keine Zahl über `bis` (bzw. 50/100 beim 10er-Hüpfer), keine unter 0 – auch bei den falschen Antworten. Tests in Task 1.
2. Zahlenhaus mit Dach 3 (4 Stockwerke inkl. 0|3 und 3|0) und Dach 20 (nur 6 Stockwerke) – beide Fälle getestet in Task 1, im Browser in Task 5.
3. Nachbarzahl 0 („vor eins“) und `bis` („nach neunzehn“ bei 20) kommen vor und werden richtig gesprochen („null“, „zwanzig“).
4. Verliebte Zahlen: immer bis 10 (ein Zehnerfeld), auch bei Auswahl 20 (Änderung 2026-12-20).
5. Verlassen mitten in der Bestätigungs-Ansage → keine weitere Aufgabe erscheint (antwortSpiel-`vorbei`), Ton stoppt.

---

### Task 1: Logik

**Files:**
- Modify: `js/zahlen.js`
- Test: `tests/zahlen.test.js`

**Interfaces:**
- Produces:
  - `zahlWort(n)` zusätzlich für 30, 40 … 100: 'dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig','hundert'.
  - `zehnerFolge(bis)` → bis 10: `[10,20,30,40,50]`; bis 20: `[10,20,…,100]`.
  - `nachbarAufgaben(anzahl, rnd = Math.random, bis = 10)` → `[{ n, richtung: 'vor'|'nach', ziel }]`, n ∈ 1..bis−1, `ziel = n∓1`, nie gleiches n direkt hintereinander.
  - `VERLIEBT_BIS = 10`; `verliebtAufgaben(anzahl, rnd = Math.random)` → `[{ n, partner }]`, n ∈ 1..9, `partner = 10 − n`, nie gleiches n direkt hintereinander. Die Auswahl 10/20 gilt hier nicht.
  - `zahlenhaus(dach, rnd = Math.random, maxStock = 6)` → `{ dach, stockwerke: [{ links, rechts, luecke: 'links'|'rechts' }] }`, `links + rechts === dach`, links ∈ 0..dach ohne doppelte, aufsteigend nach `links`, Länge `min(dach+1, maxStock)`.
  - `zahlenhausDach(rnd = Math.random, bis = 10)` → ganze Zahl 3..bis.

- [ ] **Step 1: Failing tests**
  - `zahlWort Zehner`: `zahlWort(30)==='dreißig'`, `zahlWort(100)==='hundert'`.
  - `zehnerFolge`: deepEqual für 10 und 20 wie oben.
  - `nachbarAufgaben`: 2000 mit bis 20 → n in 1..19, ziel === n±1 passend zur Richtung, ziel in 0..20, beide Richtungen kommen vor, n=1/vor und n=19/nach kommen vor, keine direkte Wiederholung; Standard: max ziel ≤ 10.
  - `verliebtAufgaben`: 1000 → n+partner===10, n in 1..9; auch mit einem dritten Argument 20 bleibt die Summe 10; keine direkte Wiederholung.
  - `zahlenhaus(3)`: 4 Stockwerke, links `[0,1,2,3]`, jede Summe 3, luecke ∈ {links,rechts}.
  - `zahlenhaus(20)`: 6 Stockwerke, aufsteigend, keine doppelten, Summen 20.
  - `zahlenhausDach`: 1000 mit bis 10 → alle in 3..10, 3 und 10 kommen vor; mit bis 20 → max 20.
  - `zahlOptionen mit min 0`: `zahlOptionen(0, { min: 0, max: 20 })` enthält 0, alle ≥ 0.
- [ ] **Step 2: Run** `npm test` → Expected: neue Tests FAIL (fehlende Exporte), Rest grün.
- [ ] **Step 3: Implementieren** in js/zahlen.js.
- [ ] **Step 4: Run** `npm test` → Expected: alle grün.
- [ ] **Step 5: Commit** `git commit -m "Zahlen-Logik: Zehner, Nachbarn, verliebte Zahlen, Zahlenhaus"`

### Task 2: 10er-Hüpfer

**Files:**
- Create: `js/spiele/zehner-huepfer.js`, `bilder/zehner.svg`
- Modify: `js/spiele/alle.js`, `sw.js`

**Interfaces:**
- Consumes: `folgeHuepfer(container, ctx, { steine, folge, ansage })`, `zehnerFolge(ctx.bis)`.
- Produces: Spiel `{ id: 'zehner-huepfer', fach: 'zahlen', thema: '10er-Hüpfer', titel: '10er-Hüpfer', icon: 'bilder/zehner.svg' }`.

- [ ] **Step 1:** zehner.svg (Stein mit „10“ und Sprungpfeil, Stil wie bilder/zweier.svg).
- [ ] **Step 2:** zehner-huepfer.js: Ansage `['Zähle in Zehnerschritten. Fang bei zehn an.']`; Stein-Schrift bei „100“ darf nicht überlaufen (CSS `.stein` Schriftgröße prüfen).
- [ ] **Step 3:** alle.js, sw.js; `node --check`, `npm test` → grün.
- [ ] **Step 4: Browser (375×812):** bei 10: 5 Steine 10–50, ganze Runde; bei 20: 10 Steine bis 100, „hundert“ gesprochen, Rundenende ↻/←.
- [ ] **Step 5: Commit** `git commit -m "10er-Hüpfer"`

### Task 3: Nachbarzahlen

**Files:**
- Create: `js/spiele/nachbarzahlen.js`, `bilder/nachbarn.svg`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: `antwortSpiel`, `froschKopf`, `froschCtx`, `nachbarAufgaben(8, Math.random, ctx.bis)`, `zahlOptionen(ziel, { min: 0, max: ctx.bis })`, `zahlWort`, `sage`.
- Produces: Spiel `{ id: 'nachbarzahlen', fach: 'zahlen', thema: 'Nachbarzahlen', titel: 'Nachbarzahlen', icon: 'bilder/nachbarn.svg' }`.

- [ ] **Step 1:** Kopf zeigt `<span class="nachbar-reihe">` mit drei Kästchen: die gesuchte Seite leer mit Klasse `luecke` (blinkt per CSS-Animation), die andere Seite und die Mitte mit Zahlen – also „▢ n n+1“ bzw. „n−1 n ▢“. Ansage `Welche Zahl kommt ${vor|nach} ${zahlWort(n)}?`.
- [ ] **Step 2:** `beimRichtig`: Lücke mit `ziel` füllen und `sage([zahlWort(n−1), zahlWort(n), zahlWort(n+1)].join(', '))` zurückgeben.
- [ ] **Step 3:** nachbarn.svg (drei Häuschen/Kästchen nebeneinander, mittleres hervorgehoben), alle.js, sw.js, CSS (`.nachbar-reihe` 3 große Kästchen ~80 px, Schrift ≥ 44 px; `.frosch-kopf:has(.nachbar-reihe)` Platz unter 🔊 wie bei `.aepfel-feld`); `node --check`, `npm test` → grün.
- [ ] **Step 4: Browser:** ganze Runde bei 10 und bei 20; Optionen nie > bis oder < 0; „vor eins“ → 0 möglich; Bestätigung wird vollständig gesprochen (Ansage-Protokoll per überschriebenem `speechSynthesis.speak`).
- [ ] **Step 5: Commit** `git commit -m "Nachbarzahlen"`

### Task 4: Verliebte Zahlen

**Files:**
- Create: `js/spiele/verliebte-zahlen.js`, `bilder/herz.svg`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: `antwortSpiel`, `froschKopf`, `froschCtx`, `VERLIEBT_BIS`, `verliebtAufgaben(8, Math.random)`, `zahlOptionen(partner, { min: 1, max: 9 })`, `zahlWort`, `sage`.
- Produces: Spiel `{ id: 'verliebte-zahlen', fach: 'zahlen', thema: 'Verliebte Zahlen', titel: 'Verliebte Zahlen', icon: 'bilder/herz.svg' }`.

- [ ] **Step 1:** Kopf: Herz (herz.svg) mit großer Zahl n darauf, darunter ein `.zehnerfeld` (2 Reihen × 5 Kreise); die ersten n Kreise rot (`.voll`), Rest leer. `aria-label` „n von 10“. Ansage `Welche Zahl ist in ${zahlWort(n)} verliebt?`.
- [ ] **Step 2:** `beimRichtig`: leere Kreise bekommen Klasse `.partner` (blau), `sage(`${zahlWort(n)} und ${zahlWort(partner)} sind zusammen ${zahlWort(bis)}.`)` zurückgeben (erstes Wort großgeschrieben ist egal für die Sprachausgabe).
- [ ] **Step 3:** herz.svg, alle.js, sw.js, CSS; `node --check`, `npm test` → grün.
- [ ] **Step 4: Browser:** ganze Runde bei 10 und 20; bei 20 kein Scrollen; Punkte zählen stimmt (n rot, bis−n blau nach Lösung).
- [ ] **Step 5: Commit** `git commit -m "Verliebte Zahlen"`

### Task 5: Zahlenhaus

**Files:**
- Create: `js/spiele/zahlenhaus.js`, `bilder/haus.svg`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: `antwortSpiel`, `froschKopf`, `froschCtx`, `zahlenhausDach(Math.random, ctx.bis)`, `zahlenhaus(dach)`, `zahlOptionen(gesucht, { min: 0, max: dach })`, `zahlWort`, `sage`.
- Produces: Spiel `{ id: 'zahlenhaus', fach: 'zahlen', thema: 'Zahlenhaus', titel: 'Zahlenhaus', icon: 'bilder/haus.svg' }`.

- [ ] **Step 1:** `aufgaben: () => { const h = zahlenhaus(zahlenhausDach(Math.random, ctx.bis)); return h.stockwerke.map((s, i) => ({ haus: h, i })); }` – ein Haus pro Runde, ein Stockwerk pro Aufgabe.
- [ ] **Step 2:** `zeigeAufgabe`: zeichnet `.zahlenhaus` mit Dach (Dreieck, Zahl `dach` darin) und allen Stockwerken als Zeile mit zwei Fenstern: Stockwerke < i vollständig, Stockwerk i mit leerer, blinkender Lücke (`.luecke`), Stockwerke > i mit beiden Fenstern leer und blass. Ansage: Lücke rechts → `Im Haus wohnt die ${zahlWort(dach)}. ${zahlWort(links)} und wie viel sind ${zahlWort(dach)}?`; Lücke links → `Wie viel und ${zahlWort(rechts)} sind ${zahlWort(dach)}?` (beim ersten Stockwerk mit dem „Im Haus wohnt …“-Satz, danach ohne).
- [ ] **Step 3:** `beimRichtig`: Lücke füllen, `sage(`${zahlWort(links)} und ${zahlWort(rechts)} sind ${zahlWort(dach)}.`)` zurückgeben.
- [ ] **Step 4:** haus.svg, alle.js, sw.js, CSS (Haus max. 300 px breit, Stockwerke ~48 px hoch, 6 Stockwerke + Dach + Antworten ohne Scrollen auf 812 px Höhe); `node --check`, `npm test` → grün.
- [ ] **Step 5: Browser:** Haus 3 (4 Stockwerke, 0|3 und 3|0) und ein großes Haus (6 Stockwerke) ganz lösen; kein Scrollen; Optionen enthalten 0 wenn gesucht; Zurück mitten drin → nichts erscheint später.
- [ ] **Step 6: Commit** `git commit -m "Zahlenhaus mit 0"`

### Abschluss
- [ ] `sw.js` VERSION `'lernapp-8'`, `npm test` grün, Konsole leer nach einem Durchgang durch alle vier Spiele bei 10 und 20.
