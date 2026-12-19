# Frosch-Inhalte: Buchstaben und Zahlen fürs Vorschulkind

Stand 2026-12-19, mit dem Nutzer abgestimmt. Umfang: Projekt, gebaut in zwei Schritten
(1. Buchstaben samt Ton und Aufnahme, 2. Zahlen).

## Wozu
Der Sohn des Nutzers (Vorschule, Zeichen **Frosch**) kann noch nicht lesen. Er lernt gerade Großbuchstaben
nach dem Anlaut-Prinzip (Buchstabe + Bild, z. B. K – Katze) und spurt Buchstaben im Heft nach.
Zahlen liest er schon: Würfelbilder, Zahlen bis 10, erste Plus-Rechnungen bis 10.
Die App soll genau das üben – mit den Bildern und Wörtern aus der Vorschule, damit er sie wiedererkennt –
und so, dass er ohne Lesen zurechtkommt.

Der Einstieg mit Frosch-Wiese und den leeren Fächern „Buchstaben“ und „Zahlen“ ist schon gebaut
(siehe `2026-12-19-mehrere-kinder-einstieg-design.md`); diese Fächer werden jetzt gefüllt.
Lernstand der Vorschule: `docs/konzept/vorschule-stand.md`.

## Ziele

### Für alle Frosch-Spiele
- **Ton:** Jede Aufgabe wird beim Erscheinen vorgesprochen; ein Lautsprecher-Knopf (🔊) wiederholt sie.
  - Sätze, Wörter und Zahlen spricht die Sprachausgabe des Geräts (deutsche Stimme).
  - **Laute** (z. B. „mmm“) kommen aus Aufnahmen, die der Nutzer im Eltern-Bereich selbst einspricht.
  - Fehlt die Aufnahme zu einem Buchstaben, wird **nichts verraten**: Das Bild-Wort („Katze“) fällt nur dort
    ein, wo es die Lösung nicht vorwegnimmt (Ende des Nachspurens). In den Laut-Spielen gilt die Regel unten
    (Entscheidung von Claude nach dem Prüfer-Hinweis).
  - Buchstaben-Namen („Em“, „Ka“) spricht die App nie als Laut.
- Bedienbar ohne Lesen: große Bilder, kurze Anweisungen nur gesprochen (Text darf klein dabeistehen).
- Nur Großbuchstaben, in der runden Schrift der App (Andika) – passt zu den Vorschul-Karten.
- Gleiche Regeln wie bei der Tochter: Sterne, Summi, kein Zeitdruck, Fehler = kurzes Wackeln + nochmal.

### Buchstaben (Schritt 1)
Buchstaben-Liste mit Anlaut-Bild und Wort, so angelegt, dass neue Buchstaben leicht dazukommen:
T Teddy, K Katze, M Mama, P Papa, U Ufo, E Elefant, D Delfin, I Insel, A Ani, L Leo, O Oma/Opa.
Bilder zeichnet Claude als SVG im Stil der App; Ani, Leo, Oma/Opa sind in der Vorschule Ausmalbilder –
Farben frei. Gesprochenes Wort bei O: „Oma“.

Vier Spiele im Fach „Buchstaben“ (je eine Kachel, öffnet direkt):
1. **Buchstaben-Memory** – Paar = Buchstabe ↔ Bild. Beim Aufdecken: Buchstaben-Karte → Laut
   (ohne Aufnahme: still), Bild-Karte → Wort. Für ihn **ohne die Leiste** des bisherigen Memorys
   (keine Paar-Auswahl, kein „Neues Spiel“-Text, kein Zähler, kein Drucken): feste Runde mit 6 Paaren,
   bei weniger gewählten Buchstaben so viele Paare wie gewählt, mindestens 3 (dann mit nicht gewählten
   Buchstaben auffüllen). Am Ende der normale „Super gemacht!“-Bildschirm.
2. **Welches Bild?** – Laut wird vorgespielt, der Buchstabe steht groß da; darunter 3 Bilder.
   Er tippt das Bild, das so anfängt. Ohne Aufnahme spricht die App nur „Welches Bild fängt mit diesem
   Buchstaben an?“ – er geht dann allein nach dem großen Buchstaben, das Wort wird nicht gesagt.
3. **Welcher Buchstabe?** – Laut wird vorgespielt; darunter 3 Buchstaben. Er tippt den richtigen.
   Dieses Spiel nimmt nur gewählte Buchstaben **mit Aufnahme**. Gibt es keine, ist die Kachel gesperrt
   (wie die Hände-Kachel bei der Tochter) mit dem kleinen Hinweis „Zuerst Laute aufnehmen“.
4. **Nachspuren** (Weg A, „wie im Heft“) – großer Buchstabe aus Strichen; jeder Strich hat einen
   nummerierten Startpunkt und einen Richtungspfeil. Er setzt Stift oder Finger an Punkt ① an und fährt
   entlang; der Strich füllt sich grün. Dann erscheint ②. Weicht er weit ab oder fährt in die falsche
   Richtung, beginnt nur dieser Strich neu (kurzes Wackeln). Fertig → Stern, Laut, Wort, Bild.
   Prüfung großzügig – er soll nicht aufgeben. O wird gegen den Uhrzeigersinn, oben beginnend, gespurt;
   A: zwei Schrägen von oben nach unten, dann Querstrich; L: senkrecht runter, dann nach rechts.

**Auswahl der Buchstaben:** im Eltern-Bereich per Häkchen, pro Kind gespeichert (Standard: alle).
Die Spiele nehmen nur gewählte Buchstaben; falsche Antwort-Bilder/-Buchstaben dürfen aus der ganzen Liste kommen.

**Aufnahmen:** im Eltern-Bereich ein Bereich „Laute aufnehmen“: pro Buchstabe 🎤 Aufnehmen, ▶ Anhören,
Löschen. Aufnahmen liegen nur auf diesem Gerät und gelten **für alle Kinder** (ein Laut klingt für jedes
Kind gleich) – deshalb ein gemeinsamer Bereich, nicht je Kind (Entscheidung von Claude).

### Zahlen (Schritt 2)
Zahlen 1–10 lesen, Würfelbilder 1–6, Plus mit Ergebnis höchstens 10. Zahlen werden gesprochen.
1. **Würfel-Memory** – Paar = Würfelbild ↔ Zahl (1–6).
2. **Wie viele?** – Würfelbild (1–6) oder Äpfel (1–10); 3 Zahlen zur Auswahl.
3. **Plus mit Würfeln** – z. B. „2 + 3“ als zwei Würfelbilder mit Plus dazwischen; 3 Ergebnisse
   zur Auswahl; Ergebnis ≤ 10. Gesprochen: „zwei plus drei“.
4. **Zahlen-Hüpfer** – Zahlen 1–10 durcheinander, der Reihe nach antippen; jede Zahl wird beim Antippen gesprochen.

## Nicht-Ziele
- Kleinbuchstaben, Wörter lesen, Silben.
- Zahlen schreiben oder nachspuren; Minus; Zahlen über 10.
- Drucken der Frosch-Memorys (kann später kommen).
- Aufnahmen auf andere Geräte übertragen oder sichern.
- Änderungen an den Spielen der Tochter.

## Anti-Ziele
- Er braucht Lesen, um ein Spiel zu verstehen oder zu bedienen.
- Die App spricht einen Buchstaben-Namen dort, wo der Laut gemeint ist.
- Nachspuren ist so streng, dass er dauernd neu beginnen muss.
- Andere Bilder oder Wörter als in der Vorschule (z. B. „Maus“ statt „Mama“ bei M).

## Vorgaben
- Gerät: Handy des Nutzers im Hochformat (vermutlich Android – Fotos tragen Samsung-Dateinamen; Annahme von Claude), Tablet zweitrangig; er hat einen Eingabestift.
- Offline-PWA wie bisher: jede neue Datei in `sw.js` → `DATEIEN`, `VERSION` hochzählen.
- Keine fremden Bibliotheken (das Projekt nutzt reines JavaScript ohne Abhängigkeiten).
- Mikrofon nur über HTTPS bzw. localhost – GitHub Pages erfüllt das; Mikrofon-Erlaubnis fragt der Browser.
- Fehlt Sprachausgabe oder Mikrofon, läuft alles ohne Ton weiter (nichts bricht).
- Neuer Stoff = Eintrag in `inhalte.js` (Buchstabe, Wort, Bild, Striche) – wie bei den Wortlisten.

## Wege (betrachtet)

### Nachspuren
- **A) Strich für Strich mit Startpunkten und Richtung** – gewählt vom Nutzer. Übt, was im Heft steht.
  Kostet: Striche je Buchstabe festlegen, Toleranz gut einstellen.
- B) Frei übermalen bis ~80 % bedeckt – einfach, aber Richtung/Reihenfolge zählen nicht.
- C) Punkt zu Punkt – Reihenfolge stimmt, fühlt sich aber weniger nach Schreiben an.

### Laute
- **Selbst aufnehmen in der App** – gewählt vom Nutzer. Klingt wie in der Vorschule.
- Nur Sprachausgabe – spricht Buchstaben als Namen („Em“) statt als Laut; passt nicht zum Anlaut-Lernen.
- Aufnahmen als Dateien ins Projekt – auf allen Geräten, aber umständlicher für den Nutzer.

## Vom Nutzer entschieden
- Bilder/Wörter wie in der Vorschule (Liste oben); Farben für Ani, Leo, Oma/Opa frei.
- Buchstaben-Memory: ja. Nachspuren mit Eingabestift: ja, Weg A. Ton für ihn: ja.
- Laute selbst in der App aufnehmen.
- Die vier Buchstaben- und vier Zahlen-Spiele wie oben; erst Buchstaben, dann Zahlen.

## Dem Bauenden überlassen
- **Speicherort der Aufnahmen:** IndexedDB (localStorage ist für Ton zu klein). Aufnahme mit MediaRecorder;
  Tippen startet, Tippen stoppt, nach 3 s stoppt sie selbst.
- **Sprachausgabe:** `speechSynthesis` mit deutscher Stimme (de-AT bevorzugt, sonst de-DE).
- **Striche als Daten** in `inhalte.js` (Koordinaten in einem 100×100-Feld, Linien und Bögen), damit sie
  leicht korrigiert werden können. Strich-Reihenfolge der übrigen Buchstaben nach üblicher österreichischer
  Druckschrift (Senkrechte zuerst, von oben nach unten; Waagrechte von links nach rechts) – der Nutzer
  prüft sie beim Ausprobieren.
- **Auswahl im Eltern-Bereich:** eigener Bereich „Buchstaben“ (Häkchen + Aufnahme je Buchstabe), sichtbar
  für Kinder mit dem Fach Buchstaben; Speicherung pro Kind wie Name/Fächer.
- Wiederverwendung: `memory.js` für die Memorys, `antwort-spiel.js` für „Welches Bild/Buchstabe/Wie viele/Plus“,
  Hüpfer-Logik für den Zahlen-Hüpfer.
- Rundenlänge: Memory 6 Paare (Auswahl wie bisher), Antwort-Spiele 8 Aufgaben, Nachspuren 3 Buchstaben pro Runde.
- Icons für die acht Spiel-Kacheln.
