# Lern-Wiese für mehrere Kinder – neuer Einstieg

Stand 2026-12-19, mit dem Nutzer abgestimmt. Umfang: kleine Änderung (kurzes Konzept).

## Wozu
Die App soll von zwei Kindern auf demselben Handy genutzt werden:
- **Schulkind** (Tochter, 2. Klasse) – Zeichen aus der Schule: **Axolotl**. Übt weiter Deutsch und Mathe.
- **Vorschulkind** (Sohn) – Zeichen aus der Vorschule: **Frosch**. Kann noch nicht lesen, lernt Buchstaben und Zahlen.

Jedes Kind soll sich ohne Hilfe zurechtfinden, nur seine eigenen Fächer sehen und eigene Sterne sammeln.
Dieser Schritt baut nur den Einstieg um; die Inhalte fürs Vorschulkind folgen in einem eigenen Schritt.

## Ziele
- Beim Öffnen der App: Bildschirm **„Wer spielt heute?“** mit Summi und zwei großen Kacheln –
  Axolotl (Schulkind) und Frosch (Vorschulkind), je eigene Farbe, Name klein darunter.
  Erkannt wird über das Zeichen, nicht über Text.
- Nach dem Antippen: die Wiese dieses Kindes – Begrüßung mit Namen, eigener Sterne-Zähler, eigene Fächer-Kacheln.
- Axolotl-Wiese: Deutsch und Mathe genau wie bisher.
- Frosch-Wiese: Kacheln „Buchstaben“ (großes A) und „Zahlen“ (große 3), erkennbar ohne Lesen.
- Oben in der Kopfzeile das Zeichen des aktiven Kindes; Antippen führt zurück zu „Wer spielt?“.
- Eltern-Bereich (Zahnrad gedrückt halten) pro Kind: Name, welche Fächer erscheinen, Malreihen, Sterne auf 0.
- Die bisherigen Sterne, der Name und die Reihen-Auswahl der Tochter gehen in das Axolotl-Profil über.

## Nicht-Ziele
- Keine Inhalte/Spiele für Buchstaben und Zahlen (nächster Schritt).
- Keine Sprachausgabe (wird beim Inhalts-Schritt neu besprochen – für Buchstaben-Laute vermutlich wichtig).
- Kein freies Anlegen weiterer Kinder, keine Fotos, kein Passwort, keine Synchronisierung zwischen Geräten.

## Anti-Ziele
- Die Tochter verliert ihre Sterne oder ihre Einstellungen.
- Der „Wer spielt?“-Bildschirm oder die Frosch-Wiese braucht Lesen, um bedient zu werden.
- Bestehende Spiele müssen umgeschrieben werden.

## Vorgaben
- Design „Sonnige Wiese“ bleibt (Summi, Cremegelb, Wiesengrün, große runde Kacheln).
- Läuft weiter offline als PWA; neue Bilder kommen in den Service-Worker-Cache (VERSION in sw.js hochzählen).
- Speicher darf fehlen oder kaputt sein – App läuft mit Standardwerten weiter (wie heute).

## Wege (betrachtet)
1. **Ein Speicherplatz pro Kind** (gewählt): je Kind ein eigener Eintrag (z. B. `lernapp-kind-axolotl`,
   `lernapp-kind-frosch`). `erstelleSpeicher` bekommt die Kind-ID; die Spiele erhalten wie bisher einen
   Speicher über `ctx.speicher` und merken nichts vom Umbau. Alter Eintrag `lernapp-v1` wird einmalig ins
   Axolotl-Profil übernommen. Vorteil: kleinste Änderung, Spiele bleiben unberührt.
2. **Ein gemeinsamer Eintrag mit allen Profilen**: alles in einem JSON. Etwas aufgeräumter, aber jede
   Speicher-Funktion muss das aktive Kind kennen – mehr Umbau ohne Nutzen für den Nutzer.
3. **Zwei getrennte Apps/Seiten**: einfachste Trennung, aber doppelte Pflege und zwei Icons am Handy.

Entscheidung: Weg 1 (Entscheidung von Claude, der Nutzer hat das Wie überlassen).

## Vom Nutzer entschieden
- Zeichen: Schule = Axolotl, Vorschule = Frosch (die Zeichen aus Schule bzw. Vorschule).
- Ablauf und Eltern-Bereich wie oben beschrieben („deine Annahmen passen“).

## Dem Bauenden überlassen
- Die Kinder (ID, Zeichen-Bild, Farbe, Standard-Fächer) werden in `inhalte.js` beschrieben, damit sie
  leicht anpassbar sind. Fächer bekommen ein neues Feld für Buchstaben/Zahlen (`fach: 'buchstaben' | 'zahlen'`).
- Bilder `bilder/axolotl.svg`, `bilder/frosch.svg`, `bilder/buchstaben.svg`, `bilder/zahlen.svg`
  im Stil der vorhandenen SVGs (freundlich, flach, kräftige Farben).
- Wann „Wer spielt?“ erscheint: bei jedem App-Start (Neuladen) und beim Tippen auf das Zeichen oben.
  Das aktive Kind wird nur für die laufende Sitzung gemerkt.
- Fächer ohne Spiele (Buchstaben/Zahlen bis zum nächsten Schritt): Kachel erscheint, Antippen zeigt Summi
  mit einem Bild „kommt bald“ statt eines leeren Bildschirms.
- Test-first für Speicher (pro Kind getrennt, Übernahme von `lernapp-v1`, kaputte Daten) und für die
  Auswahl der Fächer pro Kind.
