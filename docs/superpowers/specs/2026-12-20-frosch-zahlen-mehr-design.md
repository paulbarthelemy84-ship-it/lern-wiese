# Frosch Zahlen: 10er-Schritte, Nachbarzahlen, Verliebte Zahlen, Zahlenhaus – Kurzentwurf

**Warum:** Der Sohn (Vorschule, kann nicht lesen, kennt Ziffern) übt in der Vorschule Zählen in Zehnern, Nachbarzahlen, verliebte Zahlen und Zahlenhäuser. Die App soll das spielerisch und gesprochen anbieten.

## Vom Vater entschieden
- Vier neue Spiele im Zahlen-Bereich.
- **Keine festen Grenzen:** Zehnerschritte, Nachbarzahlen und Zahlenhaus richten sich nach der vorhandenen Auswahl 10 / 20. Ausnahme: Verliebte Zahlen gehen immer bis 10 (Wunsch vom 2026-12-20).
- **Zahlenhäuser mit 0** (Haus 7: 0|7, 1|6 … 7|0).

## Ansätze
1. **Bestehende Bausteine (gewählt):** 10er-Hüpfer über `folgeHuepfer`; Nachbarzahlen, Verliebte Zahlen und Zahlenhaus über `antwortSpiel` (Aufgabe zeigen, eine von 3 Zahlen antippen). Zahlenhaus: jedes Stockwerk ist eine Aufgabe, das Haus wird bei jeder Aufgabe mit den schon gelösten Stockwerken neu gezeichnet.
2. Zahlenhaus als freies Ausfüll-Spiel (alle Lücken gleichzeitig, beliebige Reihenfolge): mehr Freiheit, aber für ein Vorschulkind ohne Lesen unübersichtlich und eigener Ablauf – verworfen.

## Meine Entscheidungen (korrigierbar)
- **10er-Hüpfer:** bei 10 → 10 bis 50, bei 20 → 10 bis 100. Steine gemischt, der Reihe nach antippen, „zehn, zwanzig …“.
- **Nachbarzahlen:** Zahl n von 1 bis (Auswahl − 1); gefragt wird zufällig der Vorgänger oder Nachfolger. Anzeige „▢ 7 8“ bzw. „6 7 ▢“ mit blinkender Lücke. Ansage „Welche Zahl kommt vor sieben?“; richtig → „sechs, sieben, acht“.
- **Verliebte Zahlen:** immer Partner zur 10 (ein Zehnerfeld), unabhängig von der Auswahl 10 / 20. n von 1 bis 9. Rote Punkte = n, leere Felder; richtig → leere Felder werden blau, Ansage „Drei und sieben sind zusammen zehn.“
- **Zahlenhaus:** Dach 3 bis Auswahl (bei 20 bis 20). Höchstens 6 Stockwerke pro Haus (bei größeren Dächern zufällige Auswahl, von oben nach unten aufsteigend nach der linken Zahl), damit es aufs Handy passt. In jedem Stock fehlt zufällig links oder rechts eine Zahl. Eine Runde = ein Haus.
- Je 8 Aufgaben bei Nachbarzahlen und Verliebten Zahlen; nie dieselbe Zahl direkt hintereinander; falsche Antworten nah am Ziel (±3).

## Nicht-Ziele
- Keine Rechenzeichen-Schreibweise, kein freies Eintippen, keine neuen Einstellungen.
