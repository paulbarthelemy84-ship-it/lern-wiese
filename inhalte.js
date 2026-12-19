// ============================================================================
//  LERNINHALTE – das ist die einzige Datei, die du für neuen Stoff änderst.
// ============================================================================
//
//  NEUE WORTLISTE ergänzen:
//    In WORTLISTEN einen Block { id, titel, woerter } dazuschreiben.
//    Jedes Wort ist [wort, farbe, frage]:
//      farbe:  'blau' (der/er), 'rot' (die/eine), 'gruen' (das/es), 'halb' (ein),
//              'sie' / 'es' (Fürwort am Anfang, z. B. 'sie fliegt'), oder weglassen
//      frage:  1 = Fragewort mit ?-Zeichen, sonst weglassen
//    Wörter mit mehreren Silben in SILBEN mit Bindestrich eintragen: Wiese: 'Wie-se'
//
//  NEUE MALREIHE freischalten:
//    Die Zahl in MALREIHEN.reihen ergänzen, z. B. [10, 5, 2].
//
//  Danach in sw.js die VERSION um eins erhöhen und alles hochladen.
// ============================================================================

export const SILBEN = {
  Taxi: 'Ta-xi', Hexe: 'He-xe', Computer: 'Com-pu-ter', Baby: 'Ba-by', Pony: 'Po-ny',
  quietschen: 'quiet-schen', quaken: 'qua-ken', eine: 'ei-ne', Wiese: 'Wie-se',
  Biene: 'Bie-ne', Vater: 'Va-ter', Klavier: 'Kla-vier', fliegen: 'flie-gen',
  viele: 'vie-le', vorne: 'vor-ne',
};

export const WORTLISTEN = [
  {
    id: 'sicht', titel: 'Sichtwörter',
    woerter: [['der', 'blau'], ['die', 'rot'], ['das', 'gruen'], ['ein', 'halb'], ['eine', 'rot'],
      ['ich'], ['du'], ['er', 'blau'], ['sie', 'rot'], ['es', 'gruen'], ['wir'],
      ['und'], ['in'], ['im'], ['an'], ['auf'], ['mit'], ['zu'], ['ist'], ['bin'], ['hat'], ['kann'],
      ['wer', '', 1], ['was', '', 1], ['wo', '', 1], ['ja'], ['nein'], ['nicht'], ['auch'], ['da'],
      ['wem', '', 1], ['dann'], ['muss'], ['will'], ['noch']],
  },
  {
    id: 'ie', titel: 'Lernwörter ie',
    woerter: [['die Wiese', 'rot'], ['die Biene', 'rot'], ['das Tier', 'gruen'], ['das Klavier', 'gruen'],
      ['der Vater', 'blau'], ['sie fliegt', 'sie'], ['fliegen'], ['nie'], ['viele'], ['viel'], ['vier'],
      ['voll'], ['vorne'], ['hier'], ['lieb']],
  },
  {
    id: 'cqxy', titel: 'Lernwörter C Qu X Y',
    woerter: [['das Taxi', 'gruen'], ['die Hexe', 'rot'], ['der Computer', 'blau'], ['das Baby', 'gruen'],
      ['das Pony', 'gruen'], ['quietschen'], ['es quietscht', 'es'], ['quaken'], ['es quakt', 'es']],
  },
];

export const MALREIHEN = {
  reihen: [10, 5, 2, 1], // diese Reihen kann man in der App auswählen
  standard: [10, 5],   // so viele sind beim ersten Start angehakt
};

// ---------- Kinder ----------
// Jedes Kind hat ein Zeichen (aus Schule bzw. Vorschule), eine Farbe (CSS-Klasse)
// und die Fächer, die beim ersten Start auf seiner Wiese erscheinen.
// Welche Fächer es gibt, steht in FACH_IDS (Reihenfolge = Reihenfolge auf der Wiese).
export const FACH_IDS = ['deutsch', 'mathe', 'buchstaben', 'zahlen'];

export const KINDER = [
  { id: 'axolotl', zeichen: 'bilder/axolotl.svg', klasse: 'axolotl', faecher: ['deutsch', 'mathe'] },   // Schulkind
  { id: 'frosch', zeichen: 'bilder/frosch.svg', klasse: 'frosch', faecher: ['buchstaben', 'zahlen'] },  // Vorschulkind
];

// ---------- Buchstaben (Vorschule, Frosch) ----------
// Wie in der Vorschule: Großbuchstabe + Anlaut-Bild + Wort.
// NEUEN BUCHSTABEN ergänzen: Zeile dazuschreiben, Bild nach bilder/anlaut-<wort>.svg legen
// (und in sw.js eintragen), Striche angeben:
//   Feld 0–100, y nach unten. Ein Strich ist eine Liste von Teilen, gezeichnet in dieser Richtung:
//   { linie: [x1, y1, x2, y2] }  oder  { bogen: [mitteX, mitteY, radiusX, radiusY, startGrad, endGrad] }
//   Grad: 0 = rechts, 90 = unten, -90 = oben. Von -90 nach -450 = einmal herum gegen den Uhrzeigersinn.
// Reihenfolge der Striche = Reihenfolge beim Schreiben (①, ②, …).
const L = (x1, y1, x2, y2) => ({ linie: [x1, y1, x2, y2] });
const B = (cx, cy, rx, ry, von, bis) => ({ bogen: [cx, cy, rx, ry, von, bis] });

export const BUCHSTABEN = [
  { b: 'T', wort: 'Teddy', bild: 'bilder/anlaut-teddy.svg', striche: [[L(50, 12, 50, 90)], [L(22, 12, 78, 12)]] },
  { b: 'K', wort: 'Katze', bild: 'bilder/anlaut-katze.svg', striche: [[L(30, 12, 30, 90)], [L(72, 12, 32, 54)], [L(44, 44, 74, 90)]] },
  { b: 'M', wort: 'Mama', bild: 'bilder/anlaut-mama.svg', striche: [[L(20, 12, 20, 90)], [L(20, 12, 50, 62), L(50, 62, 80, 12)], [L(80, 12, 80, 90)]] },
  { b: 'P', wort: 'Papa', bild: 'bilder/anlaut-papa.svg', striche: [[L(30, 12, 30, 90)], [L(30, 12, 50, 12), B(50, 32, 20, 20, -90, 90), L(50, 52, 30, 52)]] },
  { b: 'U', wort: 'Ufo', bild: 'bilder/anlaut-ufo.svg', striche: [[L(25, 12, 25, 62), B(50, 62, 25, 28, 180, 0), L(75, 62, 75, 12)]] },
  { b: 'E', wort: 'Elefant', bild: 'bilder/anlaut-elefant.svg', striche: [[L(30, 12, 30, 90)], [L(30, 12, 72, 12)], [L(30, 51, 64, 51)], [L(30, 90, 72, 90)]] },
  { b: 'D', wort: 'Delfin', bild: 'bilder/anlaut-delfin.svg', striche: [[L(30, 12, 30, 90)], [L(30, 12, 42, 12), B(42, 51, 32, 39, -90, 90), L(42, 90, 30, 90)]] },
  { b: 'I', wort: 'Insel', bild: 'bilder/anlaut-insel.svg', striche: [[L(50, 12, 50, 90)]] },
  { b: 'A', wort: 'Ani', bild: 'bilder/anlaut-ani.svg', striche: [[L(50, 12, 20, 90)], [L(50, 12, 80, 90)], [L(32, 62, 68, 62)]] },
  { b: 'L', wort: 'Leo', bild: 'bilder/anlaut-leo.svg', striche: [[L(30, 12, 30, 90), L(30, 90, 74, 90)]] },
  { b: 'O', wort: 'Oma', bild: 'bilder/anlaut-oma.svg', striche: [[B(50, 51, 32, 39, -90, -450)]] },
];
