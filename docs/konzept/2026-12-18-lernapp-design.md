# Lern-App „Sonnige Wiese“ – Konzept

Stand: 18.12.2026

## 1. Worum es geht

Eine Lern-App für die Tochter (2. Klasse Volksschule, Österreich). Sie übt spielerisch **genau den Stoff, der gerade in der Schule dran ist**. Die App wird laufend erweitert: Kommt in der Schule ein neues Thema, soll es mit wenig Aufwand in die App kommen.

Gespielt wird auf dem Handy eines Elternteils im Hochformat, mit dem Elternteil daneben. Das Tablet soll ebenfalls gut funktionieren.

Ausgangspunkt ist das bestehende Wörter-Memory (`Woerter-Memory-Gesamt.html`).

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Kindgerecht und fröhlich, mit großen Tipp-Flächen am Handy.
- Die Darstellung entspricht der Schule, damit das Kind wiedererkennt, was es kennt.
- Neuer Stoff (Wortliste, Malreihe) ist **ein Eintrag in einer Inhalts-Datei**, kein neues Programm.
- Neue Spielarten lassen sich als eigene Bausteine ergänzen, ohne bestehende Spiele anzufassen.
- Läuft nach dem ersten Öffnen auch ohne Internet und lässt sich auf den Startbildschirm legen.

**Nicht-Ziele (vorerst)**
- Keine Sprachausgabe.
- Keine Benutzerkonten, keine Cloud-Speicherung, kein Vergleich mit anderen Kindern.
- Kein App-Store.

**Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch läuft)**
- **Zeitdruck oder Strafen:** Es gibt keinen Countdown, keine verlorenen Leben und keine roten „Falsch!“-Bildschirme.
- **Andere Darstellung als in der Schule:** zum Beispiel `3 × 5` statt `3 · 5`, oder Wörter ohne Silbenbögen.
- **Werbung, Tracking und externe Dienste,** die Daten sammeln.
- **Aufwändige Erweiterung:** Wenn ein neuer Stoff mehr Arbeit macht als eine Liste zu ergänzen, ist das Ziel verfehlt.

## 3. Schul-Konventionen (verbindlich)

**Deutsch** (aus dem bestehenden Memory übernommen)
- Schrift **Andika**, wird als Datei mitgeliefert.
- **Silbenbögen** unter jeder Silbe; Vokale, Umlaute, ie, ei, au und eu werden gelb markiert.
- **Artikelfarben:** der = blau, die = rot, das = grün, ein = halb blau, halb grün. Bei Fürwörtern gilt dasselbe: er = blau, sie = rot, es = grün.
- Fragewörter tragen ein „?“-Abzeichen.
- Die bestehenden Silbentrennungen und Farbregeln werden 1:1 übernommen.

**Mathe**
- Malpunkt: `3 · 5`, gesprochen „3 mal 5“. **Niemals** `×` oder `x`.
- Darstellungsformen in der Reihenfolge des Unterrichts: zuerst Mengen und Bilder (aktuell), dann Finger, dann Punktefeld.
- Reihen werden aufgesagt: 5, 10, 15 …

## 4. Aufbau der App

### Bildschirme

```
Start ──► Fach (Deutsch / Mathe) ──► Thema (z. B. Malreihen) ──► Spiel
  │
  └─ Eltern-Bereich (Name, Sterne zurücksetzen)
```

**Start:** Begrüßung mit Namen, Biene Summi, Sterne-Zähler und zwei große Kacheln (Deutsch rot-rosa, Mathe grün).

**Fach:** Kacheln für die Themen des Fachs.
- Deutsch: „Wörter-Memory“.
- Mathe: „Malreihen“.

**Thema:** Kacheln für die Spiele des Themas. Oben gibt es eine Reihen-Auswahl als große Häkchen-Knöpfe, zum Beispiel `10er ✓` und `5er ✓`. Diese Auswahl gilt für alle Malreihen-Spiele und wird gespeichert.

**Eltern-Bereich:** Er ist über ein kleines Zahnrad erreichbar und wird durch langes Drücken geöffnet, damit das Kind ihn nicht versehentlich aufruft. Dort lassen sich der Name des Kindes eintragen und die Sterne zurücksetzen.

### Spiele

| Fach | Spiel | Was das Kind tut | Status |
|---|---|---|---|
| Deutsch | **Wörter-Memory** | Paare finden. Wortliste wählen (Sichtwörter, ie, C Qu X Y), Anzahl der Paare wählen, Karten drucken. | übernehmen, neues Design |
| Mathe | **Reihen-Hüpfer** | Zahlen der Reihe nach antippen (5, 10, 15 …). Summi hüpft mit. Danach in umgekehrter Reihenfolge, falls gewünscht. | neu |
| Mathe | **Mengen zählen** | Bildgruppen, zum Beispiel 3 Teller mit je 5 Äpfeln, darunter `3 · 5 = ?` und 3 Antwort-Knöpfe. 10 Aufgaben pro Runde. | neu |
| Mathe | **Körbe füllen** (vorher „Teller füllen“) | Die Aufgabe `4 · 5` wird angezeigt. Das Kind zieht 4 ganze **5er-Säcke** mit dem Finger in 4 Körbe. Danach zählt die App sichtbar mit: 5, 10, 15, 20. *Geändert am 18.12.: Einzelne Äpfel zu ziehen (bis 50 Stück) war reiner Aufwand ohne Lerneffekt.* | neu |
| Mathe | **Mal-Memory** | Paare aus Aufgabe und Ergebnis (`4 · 5` ↔ `20`). Druckbar wie das Wörter-Memory. | neu |
| Mathe | **Punktefeld** | 100er-Punktefeld, ein Ausschnitt ist markiert. Das Kind wählt die passende Aufgabe oder das Ergebnis. | später: wenn es im Unterricht kommt, nach Buchseite |

**Regeln für alle Spiele**
- **Richtig:** Sterne-Explosion wie im jetzigen Memory, Summi freut sich, und es gibt +1 Stern.
- **Falsch:** Der Knopf wackelt kurz und wird blass. Es gibt keinen Abzug, das Kind probiert nochmal.
- **Rundenende:** „Super gemacht!“-Bildschirm mit den Sternen der Runde und den Knöpfen „Nochmal“ und „Zurück“.
- **Bedienung:** Jedes Spiel lässt sich mit einem großen „←“ oben links verlassen.

**Aufgaben-Auswahl in den Malreihen:** Aus den ausgewählten Reihen werden Aufgaben `a · r` mit a von 1 bis 10 zufällig gemischt. Ist nur eine Reihe gewählt, kommen alle 10 Aufgaben vor. Sind mehrere gewählt, werden 10 Aufgaben aus allen zusammen gezogen. Tauschaufgaben (`5 · 3`) sind vorerst nicht dabei. Sie lassen sich später als Schalter ergänzen.

**Details (Entscheidungen von Claude, beim Lesen prüfbar):**
- **Reihen-Hüpfer:** Pro Runde wird eine Reihe gespielt, von klein nach groß (1 · r bis 10 · r). Sind mehrere Reihen gewählt, kommen sie nacheinander. Rückwärts zählen ist vorerst nicht dabei.
- **Teller füllen:** Ein Teller nimmt höchstens r Äpfel. Ein Apfel, der zu viel ist, hüpft zurück. Ein Apfel lässt sich auch wieder vom Teller ziehen.
- **10er-Reihe (Entscheidung des Elternteils):** Bei der 10er-Reihe werden in „Mengen zählen“ und „Teller füllen“ **Zehner-Packungen** verwendet, zum Beispiel ein Eierkarton oder ein Apfelsack mit 10 sichtbaren Stück. `4 · 10` heißt also: 4 Packungen. Bei „Teller füllen“ werden dann Packungen statt einzelner Äpfel gezogen, und die Teller heißen zum Beispiel „Körbe“. Alle anderen Reihen arbeiten mit einzelnen Gegenständen.
- **Mal-Memory:** Paare-Auswahl (6, 8, 10) wie beim Wörter-Memory.
- **Sterne:** 1 Stern je richtiger Antwort, gefundenem Paar oder vollem Teller.

**Falsche Antworten bei „Mengen zählen“:** Sie liegen nahe an der richtigen Lösung, etwa eine Gruppe mehr oder weniger (`±r`) oder ein Nachbarergebnis. Es gibt keine doppelten Antworten und keine Zahlen unter 0.

## 5. Design „Sonnige Wiese“

- **Farben:** Hintergrund Cremegelb `#FFF8E1`, Akzent Sonnengelb `#FFD54F` / `#F9A825`, Wiese Grün `#8BC34A`. Deutsch rosa-rot (`#FFCDD2` mit Rand `#E57373`), Mathe hellgrün (`#C8E6C9` mit Rand `#66BB6A`).
- **Formen:** große, stark gerundete Kacheln (Radius etwa 18 px), dicke weiche Ränder, keine dünnen Linien.
- **Maskottchen:** Biene „Summi“ als einfache eigene SVG-Zeichnung. Sie hat Zustände für normal, freut sich und denkt nach.
- **Schrift:** Andika überall, fett, groß. Mindestens 20 px für Text, den das Kind lesen soll.
- **Tipp-Flächen:** mindestens 56 px hoch.
- **Bilder:** Äpfel, Teller und Ähnliches werden als **eigene SVG-Zeichnungen** gestaltet, nicht als Emoji. So sehen sie auf jedem Gerät gleich aus.
- **Bewegung:** kurze, freundliche Animationen (Hüpfen, Wackeln, Sterne). Wenn am Gerät „Bewegung reduzieren“ eingestellt ist, sind sie abgeschwächt.
- **Layout:** Handy im Hochformat zuerst. Am Tablet werden die Inhalte zentriert und größer dargestellt, Memory-Raster bekommen mehr Spalten.

## 6. Technik und Lösungswege

**Betrachtete Wege**
1. **Eine einzelne HTML-Datei:** Das ist einfach, aber jede Änderung heißt, die Datei neu aufs Handy zu kopieren. Bei vielen Spielen wird die Datei unübersichtlich, und die Sterne-Speicherung ist unsicher.
2. **Eine Web-App mit Link (gewählt):** Ein Ordner mit getrennten Bausteinen und einer Inhalts-Datei. Die App wird kostenlos gehostet (GitHub Pages), lässt sich auf den Startbildschirm legen und läuft offline.
3. **Eine App aus dem App Store:** viel Aufwand ohne echten Vorteil. Verworfen.

**Gewählt: Weg 2.** Die Entscheidung des Elternteils: einfache Erweiterung, und Handy und Tablet sind automatisch auf demselben Stand.

**Umsetzung (Entscheidungen von Claude)**
- **Bausteine:** reines HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt. So bleibt die App langlebig und leicht zu ändern.
- **Offline:** Ein Web-App-Manifest (Name, Bienen-Icon, Farben) und ein Service-Worker sorgen dafür, dass die App nach dem ersten Laden offline läuft. Neue Versionen lädt der Service-Worker bei der nächsten Verbindung automatisch.
- **Speicherung:** Sterne, Name und Reihen-Auswahl liegen im Speicher des Geräts (`localStorage`). Es werden keine Daten an Dritte gesendet.
- **Ordnerstruktur:**
  ```
  index.html            Einstieg, Navigation
  inhalte.js            ALLE Lerninhalte (Wortlisten, Malreihen) – die einzige Datei für neuen Stoff
  css/app.css           Design „Sonnige Wiese“
  js/app.js             Navigation, Sterne, Einstellungen, Belohnungs-Effekte
  js/fibel.js           Silbenbögen, Vokal-Markierung, Artikelfarben (aus dem alten Memory)
  js/spiele/*.js        je ein Spiel pro Datei
  bilder/*.svg          Summi, Äpfel, Teller, Icons
  fonts/andika.woff2    Schrift (aus der alten Datei herausgelöst)
  manifest.json, sw.js  Startbildschirm und Offline
  ```
- **Spiele als Bausteine:** Jedes Spiel meldet sich mit Name, Fach, Thema und Icon an und bekommt die Inhalte übergeben. Ein neues Spiel ist eine neue Datei plus ein Eintrag.
- **Inhalts-Datei:** Ein Eintrag für eine Wortliste sieht etwa so aus:
  ```js
  { fach: 'deutsch', titel: 'Lernwörter ie', woerter: [['die Wiese','rot'], ['nie'], ...],
    silben: { Wiese: 'Wie-se', ... } }
  ```
  Malreihen: `reihen: [10, 5]`. Kommt die nächste Reihe, wird zum Beispiel `2` ergänzt.
- **Das alte Memory** wird nicht gelöscht. Es bleibt als `Woerter-Memory-Gesamt.html` im Ordner.

**Veröffentlichung:** über ein GitHub-Konto des Elternteils und GitHub Pages. Konto anlegen und erstes Hochladen erledigt das Elternteil selbst, mit einer Schritt-für-Schritt-Anleitung von Claude. Bis dahin lässt sich die App am Computer lokal testen.

## 7. Reihenfolge der Umsetzung

1. Grundgerüst: Start, Fach- und Themen-Bildschirme, Design, Sterne, Eltern-Bereich.
2. Wörter-Memory in das neue Gerüst übernehmen. Danach ist alles wieder da, was es vorher gab.
3. Mathe-Spiele: Mengen zählen → Reihen-Hüpfer → Teller füllen → Mal-Memory.
4. Offline und Startbildschirm-Icon, Anleitung für GitHub Pages.
5. Später: Punktefeld, sobald es im Unterricht kommt.

## 8. Dem Umsetzer überlassen

- Die genaue Gestaltung der SVG-Zeichnungen (Summi, Äpfel, Teller) im Rahmen der Farbpalette.
- Animationsdetails und Zeiten.
- Die interne Code-Struktur innerhalb der oben genannten Dateien.
- Die genaue Spalten-Aufteilung für das Memory am Tablet.


## Änderungen am 18.12. (Rückmeldung nach dem ersten Spielen)

- **Memory:** am Handy immer 4 Karten pro Reihe (vorher 3).
- **Körbe füllen:** Es stehen immer 10 Körbe da. Gezeigt wird `? · 5 = 35`; sie entscheidet selbst, wie viele 5er-Säcke sie braucht, und drückt „Fertig“. Die App zählt die gefüllten Körbe mit (5, 10, 15 …) und sagt bei zu wenig/zu viel, wie viele Äpfel es sind.
- **Neu – Hände zählen** (nur 5er- und 10er-Reihe): 5er = a offene Hände, 10er = a Kinder mit je 2 Händen. Ergebnis antippen.
- **Neu – Punktefeld** (10 × 10 mit Lücke nach 5): abwechselnd „Welche Aufgabe siehst du?“ (markierter Teil, 3 Aufgaben zur Wahl) und „Zeige 4 · 5“ (letzten Punkt antippen, das Feld färbt sich).
