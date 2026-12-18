# Lern-App „Sonnige Wiese“ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine offline-fähige Web-App mit Deutsch (Wörter-Memory) und Mathe (4 Malreihen-Spiele) im Design „Sonnige Wiese“, deren Lernstoff in einer einzigen Inhalts-Datei steht.

**Architecture:** Statische Seite ohne Build-Schritt: `index.html` lädt ES-Module. Reine Logik (Fibel-Darstellung, Aufgaben-Erzeugung, Speicher) liegt in eigenen Modulen ohne DOM-Zugriff und wird mit `node --test` getestet. Spiele sind Module, die sich über eine Registry anmelden und vom App-Gerüst einen Kontext (`ctx`) bekommen. Oberflächen werden im eingebauten Browser gegen einen lokalen Server geprüft.

**Tech Stack:** HTML, CSS, JavaScript (ES-Module), Node 24 (`node --test`, nur für Tests), Python `http.server` (nur lokaler Testserver), Service Worker und Web-App-Manifest.

**Spec:** `docs/konzept/2026-12-18-lernapp-design.md`

## Global Constraints

- Malpunkt `·` (U+00B7) in allen Aufgaben, **nie** `×` oder `x`.
- Schrift Andika in der ganzen App (aus `Woerter-Memory-Gesamt.html` herausgelöst nach `fonts/andika.woff2`); `font-feature-settings:'cv39' 1` wie im Original.
- Artikelfarben: der/er = blau `#1457c8`, die/sie/eine = rot `#cc1f1f`, das/es = grün `#157a2e`, ein = halb blau/grün. Silbenbögen und gelbe Vokal-Markierung wie im Original.
- Farben: Hintergrund `#FFF8E1`, Sonnengelb `#FFD54F` / `#F9A825`, Wiese `#8BC34A`, Deutsch `#FFCDD2` mit Rand `#E57373`, Mathe `#C8E6C9` mit Rand `#66BB6A`.
- Kacheln mit Radius ≥ 18 px; Tipp-Flächen ≥ 56 px hoch; Lesetext für das Kind ≥ 20 px.
- Kein Zeitdruck, kein Countdown, kein Punktabzug. Falsch = Wackeln (ca. 400 ms) + blass, nochmal probieren.
- Bilder als eigene SVG, keine Emoji. Keine externen Ressourcen (kein CDN, keine Web-Fonts von außen, kein Tracking).
- `prefers-reduced-motion: reduce` schwächt alle Animationen ab.
- Alle Texte auf Deutsch, österreichische Begriffe („Malreihen“).
- `Woerter-Memory-Gesamt.html` bleibt unverändert im Ordner.

## Review Focus

- **Doppeltippen / schnelles Tippen im Memory:** dieselbe Karte zweimal oder eine dritte Karte, während zwei offen sind → wird ignoriert, kein doppelter Treffer (Test in Task 5).
- **Keine Reihe ausgewählt:** Spiel-Kacheln zeigen den Hinweis „Wähle zuerst eine Reihe“, kein Spiel startet mit leerer Aufgabenliste (Test in Task 3 für `aufgabenFuer([])`, Prüfung in Task 4).
- **Ziehen am Handy scrollt die Seite statt den Apfel zu bewegen:** Zieh-Flächen haben `touch-action:none`, Pointer-Events statt Maus-Events (Prüfung in Task 8 im Handy-Viewport).
- **Kaputter oder fehlender Gerätespeicher** (privater Modus, alte JSON-Daten): App startet mit Standardwerten statt abzustürzen (Test in Task 2).
- **Veraltete Version nach Update:** Service Worker nutzt versionierten Cache-Namen und räumt alte Caches beim Aktivieren (Prüfung in Task 10).

---

## Dateistruktur

```
index.html              Gerüst, lädt js/app.js als Modul
inhalte.js              ALLE Lerninhalte – einzige Datei für neuen Stoff
css/app.css             Design „Sonnige Wiese“ + Fibel-Darstellung + Druck
js/app.js               Navigation (Start/Fach/Thema/Spiel), Eltern-Bereich, ctx
js/belohnung.js         Sterne-Explosion, Wackeln, Rundenende-Bildschirm
js/speicher.js          Sterne, Name, Reihen-Auswahl im Gerätespeicher
js/fibel.js             Silbenbögen, Vokal-Markierung, Artikelfarben → HTML
js/aufgaben.js          Malreihen-Aufgaben, Antwortoptionen, Hüpfer-Folge
js/spiele/registry.js   Anmeldung der Spiele
js/spiele/memory.js     Memory-Kern (Wörter und Mal) + Druck
js/spiele/woerter-memory.js
js/spiele/mal-memory.js
js/spiele/mengen.js
js/spiele/huepfer.js
js/spiele/teller.js
bilder/summi.svg, apfel.svg, teller.svg, korb.svg, packung.svg, stein.svg, icon-192.png, icon-512.png
fonts/andika.woff2
manifest.json, sw.js
package.json            nur "type":"module" und "test"-Skript
tests/*.test.js
docs/anleitung-veroeffentlichen.md
```

Lokaler Testserver für alle Browser-Prüfungen: `.claude/launch.json` mit `python -m http.server 8080` im Projektordner, Start über `preview_start`.

---

### Task 1: Grundlage und Fibel-Darstellung

**Files:**
- Create: `package.json`, `.claude/launch.json`, `fonts/andika.woff2`, `js/fibel.js`, `tests/fibel.test.js`

**Interfaces:**
- Produces:
  - `perl(text: string) -> string`: Vokale, Umlaute, ie, ei, au, eu, äu, u (nicht nach q) und y (nicht vor Vokal) in `<mark>` eingepackt, Regex 1:1 aus dem Original.
  - `bogen(wort: string, silben: Record<string,string>) -> string`: je Silbe `<span class="syl">…</span>`.
  - `karteHTML(eintrag: [wort, farbe?, frage?], silben) -> string`: `<b class="{farbe} {lang}">…</b>`, optional `<i class="q">?</i>`; Farbe `'sie'`→`rot`, `'es'`→`gruen`; `lang` ab Wortteil ≥ 8 Zeichen; Artikel/Fürwort bei mehrteiligen Einträgen ohne Bogen.

- [ ] **Step 1:** `package.json` mit `{"type":"module","scripts":{"test":"node --test tests/"}}` anlegen. `.claude/launch.json` mit Konfiguration `lernapp` (`python`, `["-m","http.server","8080"]`, Port 8080) anlegen.
- [ ] **Step 2:** Die base64-Schrift aus `@font-face` in `Woerter-Memory-Gesamt.html` mit einem kurzen Node-Skript im Scratchpad nach `fonts/andika.woff2` decodieren. Prüfen: Datei beginnt mit den Bytes `wOF2`.
- [ ] **Step 3: Failing tests schreiben** in `tests/fibel.test.js`:

```js
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { perl, bogen, karteHTML } from '../js/fibel.js';
const S = { Wiese: 'Wie-se', quaken: 'qua-ken' };
test('perl markiert ie als Einheit', () => assert.equal(perl('nie'), 'n<mark>ie</mark>'));
test('perl markiert u nach q nicht', () => assert.equal(perl('qua'), 'qu<mark>a</mark>'));
test('bogen trennt nach Silbenliste', () =>
  assert.equal(bogen('Wiese', S), '<span class="syl">W<mark>ie</mark></span><span class="syl">s<mark>e</mark></span>'));
test('Artikel die ergibt rot, Artikel ohne Bogen', () => {
  const h = karteHTML(['die Wiese', 'rot'], S);
  assert.match(h, /class="rot /); assert.ok(!h.includes('<span class="syl">d'));
});
test('Fragewort bekommt ?', () => assert.match(karteHTML(['wer', '', 1], S), /class="q"/));
test('sie-Farbe wird rot', () => assert.match(karteHTML(['sie fliegt', 'sie'], S), /class="rot /));
test('lange Wörter bekommen lang', () => assert.match(karteHTML(['der Computer', 'blau'], {}), / lang"/));
```

- [ ] **Step 4:** `npm test` ausführen. Erwartet: FAIL, Modul `js/fibel.js` fehlt.
- [ ] **Step 5:** `js/fibel.js` mit den drei Funktionen implementieren; Logik aus `Woerter-Memory-Gesamt.html` Zeilen 77–85 übernehmen, `SYL` wird zum Parameter `silben`.
- [ ] **Step 6:** `npm test` ausführen. Erwartet: alle 7 PASS.

### Task 2: Inhalte und Gerätespeicher

**Files:**
- Create: `inhalte.js`, `js/speicher.js`, `tests/inhalte.test.js`, `tests/speicher.test.js`

**Interfaces:**
- Produces (`inhalte.js`):
  - `export const SILBEN: Record<string,string>`: die Silbentrennungen aus dem Original (`SYL`).
  - `export const WORTLISTEN: Array<{id:string, titel:string, woerter:Array<[string,string?,number?]>}>`: `sicht` „Sichtwörter“, `ie` „Lernwörter ie“, `cqxy` „Lernwörter C Qu X Y“ mit den Einträgen 1:1 aus dem Original.
  - `export const MALREIHEN: { reihen: number[], standard: number[] }` = `{ reihen: [10, 5], standard: [10, 5] }`.
  - Ein Kommentarblock oben erklärt auf Deutsch in 5–10 Zeilen, wie man eine Wortliste oder Reihe ergänzt.
- Produces (`js/speicher.js`):
  - `erstelleSpeicher(store = globalThis.localStorage) -> { sterne(): number, addSterne(n:number): number, name(): string, setName(s:string), reihen(): number[], setReihen(r:number[]), reset() }`. Ein Schlüssel `lernapp-v1` mit JSON `{sterne, name, reihen}`. Standard: `{sterne:0, name:'', reihen: MALREIHEN.standard}`. Kaputtes JSON, fehlender Store oder werfender Store → Standardwerte, kein Fehler. `reihen()` filtert auf Werte in `MALREIHEN.reihen`.

- [ ] **Step 1: Failing tests** `tests/inhalte.test.js`: jede Wortliste hat `id`, `titel` und ≥ 6 Wörter; die `id`s sind eindeutig; `MALREIHEN.standard` ⊆ `MALREIHEN.reihen`; jede Reihe ist eine ganze Zahl von 1 bis 10.
- [ ] **Step 2: Failing tests** `tests/speicher.test.js` mit Fake-Store (`{getItem, setItem}` über Map):

```js
test('Standardwerte bei leerem Speicher', () => {
  const s = erstelleSpeicher(fake()); assert.equal(s.sterne(), 0); assert.deepEqual(s.reihen(), [10, 5]); });
test('addSterne summiert und bleibt erhalten', () => {
  const f = fake(); erstelleSpeicher(f).addSterne(3); assert.equal(erstelleSpeicher(f).sterne(), 3); });
test('kaputtes JSON → Standard', () => {
  const f = fake(); f.setItem('lernapp-v1', '{kaputt'); assert.equal(erstelleSpeicher(f).sterne(), 0); });
test('werfender Store → läuft trotzdem', () => {
  const s = erstelleSpeicher({ getItem() { throw 1 }, setItem() { throw 1 } }); assert.equal(s.addSterne(2), 2); });
test('unbekannte Reihe wird verworfen', () => {
  const s = erstelleSpeicher(fake()); s.setReihen([5, 7]); assert.deepEqual(s.reihen(), [5]); });
```

- [ ] **Step 3:** `npm test`. Erwartet: FAIL (Module fehlen).
- [ ] **Step 4:** `inhalte.js` und `js/speicher.js` implementieren. Bei werfendem Store laufen die Werte im Speicher des Programms weiter.
- [ ] **Step 5:** `npm test`. Erwartet: alles PASS.

### Task 3: Malreihen-Aufgaben

**Files:**
- Create: `js/aufgaben.js`, `tests/aufgaben.test.js`

**Interfaces:**
- Produces:
  - `aufgabenFuer(reihen:number[], anzahl=10, rnd=Math.random) -> Array<{a:number, r:number, ergebnis:number, text:string}>`. `text` = `` `${a} · ${r}` ``, a ∈ 1..10. Eine Reihe → genau die 10 Aufgaben gemischt. Mehrere Reihen → `anzahl` Aufgaben ohne Wiederholung aus allen gezogen. Leere Liste → `[]`.
  - `antwortOptionen(aufgabe, rnd=Math.random) -> number[]`: 3 verschiedene Zahlen > 0, gemischt, enthält `ergebnis`. Die falschen werden aus `ergebnis ± r` und `ergebnis ± 1` gezogen.
  - `huepferFolge(r:number) -> number[]` = `[r, 2r, …, 10r]`.
  - `darstellung(r:number) -> 'packung' | 'einzeln'`: 10 → `'packung'`, sonst `'einzeln'`.

- [ ] **Step 1: Failing tests:** Für `aufgabenFuer([5])` gilt: Länge 10, alle a von 1 bis 10 kommen genau einmal vor, `text` enthält `·` und nicht `×`. Für `aufgabenFuer([10,5], 10)` gilt: Länge 10, keine doppelten (a,r)-Paare. `aufgabenFuer([])` ergibt `[]`. `antwortOptionen` über 200 Durchläufe mit `a=1, r=5`: immer 3 verschiedene Zahlen > 0, die 5 enthalten. `huepferFolge(5)` ergibt `[5,10,…,50]`. `darstellung(10)` ergibt `'packung'`, `darstellung(5)` ergibt `'einzeln'`.
- [ ] **Step 2:** `npm test`. Erwartet: FAIL.
- [ ] **Step 3:** `js/aufgaben.js` implementieren (Fisher-Yates mit `rnd`).
- [ ] **Step 4:** `npm test`. Erwartet: PASS.

### Task 4: App-Gerüst, Design, Belohnungen

**Files:**
- Create: `index.html`, `css/app.css`, `js/app.js`, `js/belohnung.js`, `js/spiele/registry.js`, `bilder/summi.svg`

**Interfaces:**
- Consumes: `erstelleSpeicher`, `WORTLISTEN`, `SILBEN`, `MALREIHEN`.
- Produces:
  - `registry.js`: `registriere(spiel)`, `spieleFuer(fach, thema) -> spiel[]`, `themenFuer(fach) -> string[]`. Ein Spiel ist `{ id, fach:'deutsch'|'mathe', thema:string, titel:string, icon:string /* Pfad zu SVG */, braucheReihen?:boolean, start(container:HTMLElement, ctx) -> (() => void) /* Aufräumen */ }`.
  - `ctx` = `{ inhalte:{WORTLISTEN, SILBEN, MALREIHEN}, speicher, reihen:number[], belohnung, zurueck():void }`.
  - `belohnung.js`: `sterne(el:HTMLElement)` (Explosion aus dem Original), `richtig(el)` (sterne + `speicher.addSterne(1)` + Zähler aktualisieren + Summi-Freude), `falsch(el)` (Klasse `wackeln` für 400 ms, dann `blass`), `rundeFertig(container, {sterne:number, nochmal:()=>void})` („Super gemacht!“, Knöpfe „Nochmal“ und „Zurück“).
  - CSS-Klassen für die Spiele: `.kachel`, `.knopf`, `.wackeln`, `.blass`, `.buehne` (Spielfläche), Fibel-Klassen aus dem Original (`.front b`, `.syl`, `mark`, `.blau/.rot/.gruen/.halb`, `.q`).
- Navigation über `location.hash`: `#/`, `#/deutsch`, `#/mathe`, `#/mathe/malreihen`, `#/spiel/<id>`. Die Zurück-Geste des Handys funktioniert dadurch.
- Start: „Hallo {Name}!“ (ohne Name: „Hallo!“), Summi, Sterne-Pille, Kacheln Deutsch/Mathe, Wiesenstreifen unten.
- Thema-Bildschirm Malreihen: Häkchen-Knöpfe je Reihe aus `MALREIHEN.reihen` (gespeichert über `setReihen`). Bei leerer Auswahl zeigen Kacheln mit `braucheReihen` den Hinweis „Wähle zuerst eine Reihe“ und starten nicht.
- Eltern-Bereich: Zahnrad oben rechts, öffnet nach 1 s Gedrückthalten. Enthält das Feld Name und „Sterne auf 0 setzen“ mit Rückfrage `confirm`.

- [ ] **Step 1:** Dateien anlegen. Summi als einfaches SVG: gelb-schwarz gestreift, Flügel, Lächeln; Die Klasse `freut` lässt sie per CSS hüpfen, die Klasse `denkt` neigt sie leicht. Damit sind die drei Zustände aus dem Konzept abgedeckt: normal, freut sich, denkt nach.
- [ ] **Step 2:** `npm test` ausführen. Erwartet: weiterhin alles PASS.
- [ ] **Step 3: Browser-Prüfung:** Server `lernapp` starten, Viewport `mobile`, `http://localhost:8080/`. Erwartet: Startbildschirm wie Entwurf A, keine Konsolenfehler. Mathe → Malreihen antippen → beide Reihen abwählen → Hinweis erscheint. Seite neu laden → Auswahl bleibt erhalten. Eltern-Bereich: Name „Test“ eintragen → Start zeigt „Hallo Test!“. Zurück-Taste des Browsers führt eine Ebene zurück. Viewport `tablet`: Inhalt zentriert, nichts abgeschnitten.

### Task 5: Memory-Kern und Wörter-Memory

**Files:**
- Create: `js/spiele/memory.js`, `js/spiele/woerter-memory.js`, `tests/memory.test.js`
- Modify: `index.html` (Spielmodul importieren)

**Interfaces:**
- Produces (`memory.js`):
  - Logik ohne DOM: `erstelleMemory(paare: Array<{id:string, a:string, b:string}>) -> { karten: Array<{kartenId:number, paarId:string, html:string}>, tippe(kartenId) -> 'offen'|'treffer'|'daneben'|'ignoriert', schliesse(), fertig():boolean }`. Bei Wörter-Memory gilt `a === b`.
  - UI: `memorySpiel(container, ctx, {titel, paareQuelle:(n)=>paare[], anzahlOptionen:number[]})`: Paare-Auswahl, „Neues Spiel“, Versuche-Zähler, „Karten drucken“ und „Mit Rückseiten drucken“ (Druck-CSS aus dem Original, 12 Karten je A4-Seite). Daneben-Karten schließen sich nach 3500 ms wie im Original.
- `woerter-memory.js` meldet ein Spiel an mit `fach:'deutsch'`, `thema:'Wörter-Memory'`. Im Spiel wird zuerst die Wortliste gewählt (große Kacheln je `WORTLISTEN`-Eintrag), Paare-Optionen 6/8/12/alle.

- [ ] **Step 1: Failing tests:** Erstes Tippen ergibt `'offen'`. Zwei Karten mit derselben `paarId` ergeben `'treffer'`. Dieselbe Karte zweimal → zweites Mal `'ignoriert'`. Dritte Karte, während zwei daneben offen sind → `'ignoriert'`, bis `schliesse()` aufgerufen wurde. Bereits gefundene Karte → `'ignoriert'`. Nach allen Treffern gibt `fertig()` `true` zurück. Es gibt `2 × paare.length` Karten.
- [ ] **Step 2:** `npm test`. Erwartet: FAIL.
- [ ] **Step 3:** `memory.js` und `woerter-memory.js` implementieren. Kartenrücken im Wiesen-Stil (gelb mit Biene oder Stern), Vorderseite über `karteHTML`. Treffer → `belohnung.richtig`, fertig → `rundeFertig`.
- [ ] **Step 4:** `npm test`. Erwartet: PASS.
- [ ] **Step 5: Browser-Prüfung (mobile):** Deutsch → Wörter-Memory → „Lernwörter ie“ → 6 Paare durchspielen. Erwartet: Silbenbögen, gelbe Vokale und Artikelfarben wie im Original; Sterne-Zähler steigt pro Paar; Rundenende-Bildschirm erscheint. Druckvorschau über `window.print` per Knopf: 12 Karten je Seite.

### Task 6: Spiel „Mengen zählen“

**Files:**
- Create: `js/spiele/mengen.js`, `bilder/apfel.svg`, `bilder/teller.svg`, `bilder/packung.svg`

**Interfaces:**
- Consumes: `aufgabenFuer`, `antwortOptionen`, `darstellung`, `ctx`.
- Meldet sich an mit `fach:'mathe'`, `thema:'Malreihen'`, `titel:'Mengen zählen'`, `braucheReihen:true`.
- Pro Aufgabe: `a` Teller mit je `r` Äpfeln (bei `darstellung(r)==='packung'`: `a` Zehner-Packungen mit 10 sichtbaren Äpfeln). Darunter `a · r = ?` und 3 Antwort-Knöpfe aus `antwortOptionen`. 10 Aufgaben je Runde, Fortschritt als 10 kleine Punkte oben.

- [ ] **Step 1:** Implementieren. Teller als Raster, das bei 10 Tellern am Handy in 2 Spalten × 5 Zeilen passt.
- [ ] **Step 2: Browser-Prüfung (mobile, 375 px):** Nur 5er gewählt → 10 Aufgaben, Teller mit 5 Äpfeln. Falsche Antwort wackelt und wird blass, dieselbe Aufgabe bleibt. Richtige Antwort → Sterne, nächste Aufgabe. Nur 10er gewählt → Packungen statt Einzeläpfeln. `10 · 5` passt ohne seitliches Scrollen auf den Bildschirm.

### Task 7: Spiel „Reihen-Hüpfer“

**Files:**
- Create: `js/spiele/huepfer.js`, `bilder/stein.svg`

**Interfaces:**
- Consumes: `huepferFolge`, `ctx.reihen`.
- Anmeldung: `titel:'Reihen-Hüpfer'`, `braucheReihen:true`.
- Die 10 Zahlen der Reihe liegen auf Steinen in zufälliger Anordnung (Raster mit zufälliger Reihenfolge, kein Überlappen). Antippen der nächsten Zahl → Summi hüpft auf den Stein, der Stein wird grün, die Leiste oben zeigt „5, 10, 15 …“. Falsche Zahl → `falsch`. Mehrere Reihen werden nacheinander gespielt, in der Reihenfolge von `MALREIHEN.reihen`.

- [ ] **Step 1:** Implementieren.
- [ ] **Step 2: Browser-Prüfung (mobile):** 5er-Reihe: 15 vor 10 antippen → Wackeln. Richtige Folge bis 50 → Rundenende. Bei 10er + 5er folgt nach der ersten Reihe die zweite.

### Task 8: Spiel „Teller füllen“

**Files:**
- Create: `js/spiele/teller.js`, `bilder/korb.svg`

**Interfaces:**
- Consumes: `aufgabenFuer`, `darstellung`, `ctx`.
- Anmeldung: `titel:'Teller füllen'`, `braucheReihen:true`. 5 Aufgaben je Runde.
- Oben steht `a · r`. Es gibt `a` Teller (bei Packung: Körbe, die je 1 Packung aufnehmen; Ziel ist dann `a` Packungen). Unten liegt ein Vorrat mit genug Äpfeln oder Packungen. Ziehen mit Pointer-Events (`pointerdown/move/up`, `setPointerCapture`), Zieh-Flächen mit `touch-action:none`. Ein Teller nimmt höchstens `r` Äpfel; ein Apfel zu viel hüpft in den Vorrat zurück. Ein Apfel kann vom Teller zurück in den Vorrat gezogen werden. Alle Teller voll → nacheinander leuchten die Teller auf, mit Zähl-Text „5, 10, 15, 20“ → `richtig` → nächste Aufgabe.

- [ ] **Step 1:** Implementieren.
- [ ] **Step 2: Browser-Prüfung (mobile):** `4 · 5`: Äpfel per Ziehen ablegen, ohne dass die Seite scrollt. 6. Apfel auf vollem Teller → hüpft zurück. Apfel vom Teller zurückziehen geht. Volle Teller → Zähl-Animation. 10er-Reihe → Packungen in Körbe.

### Task 9: Spiel „Mal-Memory“

**Files:**
- Create: `js/spiele/mal-memory.js`

**Interfaces:**
- Consumes: `memorySpiel`, `aufgabenFuer`.
- Anmeldung: `titel:'Mal-Memory'`, `braucheReihen:true`. Paare `{id:text, a: text, b: String(ergebnis)}`; Paare-Optionen 6/8/10. Karten mit großer Zahl in Andika; Aufgabenkarte und Ergebniskarte unterscheiden sich farblich (Aufgabe gelb umrandet, Ergebnis grün). Bei mehreren Reihen werden keine zwei Aufgaben mit gleichem Ergebnis gezogen (z. B. `2 · 5` und `1 · 10`).

- [ ] **Step 1: Failing test** in `tests/memory.test.js`: Die Paarquelle von Mal-Memory liefert für `[10,5]` und 10 Paare keine doppelten Ergebnisse. Dafür wird die Funktion `malPaare(reihen, n, rnd)` aus `mal-memory.js` exportiert.
- [ ] **Step 2:** `npm test`. Erwartet: FAIL.
- [ ] **Step 3:** Implementieren.
- [ ] **Step 4:** `npm test` (PASS). Danach Browser-Prüfung: 6 Paare spielen, Druckvorschau.

### Task 10: Offline, Startbildschirm, Veröffentlichungs-Anleitung

**Files:**
- Create: `manifest.json`, `sw.js`, `bilder/icon-192.png`, `bilder/icon-512.png`, `docs/anleitung-veroeffentlichen.md`
- Modify: `index.html` (Manifest-Link, `theme-color` `#FFD54F`, Service-Worker-Registrierung)

**Interfaces:**
- `manifest.json`: `name` „Lern-Wiese“, `short_name` „Lern-Wiese“, `display:'standalone'`, `orientation:'portrait'`, `background_color:'#FFF8E1'`, `theme_color:'#FFD54F'`, Icons mit Summi.
- `sw.js`: `const VERSION = 'lernapp-1'`. Die Liste aller App-Dateien wird beim `install` gecacht. Abruf erst aus dem Netz, bei Fehler aus dem Cache (damit neue Inhalte sofort ankommen, wenn online). Beim `activate` werden alle Caches ≠ `VERSION` gelöscht, danach `clients.claim()`.
- Icons: PNG aus `summi.svg` erzeugen (im eingebauten Browser per Canvas rendern oder mit einem kleinen Node-Skript ohne zusätzliche Pakete; Weg frei wählbar).
- Anleitung: Schritt für Schritt für das Elternteil: GitHub-Konto anlegen, Repository „lern-wiese“ anlegen, Dateien hochladen (Weboberfläche, ohne Kommandozeile), Pages einschalten, Link am Handy öffnen, „Zum Startbildschirm hinzufügen“ (Android und iPhone). Abschnitt „Neuen Stoff ergänzen“: `inhalte.js` bearbeiten, `VERSION` in `sw.js` hochzählen, hochladen.

- [ ] **Step 1:** Dateien anlegen.
- [ ] **Step 2: Browser-Prüfung:** Seite laden → Service Worker aktiv (über `navigator.serviceWorker.controller` prüfen). Server stoppen → neu laden → App funktioniert weiter. `VERSION` ändern, Server starten, neu laden → im Cache-Speicher bleibt nur der neue Cache (über `caches.keys()` prüfen).
- [ ] **Step 3:** `npm test` ein letztes Mal. Erwartet: alles PASS.

### Später (nicht in diesem Plan)

- Spiel „Punktefeld“, sobald es im Unterricht kommt (nach Foto der Buchseite).
- Schalter für Tauschaufgaben, Rückwärts-Hüpfen, weitere Reihen über `inhalte.js`.
