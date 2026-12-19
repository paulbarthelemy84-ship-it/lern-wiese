# Mehrere Kinder – neuer Einstieg: Bauplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Die Lern-Wiese startet mit „Wer spielt heute?“ (Axolotl = Schulkind, Frosch = Vorschulkind); jedes Kind hat eigene Sterne, eigenen Namen, eigene Fächer und Reihen.

**Architecture:** Kinder werden in `inhalte.js` beschrieben (`KINDER`). `erstelleSpeicher(store, kindId)` legt je Kind einen eigenen localStorage-Eintrag an und übernimmt einmalig den alten Eintrag `lernapp-v1` ins Axolotl-Profil. `app.js` hält das aktive Kind nur im Arbeitsspeicher (Neuladen → Auswahl) und erzeugt beim Wählen `speicher` und `belohnung` neu; die Spiele bleiben unverändert.

**Tech Stack:** Vanilla-JS-Module, PWA mit Service Worker, Tests mit `node --test` (`npm test`), Vorschau über `.claude/launch.json` → `lernapp` (python http.server, Port 8080).

**Spec:** `docs/superpowers/specs/2026-12-19-mehrere-kinder-einstieg-design.md`

## Global Constraints

- Zeichen: Schulkind = **Axolotl** (`id: 'axolotl'`), Vorschulkind = **Frosch** (`id: 'frosch'`).
- Standard-Fächer: Axolotl `['deutsch', 'mathe']`, Frosch `['buchstaben', 'zahlen']`.
- Speicher-Schlüssel: `lernapp-kind-<id>`; alter Schlüssel `lernapp-v1` wird nur gelesen, nie gelöscht.
- Design „Sonnige Wiese“ bleibt; Malpunkt-/Fibel-Konventionen unangetastet; keine Sprachausgabe.
- Jede neue Datei in `js/`, `bilder/`, `css/` muss in `sw.js` → `DATEIEN` stehen; `VERSION` auf `'lernapp-3'`.
- Kaputter/fehlender Speicher → Standardwerte, kein Absturz.
- Bestehende Spiele (`js/spiele/*`) werden nicht geändert.

## Review Focus

1. Neuladen auf einer tiefen Adresse (z. B. `#/mathe` oder `#/spiel/huepfer`) ohne gewähltes Kind → „Wer spielt?“ erscheint, kein leerer Bildschirm.
2. Es gibt schon `lernapp-kind-axolotl` **und** noch `lernapp-v1` → der neue Eintrag gilt, der alte überschreibt nichts.
3. Alle Fächer eines Kindes abwählen → nicht möglich, mindestens ein Fach bleibt (sonst leere Wiese).
4. Kind wechseln und spielen → Sterne landen beim richtigen Kind, der Zähler oben zeigt dessen Sterne.
5. Gespeicherte Fach-IDs, die es nicht (mehr) gibt → werden ignoriert.

---

### Task 1: Kinder beschreiben und Speicher pro Kind

**Files:**
- Modify: `inhalte.js` (neuer Export `KINDER`)
- Modify: `js/speicher.js`
- Test: `tests/speicher.test.js`, `tests/inhalte.test.js`

**Interfaces:**
- Produces:
  - `KINDER: Array<{ id: string, zeichen: string /* Bildpfad */, klasse: string /* CSS-Klasse */, faecher: string[] /* Standard */ }>` – genau `[{ id:'axolotl', zeichen:'bilder/axolotl.svg', klasse:'axolotl', faecher:['deutsch','mathe'] }, { id:'frosch', zeichen:'bilder/frosch.svg', klasse:'frosch', faecher:['buchstaben','zahlen'] }]`.
  - `FACH_IDS = ['deutsch', 'mathe', 'buchstaben', 'zahlen']` (Export aus `inhalte.js`).
  - `erstelleSpeicher(store?, kindId = 'axolotl')` → bisherige Methoden plus `faecher(): string[]` und `setFaecher(liste: string[]): void`.

- [ ] **Step 1: Failing tests schreiben** (in `tests/speicher.test.js`, bestehende Tests bleiben unverändert)

```js
test('jedes Kind hat eigene Sterne und eigenen Namen', () => {
  const f = fake();
  erstelleSpeicher(f, 'axolotl').addSterne(3);
  erstelleSpeicher(f, 'frosch').setName('Max');
  assert.equal(erstelleSpeicher(f, 'frosch').sterne(), 0);
  assert.equal(erstelleSpeicher(f, 'axolotl').sterne(), 3);
  assert.equal(erstelleSpeicher(f, 'axolotl').name(), '');
  assert.equal(erstelleSpeicher(f, 'frosch').name(), 'Max');
});
test('alter Eintrag lernapp-v1 wandert ins Axolotl-Profil', () => {
  const f = fake();
  f.setItem('lernapp-v1', JSON.stringify({ sterne: 42, name: 'Lena', reihen: [5] }));
  const s = erstelleSpeicher(f, 'axolotl');
  assert.equal(s.sterne(), 42); assert.equal(s.name(), 'Lena'); assert.deepEqual(s.reihen(), [5]);
  assert.equal(erstelleSpeicher(f, 'frosch').sterne(), 0);
});
test('eigener Axolotl-Eintrag schlägt lernapp-v1', () => {
  const f = fake();
  f.setItem('lernapp-v1', JSON.stringify({ sterne: 42 }));
  erstelleSpeicher(f, 'axolotl').reset();          // schreibt lernapp-kind-axolotl mit 0
  assert.equal(erstelleSpeicher(f, 'axolotl').sterne(), 0);
});
test('Standard-Fächer je Kind', () => {
  assert.deepEqual(erstelleSpeicher(fake(), 'axolotl').faecher(), ['deutsch', 'mathe']);
  assert.deepEqual(erstelleSpeicher(fake(), 'frosch').faecher(), ['buchstaben', 'zahlen']);
});
test('Fächer bleiben erhalten, unbekannte fallen weg, Reihenfolge wie FACH_IDS', () => {
  const f = fake();
  erstelleSpeicher(f, 'frosch').setFaecher(['zahlen', 'quatsch', 'deutsch']);
  assert.deepEqual(erstelleSpeicher(f, 'frosch').faecher(), ['deutsch', 'zahlen']);
});
test('leere Fächer-Liste wird ignoriert', () => {
  const s = erstelleSpeicher(fake(), 'frosch');
  s.setFaecher([]);
  assert.deepEqual(s.faecher(), ['buchstaben', 'zahlen']);
});
```

In `tests/inhalte.test.js` ergänzen (Import um `KINDER, FACH_IDS` erweitern):

```js
test('zwei Kinder: axolotl und frosch, Fächer sind bekannt', () => {
  assert.deepEqual(KINDER.map(k => k.id), ['axolotl', 'frosch']);
  for (const k of KINDER) assert.ok(k.faecher.length && k.faecher.every(f => FACH_IDS.includes(f)), k.id);
});
```

- [ ] **Step 2: `npm test` → die neuen Tests schlagen fehl** (`KINDER` nicht exportiert / `faecher` keine Funktion).

- [ ] **Step 3: Umsetzen.** `KINDER` und `FACH_IDS` mit Kommentar („so ergänzt man …“) ans Ende von `inhalte.js`. In `speicher.js`: Schlüssel `lernapp-kind-${kindId}`; nur wenn dieser fehlt **und** `kindId === 'axolotl'`, `lernapp-v1` als Quelle lesen. Datenfeld `faecher` (fehlend/ungültig → Standard des Kindes aus `KINDER`, bei unbekanntem `kindId` die Standard-Fächer des ersten Kindes). `faecher()` filtert auf `FACH_IDS` in deren Reihenfolge; `setFaecher` ignoriert eine nach dem Filtern leere Liste.

- [ ] **Step 4: `npm test` → alles grün** (auch die alten Speicher-Tests).

- [ ] **Step 5: Commit** – `git add inhalte.js js/speicher.js tests/speicher.test.js tests/inhalte.test.js && git commit -m "Speicher pro Kind (Axolotl/Frosch), Übernahme der alten Daten"`

---

### Task 2: Bilder, Farben, Offline-Liste

**Files:**
- Create: `bilder/axolotl.svg`, `bilder/frosch.svg`, `bilder/buchstaben.svg`, `bilder/zahlen.svg`
- Modify: `css/app.css`, `sw.js`
- Test: `tests/offline.test.js` (besteht schon, prüft die Offline-Liste)

**Interfaces:**
- Produces: CSS-Klassen `.kachel.axolotl`, `.kachel.frosch`, `.kachel.buchstaben`, `.kachel.zahlen`, `.kachel.kind` (große Auswahl-Kachel), `.kommt-bald`, `#kind-zeichen`.

- [ ] **Step 1: SVGs anlegen** im Stil von `bilder/mathe.svg` (viewBox `0 0 64 64`, flach, kräftige Farben, freundlich): Axolotl rosa mit Kiemenbüscheln, lächelnd, frontal; Frosch grün, große Augen, lächelnd; Buchstaben = großes „A“ (Andika-ähnliche Form als Pfad, kein `<text>`), orange; Zahlen = große „3“ als Pfad, blau.
- [ ] **Step 2: `npm test` → `offline.test.js` schlägt fehl** („bilder/axolotl.svg fehlt in sw.js“).
- [ ] **Step 3: `sw.js`:** vier Bilder in `DATEIEN`, `VERSION = 'lernapp-3'`.
- [ ] **Step 4: `css/app.css`:** Farbvariablen und Kachel-Klassen ergänzen – Axolotl `#F8BBD0`/Rand `#EC407A`/Text `#880E4F`; Frosch `#B2DFDB`/`#26A69A`/`#004D40`; Buchstaben `#FFE0B2`/`#FB8C00`/`#E65100`; Zahlen `#BBDEFB`/`#42A5F5`/`#0D47A1`. `.kachel.kind`: senkrecht (Bild oben 120×120, Name klein darunter, zentriert, min-height 200px). Auf Frosch-Fächer-Kacheln Bild 80×80. `#kind-zeichen`: runder Knopf wie `.rund`, Bild 40×40. `.kommt-bald`: Summi groß + Fach-Bild 120×120 zentriert.
- [ ] **Step 5: `npm test` → grün.**
- [ ] **Step 6: Commit** – `git add bilder/*.svg css/app.css sw.js && git commit -m "Bilder und Farben für Axolotl, Frosch, Buchstaben, Zahlen"`

---

### Task 3: „Wer spielt?“, Wiese pro Kind, Kopfzeile

**Files:**
- Modify: `js/app.js`, `index.html`

**Interfaces:**
- Consumes: `KINDER`, `FACH_IDS` (Task 1), `erstelleSpeicher(store, kindId)` mit `faecher()` (Task 1), CSS-Klassen aus Task 2.
- Produces (für Task 4): in `app.js` die Funktion `waehleKind(id: string): void` (setzt `kind`, `speicher`, `belohnung`, Sterne-Zähler) und die Variable `kind` (aktives Kind-Objekt aus `KINDER` oder `null`).

Adressen (Kopfkommentar in `app.js` anpassen):
- `#/` → „Wer spielt heute?“ (immer, auch wenn ein Kind aktiv ist)
- `#/wiese` → Wiese des aktiven Kindes
- `#/<fach>`, `#/<fach>/<thema>`, `#/spiel/<id>` wie bisher
- Jede Adresse außer `#/` ohne aktives Kind → `location.replace('#/')`.

- [ ] **Step 1: `index.html`:** in `#kopf` vor `#titel` `<button id="kind-zeichen" class="rund" aria-label="Kind wechseln" hidden><img alt=""></button>`.
- [ ] **Step 2: `app.js` umbauen:**
  - `FAECHER` um `buchstaben: { titel: 'Buchstaben', icon: 'bilder/buchstaben.svg', klasse: 'buchstaben' }` und `zahlen: { titel: 'Zahlen', icon: 'bilder/zahlen.svg', klasse: 'zahlen' }` erweitern.
  - `let kind = null, speicher = null, belohnung = null;` – `waehleKind(id)` erzeugt `speicher = erstelleSpeicher(undefined, id)` und `belohnung = erstelleBelohnung(speicher, zeigeSterne)`, ruft `zeigeSterne(speicher.sterne())`.
  - `werSpielt(main)`: Kopf ohne Zurück, Zahnrad sichtbar, Sterne-Pille und `#kind-zeichen` versteckt; Summi groß, `<h1>Wer spielt heute?</h1>`, zwei `.kachel.kind.<klasse>`-Knöpfe mit Zeichen und darunter dem gespeicherten Namen (Name je Kind aus `erstelleSpeicher(undefined, k.id).name()`, leer → nichts). Antippen → `waehleKind(k.id)`, `location.hash = '#/wiese'`.
  - `wiese(main)` = bisheriges `start`, aber Kacheln aus `speicher.faecher().map(id => FAECHER[id])`.
  - `kopf()`: `#kind-zeichen` sichtbar mit `kind.zeichen`, sobald ein Kind aktiv ist und nicht auf `#/`; Klick → `location.hash = '#/'`. Sterne-Pille dort sichtbar.
  - `fach()`: Zurück → `#/wiese`; Fach nicht in `speicher.faecher()` → Wiese. Hat das Fach keine Themen: `.kommt-bald` mit Summi, Fach-Bild und kleinem Text „Kommt bald!“.
  - Spiel-Kontext unverändert, nur mit dem aktuellen `speicher`/`belohnung`.
  - Eltern-Bereich vorerst unverändert lauffähig lassen (arbeitet auf `speicher` des aktiven Kindes, auf `#/` auf Axolotl) – Task 4 baut ihn um.
- [ ] **Step 3: `npm test` → grün.**
- [ ] **Step 4: Im Browser prüfen** (`preview_start` mit `lernapp`, localStorage vorher mit `lernapp-v1 = {"sterne":7,"name":"Lena","reihen":[10,5]}` füllen, neu laden):
  - Start zeigt „Wer spielt heute?“, Axolotl-Kachel mit „Lena“.
  - Axolotl → Wiese „Hallo Lena!“, Sterne 7, Deutsch + Mathe; ein Spiel lösen → Sterne 8.
  - Zeichen oben antippen → Auswahl; Frosch → Sterne 0, Kacheln Buchstaben + Zahlen; Buchstaben → „Kommt bald!“-Bild.
  - Review-Focus 1: `#/mathe` direkt laden → Auswahl erscheint. Review-Focus 4: nach Frosch-Wechsel zurück zu Axolotl → wieder 8.
  - Konsole ohne Fehler; Screenshot von Auswahl und Frosch-Wiese.
- [ ] **Step 5: Commit** – `git add js/app.js index.html && git commit -m "Einstieg Wer spielt heute? mit Wiese pro Kind"`

---

### Task 4: Eltern-Bereich pro Kind

**Files:**
- Modify: `index.html` (Dialog `#eltern`), `js/app.js`, `css/app.css` (nur falls nötig)

**Interfaces:**
- Consumes: `KINDER`, `FACH_IDS`, `erstelleSpeicher(store, kindId)` mit `setName`, `setFaecher`, `reset` (Task 1), `kind`/`waehleKind` und `FAECHER` (Task 3).

- [ ] **Step 1: Dialog umbauen:** oben zwei Zeichen-Knöpfe (`aria-pressed`) zum Umschalten des bearbeiteten Kindes – vorausgewählt das aktive Kind, auf `#/` Axolotl. Darunter: Name (wie bisher), „Fächer“ als vier `.haken`-Knöpfe (Titel aus `FAECHER`), „Sterne von <Name oder Axolotl/Frosch> auf 0 setzen“. Malreihen bleiben in der Reihen-Auswahl beim Thema – sie sind durch den Speicher automatisch pro Kind.
- [ ] **Step 2: Logik:** Der Dialog arbeitet auf `erstelleSpeicher(undefined, bearbeitetesKind)`. Ein Fach-Haken, der das letzte aktive Fach abwählen würde, wackelt nur (`belohnung`-unabhängig: Klasse `wackeln` setzen) und bleibt an (Review-Focus 3). Speichern schreibt Name + Fächer; ist das bearbeitete Kind das aktive, `waehleKind(kind.id)` erneut aufrufen, dann `zeige()`. Reset bestätigt per `confirm` und aktualisiert den Zähler nur, wenn es das aktive Kind betrifft.
- [ ] **Step 3: `npm test` → grün.**
- [ ] **Step 4: Im Browser prüfen:** Zahnrad 1 s halten auf der Auswahl → Axolotl vorgewählt; auf Frosch umschalten, Name „Max“, Fach Zahlen dazu Mathe → Speichern → Auswahl zeigt „Max“ unter dem Frosch, Frosch-Wiese zeigt Mathe + Buchstaben + Zahlen. Letztes Fach abwählen geht nicht. Sterne-Reset bei Frosch lässt Axolotl-Sterne unberührt. Konsole ohne Fehler.
- [ ] **Step 5: Commit** – `git add index.html js/app.js css/app.css && git commit -m "Eltern-Bereich pro Kind: Name, Fächer, Sterne"`
