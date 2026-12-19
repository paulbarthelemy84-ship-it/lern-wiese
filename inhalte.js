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
