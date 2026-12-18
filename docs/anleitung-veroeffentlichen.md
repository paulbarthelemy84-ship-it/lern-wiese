# Lern-Wiese aufs Handy bringen

Die App wird kostenlos über **GitHub Pages** ins Internet gestellt. Danach öffnest du am Handy einen Link und legst die App auf den Startbildschirm. Ab dann läuft sie auch ohne Internet.

Die App sammelt keine Daten. Sterne und Name bleiben nur auf dem Handy gespeichert.

---

## Einmalig: einrichten (ca. 15 Minuten, am Computer)

### 1. GitHub-Konto anlegen
1. Öffne **github.com** und klicke auf **Sign up**.
2. Gib eine E-Mail-Adresse, ein Passwort und einen Benutzernamen ein, zum Beispiel `familie-mueller`.
   Der Benutzername steht später in der Adresse der App.
3. Bestätige die E-Mail.

### 2. Ablage (Repository) anlegen
1. Klicke rechts oben auf **+** und dann auf **New repository**.
2. **Repository name:** `lern-wiese`
3. Wähle **Public**. GitHub Pages ist nur für öffentliche Ablagen kostenlos. Es stehen keine persönlichen Daten in der App.
4. Klicke auf **Create repository**.

### 3. Dateien hochladen
1. Klicke in der neuen Ablage auf **uploading an existing file**.
2. Öffne am Computer den Ordner `Lern App`. Markiere **diese** Dateien und Ordner und ziehe sie in das Browserfenster:
   - `index.html`, `inhalte.js`, `manifest.json`, `sw.js`
   - die Ordner `css`, `js`, `bilder`, `fonts`
   Nicht nötig sind `docs`, `tests`, `package.json`, `.claude`, `.superpowers` und die alte Datei `Woerter-Memory-Gesamt.html`.
3. Klicke unten auf **Commit changes**.

### 4. GitHub Pages einschalten
1. Klicke in der Ablage auf **Settings** und links auf **Pages**.
2. Wähle bei **Branch** den Eintrag `main` und den Ordner `/ (root)`, dann **Save**.
3. Nach ein bis zwei Minuten erscheint oben die Adresse, zum Beispiel
   `https://familie-mueller.github.io/lern-wiese/`

### 5. Aufs Handy holen
Öffne die Adresse am Handy im Browser.

- **Android (Chrome):** Tippe auf das Menü **⋮** und dann auf **Zum Startbildschirm hinzufügen** oder **App installieren**.
- **iPhone (Safari):** Tippe auf **Teilen** (das Quadrat mit dem Pfeil) und dann auf **Zum Home-Bildschirm**.

Jetzt ist Summi als App-Symbol auf dem Startbildschirm. Mach das Gleiche am Tablet, wenn du es dort auch willst.

---

## Neuen Stoff ergänzen

1. Öffne am Computer `inhalte.js`. Oben in der Datei steht genau erklärt, wie man eine Wortliste oder eine Malreihe ergänzt.
   Du kannst mich, also Claude, auch einfach bitten: „Neue Lernwörter: …“
2. Öffne `sw.js` und erhöhe in der 3. Zeile die Zahl um eins:
   `const VERSION = 'lernapp-1';` wird zu `'lernapp-2'`.
3. Lade beide geänderten Dateien wie in Schritt 3 hoch. Gleichnamige Dateien werden dabei ersetzt.
4. Am Handy holt sich die App die neue Version beim nächsten Öffnen mit Internet automatisch. Falls nicht, öffne die App einmal, schließe sie und öffne sie wieder.

## Am Computer ausprobieren, ohne hochzuladen

Im Ordner `Lern App` ein Terminal öffnen und eingeben:

```powershell
python -m http.server 8080
```

Dann im Browser `http://localhost:8080` öffnen. Ein einfacher Doppelklick auf `index.html` funktioniert **nicht**, weil Browser die App-Bausteine dann aus Sicherheitsgründen blockieren.

## Eltern-Bereich

Halte das kleine **⚙** auf dem Startbildschirm eine Sekunde lang gedrückt. Dort kannst du den Namen deiner Tochter eintragen und die Sterne auf 0 setzen.
