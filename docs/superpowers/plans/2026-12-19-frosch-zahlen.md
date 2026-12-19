# Frosch-Zahlen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Das Fach „Zahlen“ des Frosch mit vier Spielen füllen: Würfel-Memory, Wie viele?, Plus mit Würfeln, Zahlen-Hüpfer.

**Architecture:** Reine Logik (Aufgaben, Auswahl, Zahlwörter) in `js/zahlen.js`, testbar ohne Bildschirm. Ein Würfelbild-Baustein `js/spiele/wuerfel.js`. Die Spiele nutzen die vorhandenen Bausteine weiter: `memorySpiel` (ohneLeiste), `antwortSpiel` (mit `beimRichtig`-Promise), `froschKopf`/`froschCtx` und `sage` aus `js/ton.js`; der Hüpfer übernimmt Aufbau und CSS des Reihen-Hüpfers der Tochter (`.teich`, `.stein`).

**Tech Stack:** Vanilla JS (ES-Module), SVG, node:test.

**Spec:** `docs/superpowers/specs/2026-12-19-frosch-buchstaben-zahlen-design.md`, Abschnitt „Zahlen (Schritt 2)“ und „Für alle Frosch-Spiele“.

## Global Constraints

- Zahlen 1–10 lesen, Würfelbilder 1–6, Plus mit Ergebnis höchstens 10. Kein Minus, nichts über 10, kein Zahlen-Schreiben.
- Bedienbar ohne Lesen: Jede Aufgabe wird beim Erscheinen vorgesprochen, 🔊 wiederholt sie (`froschKopf`). Rundenende über `froschCtx` (↻/←, „Super gemacht!“ gesagt).
- Zahlen werden als Wort gesprochen (`zahlWort(n)`: „eins“ … „zehn“), nicht als Ziffer an die Sprachausgabe übergeben.
- Fehlt die Sprachausgabe, läuft alles still weiter.
- Gleiche Regeln wie sonst: Sterne, kein Zeitdruck, Fehler = Wackeln (`ctx.belohnung.falsch`) + nochmal.
- Keine fremden Bibliotheken. Jede neue Datei in `sw.js` → `DATEIEN`; `VERSION` auf `'lernapp-6'`.
- Spiele der Tochter bleiben unverändert.

## Review Focus

1. Würfelbild auf dem Handy (375 px breit) in Memory-Karte und Antwort-Knopf: Punkte klar zählbar, 6 nicht mit 4 verwechselbar.
2. Schnelles Antippen mehrerer Steine im Hüpfer: jede richtige Zahl wird gesagt, die vorige Ansage bricht ab, nichts hängt.
3. Plus-Aufgaben: nie ein Ergebnis über 10, nie zwei gleiche Antworten, beide Summanden 1–6 (Würfel).
4. Gerät ohne Sprachausgabe: alle vier Spiele spielbar, Konsole leer.
5. Zurück mitten in einer Ansage: Ton verstummt (über `zeige()` → `ton.stopp()`, schon vorhanden – nur prüfen).

---

### Task 1: Zahlen-Logik

**Files:**
- Create: `js/zahlen.js`
- Test: `tests/zahlen.test.js`

**Interfaces:**
- Consumes: `mische(liste, rnd)` aus `js/aufgaben.js`.
- Produces:
  - `zahlWort(n: 1..10) → string` („eins“ … „zehn“)
  - `zahlOptionen(ziel: number, max = 10, rnd) → number[3]` – 3 verschiedene Zahlen 1..max inkl. Ziel, gemischt
  - `wieVieleAufgaben(anzahl: number, rnd) → {art: 'wuerfel'|'aepfel', n}[]` – würfel n 1–6, äpfel n 1–10, etwa halb/halb, nie dieselbe Zahl direkt hintereinander
  - `plusAufgaben(anzahl: number, rnd) → {a, b, ergebnis}[]` – a, b je 1–6, a + b ≤ 10, keine Aufgabe doppelt in einer Runde
  - `WUERFEL_PUNKTE: Record<1..6, [spalte, zeile][]>` – Punkte im 3×3-Raster (0..2), klassische Anordnung

- [ ] **Step 1: Write the failing tests** in `tests/zahlen.test.js`:

```js
test('zahlWort: eins bis zehn', () => {
  assert.deepEqual([1, 2, 3, 7, 10].map(zahlWort), ['eins', 'zwei', 'drei', 'sieben', 'zehn']);
});
test('zahlOptionen: 3 verschiedene im Bereich inkl. Ziel', () => {
  for (const ziel of [1, 2, 6, 10]) for (let i = 0; i < 30; i++) {
    const o = zahlOptionen(ziel);
    assert.equal(new Set(o).size, 3); assert.ok(o.includes(ziel));
    assert.ok(o.every(n => n >= 1 && n <= 10));
  }
  for (let i = 0; i < 30; i++) assert.ok(zahlOptionen(2, 6).every(n => n <= 6));
});
test('wieVieleAufgaben: Bereiche, beide Arten, keine direkte Wiederholung', () => {
  const a = wieVieleAufgaben(40);
  assert.equal(a.length, 40);
  assert.ok(a.every(x => x.art === 'wuerfel' ? x.n >= 1 && x.n <= 6 : x.n >= 1 && x.n <= 10));
  assert.ok(a.some(x => x.art === 'wuerfel') && a.some(x => x.art === 'aepfel'));
  for (let i = 1; i < a.length; i++) assert.notEqual(a[i].n, a[i - 1].n);
});
test('plusAufgaben: Würfel-Summanden, Ergebnis ≤ 10, keine doppelt', () => {
  const p = plusAufgaben(10);
  assert.equal(p.length, 10);
  assert.ok(p.every(x => x.a >= 1 && x.a <= 6 && x.b >= 1 && x.b <= 6 && x.ergebnis === x.a + x.b && x.ergebnis <= 10));
  assert.equal(new Set(p.map(x => `${x.a}+${x.b}`)).size, 10);
});
test('WUERFEL_PUNKTE: n Punkte je Zahl, im Raster, ohne doppelte', () => {
  for (let n = 1; n <= 6; n++) {
    const p = WUERFEL_PUNKTE[n];
    assert.equal(p.length, n);
    assert.equal(new Set(p.map(String)).size, n);
    assert.ok(p.flat().every(k => k >= 0 && k <= 2));
  }
});
```

- [ ] **Step 2: Run** `npm test` – Expected: FAIL, „Cannot find module … js/zahlen.js“.
- [ ] **Step 3: Implement** `js/zahlen.js` with the interfaces above. `plusAufgaben`: alle Paare (a, b) mit a, b ∈ 1..6 und a + b ≤ 10 bilden, mischen, die ersten `anzahl` nehmen.
- [ ] **Step 4: Run** `npm test` – Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "Zahlen-Logik: Zahlwörter, Optionen, Aufgaben, Würfelpunkte"`

### Task 2: Würfelbild und Würfel-Memory

**Files:**
- Create: `js/spiele/wuerfel.js`, `js/spiele/wuerfel-memory.js`, `bilder/wuerfel.svg` (Kachel-Icon)
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: Task 1 (`WUERFEL_PUNKTE`, `zahlWort`); `memorySpiel(container, ctx, {ohneLeiste, anzahl, paareFuer, beimAufdecken})`; `froschKopf`, `froschCtx`; `sage`.
- Produces: `wuerfelHtml(n: 1..6) → string` – `<span class="wuerfel" role="img" aria-label="Würfel n">` mit 3×3-Raster und n Punkten (`<i>` mit `grid-column/grid-row`). Größe über CSS relativ zum Eltern-Element (`width: 100%` bis max), damit es in Karte, Kopf und Antwort-Knopf passt.

- [ ] **Step 1:** `wuerfel.js` mit `wuerfelHtml`; CSS `.wuerfel` (weiß, abgerundet, dunkle runde Punkte, `aspect-ratio: 1`, Raster 3×3).
- [ ] **Step 2:** `wuerfel-memory.js`: `id 'wuerfel-memory'`, `fach 'zahlen'`, Titel „Würfel-Memory“, Icon `bilder/wuerfel.svg`. Fläche `.frosch-memory` (3 Spalten wie Buchstaben-Memory), 6 Paare: Seite a = `wuerfelHtml(n)`, Seite b = `<b class="abc">n</b>`. Ansage „Finde die Paare!“. Beim Aufdecken jeder Seite: `sage([zahlWort(n)])` (Memory ist kein Rätsel – beide Seiten dürfen die Zahl sagen).
- [ ] **Step 3:** Icon `bilder/wuerfel.svg` (zwei Würfel, Stil der App); `alle.js`, `sw.js` ergänzen.
- [ ] **Step 4: Run** `npm test` – Expected: all pass (offline-Test prüft die neuen Dateien in `sw.js`).
- [ ] **Step 5: Browser** (375×812, als Frosch, `#/zahlen`): Kachel da; Memory mit 12 Karten, Punkte klar zählbar (Focus 1); Aufdecken sagt die Zahl; Runde endet mit ↻/←. Konsole leer.
- [ ] **Step 6: Commit** `git commit -m "Würfel-Memory"`

### Task 3: Wie viele? und Plus mit Würfeln

**Files:**
- Create: `js/spiele/wie-viele.js`, `js/spiele/plus-wuerfel.js`, `bilder/plus-wuerfel.svg`
- Modify: `js/spiele/alle.js`, `css/app.css`, `sw.js`

**Interfaces:**
- Consumes: Task 1 (`zahlWort`, `zahlOptionen`, `wieVieleAufgaben`, `plusAufgaben`), Task 2 (`wuerfelHtml`); `antwortSpiel(container, ctx, {aufgaben, zeigeAufgabe, beimRichtig})` – `zeigeAufgabe` liefert `{optionen:[{wert,label}], richtig, loesung:''}`; `beimRichtig` gibt das `sage`-Promise zurück.

- [ ] **Step 1: Wie viele?** (`id 'wie-viele'`, Titel „Wie viele?“, Icon `bilder/apfel.svg`): 8 Aufgaben aus `wieVieleAufgaben(8)`. Kopf: Würfel groß, oder Äpfel (`bilder/apfel.svg`) in Reihen zu 5 (wie ein Zehnerfeld – leicht zu zählen). Ansage „Wie viele sind es?“. Optionen `zahlOptionen(n, art === 'wuerfel' ? 6 : 10)` als große Ziffern. Richtig → `sage([zahlWort(n)])`.
- [ ] **Step 2: Plus mit Würfeln** (`id 'plus-wuerfel'`, Titel „Plus mit Würfeln“): 8 Aufgaben aus `plusAufgaben(8)`. Kopf: Würfel a, großes „+“, Würfel b. Ansage als ein Satz: `[`Wie viel ist ${zahlWort(a)} plus ${zahlWort(b)}?`]` → „Wie viel ist zwei plus drei?“. Optionen `zahlOptionen(ergebnis, 10)`. Richtig → `sage([`${zahlWort(a)} plus ${zahlWort(b)} ist ${zahlWort(ergebnis)}`])`.
- [ ] **Step 3:** Icon `bilder/plus-wuerfel.svg`; CSS für `.wuerfel-plus` (Reihe Würfel + Würfel) und `.aepfel-feld` (5 Spalten); `alle.js`, `sw.js`.
- [ ] **Step 4: Run** `npm test` – Expected: all pass.
- [ ] **Step 5: Browser** (375×812): beide Spiele eine Runde; Ansage und Bestätigung im Speech-Log; 10 Äpfel passen ohne Scrollen; Würfel im Plus-Kopf nebeneinander. Mit `speechSynthesis = undefined` beide spielbar (Focus 4). Konsole leer.
- [ ] **Step 6: Commit** `git commit -m "Wie viele? und Plus mit Würfeln"`

### Task 4: Zahlen-Hüpfer

**Files:**
- Create: `js/spiele/zahlen-huepfer.js`
- Modify: `js/spiele/alle.js`, `sw.js` (inkl. `VERSION = 'lernapp-6'`)

**Interfaces:**
- Consumes: `mische`; `zahlWort`; `froschKopf`, `froschCtx`; `sage`; CSS `.teich`, `.stein`, `.hupf-biene` des Reihen-Hüpfers.

- [ ] **Step 1:** `zahlen-huepfer.js` (`id 'zahlen-huepfer'`, Titel „Zahlen-Hüpfer“, Icon `bilder/stein.svg`): 12 Plätze, darauf 1–10 gemischt und 2 leere; der Frosch-Kopf ersetzt die Text-Frage. Ansage „Tippe die Zahlen der Reihe nach. Fang bei eins an.“ Richtige Zahl → Stein grün, Summi hüpft hin, `sage([zahlWort(n)])`, Stern. Falsche Zahl → Wackeln. Nach 10 → Rundenende (eine Runde = einmal 1–10).
- [ ] **Step 2: Run** `npm test` – Expected: all pass.
- [ ] **Step 3: Browser** (375×812): Runde 1–10 komplett; schnelles Antippen von 1, 2, 3 hintereinander – jede Zahl im Speech-Log, kein Hänger (Focus 2); falscher Stein wackelt. Zurück mitten in der Ansage → Ton aus (Focus 5). Reihen-Hüpfer der Tochter unverändert. Konsole leer.
- [ ] **Step 4: Commit** `git commit -m "Zahlen-Hüpfer"`
